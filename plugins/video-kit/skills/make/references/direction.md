# Direction: every video invented for this product

Every video is designed from scratch for this product and this brief, the way a studio pitches a
film. The kit is plumbing, not a menu: `defineVideo`, transitions, `readingFrames`, brand and look,
captures, the voice. Its ready-made scenes (`ChatPileUp`, `WordSwap`, `Steps`, `PromiseList`, …)
are fallbacks for a beat the direction's own world can't show better. They are never the video's
backbone.

Why this matters: when the storyboard is filled from the list of kit scenes, every video comes out
as the same sequence: a chat piling up, a word swapping, three steps, a list, an end card. Each
frame is clean and the result is forgettable, because none of it came from the product, the person
or anything they showed you.

## What the video is made from

1. **The brief:** what they said and chose, in their words (the questionnaire, the interview).
2. **The investigation:** the product's own world: its screens, words, data, illustrations,
   the problem its users complain about, the moment only it can show.
3. **References they gave:** watch them properly (below). What they like in them is the strongest
   signal you have.
4. **Inspiration you found:** for every video, look at many made by others (below) and bring back
   what would suit this product.
5. **The brand:** colours, type, logo, tone. It tints whatever world you choose; it doesn't choose
   it.

## Watching a reference

A link is not a video you've watched. Reading a page's words tells you nothing about its style.

```bash
node scripts/reference.mjs <link or file> --frames 16     # in video/: frames → a temporary folder
```

It finds the video on a page (a gallery entry, a portfolio, a launch page) or takes the file,
pulls frames spread over it, deletes the download straight away, and prints the frames' paths.
Look at all of them (the Read tool shows images). Write down what you see in VISION.md: the
medium (hand-drawn on graph paper, pixel art, cut paper, bold type, the product's own UI, 3D
clay…), the palette, the type (handwriting, pixel font, heavy sans), the characters and their
props, the story device (a hero levelling up, a boss fight, a journey on a map), the camera, the
pace, how scenes hand over, and the ending. Then ask yourself what exactly the person liked, using
what they ticked and wrote.

- YouTube, Vimeo, X, TikTok, Instagram, LinkedIn don't give out their files: only the preview
  picture comes out. Ask for a short screen recording or two or three screenshots of the parts
  they like (in the browser: "drop them on the Videos you like step").
- Everything it makes is temporary: older than a day, it goes on the next run, and
  `node scripts/reference.mjs clean` empties it once the direction is chosen. Delete the files
  people dropped in (`public/session/references/`) once the storyboard is approved.

## Finding inspiration

Look before you invent, for every video, also when they gave a reference (theirs leads; what you
find adds to it). Skip it only when they described the whole video themselves. What you'd draw
without looking is the average of everything, and that's what people recognise as made by AI.

**1. Look wide: 15 to 25 videos, from at least three of these places.** `scan` puts six frames of
each video on one picture, so a dozen videos take seconds and a dozen pictures to look at:

```bash
node scripts/reference.mjs scan <page> --count 8             # the videos on a page; --from 8 for the next ones
node scripts/reference.mjs scan <link> <link> <link>         # the one video each page or file is about
```

| Where | What's there | How |
| --- | --- | --- |
| https://godly.website/launch-videos | Hand-picked clips by designers: product launches, crafted objects, 3D | `scan` |
| https://www.ordinaryfolk.co/work | One of the best motion studios: illustration, paint, texture, characters | `scan` |
| https://www.thinkmojo.com/work | Films for software companies; some are filmed with actors, skip those | `scan` |
| https://linear.app/changelog | A product's own screens, animated with restraint | `scan` |
| https://60fps.design/shots | Small moments in apps: how a button, a card, a character moves | `scan` |
| https://dixonbaxi.com/ | Bold brand films: type, colour, logos in motion | `list`, then `scan` one case study |
| https://skillry.dev/ai-videos | Videos made by AI models, with the prompts: what's possible in code | open a gallery (such as `/opus-5-5`), `list` it, `scan` the entries that fit |
| https://mixkit.co/free-after-effects-templates/ (`/promo/`, `/product/`, `/logo/`, `/title/`) | After Effects templates: how text, photos and shapes enter and leave | `scan`; take the movement only, the look is a template's |

