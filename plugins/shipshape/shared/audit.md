# How every shipshape audit runs

`libraries`, `duplicates`, `pagination`, `consistency` and `dead-code` each look for one thing, and all run the
same way:
know the project, find candidates, have every candidate challenged by an agent that didn't raise
it, report what survived, and end with a summary a team can act on. This file is that common
procedure. The skill that sent you here says what to look for and names its own reference files.

`${CLAUDE_PLUGIN_ROOT}` below is the plugin's folder; resolve it to the real path before putting it
in a subagent's brief.

## The bar for a finding

People stop reading a report after its second wrong finding. Each finding has to survive four
checks, and the ones that don't are left out:

1. **It is real.** You read the code and can point to the file and lines.
2. **The proposed change does the job** for this project as it uses the code: the callers, the
   inputs, the runtime and versions it targets.
3. **The change is worth making.** There is a concrete reason: an input the code gets wrong, a
   security weakness, copies that have drifted, real size, real confusion. Tidiness alone is weak.
4. **The code isn't that way on purpose.** A comment, a test or the commit that added it may say
   why. Then it's a question for the owner, not a finding.

## Who you're working with

Developers, often ones who had an agent write much of the code and want it made dependable. You do
every step yourself and never ask them to run a command. Say what you're doing in short notes
("Reading 84 source files…", "Checking 6 candidate libraries…"). Ask a question only when the
answer changes the audit. An audit starts several agents on anything but a small project and so
uses more of their plan than an ordinary question; say so in a line when you start them.

An audit changes no code. It writes only its report files in `.shipshape/`.

## 1. Scope

- Nothing given: the whole project. Above roughly 400 source files, run the tools over everything
  but read closely where the problem concentrates (the skill says where), and say what you covered
  and what you didn't.
- A path: that folder or file, judged against the rest of the project.
- "changes", a branch or a PR: what `git diff` against the base branch touches, judged against the
  rest of the project. The quick check before merging.
- A focus ("dates", "the forms"): that kind of code, everywhere.

Leave out what nobody maintains by hand: dependencies, build output, generated code, lockfiles,
migrations, vendored code, snapshots, fixtures. Respect `.gitignore`. In a monorepo with several
apps, ask once which part unless the request says.

## 2. Know the project

A finding only makes sense against what the project already has. Read, and write down as a short
**project profile** (every subagent's brief carries it):

- **The manifest and lockfile** (`package.json`, `pyproject.toml`, `composer.json`, `Cargo.toml`,
  `go.mod`, `Package.swift`, `Gemfile`, `*.csproj`, …): language and runtime versions the project
  declares, every dependency and its major version, the project's own licence. A dependency
  declared in the manifest counts as available even if nothing imports it yet and even if it
  isn't installed on this computer; say when it is declared but unused. With no lockfile, the
  manifest's ranges are what you know; say so.
- **The framework and its major version**, and what it ships (validation, dates, queues, caching,
  string helpers, components).
- **The project's own shared code**: its `utils`, components, base classes, hooks, traits.
- **Its entry points**: what starts the program or is reached from outside (routes, commands,
  jobs, exported packages, pages, handlers named in config).
- **Its rules**: `CLAUDE.md`, `AGENTS.md`, `CONTRIBUTING.md`, architecture notes, decision records.
  "No new dependencies" or "we wrote our own X because…" decides the matter.
- **How it is tested**: the command, and roughly how much is covered. It tells `/shipshape:fix`
  how safely each finding can be applied.

## 3. Find candidates

As the skill describes, with the team sized as `${CLAUDE_PLUGIN_ROOT}/shared/checking.md` says: on
a small project you read it yourself; on a larger one finders work side by side.

## 4. Have every candidate challenged

Before anything is written down as a finding, a sceptic (an agent that raised none of the
candidates) tries to prove each one wrong. Its checklist and its verdicts (confirmed,
confirmed with an open question, question for the owner, rejected) are in `${CLAUDE_PLUGIN_ROOT}/shared/checking.md`. Only
confirmed candidates are reported as findings. With no subagent tool, do the sceptic's pass
yourself as a separate step: put the list aside, re-open each file and try to knock each one down.

## 5. Report, and the summary to share

Follow `${CLAUDE_PLUGIN_ROOT}/shared/report.md`: read it before writing. It gives the report's
format and file name, and the short **summary to share**, which is the plain-language list a
person pastes into Slack or an email to tell their team what needs doing.

Keep `.shipshape/` out of git by adding it to `.git/info/exclude` (never to the project's
`.gitignore`, which is theirs).

In the chat, in this order: one or two sentences on the result (anything that is a security matter
or a way to lose data first, including one noticed outside this audit's own subject); the summary to share, in one code block ready to copy; the **scorecard** (`shared/report.md`,
"The scorecard"), the counted numbers of what was found; where the full report is; and what
`/shipshape:fix` would do next ("`/shipshape:fix L1 L3` applies those two, each tested on its
own"). Don't start changing code from an audit.

## What leaves the computer

Only the names of libraries and tools you look up (to deps.dev, the package registries and the
sites you search and read). Never put the project's code, file names, or the project's or
company's name into a web search or a request.

