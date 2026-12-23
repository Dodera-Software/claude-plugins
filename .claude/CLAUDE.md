# Dodera Software's Claude Code plugins

This repo is a Claude Code plugin marketplace laid out like Anthropic's own
(`anthropics/claude-plugins-official`): the catalog in `.claude-plugin/marketplace.json`, named
`dodera`, and each plugin in `plugins/<name>/`, listed with `"source": "./plugins/<name>"`.

## The marketplace

- Every plugin entry has `name`, `description`, `author`, `source`, `category` and `homepage` (the
  plugin's folder on GitHub). Users see the entry before installing.
- Adding a plugin: create `plugins/<name>/` with `.claude-plugin/plugin.json` (`name`, `version`,
  `description`, `author`, `license`), `README.md`, `LICENSE` and its `skills/`; add its entry;
  list it in the root README.
- `claude plugin validate .` (catalog) and `claude plugin validate plugins/<name>` (each plugin)
  must pass before pushing.
- Commits carry no Claude co-author line.

## video-kit

Makes product videos from a product's own codebase. Users run `/video-kit:make` (or
`/video-kit:changelog` for a what's-new video) in their repo; the skill asks what the video is,
copies a Remotion studio into `video/` there, studies the product, storyboards, shows stills,
builds and renders.

**Its users are often not technical** (sales, marketing). The skills do every technical step
themselves, speak in plain words, check Node and Docker up front, and show stills before the full
video. Keep that true in every change: nothing a user has to type into a terminal, no jargon in
what Claude says to them. Nothing in it is about any one product: the example brand and
video (`acme`) are made up, and real products' videos live in their own repos.

### Layout (inside `plugins/video-kit/`)

```
.claude-plugin/plugin.json        the plugin: name video-kit, version (bump it, see Releasing)
skills/make/SKILL.md              the workflow Claude follows: brief (questionnaire), readiness and setup, investigation, storyboard, build, stills, render
skills/website/SKILL.md           /video-kit:website: asks for the address, then the make workflow in website mode
skills/changelog/                 /video-kit:changelog (what's-new videos from recent changes) and release-video.yml, a GitHub Action template
skills/voiceover/SKILL.md         /video-kit:voiceover: a narrator for an existing video, or a new video with one
skills/make/references/*.md       details SKILL.md points to: sources (what the video is about, where the product is), direction (inventing each video), browser (the guided flow), interview (the directed brief), scenes, product-scenes, 3d, style, pacing, audio, voice, brand, recipes, capture, website
skills/make/template/             the studio copied into a product repo as video/
  src/kit/                        shared: motion helpers, brand context, components, scenes, transitions, defineVideo
  src/kit/three/                  depth: cameraAt, Space/Place (DOM in 3D), Stage3D/Logo3D (three.js)
  src/brands/acme/                example brand (tokens, logo, Brand object)
  src/videos/acme-teaser/         example video built only from kit scenes
  render.sh                       every render goes through this: hands the command to scripts/render.mjs
  src/room/                       the page scripts/room.mjs serves: main.tsx (the editor) and studio.tsx (the guided flow)
  src/tweaks.json                 scene lengths changed in the edit room, by video id and scene number
  scripts/                        render.mjs (Docker, on macOS, Windows and Linux), finish.mjs (previews, glitch scan),
                                  room.mjs (the edit room's server), notes.mjs (Claude's side of its notes),
                                  versions.mjs (Undo and versions), brands.mjs (brands saved on the computer),
                                  session.mjs (the guided flow's two-way channel with Claude),
                                  timeline.mjs, capture.mjs (screenshots and recordings), clip.mjs (people's own
                                  recordings), site.mjs, reference.mjs (watching a reference: a link or file → frames,
                                  temporary; `scan` puts six frames of each of a page's videos on one picture; `list` reads a gallery)
  fonts.conf                      makes Inter answer for system fonts in captures
  voice/                          the voice engine (Kokoro, kokoro-js), installed apart from the video app by scripts/voice.mjs
```

### Working on the kit

```bash
cd plugins/video-kit/skills/make/template && npm install
npx tsc --noEmit                         # must pass
npm run timeline                         # scene start frames
./render.sh AcmeTeaser-en still 170 380  # single frames, Docker
./render.sh AcmeTeaser-en                # full render + glitch scan
npm run studio                           # live preview
```

- `src/kit` changes through props, never one video's content. A pattern a second video needs moves
  into the kit with props; product-specific scenes stay in the product's repo.
- Every kit scene exports `<scene>Frames(props)`, which computes its length from its words with
  `readingFrames()`. Never hard-code a length that holds text.
- Kit code reads colours through `useBrand()`, never hex values (except third-party marks in
  `ToolIcon`).
- `references/scenes.md`, `product-scenes.md`, `3d.md` and `voice.md` describe the kit's API. Change them in
  the same commit as the code, or Claude will use the kit wrong in users' repos.
- Kit scenes follow the look (`useLook()`, `useBrand()` colours adapted by `lookColors`). After a
  kit change, look at stills of the changed scenes in all four looks and in wide, square and tall
  frames (a scratch video listing the scenes with `inFormats` per look is the quickest way), then
  render the example end to end.

### Testing the plugin as a user would

In any other repo, load this working copy for one session, without installing it:

```bash
claude --plugin-dir /path/to/claude-plugins/plugins/video-kit
```

Then `/video-kit:make …`. Check that the questions come first, that setup copies the template,
that the storyboard comes before any code, and that the render finishes.
`claude plugin validate plugins/video-kit` must pass.

### CI

`.github/workflows/video-kit.yml` runs on every push touching the plugin: both validators, the
kit's type check and a full render of the example (timing the first-time image build). It calls
no model, so it costs nothing. There are no `claude plugin eval` suites on purpose: each run spends
API credits.

### README media

`media/video-kit/` (outside the plugin, so installs don't download it) holds the README's GIF
previews; the full MP4s are assets on a GitHub release. GIFs from the 1080p render with Remotion's
bundled ffmpeg (it has no `fps` filter; use `-r`):
`npx remotion ffmpeg -i in.mp4 -r 15 -filter_complex "scale=720:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=160:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" out.gif`.

### Releasing

1. Bump `version` in `plugins/video-kit/.claude-plugin/plugin.json`. Installed copies are pinned to the version they
   got; without a bump, nobody receives the change.
2. `claude plugin validate .` and `claude plugin validate plugins/video-kit`. If the description
   changed, update the plugin's entry in `.claude-plugin/marketplace.json` too: users see that
   entry in `/plugin` before they install.
3. Commit and push to `main`.
4. Publish a GitHub release tagged `video-kit-v<version>`, with notes in plain words for
   non-technical users (what they can now do, what got better; no internals):
   `gh release create video-kit-v<version> --title "video-kit <version>" --notes-file …`.
   The skills' update notice links to it, and people watching the repo get it by email.
5. Users with auto-update on get it by themselves; everyone else sees the skills' "newer version"
   notice and updates with `/plugin` → Installed → Update now, or
   `claude plugin update video-kit@dodera`. Kit changes don't reach `video/` folders already copied
   into products; they re-copy `template/src/kit` to upgrade.

### Hard-won rules

- **Captures reach the host at `host.docker.internal`** (with `--add-host … host-gateway` for Linux);
  that reaches servers bound to 127.0.0.1 too. Nothing of the computer's environment passes into the
  container. A demo login goes in as JSON on `render.sh capture`'s input, given by the person in the
  chat: the plugin directory refuses a plugin that reads logins from the environment or files
  (`MCP_FORWARDS_CREDENTIAL_ENV`), and `userConfig` values never reach commands a skill runs. The render image carries Inter as the answer for system fonts
  (`fonts.conf`), or apps using the system stack would capture in a fallback font. Keep camera views
  inside the screenshot; past its edge there's nothing to show.
- **Frame 0 is the preview.** Slack, LinkedIn, X, WhatsApp and Finder show a video's first frame;
  a video that fades in from an empty canvas looks like a blank upload. `defineVideo` prepends the
  `Cover` scene (logo, name, title), and the poster and thumbnail are taken from frame 0.
- **Readability beats pace.** The complaint on every early cut was "too fast to read". A line stays
  up `readingFrames(text)` from its first word (3.5 words/s + 0.8 s).
- **Scenes are transparent.** The canvas colour sits under the whole video. Anything that layers a
  scene over a colour (transitions) must give the scene layer `colors.canvas`, or the colour shows
  through for the rest of the scene.
- **Ease areas, not radii.** A circle's coverage grows with r², so an eased radius changes half the
  screen in two frames and reads as a flash (the glitch scan catches it). `flood` eases the area.
- **`grow` keeps the source element's colour** and shows the next scene only as it opens; otherwise
  it covers the element instantly and looks like a blank frame.
- **Take transition geometry from stills** of the outgoing scene's last frames, after any camera move.
- **Docker Desktop** can hang while starting, ignore "quit", and leave a half-built image with
  empty files if it's stopped mid-build. `scripts/render.mjs` handles all three (every `docker ps`
  check times out after 5 s, one restart, force-stop, and a rebuild when `package.json` in the image
  is empty). Keep those guards.
- **Never close Docker Desktop.** The script starts it when it isn't running and leaves it open;
  people use it for other things. Its own containers run with `--rm`, so nothing of the video's is
  left behind. The only quit is the restart of a Docker that the script started itself and that got
  stuck while starting; one that was already open and doesn't answer is waited for and then left alone. The same when testing
  by hand: stop what you started (dev servers, containers), never Docker Desktop.
- **One script for every system.** `render.sh` only sets `MSYS_NO_PATHCONV` (Git Bash on Windows
  would otherwise rewrite arguments like `/pricing` into Windows paths) and runs
  `scripts/render.mjs`; everything else is Node, so it behaves the same on macOS, Windows and Linux.
  `.gitattributes` keeps LF endings, since a carriage return breaks `render.sh` in Git Bash, and the
  image name hashes files with line endings evened out.
- **Recordings are filmed frame by frame, and exactly.** `capture.mjs` opens the tab with
  begin-frame control (`--enable-begin-frame-control`, `Target.createTarget({ enableBeginFrameControl })`):
  Chrome draws only when asked. A pump asks every 16 ms while nothing is filmed; while filming, each
  frame moves the page's clock (`Emulation.setVirtualTimePolicy`) and the compositor's (the
  `frameTimeTicks` of `HeadlessExperimental.beginFrame`) on exactly 1/60 s, and the frame's
  screenshot comes back with it. Both clocks are needed: with only the page's, CSS transitions and
  animations run on real time and play several times too fast. Input (mouse, keys) is handled with
  the next frame, so it's sent, the frame drawn, then awaited (`act`); awaiting first deadlocks.
  The pump must be stopped before the browser closes, or the capture never exits.
- **3D at 4K is memory-hungry.** Every WebGL frame at `--scale=2` is 3840×2160 drawn in software,
  once per tab; a tab per core ran an 8 GB Docker out of memory ("Target closed") in a 3D-heavy
  scene. `render.mjs` retries a failed render pass once with `--concurrency=2`.
- **2× is a real 2× screen**, `--force-device-scale-factor=2` with `--window-size`, never puppeteer's
  emulated `deviceScaleFactor`: with emulation, Chrome's own hover checks (after a screenshot, a key
  press, a layout change) look at half the mouse's position, and hover styles blink on whatever is
  there (a sidebar item). Live filming (`"filming": "live"`, the screencast) stays as a fallback: 1×,
  30 fps, uneven.
