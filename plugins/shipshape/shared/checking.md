# The team: finders, researchers and a sceptic

One reader going through a whole project gets tired, anchors on its first idea and believes its
own findings. So an audit is split among agents that each look for one thing, and every candidate
is then checked by an agent that didn't raise it and is asked to disprove it. What survives goes
in the report.

Use the session's subagent tool (Agent or Task). If there is none, do the same passes yourself in
the same order, and still do the sceptic's pass as a separate step.

## How many

Agents spend the person's plan, so size the team to the project and say what you're starting
("Starting 3 readers and a checker…").

| Source files in scope | Finders | Researchers (libraries only) | Sceptics |
| --- | --- | --- | --- |
| under 40 (code files, not docs or manifests) | none: you read it yourself | none: you vet yourself | 1 |
| 40–400 | 2–3, as the skill splits them | 1 per 4–5 libraries, at most 2 | 1 |
| over 400 | up to 5, split by area of the project | at most 3 | 2 |

So a small project costs one extra agent: you do the finding and vetting, and only the challenge
goes to someone else. Never more than 8 agents in one audit without asking (`/shipshape:audit`,
which runs every audit, has its own budget). Start the finders in one message so they run
side by side.

## What every brief carries

A subagent knows only what its brief says. Each brief has:

- The project's root, the paths in scope and what to leave out.
- **The project profile** from step 2 of the audit: language and runtime versions, framework and
  major version, the dependencies that matter, where shared code lives, the entry points, the
  project's own rules, its licence, how tests run. Without it an agent recommends what the project
  already has, or calls an entry point dead.
- The reference files to read first, by full path (these files are the rules; don't paraphrase
  them into the brief):
  - hand-rolled code: `${CLAUDE_PLUGIN_ROOT}/skills/libraries/references/hand-rolled.md`
  - choosing a library: `${CLAUDE_PLUGIN_ROOT}/skills/libraries/references/vetting.md`
  - duplicates: `${CLAUDE_PLUGIN_ROOT}/skills/duplicates/references/duplicates.md`
  - pagination: `${CLAUDE_PLUGIN_ROOT}/skills/pagination/references/pagination.md`
  - consistency: `${CLAUDE_PLUGIN_ROOT}/skills/consistency/references/consistency.md`
  - dead code: `${CLAUDE_PLUGIN_ROOT}/skills/dead-code/references/dead-code.md`
- That it must not change any file in the project, and must not put the project's code, file names
  or name into a web search.
- The shape of the answer (below), so the pieces fit together.

Resolve `${CLAUDE_PLUGIN_ROOT}` to the real path before writing it into a brief.

## Finders

Each audit skill says how it splits its finders (by kind of code on a medium project, by area of
the project on a large one). Whatever the split, a finder returns, for each candidate:

```
- title:
  kind: replace-with-library | standard-library | framework | installed-dependency | merge | paginate | fix-pagination | make-consistent | delete
  where: path:line-line (every place)
  what it does, and its callers (path:line), or "no callers found" and how you searched
      (for consistency: the house way, with the count and examples):
  evidence: the failing input, the drift, the missing case, the search that found no use; "ran" or "read"
  proposed change: the exact built-in / function at path:line / "needs a library for <job>" /
                   the single home for the merged code / "delete"
  why it might be deliberate: comments, tests, history found, or "nothing found"
  confidence: high | medium | low
```

and a list of things it looked at and decided to leave, one line each with the reason, plus
anything important it noticed that is outside this audit (a security hole, a crash), one line each.

## Researchers

Given the jobs that need a new library (and the project profile), each researcher finds two or
three candidates per job, runs `vet.mjs` on them, reads the current documentation of the best one
for the version that would be installed, and checks it against the project as `vetting.md`
describes. It returns, per job: the choice with version, licence, last release, the one-line
reason, the documentation link, the functions that replace the code, how behaviour will differ,
or "nothing fits, keep the code" with the reason.

Reading documentation doesn't always settle how a library behaves on the input that matters. When
it doesn't, the researcher installs the candidate in a temporary folder outside the project, runs
it on the failing inputs, reports what it saw, and deletes the folder.

## The sceptic

Give the sceptic the merged candidate list (after you removed the same finding reported twice; one
endpoint or function with several consumers is one finding that names them all) and this job: **try to prove each finding wrong.** It hasn't seen the finders' reasoning beyond the
candidate itself, and it should not take any of it on trust. For each finding it:

1. Opens the files and confirms the lines exist and say what the finding says.
2. Searches for callers itself. Is the code used the way the finding assumes? Is it used at all?
3. Reproduces the evidence: runs the failing input when that is cheap and safe (a pure function, a
   one-line script in a temp folder; never the project's migrations, deploys or anything that
   writes outside a temp folder), or else re-derives it by reading.
4. Checks the replacement against the code: does the built-in exist in the version the project
   targets, does the existing function really do the same, does the library handle this project's
   inputs and runtime? It re-reads the documentation page linked for anything that looks off.
5. Looks for the reason the code is custom: comments, tests, `git log -L` / `git blame` on the lines.
6. For duplicates, applies the test: would a change to one copy have to be made to the other? And
   it compares the copies line by line for drift the finder missed.
7. For dead code, tries to find a use the finder missed: the name as a string, in config,
   templates, routes, dependency injection, reflection, scripts, CI files, documentation and other
   packages of the repository; and whether it is part of a public API someone outside may call.
   One real use and the candidate is rejected.
8. For an unbounded list, follows the chain to the query itself and looks for a limit the finder
   missed (a base class, a global scope, a default in the framework's settings, a serializer), and
   asks what actually adds rows: a collection bounded by nature or by an enforced rule is rejected.
9. For an inconsistency, re-counts: opens the instances itself, checks that the claimed house way
   really is the stated rule or the clear majority, and looks for the reason the outlier differs
   (a different risk, task, audience or platform). No clear house way turns the finding into a
   question; a difference with a reason is rejected.
10. Asks whether the change is worth making at all.

It returns one verdict per candidate:

- **confirmed**, with anything it corrected (line numbers, effort, risk, a behaviour difference).
- **confirmed, with an open question**: the defect is real, but how to fix it is the owner's
  choice (which of two behaviours is right, whether a major upgrade is allowed). Still a finding;
  the question goes in its "Open question" line.
- **question**: it isn't established that anything is wrong: the code may be deliberate, or may
  be work in progress. Not a finding. It words the question for the owner.
- **rejected**, with the reason in a line.

On a large audit, a second sceptic takes half the list. A finding marked low confidence by its
finder, or any security finding, is always checked, never waved through.

## Putting it together

- Confirmed candidates, with or without an open question, are the findings, and go in the report
  with the sceptic's corrections. Questions go under "Questions for the owner" and are not counted
  as findings. So the counts always add up: raised = confirmed + questions + rejected, and
  findings = confirmed. If the sceptic says two candidates are really one, merge them and count the
merge on its own; a question the sceptic raises itself is added to the questions and counted there ("9 raised, 1 merged into another: 7 confirmed, 1 rejected"). Rejected findings that a reader might expect go under "Checked and kept", with
  the reason; the rest are dropped.
- If the sceptic and a finder disagree and you can settle it by reading the code, settle it. If you
  can't, it's a question for the owner, not a finding.
- The report's last section says how many candidates were raised and how many survived. An audit
  where the sceptic rejected nothing was probably not sceptical enough: look again at the weakest
  three before writing.
