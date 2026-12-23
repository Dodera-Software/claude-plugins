# Finding unbounded lists

## Where collections are shown or returned

**In the UI.** Anything whose length comes from data:

- Tables and data grids, lists, card grids, galleries, feeds, timelines, activity logs.
- Comment threads, chat histories, notification panels and their badges.
- Search results, and filter panels listing every value of something.
- **Dropdowns, selects, autocompletes, multi-selects, tag pickers** fed from the database ("choose
  a customer"). These are the ones most often missed: nobody thinks of a select as a list until
  it has 30,000 options.
- Nested collections: the items of an order, the members of a team, the files of a project, the
  children of a tree node, each inside a row of an outer list.
- Charts and maps plotting one mark per record.
- Mobile and desktop lists, where an unbounded fetch also costs memory and battery.

**On the server.** Anything that returns or walks a collection:

- Endpoints that return an array: list endpoints, search, "get all", relations returned inside
  another resource (a user with all of their orders).
- GraphQL fields that return lists without a connection or a limit.
- Exports, reports, sitemaps, feeds, "download all".
- Jobs, commands and scripts that load a whole table to loop over it.
- Bulk actions ("select all", "delete all", "email everyone").
- Server-rendered pages and templates that loop over a query's full result.

Finding them: read the routes and the pages first, since each list has a place in one of them.
Searching helps find places to read; a match is a place to look, never a finding:

```bash
# rendering a collection
rg -n --glob '!**/{node_modules,vendor,dist,build,.git}/**' \
  -e '\.map\(' -e 'v-for=' -e '@foreach' -e '\{#each' -e '\*ngFor|@for \(' -e 'ForEach\(' -e '<(table|ul|ol|select)\b' <ui paths>
# fetching everything
rg -n --glob '!**/{node_modules,vendor,dist,build,.git}/**' \
  -e '::all\(\)|->get\(\)' -e '\.objects\.all\(\)' -e 'findAll\(|findMany\(|find\(\{?\}?\)' \
  -e '\.all\b|\.to_a\b' -e '(?i)select .* from' -e 'getAll|fetchAll|listAll' <server paths>
```

## Tracing to the source

For each collection, follow the chain to the end and note file and line at each step:

1. **Where it's rendered.** Does the component show everything it is given?
2. **Where the data comes from.** The request, loader, store or prop. Does the request ask for a
   page, a limit, a cursor, a search term?
3. **The handler.** Does it accept those parameters, and does it apply them, or ignore them?
4. **The query.** Is there a limit in the query that runs, including limits applied elsewhere: a
   base repository, a global scope, a default pagination class in the framework's settings, a
   resource or serializer, an API gateway? Check before calling a query unbounded.

A collection is bounded only when the query is. These are **not** bounds:

- **Paging in the browser** over a full fetch (`items.slice(page * size, …)`). The page looks
  paginated; the request still carries every row. Acceptable only when the set is small by nature.
- **Virtual scrolling** over a full fetch. It solves rendering, not loading.
- **A limit the client sends and the server trusts** (`?perPage=100000`).
- **A filter that usually narrows things** ("only this month's") but has no limit of its own.
- **A limit on the outer list only**, when each row loads an unbounded inner list.

## How it grows

The question that decides whether it's a finding: **what adds items, and is there a ceiling?**

| Growth | Examples | Verdict |
| --- | --- | --- |
| Fixed, or bounded by nature | countries, currencies, roles, plan tiers, days of the week, an enum | not a finding |
| Bounded by a rule the code enforces | "at most 5 addresses per user", checked on write | not a finding; cite the rule |
| Grows with use of the product | orders, users, customers, messages, comments, notifications, files, log and audit entries, events, invoices | a finding |
| Grows slowly, by administration | categories, tags, team members, locations, products of a small shop | judge by the largest customer the product is meant for; a question when you can't tell |
| Grows with time, forever | anything with a timestamp and no retention | a finding, and usually the worst |

Say the reasoning in the finding ("one row per order; a shop with 50 orders a day has 18,000 in a
year"). Don't invent numbers about this product's customers; describe what adds rows.

Rank by what breaks first: lists that grow forever and load on a main screen; endpoints that load
related collections for every row; dropdowns; then lists on rarely visited pages.

## Ways to bound a list

Choose by what the list is for, using the project's existing way wherever it has one:

- **Pages** (page number and size): for tables people jump around in, and where a total is
  wanted. Simple; gets slow on very deep pages of very large tables.
- **A cursor** (after this id or timestamp): for feeds, logs, chat, infinite scroll, very large
  tables, and data that changes while people page through it. No jumping to page 40; no skipped
  or repeated rows when items are added.
- **Load more / infinite scroll**: the same cursor underneath, for reading down a stream.
- **Search as you type**, for dropdowns and pickers: the server returns the first few matches for
  the typed text, never the whole table. The currently selected item is loaded by id.
- **A deliberate hard limit**: "the latest 50", "the top 10", with the UI saying so and a link to
  the full, paginated list. Right for widgets and summaries.
- **Chunks or a stream**, for exports and jobs: walk the table in batches or by cursor and write
  the output as you go, never the whole table in memory.
- **Virtual scrolling**, in addition to one of the above when a page of results is itself long.

The ladder applies as in every shipshape audit: the project's own paginator, helper and table
component first; then the framework's paginator and the data or table library already declared;
only then a new library, vetted (`${CLAUDE_PLUGIN_ROOT}/skills/libraries/references/vetting.md`).
One way of paginating across the project: the same parameter names, the same response shape, the
same component.

## Checking pagination that exists

Pagination that is there can still be unbounded or wrong. For each paginated list:

- **A maximum page size enforced by the server**, whatever the client asks for. Without it,
  `?perPage=1000000` is an unbounded list with extra steps.
- **Nonsense input handled**: zero, negative, non-numeric, a page past the end.
- **A stable order.** Paging needs a total order: sort by the chosen column *and then* a unique
  one (the id). Without it, rows repeat or go missing between pages, most visibly when many rows
  share a timestamp.
- **Filters, search and sort applied by the server before paging**, not to the page the browser
  happens to hold. Sorting or searching only the visible 20 rows looks right in development and
  is wrong in production.
- **The count.** A total over a huge table on every request can cost more than the page itself;
  note it where the table is large and the total isn't needed.
- **Related data for the page**, loaded for the rows on it in one go, not one query per row and
  not the whole related table.
- **In the UI**: back to the first page when a filter changes; an empty state; a loading state;
  the last page after its last item is deleted; the page kept in the URL so a link and the back
  button work; "select all" that says whether it means this page or everything.
- **Every consumer pages.** An endpoint that paginates while one of its callers assumes it gets
  everything now shows that caller only the first page, silently.

## What is not a finding

- Collections bounded by nature or by an enforced rule.
- A list already limited at its source ("latest 5" with the limit in the query).
- Browser-side paging over a set that is small by nature.
- Fixtures, seed data, tests, stories and documentation examples.
- A one-off script someone runs by hand on a small table (worth a line under "Also noticed" if
  the table is not small).
- Exports whose purpose is everything, when they already stream or chunk.

## Applying a finding safely

For `/shipshape:fix`, and worth stating in each finding's "what changes for callers":

- **Bound the source first, then the UI.** A paginator in the UI over an unbounded endpoint fixes
  nothing; a bounded endpoint with an old UI shows one page and hides the rest.
- **Don't break the other consumers.** Changing an array response into a paged object breaks
  every caller that isn't updated in the same change: other pages, a mobile app already in
  people's hands, integrations. Update them all together, or keep the old shape working (a new
  endpoint or version, or paging only when the parameters are present, with a hard cap either
  way). If a consumer is outside this repository, that is an open question for the owner.
- **Pin first**: the order of results, the fields of each item, filtering and search, what an
  empty result looks like. Then pin the new edges: the maximum size, a page past the end.
- **Check it with real volume.** A list with 20 rows proves nothing. In the local database only,
  create enough records to fill several pages (a factory, a seeder, a loop), look at the first,
  a middle and the last page, filter and sort, then remove the records you created.
