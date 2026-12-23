# shipshape

Makes a codebase professional, one job at a time. Each skill looks for one kind of problem, proves
it, and hands you a list your team can act on; then the fixes are applied one by one, tested and
reviewed.

| Skill | Its one job |
| --- | --- |
| `/shipshape:libraries` | Finds code written from scratch that a maintained library, the standard library, your framework or your own project already does better |
| `/shipshape:duplicates` | Finds logic, rules and components written more than once that should live in one place |
| `/shipshape:pagination` | Finds lists, tables, dropdowns and endpoints that load everything, with nothing limiting them as the data grows |
| `/shipshape:consistency` | Finds the same thing done in different ways in the interface: confirmations, dialogs, forms, feedback, wording |
| `/shipshape:dead-code` | Finds code nothing uses: functions, files, exports, dependencies, config, commented-out code |
| `/shipshape:audit` | Runs all five in the right order, as one piece of work with one report |
| `/shipshape:fix` | Applies findings, one at a time, tested and reviewed |
| `/shipshape:build` | Builds a new feature from what already exists, so the problems above aren't created |

It's for anyone whose project has a growing pile of home-made date helpers, CSV parsers, retry
loops, near-identical components, tables that show every row and leftovers, most of all when an AI agent wrote much of it.
Custom code for a solved problem has had one author and no users; a good library has had
thousands of both.

## What you can ask for

```
/shipshape:audit                    the whole project: one ranked report, nothing changed
/shipshape:audit changes            only what this branch changes, before you merge
/shipshape:audit and fix            the report, then the fixes

/shipshape:libraries src/billing    one audit, one folder
/shipshape:duplicates components    one audit, one kind of code
/shipshape:pagination admin tables
/shipshape:consistency dialogs
/shipshape:dead-code dependencies

/shipshape:fix                      shows the findings and asks which to apply
/shipshape:fix L1 D3 P2             those findings (L libraries, D duplicates, P pagination,
                                    C consistency, X dead code)
/shipshape:fix all                  every finding; asks you the open questions first
/shipshape:fix safe                 every low-risk finding with no open question
/shipshape:fix our CSV parser       something you name, without an audit first

/shipshape:build CSV export of orders with filters
```