- **The recorded pointer is drawn into the page**, so it's always in sync with hover states. Its
  press shrinks only the arrow, around its tip: scaling the element that carries its position pulls
  it toward the screen's corner for the length of the press.
- **Apps on localhost are reached as localhost.** `capture.mjs` passes localhost ports inside the
  container through to the computer (dev servers like Vite refuse the host name
  `host.docker.internal`), and `scripts/bridge.mjs`, started by `render.mjs` for the capture,
  passes 127.0.0.1 through to `::1` for servers that listen only on IPv6 (Vite on recent Node),
  which Docker can't reach.
- **One render image per kit version.** Its name hashes `package.json` and the `Dockerfile`, not the
  lockfile, which `npm install` rewrites (plus `fonts.conf`, which goes into it); `./render.sh clean`
  removes the rest.
- **3D is a function of the frame.** Camera, positions and rotations come from `useCurrentFrame()`
  (`cameraAt`); never R3F's `useFrame`, a clock or unseeded randomness, since frames render
  separately and out of order. `Stage3D` renders brand colours untoned (`flat`) with a low
  environment light: brighter reflections wash a dark brand colour out to pastel. WebGL runs in
  software in the render container with Remotion's default flags; nothing to configure.
- **The voice runs on the computer, not in Docker**, the way pr-podcast records: `scripts/voice.mjs`
  installs `voice/` once into `~/.cache/video-kit` (keyed by its package.json) and reuses
  pr-podcast's downloaded voices when they're there. kokoro-js's voices are English only (28,
  American and British); the other languages are only in the Python Kokoro. The voice is recorded
  first and scenes grow to fit their line (`withVoice` in `video.tsx`).
