# Choosing a library

A library is a long relationship: its bugs, its updates and its maintainers become the project's.
The aim is one that is alive, allowed, the right size, and right for this code; chosen from
today's facts, not from what was popular when a model was trained.

## 1. Find candidates

- Start from the project: its framework's own answer, and the ecosystem its dependencies already
  belong to (a project on TanStack Query looks at TanStack Table before anything else).
- Search the web for the current state of the field: "<job> library <language> <this year>", the
  registry's search, the framework's documentation ("recommended packages"), curated lists.
  Fields move; the usual name from two years ago may now be deprecated in favour of another, or
  the platform may have absorbed the job (then the platform is the answer, see the ladder).
- Take two or three candidates forward when they exist. One candidate is fine when the field has
  an obvious standard.

Search with the job and the language only. Never include the project's code, file names or name.

## 2. Get the facts

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/libraries/scripts/vet.mjs npm:p-retry npm:async-retry
node ${CLAUDE_PLUGIN_ROOT}/skills/libraries/scripts/vet.mjs pypi:tenacity packagist:spatie/laravel-permission
node ${CLAUDE_PLUGIN_ROOT}/skills/libraries/scripts/vet.mjs github:apple/swift-collections
```

Ecosystems: `npm`, `pypi`, `cargo`, `go`, `maven` (as `group:artifact`), `nuget`, `rubygems`,
`packagist` (as `vendor/name`), and `github:owner/repo` for anything without a registry (Swift
packages, C and C++). Add `--json` for structured output. `name@3` shows the newest release of
that major line instead of the newest overall: use it for a dependency the project already pins,
and when the newest release needs a newer runtime than the project's. It reads deps.dev (Google's open source
insights), the registries and, for activity, the OpenSSF Scorecard; it sends only the names given.

Without Node 18+, get the same facts from the registry's page for the package and its repository:
latest version and date, releases in the last year, licence, advisories, dependencies.

## 3. Read the facts

| Question | Good | Look closer | Usually no |
| --- | --- | --- | --- |
| Alive? | releases in the last 12 months, issues answered | no release in 1–2 years: finished, or left? Small, complete libraries can be both old and fine. Read the repository: open issues unanswered, pull requests rotting | deprecated, archived, "looking for maintainers", last release years ago with open security issues |
| Used? | widely depended on for its ecosystem | new or niche: fewer eyes on it. Fine for a small job if the code is readable | almost no users and one author, for anything security-related |
| Licence? | MIT, BSD, Apache-2.0, ISC for most projects | LGPL, MPL: usually fine, depends on how it's linked and shipped | GPL or AGPL in closed or differently licensed software; "source available", non-commercial or no licence at all |
| Advisories? | none on the current version | fixed ones in old versions are normal; check they were fixed quickly | unfixed on the latest version |
| Weight? | few or no dependencies, tree-shakeable, small | dozens of transitive packages for a small job | a framework brought in for one function |
| Trust? | known maintainers or organisation, provenance | a single new maintainer, a recent change of owner, a name one letter from a famous package (typosquats are real: check the exact name against the documentation) | install scripts that download and run things |

The project's licence decides the licence column: it is in the project profile. If it's unclear
whether a copyleft licence is acceptable, recommend the permissive candidate, or put the question
in the finding.

Popularity alone is a weak signal. `request` still has millions of downloads a week and has been
deprecated since 2020. Read the dates.

## 4. Check it fits this project

- **Runtime**: hold the "requires" line of `vet.mjs` against the versions the project declares.
  A newest release that needs a newer runtime than the project's is not a fit; take the newest
  line that runs (`vet.mjs npm:<name>@<major>`), if that line is still maintained, or another
  library. The project's language and runtime versions, browser or server or edge or mobile,
  the module system (ESM/CJS), the OS versions an app supports. The library's "engines",
  "requires" or platform line says what it needs.
- **The framework's version**: a plugin for the framework must support the installed major.
- **Types**, when the project is typed: shipped with the package, or maintained alongside it.
- **Size**, when it ships to users: what the import adds to the bundle or binary, not the size of
  the whole package.
- **Overlap**: don't bring a second library for a job one already in the project does.
- **Behaviour**: it does what the hand-rolled code does *for this project's inputs*, and where it
  behaves differently you know how (stricter parsing, another default, another rounding). When
  the documentation doesn't settle it, install the candidate in a temporary folder outside the
  project, run it on the inputs that matter, and delete the folder.

## 5. Read the current documentation

Before naming functions in a finding, and always before writing code with the library:

- Read the documentation for the version that would be installed, from the library's own site or
  repository. Check the version shown on the page; documentation sites often default to an older
  or newer major than the latest release.
- For a library already in the project, read the docs for the **installed** major (from the
  lockfile), not the latest.
- Look for the migration or changelog page if your memory of the API might be from an older major:
  renamed functions and changed defaults are where code written from memory breaks.
- If a documentation tool is connected in this session (a docs MCP server, for instance), use it;
  otherwise web search and fetch the official pages.
- Keep the link. The report and the commit note cite the page that was read.

## 6. Decide, in one line

Every recommendation carries its reason in a line the reader can check:

> **p-retry 6.2** over async-retry: released this year (async-retry's last release was 2021), 3
> small dependencies, typed, ESM like the project. MIT.

And when nothing fits, say that with the same precision ("the two CSV-diff libraries are both
unmaintained since 2019; keeping the 30 lines"). A considered "keep" is a result.
