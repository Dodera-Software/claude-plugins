---
name: fix
description: Apply shipshape findings safely: replace hand-rolled code with the vetted library, built-in or existing function, merge duplicated logic or components into one place, paginate lists that load everything, bring inconsistent screens to the product's one way of doing things, delete dead code. One finding at a time, with the old behaviour pinned by tests first, each change reviewed by a second agent, and an offer to check the real app in the browser at the end. Use after /shipshape:libraries, /shipshape:duplicates, /shipshape:pagination, /shipshape:consistency, /shipshape:dead-code or /shipshape:audit, or when someone asks to swap custom code for a library, replace a home-made implementation, consolidate or deduplicate code, extract shared logic or a shared component, add pagination to a list or endpoint, make dialogs, forms or flows behave the same everywhere, remove unused code, or "use X instead of our own".
argument-hint: "[optional: finding ids from a report (\"L1 D3 P2\"), \"all\", \"safe\" for the low-risk ones, or what to change (\"our CSV parser\")]"
---

# Apply findings

The request: $ARGUMENTS

Replacing working code is where a clean-up turns into an outage: the library rounds differently,
the merged function loses the one branch a caller depended on. So every finding is applied the
same careful way: pin what the code does today, change it, prove nothing a caller relies on moved,
and have someone else look. One finding at a time, so anything that goes wrong is small and easy
to undo.

## Who you're working with

Developers. You do every step yourself: installing, editing, running tests. Short progress notes
("Finding 2 of 4: pinning the current CSV behaviour with 9 cases…"). You never commit, push or open
a pull request unless they ask in so many words; you leave reviewed changes in the working tree and
say so.

## 1. What to apply

- **Finding ids, "all" or "safe"**: read the reports in `.shipshape/` (`report.md` from a full
  audit, or `libraries.md`, `duplicates.md`, `pagination.md`, `consistency.md`, `dead-code.md`). "safe" means findings with low risk
  and no open question. "all" means every finding, with the open questions asked first. If there is no report, or the code has moved on since it was written (the
  lines no longer match), say so and run the matching audit's steps for those places first.
- **A thing named in words** ("our retry helper", "the two modals"): there is no finding yet, so
  make one first, by the rules of the audit it belongs to (`${CLAUDE_PLUGIN_ROOT}/skills/libraries/SKILL.md`,
  `…/duplicates/SKILL.md`, `…/pagination/SKILL.md`, `…/consistency/SKILL.md` or
  `…/dead-code/SKILL.md`): read the code and its callers, decide what
  replaces it, vet any new library. Tell them in a few lines what you'll do and why before
  changing anything. No report file is needed for this; your notes in the chat are the record.
- **Nothing given**: show the report's table and ask which, with "the safe ones" as the first option.

**Open questions come first, and they are the person's to answer.** A finding with an open
question is not applied until they have answered it. Before changing anything, gather the open
questions of every chosen finding (each finding's "Open question" line and the report's
"Questions for the owner") and ask them together, in one round, with the session's question tool
if it has one: each question with its options, your recommended option first, answerable in a
click. Then stop and wait for the answers.

Decide a question yourself only if the person said so in this request ("decide yourself", "your
call", "whatever you think best"). "all" is not that permission: it says which findings, not who
decides. When you do decide for them, list every decision in the final message under its own
heading, with what you chose and the one-line reason, so they can overrule any of it.

If they don't answer a question, leave that finding unapplied and say so; go on with the rest.

Order the work: security first; then libraries, duplicates, pagination, consistency, dead code
(there is no point merging code that is about to be replaced; pagination and consistency should
use the shared code the merge produced; and all of them leave new dead code behind); within that, a finding before the ones that depend on it.

## 2. Before touching anything

- **A clean starting point.** Run `git status`. If there are uncommitted changes, say so and ask
  whether to go on: your changes would be tangled with theirs. Never stash, reset or discard their
  work to get a clean tree.
- **A baseline.** Run the project's tests, type check and linter as the project runs them (the
  commands are in its manifest, its CI file or its instructions). Note what already fails; those
  failures are theirs, and you'll compare against this baseline, not against "all green".
- **The runtime.** Run on the version the project declares when it is available on this computer.
  If only another version is, go on and say in the final message which version everything ran on.
- **No lockfile**: the project chose not to have one. Install without creating one (for npm,
  `--no-package-lock`), and mention it.
- **No tests at all**: say so plainly. The pins you write in step 3 become the safety net, and
  high-risk findings should wait for the person's go-ahead.

