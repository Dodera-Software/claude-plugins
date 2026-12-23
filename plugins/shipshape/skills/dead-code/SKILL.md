---
name: dead-code
description: Audit a project (or a folder, a branch's changes) for code nothing uses: unused functions, exports, files, components, routes, types, styles, config and environment variables, dependencies nobody imports, branches that can never run, and commented-out code. Every candidate is checked for hidden uses (by string, config, templates, reflection, public API) by a second agent before it is reported, so that deleting is safe. Changes no code; ends with a ranked report, a summary to share with the team and a scorecard. Use when someone asks to find dead, unused, unreachable or leftover code, unused dependencies or exports, "what can we delete", or to clean up after a refactor or after an agent's work.
argument-hint: "[optional: a folder or file, \"changes\" for this branch's changes, or a focus such as \"dependencies\" or \"components\"]"
---

# Find code nothing uses

The request: $ARGUMENTS

Unused code is read, searched, updated and worried about by everyone who passes it, and it hides
the code that matters. Deleting it is the cheapest improvement there is, provided it really is
unused. The whole difficulty is the proof: code can be used in ways no search for its name finds.
So this audit is mostly about ruling out hidden uses.

It runs the way every shipshape audit runs: **read `${CLAUDE_PLUGIN_ROOT}/shared/audit.md` now and
follow it** (the bar for a finding, scope, the project profile, the challenge by a second agent,
the report, the summary to share, the scorecard). This file is step 3 of that procedure.

The project profile's **entry points** matter most here: everything reachable from outside (routes,
commands, jobs, pages, exported packages, handlers named in config) is alive by definition, and so
is everything they reach.

## What to look for, and how

`references/dead-code.md` has the method: the kinds of dead code, the tool for each language, the
hidden uses to rule out, and what is not a finding. Read it now. In short:

1. **Run the project's own tooling first**: the compiler's and linter's unused warnings are the
   cheapest, most reliable evidence.
2. **Run a dead-code tool for the language** when one exists and can run without changing the
   project (the reference names them and says to check each is current before use).
3. **Read** for what tools miss: files nothing imports, twins left behind by a refactor, features
   switched off for good, branches behind conditions that can't be true, commented-out code,
   config and environment variables nothing reads.
4. **For every candidate, try to find a use**: the name as a string, in config, templates,
   routes, dependency injection, reflection, scripts, CI, documentation, other packages of the
   repository. Check whether it is public API that code outside this repository may call.
5. **Look at its history** (`git log` for the file or lines): removed from use recently on
   purpose, or added last week for work in progress? The second is a question, not a finding.

## Confidence decides the verdict

- **Certain** (the compiler says so; a private function with no references; a file nothing
  imports and no convention loads): a finding, low risk.
- **Probable** (no use found, but the code is of a kind that can be reached dynamically): a
  finding with the risk stated and how to verify it (a log line in production for a while, a
  search of the consumers).
- **Can't tell** (public API, anything looked up by name, anything a framework loads by
  convention): a question for the owner.

Code used only by its own tests is dead: say so, and that the tests go with it.

## The team, on a larger project

Sized by `${CLAUDE_PLUGIN_ROOT}/shared/checking.md`. Split the finders by kind: one for **code**
(functions, exports, files, types, branches), one for **dependencies and config** (packages,
environment variables, config keys, scripts, feature flags), one for **UI assets** where the
project has them (components, pages, styles, images, translations). The sceptic's job here is
the heart of the audit: one real use and the candidate is rejected.

## The report

`.shipshape/dead-code.md`, findings `X1`, `X2`, …, in the format of
`${CLAUDE_PLUGIN_ROOT}/shared/report.md`. Kind is always "Delete"; "Replace with" says what goes
with it (its tests, its imports, the dependency only it used). Group many small certain findings
of one kind into one finding ("14 unused exports in `src/utils`", listed) so the report stays
readable and the fix stays one reviewable change.
