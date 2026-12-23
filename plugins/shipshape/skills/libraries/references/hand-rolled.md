# Finding hand-rolled code

Hand-rolled code is code that solves a problem that isn't this product's own. The product's own
problem is its business rules: how an order is priced, who may see an invoice. Everything else
(how a date is formatted, how a request is retried, how a CSV line is split) is somebody else's
solved problem, and the question is only whether the solution is worth bringing in.

## Where it hides

- Folders and files named `utils`, `helpers`, `lib`, `common`, `shared`, `core`, `support`, `misc`.
- Functions whose names describe a general operation, not the product: `formatDate`, `deepClone`,
  `debounce`, `slugify`, `parseCsv`, `retry`, `isValidEmail`, `chunk`, `groupBy`, `uuid`, `sleep`,
  `hashPassword`, `parseQuery`, `toTitleCase`, `humanFileSize`.
- Long regular expressions. A regex over a line long is usually a parser or a validator in disguise.
- Character-by-character loops, manual index arithmetic, `split` followed by more `split`.
- Arithmetic on timestamps (`* 86400000`, `/ 3600`), month or weekday tables.
- Classes that wrap a primitive the platform already has: an event emitter, a cache with expiry,
  a queue, a pub/sub, a state machine, a router, a logger, a DI container.
- UI built from `div`s that re-creates a widget: modal, dropdown, combobox, date picker, tabs,
  tooltip, toast, virtual list, drag and drop, data table with sorting. These almost always miss
  keyboard use, focus handling and screen readers.
- Files with a comment like "simple implementation of…", "basic version", "TODO: handle…".

Searching helps find the places to read, but a match is a place to look, not a finding:

```bash
rg -n --glob '!**/{node_modules,vendor,dist,build,.git}/**' \
  -e 'function (format|parse|validate|slugify|debounce|throttle|deepClone|retry|uuid|hash|encrypt|sanitize|escape)\w*' \
  -e 'Math\.random\(\)' -e '86400|3600000' -e 'new RegExp\(|/\^.{60,}\$/' <paths>
```

## What kinds of code, and what usually replaces them

The right-hand column names where to look, never what to recommend: the actual choice comes from
the ladder in SKILL.md and from vetting, for this project's language and versions.

| Kind of code | Look first at |
| --- | --- |
| Dates, time zones, durations, relative time, calendars | the platform's date and `Intl` APIs, the framework's date layer, then a date library |
| Money, number and unit formatting, plurals, i18n | the platform's locale APIs, the framework's i18n |
| Validation of input, forms, env vars, API payloads | the framework's validator, a schema library already installed |
| Parsing: CSV, JSON variants, YAML, XML, HTML, Markdown, URLs, query strings, dates, CLI args, semver, cron | the standard library, then a parser for that format. Hand parsers fail on quoting and escaping |
| HTTP: retries, backoff, timeouts, rate limits, pagination, caching | the HTTP client's own options, a retry or data-fetching library |
| Auth: password hashing, tokens, sessions, OAuth, signatures, CSRF | the framework's auth. **Always a finding when hand-rolled** |
| Crypto, random IDs, tokens | the platform's crypto API. `Math.random()` or `rand()` for anything secret or unique is a security finding |
| Escaping and sanitising: HTML, SQL, shell, paths | the framework's templating and query builder. String-built SQL or HTML is a security finding |
| Collections: deep clone, deep equal, deep merge, group, chunk, unique, sort by | the language itself in a recent version, then a utility library |
| Async: debounce, throttle, queues, concurrency limits, cancellation, polling | the framework's primitives, a small focused library |
| State machines, schedulers, job queues, caches, event buses | the framework's queue and cache, then a library |
| Files: paths, globbing, temp files, watching, archives, MIME types, uploads | the standard library first |
| Strings: slugs, case conversion, truncation, diffing, fuzzy search, templating | the framework's string helpers |
| UI widgets (modal, combobox, date picker, table, toast, virtual list, drag and drop) | the component library the project already uses, then a headless accessible one |
| Device, browser, OS or feature detection | feature detection in the platform, then a maintained detector |
| Logging, config loading, feature flags, CLI scaffolding | the framework, then a library |
| Data access: query building, migrations, pagination, soft deletes | the ORM or query builder already in the project |

## Judging one candidate

Read the function and its callers, then answer:

- **What does it get wrong?** Try the inputs a library's test suite would: empty, very large,
  Unicode, a quoted comma, a leap day, daylight saving, a negative number, a time zone, concurrent
  calls. A concrete failing input ("`parseCsv('a,"b,c"')` returns three fields") is the strongest
  evidence a finding can have. If you can run the code cheaply to confirm, do; say whether you ran
  it or read it.
- **Who calls it, and with what?** If the only caller passes values the code handles correctly and
  always will, the risk is theoretical; say so and rank it low.
- **How much code goes away?** Lines removed, and tests that only existed to test it.
- **Why is it custom?** Read the comments, the tests' names, and `git log -L` or `git blame` for
  the lines. "Matches the legacy slugs", "the library was 40 KB", "works around a bug in X" are
  reasons. If the reason still holds, keep the code; if it may be stale, ask.

## What is not a finding

- **Small and right.** A clamp, a three-line helper, a one-off format string. A dependency costs
  more than it saves, and "use lodash for this" is the finding that loses the reader's trust.
- **The product's own rules**, however general they look. A price rounding rule is the business,
  not a utility.
- **Custom on purpose**, with a reason that still holds.
- **A thin wrapper around a library.** That is the library in use, in one place: good.
- **Where the only replacement is abandoned, wrongly licensed, or far bigger than the job.**
  Say so under "Checked and kept" so nobody proposes it again.
- **Performance-critical paths** written by hand for speed, when a measurement or a comment backs it.
- **Tests, scripts and one-off tooling**, unless the request asks.
