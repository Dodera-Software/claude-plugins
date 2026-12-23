---
name: consistency
description: Audit a project's user interface for the same thing being done in different ways: confirmations, dialogs, forms and their validation, saving, feedback messages, loading and empty states, row actions, navigation, wording and formats that work one way on one screen and another way elsewhere. Finds the way the product does each thing most of the time and reports the screens that differ, so people learn one way and can rely on it. Every finding is challenged by a second agent before it is reported. Changes no code; ends with a ranked report, a summary to share with the team and a scorecard. Use when someone asks to check UI or UX consistency, whether dialogs, forms, buttons or flows behave the same everywhere, "we do this differently in different places", to unify patterns or wording, or to make a frontend feel like one product.
argument-hint: "[optional: a folder or area, \"changes\" for this branch's changes, or a focus such as \"dialogs\" or \"forms\"]"
---

# Find where the product does the same thing in different ways

The request: $ARGUMENTS

People learn a product by repetition: delete asks first, Escape closes, Save is on the right,
errors appear under the field. Every screen that does it differently makes them stop and think,
and the dangerous ones teach the wrong habit: someone used to a confirmation loses data on the one
screen that deletes at once. This audit finds each thing the product does in more than one way,
names the way it does it most of the time, and lists the screens that differ.

It is about **consistency, not taste**. It does not propose a better design; it holds the product
to its own way of doing things. Where the product has no settled way, that is a question for the
owner, not a recommendation.

It runs the way every shipshape audit runs: **read `${CLAUDE_PLUGIN_ROOT}/shared/audit.md` now and
follow it** (the bar for a finding, scope, the project profile, the challenge by a second agent,
the report, the summary to share, the scorecard). This file is step 3 of that procedure.

If the project has no user interface, say so in a line and stop. For the project profile, also
note the product's **stated rules**, if any: a design system or component library, a style guide,
UI rules in `CLAUDE.md` or the docs. A stated rule beats a majority.

## How

`references/consistency.md` has the method and the list of things to compare: read it now. In short:

1. **Take an inventory.** List the screens, and for each kind of interaction (confirming,
   dialogs, forms, saving, feedback, loading, lists, navigation, wording) every place it occurs,
   with file and line and how it behaves there.
2. **Find the house way** for each kind: the stated rule if there is one, otherwise what most
   places do. Count them; the count is the evidence.
3. **List the outliers**: the places that do it differently, and what a person experiences there.
4. **Look for the reason.** A difference with a purpose (a stronger confirmation for something
   that can't be undone) is not an inconsistency.
5. **Look at the real thing when you can.** If the app runs locally and a browser is available in
   this session, open the outliers and one example of the house way and confirm what the code
   suggests; say in each finding whether you looked or read. Start and stop only what you
   started, never against production data.

## For each finding

- **The house way**, in a sentence, with how many places follow it and two or three examples
  (`file:line`), or the stated rule and where it is written.
- **Every outlier**, with `file:line` and what happens there instead.
- **What it costs the person**: the wrong habit it teaches, the hesitation, the lost work.
- **What to do**: bring the outliers to the house way, through the shared component or helper
  that already carries it, so the behaviour is kept by code and not by memory. If nothing shared
  exists, say what should (that part is a `/shipshape:duplicates` matter; note it).
- **One finding per kind of interaction**, listing every outlier. When one screen is the outlier
  in several ways that one change would fix (a form that validates, saves and reports unlike the
  others), report that screen once and list the ways.
- **No house way** (two ways used about equally, no rule): not a finding with a fix but a finding
  with an open question, "which should be the standard?", listing both ways and where each is
  used. Never pick one by preference.

## The team, on a larger project

Sized by `${CLAUDE_PLUGIN_ROOT}/shared/checking.md`. Split the finders by kind of interaction,
because each has to see **every** screen to count: one for **dialogs, confirmations and
feedback**; one for **forms, saving and create/edit/delete flows**; one for **lists, navigation,
wording and formats**. The sceptic re-counts: it opens the instances itself, checks that the
claimed house way really is the majority, and looks for the reason an outlier differs.

## The report

`.shipshape/consistency.md`, findings `C1`, `C2`, …, in the format of
`${CLAUDE_PLUGIN_ROOT}/shared/report.md`. Kind is "Make consistent". In "Where", list the
outliers; put the house way and its count in "What it does"; "What to do" names the house way
and the shared component that carries it.
