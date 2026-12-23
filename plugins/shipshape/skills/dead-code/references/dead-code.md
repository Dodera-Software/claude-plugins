# Finding dead code

Dead code is code that could be deleted today with no change in what the product does. The
finding is easy to state and hard to prove, because "nothing uses it" is a claim about the whole
project and everything that talks to it.

## Kinds

- **Unused declarations**: functions, methods, classes, constants, types, exports that nothing
  references.
- **Unused files**: modules nothing imports, components no page renders, pages no route reaches,
  scripts nothing runs, assets nothing shows.
- **Unused dependencies**: packages in the manifest nothing imports (and the reverse, worth a
  line under "Also noticed": imports of packages the manifest doesn't declare).
- **Unreachable code**: after a return or throw, behind a condition that is always false, in a
  `catch` for something that can't be thrown, a `default` that can't be hit, an `else` after an
  early exit.
- **Retired features**: behind a flag that is off everywhere and has been for a long time; old
  versions of an API nothing calls; migration helpers for a migration long done.
- **Leftovers of a refactor**: the old function next to its replacement, a `V2` beside the
  original, a wrapper nothing goes through any more, parameters and options no caller passes,
  fields nothing reads.
- **Commented-out code**: blocks of code in comments. Version control already remembers it.
- **Unused configuration**: environment variables nothing reads, config keys, npm scripts and CI
  steps for things that are gone, unused translations, unused CSS.
- **Tests of nothing**: tests whose subject is dead, skipped tests nobody will revive, fixtures
  no test loads.

## Evidence, strongest first

1. **The compiler or type checker**, with its unused checks on: TypeScript `noUnusedLocals` /
   `noUnusedParameters`, Rust and Go's own warnings and errors, Swift's warnings, C# analysers.
   Run the project's own lint and build first and read the warnings it already produces.
2. **A dead-code tool that builds the project's graph from its entry points.** It finds what a
   file-by-file linter can't: unused exports, files and dependencies. The ones in use at the time
   of writing:

   | Language | Tool | Finds |
   | --- | --- | --- |
   | JavaScript, TypeScript | `knip` | unused files, exports, dependencies |
   | Python | `vulture`; `deptry` for dependencies | unused code; unused, missing and misplaced dependencies |
   | PHP | `shipmonk/dead-code-detector` (a PHPStan extension); `composer-unused` for dependencies | unused methods, constants; unused packages |
   | Go | `deadcode` (golang.org/x/tools), `go mod tidy -diff` | unreachable functions; unused modules |
   | Rust | the compiler's `dead_code` lint; `cargo-machete` for dependencies | unused items; unused crates |
   | Swift | `periphery` | unused declarations |
   | C#, Java, Kotlin | the IDE's and build's own inspections | unused members and dependencies |

   **Tools change.** Before using one, check it is still the current choice and how it is run
   today: `node ${CLAUDE_PLUGIN_ROOT}/skills/libraries/scripts/vet.mjs npm:knip pypi:vulture …`
   for the facts, and its documentation for the command and for how it learns the project's entry
   points and framework. Run it without installing into the project (`npx`, `uvx` or `pipx run`,
   `go run`, a temporary folder); if it can only run by being added to the project, say so and
   ask, or go without. Never let it write a config file into the project or apply its own fixes.
   Delete anything it leaves behind.

   **A graph tool is only as good as its entry points.** If the project declares none (no `main`,
   `bin` or `exports`, no framework the tool recognises), the tool will call nearly everything
   unused. Give it the entry points from the project profile through its command-line options, or
   through a config file kept in a temporary folder outside the project and passed by path. If it
   offers neither, or the result is still plainly wrong (most of the project "unused"), discard
   its output, say so in the report, and rely on the compiler's warnings and on searching.
3. **A search that finds no reference**, done properly (below). This is all there is for
   languages and kinds of thing no tool covers, and it is also how every tool result is confirmed.

A tool's output is a list of candidates. These tools are wrong in both directions: they miss
what's reached dynamically, and they report as unused what a framework loads by convention.

## Ruling out hidden uses

For each candidate, search the **whole repository**, not just the source folder, for:

- **The name as a word**, in every file type: source, templates, config (JSON, YAML, TOML, XML,
  `.env` examples), build and CI files, scripts, documentation, SQL, infrastructure files.
- **The name as a string or part of one**: `'sendInvoice'`, `"send_invoice"`, the kebab, snake
  and camel forms, and prefixes that code may build names from (`'send' + type`, `handle${Event}`).
- **Loading by convention.** Frameworks call code nobody imports: route and page files by their
  location, controllers and actions named in route files, commands, jobs, listeners, observers,
  policies, middleware, migrations, seeders, factories, service providers, plugins, hooks, test
  files, config files, magic methods, lifecycle methods, serialisation methods, decorators and
  annotations that register things. Know the conventions of the project's framework before
  calling anything in those folders dead.
- **Reflection and containers**: dependency injection by type or name, `getattr`, `call_user_func`,
  `Class.forName`, selectors and `@objc`, dynamic imports with computed paths, service locators.
- **Entry points outside the code**: `bin` and `scripts` in the manifest, the `exports` or `main`
  of a package, cron tables, queue names, webhook URLs, serverless function names, Docker and
  process-manager commands.
- **Other consumers**: other packages in a monorepo, a mobile app or front end that calls this
  API, other repositories that import this package, people who call a public API. If the project
  is a library, everything exported is alive unless the owner says otherwise.
- **Data**: names stored in a database or sent over the wire (job class names in a queue, event
  names, enum values in rows, serialised type names). Deleting the code breaks the stored data.
- **Templates and markup**: components used in templates under another spelling (`<user-card>`
  for `UserCard`), CSS classes assembled from parts, translation keys built at run time.

Then the history: `git log --oneline -5 -- <file>` and, for a function, `git log -L`. Recently
added and never used is usually work in progress: ask. Used until a recent refactor removed the
last caller is the classic leftover: a finding.

## What is not a finding

- **Anything with one real use**, however odd.
- **Public API** of a library or a service, unless the owner confirms nobody calls it.
- **Code loaded by convention** that the framework does load.
- **Work in progress**: added recently, mentioned in an open task or a comment that says what
  it's for. A question at most.
- **Deliberate spares**: a documented escape hatch, a debug tool, a rollback path, an interface
  method required by a contract, an unused parameter a signature requires.
- **Generated code, vendored code, migrations already run.**
- **Unused but cheap and expected**: the full set of standard methods on a small value type, a
  complete enum where some values aren't used yet.

## Deleting safely

For `/shipshape:fix`, and worth stating in each finding's "what changes for callers":

- Delete the code **with everything that only existed for it**: its tests, its imports, its
  types, its fixtures, config and environment entries, translations, and the dependency only it
  used (then that dependency's lockfile entries).
- **Deleting creates dead code.** After a deletion, look again at what the deleted code used: a
  helper it was the last caller of is now dead too. Follow the chain until it stops.
- Build, type-check and run the whole test suite. For a probable (not certain) finding, also run
  the app and exercise the area.
- One kind of deletion per change, so a mistake is easy to spot and easy to bring back from
  version control.
- Never delete data, migrations, or anything outside the repository's code on the strength of a
  dead-code finding.
