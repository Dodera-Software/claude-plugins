# The report

One Markdown file per audit, in the project's `.shipshape/` folder. A developer should be able to
read the top in a minute, decide on any single finding from its own block, and hand the file to
`/shipshape:fix`.

| Audit | File | Finding ids |
| --- | --- | --- |
| `/shipshape:libraries` | `.shipshape/libraries.md` | L1, L2, … |
| `/shipshape:duplicates` | `.shipshape/duplicates.md` | D1, D2, … |
| `/shipshape:pagination` | `.shipshape/pagination.md` | P1, P2, … |
| `/shipshape:consistency` | `.shipshape/consistency.md` | C1, C2, … |
| `/shipshape:dead-code` | `.shipshape/dead-code.md` | X1, X2, … |
| `/shipshape:audit` (all of them) | `.shipshape/report.md` | the same ids, in one list |

The letter keeps ids unambiguous when several reports exist. A new run of an audit replaces its
own file. Whatever the audit, the summary to share goes in `.shipshape/summary.md`.

## Order

Findings are listed most valuable first. Rank by what the project gains:

1. **Security and lost work**: hand-rolled auth, crypto, tokens, escaping; random IDs from a
   non-secure source; anything that lets a person destroy or lose data without meaning to.
2. **Wrong today**: an input the code mishandles and that real callers can send; copies that have
   drifted so the product behaves differently in two places; a list on a main screen that grows
   forever with nothing limiting it; a destructive action that asks first on some screens and
   not on others.
3. **Large and fragile**: a lot of custom code for a solved problem, or logic repeated many times.
4. **Tidy-ups**: small duplicates, a dead twin to delete.

Within a rank, cheaper and safer fixes first, and a finding that another depends on before the one
that depends on it. Be honest when the list is short: a clean project gets a short report, and
padding it with weak findings is the failure these audits exist to avoid.

## Template

