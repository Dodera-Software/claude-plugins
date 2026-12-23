---
name: build
description: Build a feature, a module or a new app from what already exists: before any code is written, check what the project already has, what the language and framework provide, and which maintained libraries do the job (vetted for activity, licence and size, with their current documentation read), then write only the glue and the product's own logic, with nothing written twice. Use whenever someone asks to build, add, implement or scaffold something non-trivial (auth, forms, tables, uploads, dates, parsing, payments, search, queues, exports, a CLI, a new project) and wants it reliable, or says "don't reinvent the wheel", "use a library", "use existing packages", "don't write it from scratch".
argument-hint: "<what to build>"
---

# Build it from what already exists

The request: $ARGUMENTS

Most of any feature is a solved problem with a thin layer of this product's own rules on top. Code
written from scratch for the solved part is the least reliable code in a project: it has had one
author and no users. So the order of work is: find what exists, choose well, then write only what
is truly this product's.

## Who you're working with

Developers. You do every step yourself. Keep them posted in short notes, and show the plan (step
3) before writing code so they can redirect you cheaply. You don't commit or push unless asked.

## 1. Understand the job and the project

Read the request and split it into its parts: for "CSV export of orders with filters" that is
querying with filters, turning rows into CSV, streaming a download, and a button. Each part is
looked up separately.

Then read the project as the audits do (`${CLAUDE_PLUGIN_ROOT}/shared/audit.md`, step 2): its
manifest and lockfile, framework and versions, shared code and components, its rules and how it
tests. For a new project there is nothing to read; the choices in step 2 are then also choices of
framework and foundation, and they deserve the same vetting.

Ask only what you can't find out and what changes the design. One round of questions at most.

## 2. For each part, walk the ladder

Stop at the first rung that does the job. A new dependency is the last resort, not the first:

1. **The project's own code.** Search for it before assuming it isn't there: a helper, a
   component, a base class, a similar feature whose pattern this one should follow. Building a
   second table component next to an existing one is the duplication `/shipshape:duplicates` is for.
2. **The language or platform**, in the versions the project targets.
3. **The framework**, including its first-party packages.
4. **A dependency already installed.**
5. **A new library**, chosen with `${CLAUDE_PLUGIN_ROOT}/skills/libraries/references/vetting.md`: two
   or three candidates from a fresh web search, facts from
   `node ${CLAUDE_PLUGIN_ROOT}/skills/libraries/scripts/vet.mjs <ecosystem>:<name> …`, checked against
   this project's runtime, licence and size budget.
6. **Write it**, when nothing fits or the part is a few obvious lines. That is a legitimate
   outcome; say why.

When the feature has several parts that need research, give the research to agents working side
by side (one per part or two, at most three), each with the project's profile and the vetting
reference by its full path, and each returning its choice, the facts, the documentation link and
the reason. Then check their answers against the project yourself before relying on them: an agent
that didn't read the lockfile will recommend what's already installed, or a version that doesn't
fit.

Never recommend or install from memory alone. A name you remember may be deprecated or replaced.

## 3. Show the plan

Before writing code, a short table, then go ahead unless something in it is a real decision for
them (a paid service, a copyleft licence, a framework choice for a new app, a large dependency):

| Part | Using | Why |
| --- | --- | --- |
| Filters | the existing `OrderFilter` in `app/Filters/OrderFilter.php` | already does it |
| Rows to CSV | `league/csv` 9.x (new) | maintained (release this year), MIT, handles quoting and BOM; the alternative was abandoned |
| Download | the framework's streamed response | built in |
| Button | the project's `Button` component | exists |

Plus what will be written by hand, which should be the product's own rules and the glue.

## 4. Read the documentation, then build

- Read the current documentation of each library for the version being installed, and of the
  framework for the installed major, before writing code that uses them. Code from memory targets
  whichever version was common in training, not the one in the lockfile.
- Install with the project's package manager at the vetted version.
- Use each library the way its documentation shows, with its own options for the things people
  hand-roll around it (retries, validation messages, formatting). Wrapping a library is fine when
  the wrapper carries project defaults used everywhere; a wrapper that only forwards is noise.
- **Write each thing once.** Before writing a helper, a type, a constant, a component or a rule,
  search for it. When the same logic is needed in a second place, move it to a shared place the
  moment the second use appears, in the project's own layout. A rule needed on both sides of an
  API has one source (a shared schema, generated types) rather than two copies.
- Follow the project's existing patterns for the same kind of feature, even where you'd choose
  differently on a blank page.
- Test the product's own logic and the glue, in the project's test setup. Don't test the library.
- If the project keeps a record of its dependencies and why, add a line for each new one.

## 5. Check your own work

When the feature works, look at what you wrote the way the audits would, before reporting:

- Run the duplicate detector on the files you added or changed against the rest of the project:
  `npx -y jscpd@5 <project source> --changed --reporters console --ignore-identifiers --similarity --min-tokens 50`
  (clones marked `[NEW]` are the ones this work introduced; it leaves a `.jscpd-baseline.json`
  file in the project, which you delete afterwards).
- Remove what the work left unused: a helper you wrote and then didn't need, an import, a
  dependency you tried and dropped.
- Re-read your new code for anything hand-rolled that slipped in: a date computed by arithmetic, a
  regex validator, a retry loop, a manual deep copy.
- For anything bigger than a small feature, hand the diff to a second agent with
  `${CLAUDE_PLUGIN_ROOT}/skills/libraries/references/hand-rolled.md` and
  `${CLAUDE_PLUGIN_ROOT}/skills/duplicates/references/duplicates.md` and ask it to
  find what should have been a library, a built-in or an existing function. Fix what it finds.
- Run the project's tests, type check, linter and build.

## 6. Report

What was built, then the same table as the plan, as it turned out: each part, what it uses, and
for every new dependency its version, licence and the reason it was chosen. Say what was written
by hand and why nothing existing fit, what was tested and the result, and anything left for them
to decide.

Close with a few counted numbers, in the style of the scorecard in
`${CLAUDE_PLUGIN_ROOT}/shared/report.md`: parts built from existing code, from the platform or
framework, from libraries (new and already installed) and by hand; lines written; tests added and
passing.

Then make the offer in `${CLAUDE_PLUGIN_ROOT}/shared/real-app.md`: to run the app locally and go
through the new feature in Chrome, fixing anything found. Read that file before offering, and
follow it if they accept.

## What leaves the computer

Only library names and general search terms. Never put the project's code, file names or name into
a web search or a request.
