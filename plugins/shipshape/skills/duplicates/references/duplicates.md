# Finding duplicated logic

Duplication comes in four depths. A tool finds the first three quickly; the fourth, which matters
most, needs reading.

| Depth | What it looks like | Found by |
| --- | --- | --- |
| Copy | The same lines in two places | the detector |
| Renamed copy | The same code with other variable names or literals | the detector, `--ignore-identifiers` |
| Same shape | Functions with the same structure and calls, edited in places | the detector, `--similarity` |
| Same idea | One rule or feature written twice in different ways | reading |

## The detector

[jscpd](https://github.com/kucherenko/jscpd) (MIT) reads over 200 languages and needs nothing
installed but Node; `npx` fetches it once (a few MB).

```bash
OUT="$(mktemp -d)"
npx -y jscpd@5 <paths> --reporters json --output "$OUT" \
  --ignore-identifiers --similarity --min-tokens 50
```

- The result is `$OUT/jscpd-report.json`: a list of clones, each with both files, the line ranges
  and the kind. Read it with a short `node -e` or `jq` summary (pairs sorted by size) rather than
  printing the whole file. Delete `$OUT` when the report is written.
- It respects `.gitignore`. Add `--ignore "**/migrations/**,**/*.generated.*,**/__snapshots__/**"`
  and the like for generated code that is committed.
- A frontend and backend in different languages: add `--cross-formats "javascript,typescript"` for
  JS and TS; rules repeated across unrelated languages (PHP and TypeScript) are found by reading.
- Too noisy: raise `--min-tokens` to 70–100. Too quiet on a small project: lower it to 30.
- Leave `--semantic` off unless the person asks for it: it downloads a 548 MB model first.
- No Node, or `npx` can't reach the registry: skip the tool, say so in the report, and rely on
  reading and on `rg` for repeated literals, regexes and function names.

The detector's output is a list of places to look, not the findings. Open each pair and decide.

## What reading finds

Go through the project by *kind of thing* and ask, for each kind, "how many ways does this project
do it?" The answer should be one.

- **Rules**: the same validation (email, password strength, a phone format, a price limit) in a
  form, an API handler and a model. The same permission check written out in several handlers.
  The same calculation (totals, tax, discounts) on the server and again in the UI.
- **Data access**: the same query, filter or pagination logic in several endpoints. Several
  functions that fetch the same thing with small differences.
- **Calls to the outside**: several places building the same request by hand, each with its own
  headers, error handling and retry. One client should own that.
- **Components**: two buttons, two modals, two table components, two form fields that differ by a
  colour or a label. Card or list-item markup pasted into each page. Layout and spacing repeated
  instead of one layout component.
- **Styles**: the same long class string or style block in many files where the project has, or
  should have, a component or a variant.
- **Constants and config**: the same magic number, URL, regex, status list, error message or
  breakpoint in several files. Types or enums declared twice (often once per side of an API).
- **Error handling and plumbing**: the same try/catch-log-rethrow, the same response envelope, the
  same loading and error state handling around every call.
- **Parallel implementations**: two date helpers files, two HTTP wrappers, two ways to show a
  toast, usually from different sessions or different people. Also two libraries installed for one
  job (two date libraries, two HTTP clients, two form libraries): report it, and name which one
  the project should keep based on how much each is used.
- **Dead twins**: a function that duplicates another and has no callers. That is a deletion, the
  cheapest finding of all; confirm with a search for callers, including dynamic ones (strings,
  routes, DI containers, templates).

Useful searches while reading: function names that differ by a suffix (`formatDate`,
`formatDate2`, `formatDateNew`, `fmtDate`), the same string literal or regex in several files
(`rg -n --no-heading -o '<literal>' | sort | uniq -c`), files with near-identical names in
different folders.

## Telling real duplication from coincidence

Two pieces of code are the same thing when **a change to one would have to be made to the other**.
That is the whole test. Ask it for each pair:

- If the rule changed tomorrow (the tax rate, the password policy, the card's layout), would both
  have to change? Then they are one thing written twice: a finding.
- Do they merely look alike today, but belong to different features that will evolve separately
  (two forms with similar fields, two endpoints with the same three-line shape)? Merging them
  couples things that aren't related, and the shared function soon grows flags to tell its callers
  apart. Not a finding.

Also not findings:

- Repetition in tests. Tests are clearer repeated; only mention large repeated setup, as a low one.
- Generated code, migrations, snapshots, vendored code, scaffolding the framework expects in each
  file (imports, route declarations, boilerplate a generator wrote).
- Two or three similar lines. The cure costs more than the disease.
- Copies on two sides of a boundary that can't share code (two services in different languages, a
  mobile app and a server). Report these differently: the fix is a shared schema, generated types
  or a contract test, not a shared function. Say so.

## For each duplicate, say where it should live

A finding names the single home, not just the copies:

- If one copy is already in a shared place, the others should call it.
- Otherwise name the place by the project's own layout (its existing `utils`, component or domain
  folder), and which copy becomes the base: the most complete and best tested one.
- **When the copies have drifted, list the differences**, and say for each whether it looks
  deliberate or like a fix that reached only one copy. A drifted copy is the proof that the
  duplication is costing something, and it is where merging goes wrong if nobody looks. Don't
  guess which behaviour is right when it isn't clear: put it as a question in the finding.
