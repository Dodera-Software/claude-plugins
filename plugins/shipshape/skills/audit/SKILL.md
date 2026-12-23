---
name: audit
description: The full shipshape workflow for a project, a feature or a branch: runs the libraries, duplicates, pagination, consistency and dead-code audits in the right order with one team of agents and one challenge of every finding, and produces one ranked report, a summary to share with the team and a scorecard; then, if asked, applies the fixes one at a time, tested and reviewed, and offers to check the real app in the browser. Use when someone asks for a full clean-up or code-quality pass, to make a codebase or a new feature professional, maintainable and ready to hand over, to review what an agent built, or "run everything".
argument-hint: "[optional: a folder, \"changes\" for this branch's changes, and \"and fix\" to apply the findings afterwards]"
---

# The full workflow

The request: $ARGUMENTS

Five audits, each with one job, run as one piece of work:

1. **Libraries**: code written from scratch that a library, the platform or the framework does
   better. `${CLAUDE_PLUGIN_ROOT}/skills/libraries/SKILL.md`
2. **Duplicates**: logic, rules and components written more than once.
   `${CLAUDE_PLUGIN_ROOT}/skills/duplicates/SKILL.md`
3. **Pagination**: lists, tables, dropdowns and endpoints that load everything.
   `${CLAUDE_PLUGIN_ROOT}/skills/pagination/SKILL.md`
4. **Consistency**: the same thing done in different ways in the interface.
   `${CLAUDE_PLUGIN_ROOT}/skills/consistency/SKILL.md` (left out, with a line saying so, when the
   project has no user interface)
5. **Dead code**: code nothing uses. `${CLAUDE_PLUGIN_ROOT}/skills/dead-code/SKILL.md`

The order is the order the fixes should happen in, and it shapes the report: there is no point
merging two copies of something a library will replace, pagination should build on the one shared
helper the merge leaves, and all of them leave new dead code behind.

Read `${CLAUDE_PLUGIN_ROOT}/shared/audit.md` now: the common procedure (the bar for a finding,
scope, the project profile, the challenge, the report). Then read each of the five skill files
above for what its audit looks for. You run all five; the steps below say how they combine.

## 1. Scope and profile, once

One scope and one project profile for all the audits, as `shared/audit.md` describes. Note
whether the request asks to apply fixes too ("and fix", "clean it up", "make it professional")
or only to report.

## 2. One team

Don't run the audits one after another with a team each: they read the same files. Size one
team by the table in `${CLAUDE_PLUGIN_ROOT}/shared/checking.md`, with these finders:

- **Small project (under about 40 source files)**: read it yourself, once, with all the audits
  in mind, running the duplicate detector and the project's own unused warnings. One sceptic.
- **Medium (40–400)**: five finders side by side, one per audit, each briefed with its own
  reference files; one or two researchers for the libraries; one sceptic.
- **Large (over 400)**: finders per area of the project, each looking for all the kinds in its
  area, plus one finder that looks only across areas (duplicates between areas, code one area
  exports and no other uses); up to three researchers; two sceptics.

At most 12 agents without asking. Say what you're starting.

## 3. Cross-check before the challenge

Put the candidate lists side by side and settle the overlaps, because the same code often
shows up in more than one:

- **Hand-rolled and duplicated** (two home-made retry loops): one libraries finding that names
  every copy. Not also a duplicates finding.
- **Duplicated and one copy unused**: a dead-code finding for the unused copy. No merge needed.
- **Hand-rolled and unused**: dead code. Don't recommend a library for something nothing calls.
- **A declared dependency nothing imports** that a libraries finding wants to start using: say so
  in that finding ("already declared, not yet used") and leave it out of dead code.
- **An unbounded list in code nothing uses**: dead code. Don't paginate what will be deleted.
- **Pagination written by hand or copied between endpoints**: the pagination finding says how the
  list should be bounded; the libraries or duplicates finding it depends on says with what.
- **Two components doing one job that also behave differently**: the duplicates finding merges
  them; the consistency finding says which behaviour the merged one keeps (the house way) and
  depends on it. A pagination style that differs between lists is a consistency finding.
- **A fix that will create dead code** (the helper only the replaced function used): list it in
  that finding's "what changes", so the fix removes it too.

Then every remaining candidate goes to the sceptic, as in `shared/checking.md`.

## 4. One report

`.shipshape/report.md`, in the format of `${CLAUDE_PLUGIN_ROOT}/shared/report.md`, with all
findings in one list ranked by value, keeping their ids by kind (`L`, `D`, `P`, `C`, `X`) and their
"depends on" lines. The top of the report gives the count per audit. Then the summary to share
(`.shipshape/summary.md`) and, in the chat, the summary and the scorecard with its per-audit
numbers.

If the request also asked to fix, keep this message to a few lines (the counts, anything urgent,
the questions you need answered) and go on to step 5: the summary and scorecard come once, at the
very end, for the whole piece of work.

If the request was only to report, stop here, and say what comes next:
"`/shipshape:fix safe` applies the low-risk ones; `/shipshape:fix all` everything, asking you the open
questions first."

## 5. Fix, when asked

If the request included applying the findings, or they say yes now, follow
`${CLAUDE_PLUGIN_ROOT}/skills/fix/SKILL.md` for the findings they choose, in its order: security,
then libraries, then duplicates, then pagination, then consistency, then dead code. Ask the open questions together first and wait for the answers, as that skill says.

After the libraries, duplicates, pagination and consistency fixes, **look for dead code once more** in the files that were
touched (the old helpers, imports, tests and dependencies the changes orphaned) before the final
checks. A clean-up that leaves its own leftovers isn't finished.

`fix` ends with the summary to share, the scorecard for the whole piece of work (found, fixed,
left, lines removed, copies merged, lists paginated, screens made consistent, libraries added and removed, tests added) and the offer to
check the real app in the browser.
