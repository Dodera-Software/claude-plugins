---
name: pagination
description: Audit a project (or a folder, a branch's changes) for lists that can grow without limit: every table, list, grid, feed, dropdown and autocomplete in the UI, and every endpoint and query behind them, traced to the data source to see whether anything bounds it (pagination, a cursor, load-more, a server-side search, a hard limit). Also checks that pagination which exists is sound (a maximum page size, stable ordering, filters applied before paging). Every finding is challenged by a second agent before it is reported. Changes no code; ends with a ranked report, a summary to share with the team and a scorecard. Use when someone asks to check pagination, lists or tables that show everything, pages that get slow or break with a lot of data, unbounded queries or endpoints that return all rows, "what happens with 10,000 items", or to make a UI ready for real data.
argument-hint: "[optional: a folder or file, \"changes\" for this branch's changes, or a focus such as \"admin tables\" or \"the API\"]"
---

# Find lists that can grow without limit

The request: $ARGUMENTS

A list looks fine with the twenty rows of a development database. With twenty thousand, the page
takes a minute to load, the browser stalls, the dropdown can't be scrolled, the request times out
or the server runs out of memory. Nothing in the code changed; the data grew. This audit finds
every place where a collection is shown or returned and nothing limits how much of it.

It runs the way every shipshape audit runs: **read `${CLAUDE_PLUGIN_ROOT}/shared/audit.md` now and
follow it** (the bar for a finding, scope, the project profile, the challenge by a second agent,
the report, the summary to share, the scorecard). This file is step 3 of that procedure.

For the project profile, also note **how the project paginates today**, if it does: its paginator
or table component, its helper, the query parameters and the shape of a paged response. The right
fix is almost always "do it the way this project already does it".

## What to look for

`references/pagination.md` has the method: read it now. In short:

1. **List every place a collection is shown or returned**: tables, lists, grids, card collections,
   feeds, comment threads, notification panels, search results, dropdowns and autocompletes, and
   on the server every endpoint, export and job that returns or walks "all of" something.
2. **Trace each to its source**: the component, the request it makes, the handler, the query. A
   list is bounded only if it is bounded **where the data is fetched**. Paging or virtualising in
   the browser over a full fetch still loads everything.
3. **Ask how it grows.** Bounded by nature (countries, roles, plan tiers): not a finding. Grows
   with use of the product (orders, users, messages, logs, files): a finding. In between
   (categories, team members): judge by what a large customer would have, or ask.
4. **Check the pagination that exists**: a maximum page size the server enforces, a stable order,
   filters and search applied before paging, and what the UI does at the edges.

## For each finding

- **The whole chain**, with file and lines: where it is rendered, the request, the handler, the
  query (in the report's "Where"). The fix usually touches each.
- **Why it will grow**, in a sentence (in the report's "Why change it"): what adds rows, and
  roughly how fast for a real customer.
- **What to do**, walking the ladder (the project's own paginator, the framework's, a dependency
  already declared, only then something new), and which kind fits: pages, a cursor, load-more, a
  search-as-you-type for a dropdown, or a deliberate hard limit that the UI states.
- **An endpoint with several screens is one finding** that names every consumer, since they must
  change together.
- **An endpoint or list nothing in the repository uses** is a question first (is it called from
  outside?), with a line under "Also noticed" pointing to `/shipshape:dead-code`; don't design
  pagination for something that may be deleted.
- **When the fix relies on how a library behaves** (a paginator's options, whether a database
  driver streams), read its documentation as `/shipshape:libraries` does
  (`${CLAUDE_PLUGIN_ROOT}/skills/libraries/references/vetting.md`, section 5) and link it; if you
  can't, say the fix is not verified against the library.
- **What changes for callers**: a paged endpoint returns a different shape. Name every consumer
  you can find (other pages, a mobile app, an export, a public API client) and say how they keep
  working.

Hand-rolled pagination that a framework paginator should replace belongs to
`/shipshape:libraries`, and pagination logic copied between endpoints to `/shipshape:duplicates`;
note either in a line under "Also noticed".

## The team, on a larger project

Sized by `${CLAUDE_PLUGIN_ROOT}/shared/checking.md`. Split the finders by layer: one for the
**UI** (every rendered collection, traced to its request), one for the **server** (every endpoint,
query, export and job that returns or walks a collection), and one for **existing pagination**
(is what's there sound). The cross-check matters here: the UI finder's request and the server
finder's endpoint are often the same finding seen from two ends, and are reported once.

## The report

`.shipshape/pagination.md`, findings `P1`, `P2`, …, in the format of
`${CLAUDE_PLUGIN_ROOT}/shared/report.md`. Kind is "Paginate" (or "Fix pagination" for pagination
that exists and is unsound); "Replace with" says how it should be bounded.