- **Polish is rationed.** `autoZoom` picks moments (typing, clicks on small targets), merges steps
  under a second apart, and rests 2.5 s after zooming out; depth of field is off unless a `Space`
  asks for it (the fly-through uses 0.5); `MotionBlur` wraps only fast camera moves (each blurred
  frame costs 6 renders); `autoHighlights` outlines the same moments, at most one every 4 s.
  style.md, "Restraint with effects", says the same for Claude: the effects look expensive only
  when they're rare.
- **Transitions ease.** Remotion's own presentations (slide, wipe, fade) run at an even speed;
  `SceneTransition.eased` gives them an ease in and out through the timing, and they run 30–40
  frames. The kit's own (flood, grow, dip, zoom) ease inside themselves, so they aren't eased twice.
  "Transitions should be smoother" was the first note from the team on early cuts.
- **The pointer is 1.5× and rings on clicks**, in recordings (drawn into the page by capture.mjs)
  and in `Cursor`: at the system's size it was lost once the screen was scaled into the frame.
- **`MotionBlur` never wraps WebGL.** Each sample is another copy of its children; around a
  `Stage3D` or a `ThreeCanvas` that's six 3D canvases per frame, and at 4K a frame took longer than
  the 33 s Remotion allows. It's for `Space` (the fly-through) only.