You can also just ask ("is there anything here a library could do?", "find the duplicated
logic", "which lists have no pagination?", "do our dialogs all work the same way?", "what can we delete?", "don't write this from scratch"), and Claude picks the right one.

## What you get at the end

**A report** with file and line for every finding, what should replace it, the effort and the
risk, saved in your project's `.shipshape/` folder (kept out of git, locally).

**A summary to share**, ready to paste into Slack or an email: what needs doing, in order, in
plain words, with rough sizes and the decisions someone has to make.

```text
Code clean-up for orders-api: 8 things worth doing, 2 of them urgent.

Urgent
1. Generate password-reset tokens with the platform's secure random (`src/utils/id.js`):
   they are predictable today. (~1 hour)
2. …

Needs a decision
- Should failed card payments be retried? Today they are. (`src/http/retry.js`)

Full details with file and line numbers: .shipshape/report.md
```

**A scorecard** of counted numbers, after an audit and again after the fixes:

```text
Shipshape: orders-api
Fixed      12 of 15 findings       (4 of 5 libraries · 3 of 4 duplicates · 3 of 3 pagination · 2 of 3 dead code)
Left       2 waiting on your answer, 1 skipped (would change public URLs)
Code       −612 lines of custom code, +148 (net −464), 7 files deleted
Lists      3 unbounded lists now load a page at a time
Libraries  +3 added (csv-parse, csv-stringify, p-retry), −1 removed
Bugs       5 wrong behaviours corrected along the way
Pinned     12 of 14 by tests written first; 2 need none (pure deletions)
Tests      +31, all passing
```

**An offer to check the real app.** When the fixes are done and the tests pass, Claude asks
whether to run your app locally and go through the affected screens in Chrome, and fixes anything
it finds.

## How it works

**A new dependency is the last resort, not the first.** For every piece of custom code it asks, in
this order: does the project already have this? Does the language or platform? The framework? A
dependency you already have? Only then a new library, and sometimes the answer is to keep the
code: three correct lines beat a dependency.

**Agents find, another agent doubts.** On anything but a small project the work is split among
agents that each look for one thing. Then a separate agent, which raised none of the findings,
tries to prove each one wrong: it re-opens the lines, finds the callers, reproduces the failing
input, checks the replacement against your versions, searches for hidden uses of "unused" code and
looks for the reason code is custom. Only what survives is reported. Code that looks custom on
purpose becomes a question for you, not a finding.

**Libraries are checked live, not remembered.** For each candidate it looks up today's facts: the
latest version and when it came out, what it needs to run (so it doesn't recommend a release your
runtime can't use), how often it's released, the licence, known security advisories, how many
packages it drags in, how widely it's used; compares two or three candidates; and reads the
current documentation for the version it would install. Works for npm, PyPI, Cargo, Go, Maven,
NuGet, RubyGems, Packagist and anything on GitHub (Swift packages, C and C++).

**Duplicates at four depths.** Copies, renamed copies and same-shaped functions are found with
[jscpd](https://github.com/kucherenko/jscpd) in over 200 languages. The fourth depth, the same
rule or component written twice in different ways, is found by reading. It reports only copies
where a change to one would have to be made to the other, and lists where copies have drifted.

**Lists traced to their source.** Every table, list, grid, feed and dropdown is followed from the
screen to the request to the query, because a list is only bounded if it is bounded where the data
is fetched: paging in the browser over a full download doesn't count. It asks what makes each one
grow (countries don't; orders do), and checks the pagination you already have for a maximum page
size, a stable order and filters applied before paging.

**One way of doing each thing.** It lists every place the interface confirms, opens a dialog,
validates a form, saves, reports success or failure, loads and names things, finds the way your
product does each most of the time (or the rule you wrote down), and reports the screens that
differ, most urgently a delete that asks first in nine places and not in the tenth. It holds the
product to its own way; it doesn't redesign it, and where there is no settled way it asks you.

**Dead code, proven dead.** It starts from your compiler's and linter's own warnings and a
dead-code tool for your language, then rules out the hidden uses that make deleting dangerous:
names used as strings, code your framework loads by convention, config, templates, public API.

**Fixes that don't break things.** Each finding is applied on its own: the current behaviour is
pinned with tests first, the change is made from the library's current documentation, your whole
test suite runs against the baseline, and a second agent reviews it. Anything that can't be made
to behave the same is undone and reported. Every difference in behaviour is listed for you.
Each fix records the tests that pinned it, and the scorecard counts them. Findings that need a
decision wait for your answer: it asks them all in one round before it starts, and decides for you
only if you say so. Nothing is committed or pushed unless you ask.

## Install

In Claude Code:

```
/plugin install shipshape --marketplace Dodera-Software/claude-plugins
```

Confirm adding the marketplace, then choose **Install for you** to have it in every project. On
Claude Code older than v2.1.275, run `/plugin marketplace add Dodera-Software/claude-plugins`
first, then `/plugin install shipshape@dodera`.

**Stay up to date:** type `/plugin`, open **Marketplaces**, choose **dodera**, then **Enable
auto-update**. What's new in each version:
[releases](https://github.com/Dodera-Software/claude-plugins/releases).

**Where it works:** Claude Code (the terminal, the IDE extensions and the desktop app's Code tab)
on macOS, Windows and Linux, on projects in any language.

**You'll need** git, and [Node.js](https://nodejs.org) 18 or newer for the two helpers (the
library lookup and the duplicate detector; `npx` fetches the detector the first time, a few MB).
Without Node it still works, by reading and by web search, and says so in the report. The browser
check at the end uses Claude's Chrome extension or built-in browser if you have one connected.

**It uses agents.** On a small project an audit reads the code itself and starts one checker. On
a medium project it starts about five (readers, a researcher, a checker); never more than eight
in one audit, or twelve in the full workflow, without asking. So it uses more of your plan than an
ordinary question.

## If something goes wrong

| What you see | What to do |
| --- | --- |
| "Library findings are not verified online" | Claude couldn't reach the web. Connect and run the audit again, or treat those findings as suggestions to check. |
| "jscpd could not run" | Node or npm isn't available, or the registry was unreachable. Duplicates were found by reading only. Install Node from [nodejs.org](https://nodejs.org) and run it again. |
| A finding is wrong, or the code is custom on purpose | Tell Claude why; it records the reason under "Checked and kept" so it isn't raised again. Then [tell us](https://github.com/Dodera-Software/claude-plugins/issues/new/choose): a wrong finding is a bug in the rules. |
| A fix changed how something behaves | Every behaviour change is listed at the end of a fix. Say "undo finding L3" and it restores only the files that finding touched. |
| Too many findings | `/shipshape:fix safe` applies the low-risk ones; or ask for "only security and wrong-today findings". |
| No update shows up in `/plugin` | Type `/plugin marketplace update dodera`, then update shipshape from `/plugin` → Installed. |

Questions and ideas go in
[Discussions](https://github.com/Dodera-Software/claude-plugins/discussions).

## What leaves your computer

The names of the libraries and tools it looks up, sent to [deps.dev](https://deps.dev), the
package registries (npm, PyPI, Packagist and so on) and the sites it searches and reads for
documentation. Your code, your file names and your project's name are never put into a search or
a request. Claude reads your code the way it does in any session. The duplicate detector and any
dead-code tool run on your computer.

## Removing it

Type `/plugin uninstall shipshape@dodera`. Delete the `.shipshape` folder in any project where you
ran an audit.

## For developers

- **The rules** are plain Markdown. Shared by every skill, in `shared/`: `audit.md` (how an audit
  runs, the bar for a finding), `checking.md` (the team and the checker's list), `report.md` (the
  report, the summary to share, the scorecard), `real-app.md` (the browser check). Per skill, in
  its `references/`: `hand-rolled.md` and `vetting.md` (libraries), `duplicates.md`,
  `pagination.md`,
  `consistency.md`, `dead-code.md`.
- **Library facts by hand:**
  `node skills/libraries/scripts/vet.mjs npm:date-fns npm:p-retry@6 pypi:tenacity packagist:league/csv github:apple/swift-collections`
  (add `--json`). No dependencies; it reads the deps.dev API, the registries and the OpenSSF
  Scorecard.
- **Try it without installing:** clone `Dodera-Software/claude-plugins` and start Claude Code in
  your project with `claude --plugin-dir /path/to/claude-plugins/plugins/shipshape`.

## Licences

- This plugin: MIT.
- jscpd: MIT, fetched from npm when a duplicates audit runs, not bundled. Dead-code tools are run
  from their registries when used and are not bundled.