Choose places by what this product and audience call for, not from the top of the table. Add your
own: WebSearch for "<product category> launch video", the studios behind films you admire, the
changelogs and launch pages of products known for their craft in this field (competitors' style,
never their content). `scan` works on any page that carries its video files. A place that
refuses or shows nothing (Dribbble, Behance, YouTube, Vimeo and most template shops do) is
skipped, never worked around; don't trouble the person with it.

Look at the product itself too: its illustrations, empty states, mascot, its changelog's
humour. A direction that grows out of these is the most its own.

**2. Look closely at the best three or four.** Study each with `--frames 24` and write in
VISION.md, with its link, what makes it good, precisely enough to build: not "smooth and modern"
but "paper shapes with dry-brush edges, two greys and black; each cut is the camera following the
hand". How things move (what leads, what follows, what overlaps, where it holds still), how one
scene becomes the next, texture and light, how little is on screen, the ending.

**3. Combine.** Each direction draws on at least two videos from different places, one for its
world and another for its movement or its story, joined to something true of this product. One
source alone is a copy. Leave out what several of them share by habit (glowing gradients on
black, a tilted floating phone, a grid of cards): that's the fashion, not the idea.

Read the `VISION.md` of the earlier videos (`video/src/videos/*/`) first: don't draw on the same
sources twice.

Take a style, a device or a rhythm, never another video's content, characters or brand. Keep the
link of anything you drew on in VISION.md.

## Directions: three different films

Before the storyboard, invent three directions that differ at a glance, not three variations on
one. Each has:

- **A world:** the medium and what's in it ("a pixel-art developer on graph paper fights the bugs
  of shipping without a plan"; "the whole film is one receipt printing, each feature a line
  item"; "the product's dashboard seen as a city at night, each feature a lit window").
- **A story device:** what carries the viewer from start to end (a hero's level-up, a before and
  after, a countdown, a single object travelling through every scene).
- **The signature moment** only this product could have, and **the ending**.
- **Type, palette and motion,** in a line, with the brand in it.
- **Pictures:** frames or `scan` pictures of the videos it draws on, so the person sees it,
  not reads it.

At least one of the three is bolder than you'd dare by default. In the browser, send them with
`session.mjs ideas` (browser.md); in the chat, describe them and ask which with the multiple-choice
tool, showing their pictures. The one they pick, mixed with anything they add, is the direction.
Write it into VISION.md.

## Building a world from scratch

Write the scenes in the video's folder (`scenes/`, `components/`), as React drawing the world:
SVG for anything drawn, CSS for type and layout, three.js (references/3d.md) for depth. Everything
is a function of the frame (`useCurrentFrame()`), lines last their `readingFrames()`, colours come
from the brand. Some techniques that come up often:

- **Hand-drawn:** SVG paths with a seeded wobble (`random(seed)` from remotion, never
  `Math.random`), drawn on with `strokeDasharray`/`strokeDashoffset`, two slightly offset strokes
  for a marker feel, hatching for fills; paper as an SVG pattern grid with an `feTurbulence` grain.
- **Pixel art:** a sprite as rows of characters mapped to a palette, drawn as `<rect>`s with
  `shapeRendering="crispEdges"`; a few frames per expression or pose, switched on the beat.
- **Handwriting and game type:** `@remotion/google-fonts` (Caveat, Kalam, Patrick Hand for hands;
  Press Start 2P, Silkscreen, VT323 for game UI), loaded in the video's folder.
- **Characters:** a small set of poses and expressions, a squash on landing, a blink now and then;
  props (a helmet, a shield, a laptop) that arrive with the story.
- **Game devices** when the story is a journey: health, levels, inventory slots filling, a boss
  bar emptying, "level up". Only when the brief's tone allows play.
- **Camera:** pan and zoom over one large drawing instead of cutting between slides, when the
  world is continuous.

The cover follows the world too: `defineVideo({ cover: false })` and make the first scene a
composed frame at frame 0 (the product's name, the promise and the world's main character or
object, all visible at once). Apps show frame 0 as the preview, so it can never start empty or
fading in.

## Before the storyboard goes out: is it its own?

- Read the scene list aloud. If it sounds like any other product's video with the words swapped,
  or like the kit's scene list, start again.
- Compare with the videos already in `video/src/videos/`: a new one doesn't reuse their world.
- Every scene traces back to the brief, the investigation, a reference or the direction they
  picked.
- Would someone describe it to a colleague after one watch ("the one with the little guy fighting
  the bug boss")? If there's nothing to describe, it isn't there yet.

The quality bar (style.md) still holds on top: specific, readable, true to the product.