## 3. One finding at a time

For each finding, in this order:

### a. Read it again, in the code as it is now

Open every place the finding names and every caller. A report is a few minutes or a few weeks old;
the code is the truth. If the finding no longer holds, skip it and say why.

### b. Pin the current behaviour

**Every finding leaves a record of its pin**: the tests that pin it (file and test name), or one
line saying why none is needed. There are few good reasons for none: a pure deletion of code
nothing reaches (the proof is the build and the whole suite), a change to wording only, a change
no test framework in the project can reach (then the proof is looking at it in the running app,
which you do in step d). "It's a small change" is not a reason. This record goes in the report
and is counted in the scorecard, so a fix that skipped its pins shows it.

Write tests that record what the code does **today**, before changing it. Pin at a level that
will still exist afterwards: the function, if its name and signature stay; otherwise the callers
(the route, the command, the component that uses it), since a test of a function you are about to
delete can't tell you anything once it's gone. Cover the ordinary cases the callers actually use, and the edges the replacement
might treat differently (empty, quoting, Unicode, time zones, rounding, error cases). Use the
project's own test framework and conventions; put the tests where its tests live.

- If good tests already cover it, use them and add only the missing edges.
- If a test shows the current code is **wrong** (the bug the finding described), don't pin the
  bug. Write the test for the right behaviour, mark that it fails today, and list it for the person
  as a behaviour change that this fix makes on purpose.
- For duplicates, pin **each copy** separately. Their differences are exactly what merging can
  break.
- UI components: pin what callers pass and what users see and do (rendered output, keyboard use),
  in the project's component test setup if it has one. If it has none, say that the check will be
  by running the app and looking, and do that in step d.

Run the pins. They pass against the old code (except the marked bugs) before you go on. Don't
edit the code of the next finding until this one has been through steps c to f: changes made
several findings at a time can't be proven or undone one at a time.

### c. Read the documentation, then make the change

- **A library**: read the current documentation for the exact version first
  (`${CLAUDE_PLUGIN_ROOT}/skills/libraries/references/vetting.md`, section 5). APIs change between
  majors, and code written from memory compiles against a version that isn't the one installed.
  Re-run `vet.mjs` if the report is more than a few days old. Install with the project's own
  package manager (the one its lockfile belongs to), as a runtime or development dependency as
  appropriate, at the version vetted, which must run on the versions the project declares (the
  "requires" line of `vet.mjs`; `vet.mjs npm:<name>@<major>` shows an older line when the newest
  needs a newer runtime than the project's). Keep the manifest's formatting: the diff to it should
  be the added line, not a reformatted file.
- **A built-in or framework feature**: confirm it exists in the versions the project targets (its
  `engines`, browserslist, `requires-python`, deployment target), not just in the newest.
- **A deletion** (dead code): read `${CLAUDE_PLUGIN_ROOT}/skills/dead-code/references/dead-code.md`,
  "Deleting safely". Search once more for uses, including by string; delete the code together with
  its tests, imports, types, config entries and the dependencies only it used; then build, and run
  the whole baseline. There is nothing to pin: the proof is that everything else still works.
- **Pagination**: read `${CLAUDE_PLUGIN_ROOT}/skills/pagination/references/pagination.md`,
  "Applying a finding safely". Bound the query first, then the handler, then the UI, in the way
  the project already paginates; enforce a maximum page size on the server; keep every other
  consumer of the endpoint working.
- **Consistency**: read `${CLAUDE_PLUGIN_ROOT}/skills/consistency/references/consistency.md`,
  "Applying a finding safely". Bring each outlier to the house way through the shared component
  most places already use, without redesigning it; change wording in every language file; say
  what will behave differently for people used to the old way.
- **A merge**: put the single implementation where the finding said, starting from the most
  complete copy. Carry over every deliberate difference as a parameter or a variant; settle every
  accidental one the way the person answered, or the way the tests and callers show is right.
  Don't build a general-purpose abstraction with options nobody uses: the shared code does what
  its current callers need.
- **Replace at the call sites** and delete the old code, its now-pointless tests and any import or
  dependency that only it used. A leftover unused copy is a new duplicate. Don't leave a wrapper
  that only forwards to the library unless it earns its place (it holds project defaults that
  every caller needs, or it keeps a public API stable).
- **Stay inside the finding.** No drive-by refactors, renames or formatting of code the finding
  doesn't touch; they make the change harder to review and to undo.
- If the project keeps a list of its dependencies and why (a decisions file, a section of the
  README, an ADR folder), add the one line there: what was chosen, over what, and why.

### d. Prove it

Run the pins, then the whole baseline (tests, types, lint, build). Compare with step 2.

- A pin fails: the replacement behaves differently. Decide which it is. A difference no caller can
  reach, or an improvement the finding promised: adapt the pin and list it as a behaviour change.
  A difference a caller relies on: make the replacement match (an option of the library, a small
  adapter at the call site) or, if that defeats the point, **undo this finding** and report why.
  Never edit a pin just to make it pass.
- For anything a user sees, run the app and look, where the project can be run.
- New failures elsewhere are yours until shown otherwise.

### e. Have it reviewed

Give the change to a second agent that didn't write it (the session's subagent tool; without one,
re-read your own diff with this checklist as a separate step). Its brief: the finding, everything
this finding changed (`git status --short` for the list, `git diff` for tracked files, and the
full content of new files, including the new tests and the manifest change), the documentation
link, and this job: find what's wrong.

