---
name: duplicates
description: Audit a project (or a folder, a branch's changes) for logic, rules, components, queries, constants and styles that are written more than once and should live in one place, from exact copies to the same idea implemented twice in different ways. Says where the single home should be and where copies have already drifted apart; every finding is challenged by a second agent before it is reported. Changes no code; ends with a ranked report, a summary to share with the team and a scorecard. Use when someone asks to find duplicated, repeated or copy-pasted code, things to consolidate, extract or share, "the same thing in two places", parallel implementations, or to DRY up a codebase.
argument-hint: "[optional: a folder or file, \"changes\" for this branch's changes, or a focus such as \"validation\" or \"components\"]"
---

# Find what is written more than once

The request: $ARGUMENTS

Logic written twice drifts: one copy gets the fix, the other doesn't, and the product behaves
differently in two places. This audit finds repetition that matters, says where the single home
should be, and shows where the copies have already come apart.

It runs the way every shipshape audit runs: **read `${CLAUDE_PLUGIN_ROOT}/shared/audit.md` now and
follow it** (the bar for a finding, scope, the project profile, the challenge by a second agent,
the report, the summary to share, the scorecard). This file is step 3 of that procedure.

Hand-rolled code a library should replace and unused code are other audits
(`/shipshape:libraries`, `/shipshape:dead-code`). When two copies are both hand-rolled versions of
something a library does, say so in the finding ("better replaced than merged: run
`/shipshape:libraries`") rather than proposing a merge that will be thrown away.

## What to look for

`references/duplicates.md` has the whole method: read it now. In short, duplication comes in four
depths, and the fourth matters most:

1. **Copies**, 2. **renamed copies** and 3. **same-shaped functions**: found with the detector.

   ```bash
   OUT="$(mktemp -d)"
   npx -y jscpd@5 <paths> --reporters json --output "$OUT" \
     --ignore-identifiers --similarity --min-tokens 50
   ```

   On a small project (under about 40 files) run it again with `--min-tokens 30`. Its output is a
   list of places to look, not the findings: open each pair. Delete `$OUT` when done.

4. **The same idea written twice in different ways**: found by reading, one kind of thing at a
   time, asking "how many ways does this project do this?": validation rules, permission checks,
   calculations, queries and pagination, calls to outside services, components, styles, constants,
   types, error handling, and whole parallel implementations (two date helper files, two HTTP
   wrappers, two libraries installed for one job).

## The one test

Two pieces of code are the same thing when **a change to one would have to be made to the other**.
If the tax rate, the password policy or the card's layout changed tomorrow, would both have to
change? Then it's a finding. If they merely look alike today but belong to features that will
evolve separately, merging them couples things that aren't related: not a finding.
`references/duplicates.md` lists the other things that aren't findings (tests, generated code, two
or three similar lines, copies across a boundary that can't share code).

## For each finding

- **Every place**, with lines.
- **The single home**, in the project's own layout, and which copy becomes the base (the most
  complete and best tested).
- **The drift**: compare the copies line by line and list each difference, saying whether it looks
  deliberate or like a fix that reached only one copy. Give an input that the copies treat
  differently when there is one; run it if that's cheap. When it isn't clear which behaviour is
  right, that is the finding's open question, never a guess.

## The team, on a larger project

Sized by `${CLAUDE_PLUGIN_ROOT}/shared/checking.md`. One finder runs the detector and opens every
pair. The others read by kind: one for **rules and data** (validation, permissions, calculations,
queries, outside calls, constants, types), one for **UI** where the project has it (components,
styles, layout, loading and error handling). On a large project, split by area instead, and have
one finder look only *across* areas, where nobody working inside one area would notice the twin.

## The report

`.shipshape/duplicates.md`, findings `D1`, `D2`, …, in the format of
`${CLAUDE_PLUGIN_ROOT}/shared/report.md`.
