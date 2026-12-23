#!/usr/bin/env node
// Facts about a library before it is recommended: is it alive, what licence, known advisories,
// how much it drags in, how widely it is used. Reads public registries only; sends nothing but
// the package names given on the command line. No dependencies; needs Node 18+ (built-in fetch).
//
//   node vet.mjs npm:date-fns pypi:tenacity packagist:spatie/laravel-permission github:apple/swift-collections
//   node vet.mjs --json npm:zod
//   node vet.mjs npm:zod@3 npm:p-retry@6     the newest release of that line (what a project pinned to it gets)
//
// Ecosystems: npm, pypi, cargo, go, maven (group:artifact), nuget, rubygems  (via deps.dev)
//             packagist (vendor/name)                                         (via packagist.org)
//             github (owner/repo) for anything without a registry: Swift packages, C/C++, etc.

const DEPS = 'https://api.deps.dev/v3';
const SYSTEMS = { npm: 'NPM', pypi: 'PYPI', cargo: 'CARGO', go: 'GO', maven: 'MAVEN', nuget: 'NUGET', rubygems: 'RUBYGEMS' };
const DAY = 86400000;

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const specs = args.filter((a) => !a.startsWith('--'));

if (!specs.length) {
  console.error('usage: node vet.mjs [--json] <ecosystem>:<name> [...]\n  ecosystems: ' + [...Object.keys(SYSTEMS), 'packagist', 'github'].join(', '));
  process.exit(2);
}