- **The edit room runs on the computer, not in Docker.** `scripts/room.mjs` bundles `src/room/`
  with esbuild (watching: every change to a file the videos use rebuilds it, and the page reloads,
  keeping its video, frame and tab, but never while someone is typing), serves `public/` at the
  root as `staticFile()` expects, and listens on 127.0.0.1 only. Every change goes through its API,
  which needs an `X-Edit-Room` header (a page on another site can't send one, so it can't write
  here) and writes only `content.ts` (words, found with the TypeScript parser and checked unchanged
  before each save), `voice.json`, `src/tweaks.json` and `notes.json`; an export renders into `out/` and then copies
  the files to the folder they chose (the system's own picker: osascript, PowerShell, zenity), never
  over an existing file. On Windows the picker gets an invisible always-on-top owner window
  (a dialog from a background process otherwise opens behind the browser, where nobody sees it). Claude hears notes through
  `scripts/notes.mjs watch`, whose heartbeat is how the page knows Claude is listening. Export runs
  `render.mjs` as Claude would. Check the page with headless Chrome and puppeteer-core, not only
  the type check: a render that works can still fail in the Player.
- **The guided flow is the same workflow, another face.** `scripts/session.mjs` keeps
  `video/session.json`: the page writes what the person does to its inbox, `session.mjs watch`
  hands it to Claude (and the editor's notes too, so one watcher serves the whole session), and
  Claude's commands (`suggest`, `steps`, `say`, `ask`, `storyboard`, `stills`, `editor`) change what
  the page shows. The page shows the studio until the stage is `editor`, then reloads into the
  editor for the built video. The skill asks "in your browser or here in the chat?" first;
  references/browser.md is Claude's side. Sessions untouched 30 days are cleared with their files.
- **Versions never pile up.** `scripts/versions.mjs` saves a video's own files (its folder, its
  entries in `src/tweaks.json`, its voice recordings) before every change from the editor and
  before each note Claude works on, stored once by content in `video/.versions/` (git-ignored).
  It keeps the last 30 per video and nothing older than 7 days, pruning on every save and when the
  editor opens, and drops the versions of videos that no longer exist. Undo walks back one change
  at a time (a cursor, reset by the next change); going back is itself saved.
- **The editor's arrangement is data, not code.** Order, hidden scenes, duplicates and a transition
  chosen by name live in `src/tweaks.json` (`{ lengths, order, hidden, enter }` per video id; the
  older plain-lengths form is still read), keyed by each scene's own number, so changes follow a
  scene wherever it moves. A `grow` (`SceneTransition.kind`) only works after the scene it grows
  out of, so moved elsewhere it becomes a `dip`. Only transitions that don't depend on the previous
  scene are offered by name.
- **Brands are remembered only when the person says yes**, in `~/.video-kit/brands/<slug>/` (the
  brand folder plus the public/ files its code names), until they ask to forget it.
- **The quality bar is in the skill**, not only in reviews: style.md's "never AI slop" checklist
  runs before stills are shown, and the directed interview (references/interview.md) exists
  because the person's vision, not the tool, is what makes a video good.
- **The first step asks what the video is about**, never guesses from the folder: people keep
  videos in a folder of their own with the code elsewhere (another folder, GitHub) or none (a
  website, just an idea). references/sources.md; the browser asks it on its first page and posts
  `source` at once so Claude starts reading. Code elsewhere is only read, never written; a GitHub
  copy is temporary; `video/products.json` remembers each product's source for the next video.
- **Every video is invented, not assembled.** Videos built from the kit's scene list all came out
  the same (chat pile-up, word swap, steps, list, end card), and a pixel-art reference the person
  gave produced none of its style, because the link was read as a page, never watched.
  direction.md makes Claude watch references (`reference.mjs`), look through 15–25 videos from
  several places for every video (its table lists only sites checked to hand out their video files
  to a plain fetch; check a new one with `scan`, and look at the pictures, before adding it), pitch three
  directions with pictures (`session.mjs ideas` in the browser) and write the scenes from scratch; kit scenes are fallbacks, one or two at most. Don't
  add rules or examples that push the storyboard back toward the kit's list.
- **Downloads don't stay.** A studied reference's video is deleted as soon as its frames are out;
  frames live in the system's temporary folder, a day at most, and `reference.mjs clean` after
  the direction is chosen.
- **No sound effects, no music.** The kit shipped CC0 clicks and pops until 0.12; the owner removed
  them ("they sound cheap and don't help"). A video is silent or narrated; don't add sounds back.
- **Remotion** needs a company licence for companies over three people; the READMEs say so.

## pr-podcast

Turns a pull request, commits, a release or a date range into a 3–5 minute two-host audio episode
(what changed, why, what's risky) with show notes. Its users are developers and their teams, so
it can talk code, but the same care applies: Claude does every step, one round of clickable
questions at most, progress in short notes. Everything is free: the voices run locally.

### Layout (inside `plugins/pr-podcast/`)

```
.claude-plugin/plugin.json, icon.svg   the plugin (bump version, see Releasing) and its directory icon
skills/make/SKILL.md                  the workflow: version check, voices in the background, quick look,
                                      brief, gather, understand, script, record, show notes
skills/standup|release|catchup/       the make workflow with the brief answered, and their own sources
skills/make/references/episode.md     script format, length budget, hosts, tones, a style in their words,
                                      structures per audience, writing for the ear
skills/make/references/risk.md        the risk checklist
skills/make/engine/                   record.mjs (installs the engine into ~/.cache/pr-podcast, keyed by
                                      package.json, then runs studio.mjs), studio.mjs (Kokoro voices →
                                      one MP3 + chapter times as JSON), example.json, package-lock.json
```

### Working on it

```bash
cd plugins/pr-podcast/skills/make/engine
node record.mjs --setup                          # install + voices, prints "ready"
node record.mjs example.json /tmp/ex.mp3         # the example episode, ~2 min
node record.mjs example.json /tmp/ex.mp3 --first 3
```

Test it as a user would with `claude --plugin-dir /path/to/claude-plugins/plugins/pr-podcast` in
another repo; a non-interactive run (`claude -p … "/pr-podcast:make <sha> as a news bulletin"`)
covers everything but the questions. CI (`.github/workflows/pr-podcast.yml`) only validates; record
the example by hand after engine changes. Releasing is as for video-kit, with the
tag `pr-podcast-v<version>`; the README's sample episodes are assets on the first release.

### Hard-won rules

- **Never `process.exit()` after the voices load.** onnxruntime aborts the process ("mutex lock
  failed"), turning a success into a crash. studio.mjs checks everything (voices, hosts, text)
  before loading the model and then runs to its end.
- **Node 20.11 or newer**: kokoro-js reads `import.meta.dirname`.
- **Kokoro is English only** (American and British voices; `af_heart`, `am_michael`, `bf_emma`,
  `bm_george`, `af_bella`, `am_fenrir` are the good ones). No free, light model does Romanian or
  other languages well enough; VoxCPM2 does, but it's a 5 GB download. Don't add languages at that
  cost without asking.
- **~160 words a minute** including pauses: the length budget in episode.md depends on it.
- **The voices follow punctuation**, not instructions: energy comes from the writing, per-line
  `speed` and `pause` beats. No laughter in scripts; it sounds wrong synthesised. No chimes or
  music: the owner removed them.
- **`gh search` covers all of GitHub**: every search in the skills carries `--repo`.
- **Line numbers in show notes come from the file** (`git show <sha>:<path> | grep -n`), never from
  counting a diff hunk.
- **Episodes stay out of git** through `.git/info/exclude`, never the project's `.gitignore`.
- **Style never bends the truth**: any format ("sports commentary") still says each risk plainly.

## shipshape

Makes a codebase professional, one job per skill. Five audits that change no code: `libraries`
(hand-rolled code a library, the platform, the framework or the project itself already does
better), `duplicates` (logic, rules and components written more than once), `pagination` (lists,
tables, dropdowns and endpoints that load everything), `consistency` (the same thing done in
different ways in the interface) and `dead-code` (code nothing uses); `audit`
runs them all as one workflow; `fix` applies findings; `build` writes a new
feature from what exists. Its users are developers in any language. More audits are planned (the
owner wants a workflow that turns any feature or app into a readable, maintainable codebase), each
as its own skill with one job.

### Layout (inside `plugins/shipshape/`)

```
.claude-plugin/plugin.json, icon.svg   the plugin (bump version, see Releasing)
shared/audit.md                        how every audit runs: the bar for a finding, scope, project profile,
                                       challenge, report. Each audit skill is "step 3" of it
shared/checking.md                     team sizes, what a brief carries, the sceptic's checklist and verdicts
shared/report.md                       report format and ids (L, D, P, C, X), the summary to share, the scorecard
shared/real-app.md                     the closing offer: run the app, check it in Chrome, fix what's found
skills/libraries/                      SKILL.md, references/hand-rolled.md and vetting.md, scripts/vet.mjs
skills/duplicates/                     SKILL.md, references/duplicates.md (jscpd, then reading)
skills/pagination/                     SKILL.md, references/pagination.md (trace to the query, how it grows)
skills/consistency/                    SKILL.md, references/consistency.md (inventory, the house way, outliers)
skills/dead-code/                      SKILL.md, references/dead-code.md (tools per language, hidden uses)
skills/audit/SKILL.md                  the workflow: one profile, one team, cross-check, one report, then fix
skills/fix/SKILL.md                    pin behaviour, change, prove, second-agent review, per finding
skills/build/SKILL.md                  the ladder before writing, plan table, self-check
```

### Working on it

```bash
node plugins/shipshape/skills/libraries/scripts/vet.mjs npm:date-fns npm:request npm:p-retry@6 \
  pypi:tenacity packagist:league/csv github:apple/swift-collections   # facts; warnings on `request`
```

Test as a user would with `claude --plugin-dir …/plugins/shipshape` in a project that has planted
problems *and traps* (a three-line helper, a slug function with a comment saying why it's custom,
an unused-looking function a framework loads by convention, a
country dropdown and a "latest 5" widget that need no pagination): an audit that reports a trap as a
finding has failed. Releasing is as for video-kit, with the tag `shipshape-v<version>`.

### Adding an audit

A new audit is a folder `skills/<name>/` with a SKILL.md that says what to look for and points to
`shared/audit.md` for everything else, its own `references/`, a finding id letter and report file
added to the table in `shared/report.md`, its finders' reference path added to `shared/checking.md`,
and its place in the order in `skills/audit/SKILL.md`. Don't copy shared rules into it.

### Hard-won rules

- **One skill, one job.** The owner split a combined scan into separate audits for better results
  and so each can be explained and marketed on its own. Don't fold audits back together; shared
  behaviour goes in `shared/`.
- **The ladder is the product** of `libraries`: own code, platform, framework, declared
  dependency, new library, keep. Don't add rules that push toward "always a library"; "use lodash
  for clamp" is the finding that loses a reader.
- **No library recommendations in the rules.** `hand-rolled.md` names where to look, never what to
  install: a name written into a skill goes stale, and vetting exists so that choices come from
  today's facts. (Tools the audits themselves run, jscpd and the dead-code tools, are named, with
  the instruction to check they're current.)
- **Every finding is challenged by an agent that didn't raise it**, and fixes are reviewed the
  same way. Keep the finder/sceptic split when editing; it is what the owner asked for.
- **A subagent knows only its brief**: briefs carry the project profile and the reference files by
  full path, with `${CLAUDE_PLUGIN_ROOT}` resolved.
- **Agents spend the user's plan**: one extra agent on a small project, never more than 8 in one
  audit (12 in the full workflow) without asking.
- **`vet.mjs` prints what a release requires to run.** In testing, the newest `p-retry` needed
  Node 22 on a Node 20 project and nothing flagged it; "requires" and `name@major` exist for that.
  The OpenSSF "Maintained" score can be months stale, so it only warns when release dates agree.
- **jscpd 5 is a Rust binary run through `npx -y jscpd@5`**; `--semantic` downloads a 548 MB
  model, so it stays off unless asked for. `--changed` leaves `.jscpd-baseline.json` behind.
- **Every audit ends with a summary to share** (plain text for Slack or email, tasks not findings)
  **and a scorecard** of counted, never estimated, numbers; `fix` and `build` end with the offer
  to check the real app in Chrome. The owner asked for all three.
- **`consistency` is not a design review.** It holds the product to its own way (a stated rule,
  else the clear majority, with the count as evidence) and never picks a pattern by preference;
  no clear house way is a question for the owner. The owner asked for it so that users meet one
  way of doing each thing (dialogs and the like), not a nicer design.
- **Reports take today's date from the system clock** (`date +%F`); a live run dated its report a
  day ahead. In a full audit the raised/confirmed/rejected counts are given per audit, because the
  owner asked whether the libraries audit had really looked when it reported one finding.
- **Only library and tool names leave the computer.** No code, file names or project names in
  searches.
- **`fix` shows its pins and asks its questions.** In the owner's first real run (intelilang,
  2026-12-23) `fix all` applied 20 findings with 2 new tests, edited several findings at a time,
  and decided six open questions itself without asking. So every applied finding now records the
  tests that pinned it or why none is needed, the scorecard has a "Pinned" line, and open
  questions are asked in one round before anything changes; "all" is not permission to decide.
  The owner declined a lighter path for small findings ("everything we find we fix") and is fine
  with a fix also repairing what the audit listed under "Also noticed".
- **`fix` never stashes, resets or cleans**; it reverts only files it changed for one finding.
- **Plain Claude is a strong baseline** on a small project (it found the planted problems and
  avoided the traps unaided). What the skills add is the independent challenge, verified library
  facts, safe application and the hand-over; keep rule changes aimed there.