```markdown
# Shipshape report: <libraries | duplicates | pagination | consistency | dead code | full audit>

<project or path> · <today's date, from the system clock: `date +%F`> · <files read> files read of <files in scope>

**<N> findings**: <the count by kind, in this audit's own terms: "5 to replace with a library or
built-in", "4 duplicates to merge", "4 lists to paginate, 3 where pagination is unsound", "5 interactions to make
consistent", "3 to delete">. <Where it applies: "About <lines> lines of custom code could go."> <One sentence on the
overall state.>

<If anything limited the audit: "No web access, library findings are not verified online",
"jscpd could not run, duplicates found by reading only", "Scanned src/ only, as asked".>

| # | What | Where | What to do | Effort | Risk |
| --- | --- | --- | --- | --- | --- |
| L1 | Hand-rolled password hashing | `src/auth/hash.ts:12` | `argon2` (new) | S | Medium |
| D1 | Email validation written 3 times | `src/routes/users.ts:40` +2 | one schema in `src/schemas/user.ts` | S | Low |
| P1 | Orders table loads every order | `src/pages/Orders.tsx:31` +2 | page the query, with the project's `Paginator` | M | Medium |
| C1 | Deleting a project asks first; deleting a member doesn't | `src/pages/Members.vue:88` | the `ConfirmDialog` 9 other deletes use | S | Low |
| X1 | `legacyExport` has no callers | `src/export/legacy.ts:1-88` | delete | S | Low |

## L1. <Short title>

- **Kind**: Replace with a library | Use the standard library | Use the framework | Use an
  installed dependency | Merge duplicates | Paginate | Fix pagination | Make consistent | Delete
- **Where**: `path/file.ext:12-48` (and every other place, one per line: each copy of a
  duplicate; for a list, the whole chain from where it is rendered to the request, the handler
  and the query)
- **What it does**: one or two sentences, and who calls it. (For a consistency finding: the
  house way, how many places follow it, and two or three examples.)
- **Why change it**: the concrete problem. A failing input, the drift between copies, the missing
  case, the security weakness, what makes a list grow and what happens when it has. Say whether
  you ran it or read it.
- **What to do**: the exact thing: the built-in and the version that has it, the framework
  feature, the existing function at `path:line`, or the library with version, licence, last
  release and why it was chosen over the alternative. For duplicates: the single home, and which
  copy becomes the base. For consistency: the house way the outliers should follow, and the
  shared component that carries it.
- **Docs**: link to the page read, for the version named. Needed whenever the change relies on
  how a library or framework behaves (in any audit, not only libraries: a paginator's options, a
  database driver's streaming). If you could not read it, say "not verified" and word the change
  so it doesn't depend on the unverified behaviour. Leave the line out when no library is involved.
- **What changes for callers**: signatures, and any behaviour that will differ (stricter parsing,
  other rounding, other error type). "None" only if you checked.
- **Effort**: S (under an hour, a file or two) | M (several files, some test work) | L (touches
  many callers or data). **Risk**: Low | Medium | High, with the reason (tested or not, how many
  callers, whether stored data or public URLs depend on the exact behaviour).
- **Depends on** (only if it does): the finding that should be applied first, and why
  ("after L4, which removes one of the two copies").
- **Open question** (only if there is one): what the owner has to decide before this is applied.
  A real defect stays a finding even when how to fix it is open: describe the defect here and put
  the choice as the question, rather than moving the whole thing to the questions section.

## Questions for the owner

Code that looks custom on purpose, things that may be work in progress, and the open question of
every finding that has one, repeated here so the decisions are all in one place. One
line each, with `file:line`, phrased so it can be answered in a word: "`slugify` in
`src/utils/slug.ts:8` says it matches legacy URLs: is that still needed?"

## Checked and kept

Things a reader might expect to see above, with the reason they're not: "`clamp` in
`src/utils/math.ts:3`: three lines, correct; a dependency would cost more." Keep this short; it
exists so the same suggestion isn't raised again.

## Also noticed

Important things seen along the way that are outside this audit: a security hole, a crash, a
missing check. One line each with `file:line`, no analysis. A security matter, or a way to lose data, seen here is still
said first in the chat message and listed in the summary to share, worded as what you saw and
what you couldn't see ("no route checks who is calling; is that handled in front of this API?"),
because nobody should learn about it from the last section of a report. Leave the section out when empty;
never use it for style opinions.

## How this was scanned

Scope, what was left out, the detector's settings, the libraries looked up and when, and how many
candidates were raised and how many the checker confirmed, turned into questions and rejected:
in a full audit, those numbers **for each audit**, so a reader can see that an audit with few
findings still looked ("libraries: 6 raised, 1 confirmed, 5 rejected"). Rejected candidates a
reader would expect to see are named under "Checked and kept" with the reason.
Three or four lines.
```

## Writing it

- Every finding points at lines that exist. Take line numbers from the file (`rg -n`, or reading
  it), never from memory or from a diff hunk.
- Write for someone who hasn't seen the audit: full sentences, the actual function names, no
  references to "the above" or to labels invented while scanning.
- Don't paste code blocks of the existing code; the path and lines are enough. A short snippet of
  what the replacement looks like at the call site is welcome when it makes the size of the change
  obvious, and only if it follows the documentation you read.
- "Is this intended?" belongs in the questions section, without a suggested rewrite.
- Effort and risk are estimates; give the reason for the risk so the reader can re-judge it.

## The summary to share

After the report, write a second, short file, `.shipshape/summary.md`: the message the person
can paste into Slack or an email to tell a teammate or the team what needs doing. Show it in the
chat too, inside one fenced code block so it copies cleanly, under the line "To share with your
team:".

It is written for people who haven't seen the audit and may not open the report, so:

- **Plain text that survives pasting anywhere**: short lines, a simple numbered list, no tables,
  no headings, no nested bullets, no links that only work on this computer. File paths in plain
  text; backticks only around file paths and code names (Slack and most mail clients show them
  fine).
- **Tasks, not findings.** Each item starts with a verb and says what to do, where, and why it
  matters in a few words: "Replace our CSV parser (`src/utils/csv.js`) with csv-parse: it breaks
  on quoted commas, so imports silently drop customers." One or two lines each.
- **Ordered by what to do first**, with urgent items (security, wrong today) marked as such in
  words, and a rough size for each (about an hour, half a day, a few days) so work can be handed
  out.
- **At most about eight items.** If there are more, list the most important and end with "plus N
  smaller clean-ups in the full report".
