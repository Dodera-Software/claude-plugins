---
name: libraries
description: Audit a project (or a folder, a branch's changes, one file) for code written from scratch where a maintained library, the standard library, the framework or a dependency already installed would do the job better. Each candidate library is checked live for activity, licence, advisories, size and runtime fit, and every finding is challenged by a second agent before it is reported. Changes no code; ends with a ranked report, a summary to share with the team and a scorecard. Use when someone asks to find reinvented wheels, hand-rolled or home-made code, "could a library do this", "are we writing things from scratch", to cut custom code, or to make AI-written code more reliable, even if they don't say "library".
argument-hint: "[optional: a folder or file, \"changes\" for this branch's changes, or a focus such as \"dates and validation\"]"
---

# Find code a library should be doing

The request: $ARGUMENTS

Code written from scratch for a solved problem (dates, parsing, retries, validation, auth) carries
the bugs the library's users already found and fixed, and nobody maintains it. This audit finds
that code and says, for each piece, what should replace it and why, with enough evidence that a
developer can agree or disagree in a minute.

It runs the way every shipshape audit runs: **read `${CLAUDE_PLUGIN_ROOT}/shared/audit.md` now and
follow it** (the bar for a finding, scope, the project profile, the challenge by a second agent,
the report, the summary to share, the scorecard). This file is step 3 of that procedure: what to
look for and how to choose the replacement.

Duplicated logic and unused code are other audits (`/shipshape:duplicates`,
`/shipshape:dead-code`). If you meet some, note it in a line under "Also noticed" and move on.

## What to look for

Logic that solves a general problem rather than this product's own.
`references/hand-rolled.md` lists where it hides, what gives it away, how to judge one candidate,
and what is *not* a finding: read it now.

On a large project, read closely where hand-rolled code concentrates: folders named `utils`,
`helpers`, `lib`, `common`, `shared`, `services`, and the largest non-generated files.

## The ladder

For each candidate, work down this ladder and stop at the first rung that holds. A new dependency
is the last rung, not the first: every dependency is something to update, audit and trust.

1. **The project's own code**: a function or component here already does it.
2. **The language or platform**: the standard library or a built-in API of the versions the
   project declares (`structuredClone`, `Intl`, `crypto.randomUUID`, `URL`, `itertools`, `pathlib`,
   `Foundation`, …).
3. **The framework** the project is built on, including its first-party packages.
4. **A dependency already in the manifest**, including one declared and not yet used.
5. **A new library**, vetted as below.
6. **Keep it**: nothing fits, or the code is small and right. Leave it out, or list it under
   "Checked and kept" when a reader would otherwise wonder.

## Vet every library you name

Never recommend a library from memory alone. What you remember may be deprecated, renamed,
relicensed or two major versions behind. `references/vetting.md` has the full method: read it
before naming a new library. For each one:

- **Get the facts**:
  `node ${CLAUDE_PLUGIN_ROOT}/skills/libraries/scripts/vet.mjs npm:<name> pypi:<name> packagist:<vendor/name> …`
  prints the latest version and its date, what it **requires** to run, release rhythm, licence,
  known advisories, how many packages it pulls in, usage and repository activity. `name@3` shows
  the newest release of an older line. Several packages in one call.
- **Hold "requires" against the project.** A release that needs a newer runtime than the project
  declares is not a fit as it stands; find the newest line that runs, or another library, or make
  raising the runtime an open question.
- **Compare two or three candidates** when the field has them, and say in a line why the winner won.
- **Read its current documentation** for the version you'd install, enough to confirm it does what
  this code needs and to name the functions that replace it. Link the page you read. When the
  documentation doesn't settle how it behaves on the input that matters, install it in a
  temporary folder outside the project, run it on that input, and delete the folder.
- **Check the fit**: the module system, the project's licence, its size budget, types if the
  project is typed.

If you can't reach the web, say so in the report and mark the library findings "not verified
online" instead of presenting them as checked.

## The team, on a larger project

Sized by `${CLAUDE_PLUGIN_ROOT}/shared/checking.md`. The finders split by kind of code:

- **Logic**: utilities, services, handlers, models, jobs.
- **UI and data**, where the project has them: re-created widgets (modal, combobox, date picker,
  table), form handling, state, data fetching and caching.
- **Security-sensitive code**, always its own careful pass even on a small project: auth,
  passwords, tokens, random ids, crypto, escaping of HTML, SQL and shell.

A finder names a built-in, framework feature, existing function or declared dependency when one
fits. When only a new library would, it describes the job precisely and leaves the choice to a
researcher, who vets as above.

## The report

`.shipshape/libraries.md`, findings `L1`, `L2`, …, in the format of
`${CLAUDE_PLUGIN_ROOT}/shared/report.md`.