async function get(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch(url, { signal: ctrl.signal, headers: { 'user-agent': 'shipshape-vet' } });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

const monthsAgo = (iso) => (iso ? Math.floor((Date.now() - new Date(iso).getTime()) / (30.44 * DAY)) : null);
const day = (iso) => (iso ? new Date(iso).toISOString().slice(0, 10) : null);
const stable = (v) => !/-|alpha|beta|rc|dev|canary|next|nightly|pre/i.test(v);

async function project(id) {
  if (!id) return {};
  const p = await get(`${DEPS}/projects/${encodeURIComponent(id)}`);
  if (!p) return { repo: id };
  const maintained = p.scorecard?.checks?.find((c) => c.name === 'Maintained');
  return {
    repo: id,
    stars: p.starsCount ?? null,
    openIssues: p.openIssuesCount ?? null,
    // OpenSSF Scorecard "Maintained": 0-10, from commits and issue activity in the last 90 days.
    maintainedScore: maintained && maintained.score >= 0 ? maintained.score : null,
    maintainedAsOf: day(p.scorecard?.date),
  };
}

// What an advisory is and which version fixes it, from osv.dev; "no fixed version" on a line that
// will never get the fix is the difference between "upgrade a patch" and "change major".
async function advisory(id, name) {
  const v = await get(`https://api.osv.dev/v1/vulns/${encodeURIComponent(id)}`);
  if (!v) return id;
  const fixed = (v.affected || [])
    .filter((a) => !a.package?.name || a.package.name.toLowerCase() === name.toLowerCase())
    .flatMap((a) => (a.ranges || []).flatMap((r) => (r.events || []).map((e) => e.fixed).filter(Boolean)));
  const severity = v.database_specific?.severity ? `${String(v.database_specific.severity).toLowerCase()}, ` : '';
  return `${id} (${severity}${fixed.length ? `fixed in ${[...new Set(fixed)].join(', ')}` : 'no fixed version'}${v.summary ? `: ${v.summary}` : ''})`;
}

function repoId(url) {
  const m = /(github\.com|gitlab\.com|bitbucket\.org)[/:]([^/]+)\/([^/#?]+)/.exec(url || '');
  return m ? `${m[1]}/${m[2]}/${m[3].replace(/\.git$/, '')}` : null;
}

async function viaDepsDev(eco, name, want) {
  const sys = SYSTEMS[eco];
  const pkg = await get(`${DEPS}/systems/${sys}/packages/${encodeURIComponent(name)}`);
  if (!pkg?.versions?.length) return { error: 'not found on deps.dev (check the exact name)' };

  const versions = pkg.versions.filter((v) => v.publishedAt).sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
  const newest = pkg.versions.find((v) => v.isDefault) || [...versions].reverse().find((v) => stable(v.versionKey.version)) || versions.at(-1);
  let latest = newest;
  if (want) {
    const line = versions.filter((v) => v.versionKey.version === want || v.versionKey.version.replace(/^v/, '').startsWith(want.replace(/^v/, '') + '.'));
    latest = [...line].reverse().find((v) => stable(v.versionKey.version)) || line.at(-1);
    if (!latest) return { error: `no version matching "${want}" (newest is ${newest.versionKey.version})` };
  }
  const version = latest.versionKey.version;
  const base = `${DEPS}/systems/${sys}/packages/${encodeURIComponent(name)}/versions/${encodeURIComponent(version)}`;
  const [detail, graph] = await Promise.all([get(base), get(`${base}:dependencies`)]);

  const source = detail?.links?.find((l) => l.label === 'SOURCE_REPO')?.url;
  const proj = await project(detail?.relatedProjects?.find((r) => r.relationType === 'SOURCE_REPO')?.projectKey?.id || repoId(source));

  const out = {
    version,
    ...(want && newest.versionKey.version !== version ? { newestOverall: newest.versionKey.version } : {}),
    released: day(latest.publishedAt),
    monthsSinceRelease: monthsAgo(latest.publishedAt),
    releasesLast12Months: versions.filter((v) => Date.now() - new Date(v.publishedAt).getTime() < 365 * DAY).length,
    firstRelease: day(versions[0]?.publishedAt),
    deprecated: latest.isDeprecated ? latest.deprecatedReason || true : false,
    licenses: detail?.licenses ?? [],
    advisories: await Promise.all((detail?.advisoryKeys ?? []).slice(0, 6).map((a) => advisory(a.id, name))),
    dependencies: graph?.nodes?.length
      ? { direct: graph.nodes.filter((n) => n.relation === 'DIRECT').length, total: graph.nodes.length - 1 }
      : null,
    ...proj,
  };

  // What the release itself needs to run: the first thing to hold against the project's own versions.
  if (eco === 'npm') {
    const [d, meta] = await Promise.all([
      get(`https://api.npmjs.org/downloads/point/last-week/${name}`),
      get(`https://registry.npmjs.org/${name.replace('/', '%2F')}/${version}`),
    ]);
    if (d?.downloads != null) out.downloads = { perWeek: d.downloads };
    if (meta) {
      const needs = Object.entries(meta.engines || {}).map(([k, v]) => `${k} ${v}`);
      out.requires = needs.length ? needs.join(', ') : 'not stated';
      const cjs = /"require"/.test(JSON.stringify(meta.exports || '')) || (!meta.exports && meta.type !== 'module');
      const esm = meta.type === 'module' || /"import"/.test(JSON.stringify(meta.exports || '')) || Boolean(meta.module);
      out.moduleType = cjs && esm ? 'ESM and CommonJS' : esm ? 'ESM only' : 'CommonJS';
      out.types = meta.types || meta.typings ? 'included' : 'not included (look for @types)';
    }
  } else if (eco === 'pypi') {
    const [d, meta] = await Promise.all([
      get(`https://pypistats.org/api/packages/${encodeURIComponent(name.toLowerCase())}/recent`),
      get(`https://pypi.org/pypi/${encodeURIComponent(name)}/${version}/json`),
    ]);
    if (d?.data?.last_week != null) out.downloads = { perWeek: d.data.last_week };
    if (meta?.info) out.requires = meta.info.requires_python ? `python ${meta.info.requires_python}` : 'not stated';
  }
  return out;
}

async function viaPackagist(name, want) {
  const data = await get(`https://packagist.org/packages/${name}.json`);
  const p = data?.package;
  if (!p) return { error: 'not found on packagist.org (use vendor/name)' };
  const tagged = Object.entries(p.versions || {})
    .filter(([v]) => !/^dev-|-dev$/.test(v))
    .map(([v, x]) => ({ v, time: x.time, license: x.license, require: x.require }))
    .sort((a, b) => a.time.localeCompare(b.time));
  const line = want ? tagged.filter((x) => x.v.replace(/^v/, '') === want.replace(/^v/, '') || x.v.replace(/^v/, '').startsWith(want.replace(/^v/, '') + '.')) : tagged;
  const latest = [...line].reverse().find((x) => stable(x.v)) || line.at(-1);
  if (!latest) return { error: `no version matching "${want}"` };
  const adv = await get(`https://packagist.org/api/security-advisories/?packages[]=${encodeURIComponent(name)}`);
  const direct = Object.keys(latest?.require || {}).filter((k) => k !== 'php' && !k.startsWith('ext-'));
  return {
    version: latest?.v ?? null,
    released: day(latest?.time),
    monthsSinceRelease: monthsAgo(latest?.time),
    releasesLast12Months: tagged.filter((x) => Date.now() - new Date(x.time).getTime() < 365 * DAY).length,
    firstRelease: day(tagged[0]?.time),
    deprecated: p.abandoned ? (typeof p.abandoned === 'string' ? `abandoned, use ${p.abandoned}` : true) : false,
    licenses: latest?.license ?? [],
    // Every advisory ever filed for the package; read affectedVersions before counting one against the latest.
    advisories: (adv?.advisories?.[name] ?? []).map((a) => `${a.cve || a.advisoryId} (${a.affectedVersions})`),
    dependencies: { direct: direct.length, total: null },
    requires: latest?.require?.php ? `php ${latest.require.php}` : 'not stated',
    repo: repoId(p.repository) || p.repository,
    stars: p.github_stars ?? null,
    openIssues: p.github_open_issues ?? null,
    downloads: { perMonth: p.downloads?.monthly ?? null },
    dependents: p.dependents ?? null,
  };
}

async function vet(spec) {
  const i = spec.indexOf(':');
  const eco = spec.slice(0, i).toLowerCase();
  let name = spec.slice(i + 1);
  if (i < 1 || !name) return { package: spec, error: 'write it as <ecosystem>:<name> or <ecosystem>:<name>@<version or major>' };
  // "@3" or "@3.2" after the name picks that release line; a leading "@" belongs to a scoped npm name.
  let want = null;
  const at = name.lastIndexOf('@');
  if (at > 0) [name, want] = [name.slice(0, at), name.slice(at + 1)];
  let facts;
  if (SYSTEMS[eco]) facts = await viaDepsDev(eco, name, want);
  else if (eco === 'packagist') facts = await viaPackagist(name, want);
  else if (eco === 'github') {
    facts = await project(`github.com/${name}`);
    if (facts.stars == null) facts = { error: 'not found on deps.dev; check the repository page (releases, last commit, licence) by hand' };
    else facts.note = 'repository facts only: read its releases page and LICENSE for version, release dates and licence';
  } else facts = { error: `unknown ecosystem "${eco}"` };
  return { package: spec, ...facts, warnings: warnings(facts) };
}

function warnings(f) {
  if (f.error) return [];
  const w = [];
  if (f.deprecated) w.push(`deprecated${typeof f.deprecated === 'string' ? `: ${f.deprecated}` : ''}`);
  if (f.monthsSinceRelease != null && f.monthsSinceRelease >= 24) w.push(f.newestOverall ? `this line's last release was ${f.monthsSinceRelease} months ago (newest overall is ${f.newestOverall}): check whether the line still gets fixes` : `no release in ${f.monthsSinceRelease} months (finished and stable, or abandoned? look at the repository)`);
  for (const a of f.advisories ?? []) w.push(`advisory affecting this version: ${a}`);
  if (f.licenses && !f.licenses.length && f.version) w.push('no licence detected');
  if (f.licenses?.some((l) => /GPL|AGPL|SSPL|BUSL|Commons-Clause|non-standard/i.test(l))) w.push(`licence needs a look for this project: ${f.licenses.join(', ')}`);
  // The Scorecard figure can be months old and was wrong for packages released weeks earlier, so
  // it only counts when the package has had no release at all in the last year.
  if (f.maintainedScore != null && f.maintainedScore <= 2 && f.releasesLast12Months === 0) w.push(`little repository activity (Scorecard "Maintained" ${f.maintainedScore}/10 as of ${f.maintainedAsOf})`);
  if (f.dependencies?.total != null && f.dependencies.total > 40) w.push(`pulls in ${f.dependencies.total} packages in total`);
  return w;
}

const n = (x) => (x == null ? '?' : x.toLocaleString('en-US'));

function print(r) {
  console.log(`\n${r.package}`);
  if (r.error) return console.log(`  ! ${r.error}`);
  if (r.version) console.log(`  ${r.newestOverall ? 'this line    ' : 'latest       '} ${r.version}, released ${r.released} (${r.monthsSinceRelease} months ago)${r.newestOverall ? `; newest overall is ${r.newestOverall}` : ''}`);
  if (r.requires) console.log(`  requires      ${r.requires}${r.moduleType ? `; ${r.moduleType}; types ${r.types}` : ''}`);
  if (r.releasesLast12Months != null) console.log(`  releases      ${r.releasesLast12Months} in the last 12 months; first release ${r.firstRelease}`);
  if (r.licenses) console.log(`  licence       ${r.licenses.join(', ') || 'none detected'}`);
  if (r.dependencies) console.log(`  dependencies  ${r.dependencies.direct} direct${r.dependencies.total != null ? `, ${r.dependencies.total} in total` : ''}`);
  if (r.downloads) console.log(`  downloads     ${r.downloads.perWeek != null ? `${n(r.downloads.perWeek)} a week` : `${n(r.downloads.perMonth)} a month`}`);
  if (r.repo) console.log(`  repository    ${r.repo}${r.stars != null ? `, ${n(r.stars)} stars, ${n(r.openIssues)} open issues` : ''}`);
  if (r.maintainedScore != null) console.log(`  repo activity ${r.maintainedScore}/10 on ${r.maintainedAsOf} (OpenSSF Scorecard; can be out of date, trust the release dates over it)`);
  if (r.note) console.log(`  note          ${r.note}`);
  for (const w of r.warnings) console.log(`  ! ${w}`);
  if (!r.warnings.length) console.log('  no warnings');
}

const results = await Promise.all(specs.map(vet));
if (asJson) console.log(JSON.stringify(results, null, 2));
else {
  results.forEach(print);
  console.log(`\nThese are facts, not a verdict. Hold "requires" against the project's own versions, and judge the fit for the job.`);
}