- **Decisions needed** as their own short list at the end, each answerable in a word, so whoever
  owns the code can reply in the thread.
- No mention of agents, of this tool's internals or of how the audit worked. One closing line says
  where the full report with file and line details is.
- As short as the tasks allow: about 30 words a task, up to about 300 in all.

```text
<What this is, in the audit's own words: "Code clean-up for", "Lists and pagination in"> <project>: <N> things worth doing, <M> of them urgent.

Urgent
1. <Verb> <what> in `<path>`: <why it matters>. (~<size>)

Worth doing
2. <Verb> <what> in `<path>`: <why>. (~<size>)
3. …

Needs a decision
- <Question answerable in a word> (`<path>`)

Full details with file and line numbers: .shipshape/<the report file>
```

If the audit found nothing worth doing, the summary is two lines saying so and what was checked.

After a fix, `/shipshape:fix` **replaces** `.shipshape/summary.md` with the summary of where things
stand now (done, behaves differently, still open, decisions needed), so the file a person forwards
is never out of date.

## The scorecard

A few lines of numbers that show what the work achieved. It closes every audit (what was found)
and every fix (what was done), in the chat, right after the summary to share.

**Every number is counted, never estimated.** Findings come from the report files (findings are
the confirmed candidates, so "Found" equals "confirmed"); applied and skipped from the "Applied"
and "Skipped" lines under each finding; dependencies from the manifest's diff. Lines come from
git, against the commit the work started from: `git diff --numstat <commit>` for changed and
deleted files, **plus the line counts of new files**, which that command doesn't see while they
are untracked (`git ls-files --others --exclude-standard` lists them). Count source files, leave
out lockfiles and generated files, and count tests separately. If a number can't be counted, leave its line out rather than guess. Don't round
up, and don't dress it with praise: the numbers are the reward.

After an audit:

```text
Shipshape: <project>
Found      18 things worth doing   (5 libraries · 4 duplicates · 3 pagination · 3 consistency · 3 dead code)
Urgent     2 (security)
Could go   ~640 lines of custom code
Checked    27 candidates raised: 18 confirmed, 3 questions for you, 6 rejected
Read       84 of 84 source files
```

("Could go" is the one estimate, marked with "~": the lines the findings cover. Leave it out for
an audit that doesn't remove code, such as pagination. "Urgent" counts the findings in the first two ranks
and says which: "2 (1 security, 1 wrong today)"; an audit's own ranking, where its reference has
one, maps onto these four ranks in order. For a single audit,
break "Found" down by that audit's kinds instead of by audit: "7 (4 to paginate, 3 unsound
pagination)". If candidates were merged after being raised, say so and keep the sum true: "9
raised, 1 merged into another: 7 confirmed, 0 questions, 1 rejected". "Questions for you" is the
number of questions the person has to answer, wherever they came from: candidates that became
questions, open questions inside findings, and questions the checker added.)

After a fix, or at the end of the full workflow:

```text
Shipshape: <project>
Fixed      14 of 18 findings       (4 of 5 libraries · 3 of 4 duplicates · 3 of 3 pagination · 2 of 3 consistency · 2 of 3 dead code)
Left       3 waiting on your answer, 1 skipped (would change public URLs)
Code       −612 lines of custom code, +148 (net −464), 7 files deleted
Copies     4 duplicated rules now live in one place each
Lists      3 unbounded lists now load a page at a time
Screens    2 interactions now work the same way everywhere (7 screens changed)
Libraries  +3 added (csv-parse, csv-stringify, p-retry), −1 removed
Bugs       5 wrong behaviours corrected along the way
Pinned     12 of 14 by tests written first; 2 need none (pure deletions)
Tests      +31, all passing (38 of 38; 2 failed before and still do, unrelated)
Checked    in the browser: 6 screens, 1 problem found and fixed
```

"Pinned" is never left out after a fix: it counts the fixed findings whose record names the tests
that pinned them, and says why the others have none. Leave out any other line whose number is zero ("Libraries +0 added, −0 removed" says nothing), and use
only the lines that apply (no "Checked in the browser" line if that wasn't done), keep the
labels and order, and align the columns so it reads at a glance. When some findings were fixed
earlier, count across the whole report, so the scorecard shows progress on the project and not
just this session.