One reviewer per finding for anything of medium or high risk, or larger than a file or two. Small
low-risk findings can share one reviewer, up to about five at a time, so a long list doesn't start
a long line of agents.

- Does every former caller get the same results, including error cases and types?
- Is the library used the way its current documentation says, with nothing deprecated?
- Is anything of the old implementation left behind: a copy, an import, a dead test, a dependency?
- For a merge: did a difference between the copies get lost? Did unrelated callers get coupled?
- Did anything change that the finding didn't call for?
- Are the pins real tests of behaviour, or do they just restate the implementation?

Fix what it finds and run step d again. If it finds a problem you can't resolve, undo the finding.

### f. Note it and move on

Keep a running list: finding, what replaced it, files touched, lines removed and added,
dependencies added or removed, behaviour changes, test results. If the finding came from a report,
mark it there once it is applied and reviewed, not before, with its record under its title:

```
Applied <date>. Pinned by: test/csv.test.ts "keeps a quoted comma", "empty file" (+3 more)
                | No pin: pure deletion, nothing reaches it.
Checks: 96 of 96 tests, types, lint, build. Reviewed: yes, 1 problem found and fixed.
```

or "Skipped: <reason>". For a fix with no report, keep the same record in your notes; the final
message gives it.

If they asked for commits, one commit per finding, in the project's own message style, with no
attribution lines unless the project uses them.

## 4. Undoing

Because each finding is separate, undoing one is restoring the files it touched and removing the
dependency it added (and the lockfile change). Only ever revert files you changed for that
finding; never `git checkout .`, `git reset --hard` or `git clean`, which would take the person's
own work with them.

## 5. Finish

- Run the full baseline one last time, on everything together.
- Remove anything you created along the way that isn't part of the result: temp folders, scratch
  scripts, the detector's output.
- Tell them, briefly, in this order, and keep the whole message short enough to read in a minute
  or two (the report has the detail): a two-sentence result; a table of what was applied, with
  how each was pinned; the
  behaviour changes (each one, with the input that now gives a different result); what was
  skipped and why, one line each; the checks (test results against the baseline, the runtime
  version used, what the reviewer found); anything that couldn't be verified. The changes are in
  the working tree, uncommitted, unless they asked otherwise.
- **One closing, not two.** When this fix follows an audit in the same piece of work
  (`/shipshape:audit and fix`), don't repeat the audit's summary and scorecard: the final message
  carries only the after-the-fix summary and scorecard, which already say what was found.
- Give a **summary to share**, saved over `.shipshape/summary.md` and shown in one code block ready to paste into Slack, an email or a pull
  request description: what was replaced and with what, what behaves differently now, what a
  reviewer should look at, and what is still open. Plain text, a short list, under about 150
  words, written for teammates who weren't here; the same style as the audits' summary in
  `${CLAUDE_PLUGIN_ROOT}/shared/report.md`. Update it after the browser check if that changed anything.
- Then the **scorecard** (`${CLAUDE_PLUGIN_ROOT}/shared/report.md`, "The scorecard"): the counted
  numbers of what was fixed, left and removed. Note the commit you started from in step 2 so the
  line counts can be taken from git. Show it again, updated, after the browser check.
- Then make the offer in `${CLAUDE_PLUGIN_ROOT}/shared/real-app.md`: to run the app locally and go
  through the affected screens in Chrome, fixing anything found. Read that file before offering,
  and follow it if they accept. It comes last, as one question.
