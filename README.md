# "THE TEN" — Nike × Off-White

> An interactive telling of the 2017 Nike × Off-White collaboration by Virgil Abloh: ten shoes on a wheel you can turn, open and read about.

**Live:** [the-ten-story.zoltanzsamboki.dev](https://the-ten-story.zoltanzsamboki.dev)

A design study. The page borrows its look from the collection itself: labels in "quotation marks", dashed construction lines, Helvetica, black and white, and the orange of the zip tie.

---

## Concept

The idea came from the first article I read on the topic, a Sotheby's piece on "The Ten" that showed all ten shoes arranged in a ring, toes facing out. That ring became the core of the site. The page opens with the ring spinning, then it settles into a wheel the visitor turns one shoe at a time, like flipping through the collection.

The only accent colour is the Off-White zip-tie orange, `#ff6a13`. Everything else is ink, paper and gray.

I worked on the project on 28 November 2026, five years to the day after Virgil Abloh's death.

## What you can do on it

### The intro

"nike × off-white" appears letter by letter, then "The Ten". Three short lines of the story follow word by word, the last one in bold. The ten shoes then spin in as a ring and drop into place as the wheel. A click, a key press, a scroll or a tap skips it; nothing underneath can be pressed while it plays.

### The wheel

| | Desktop and tablet | Phone (held upright) |
|---|---|---|
| What you see | Three shoes on a large arc: the highlighted one and its two neighbours | The whole ring of ten, the highlighted shoe pulled out at the top |
| How it turns | Scroll, drag, or the arrow keys | Like the click wheel of an old iPod: put a finger on the ring and move it round the centre, forwards or back |
| Feedback | An orange cursor that names the action ("Drag", "View the details") | A tick for every shoe that passes, with a sound on/off button in the bottom right corner |
| Counter | `1/10` at the top | `1/10` in the middle of the dial |

On a phone a small note with a curly dashed arrow points at the highlighted shoe: "Tap" for a closer look.

### Shoe details

Tapping or clicking the highlighted shoe opens a pop-up with three photos (side, angled, sole), the shoe's group (Revealing or Ghosting), its story, and the 2017 retail price on an orange zip-tie tag.

### Grid view

The Wheel/Grid switch lays out all ten shoes on one screen, numbered as in the official collection, with the selected shoe large at the top. On a phone the same "closer look" note sits beside it, placed so it never touches the shoe.

### Virgil's story

"Read the story" opens a pop-up with a stack of photo cards you can swipe through, and the story of the collection underneath.

### Built to hold up

- Works from a 320px phone to a large monitor, and stops growing past a 1440px-wide screen so the layout stays balanced.
- Follows the device's light or dark setting, and a Light/Dark switch (under Wheel/Grid; on phones one icon at the bottom of the switch column) overrides it, remembered on the device. In dark mode the shoe pop-up keeps a white photo panel, because the product photos are shot on white.
- Keyboard control, visible focus states and `aria` labels throughout.
- Visitors who have asked their device for reduced motion skip the intro and get a still price tag.

## Tech

- [Astro](https://astro.build) static site: markup, styles and scripts live in separate files and are bundled at build time.
- Plain CSS and JavaScript (ES modules). No UI framework and no runtime dependencies.
- Native `<dialog>` elements for the pop-ups.
- The tick is made in the browser with the Web Audio API. There is no sound file.
- Google Fonts (Archivo, JetBrains Mono) and a local FreeSans fallback.
- Static hosting on Vercel.

## Project structure

```
.
├── src/
│   ├── pages/index.astro     # the page: puts the components together, loads the scripts
│   ├── layouts/Base.astro    # <head>, fonts, global styles
│   ├── components/           # Stage, Controls, ShoeModal, StoryModal (markup only)
│   ├── styles/               # global.css imports the rest in order: base, wheel, modal,
│   │                         # controls, cursor, grid, loader, responsive
│   ├── scripts/
│   │   ├── main.js           # wheel and phone dial, tick sound, grid, pop-ups, intro animation
│   │   ├── cursor.js         # orange cursor (mouse and touchpad only)
│   │   └── sneaker-svg.js    # line drawings of the silhouettes
│   └── data/shoes.js         # the ten shoes, their texts, the story photo cards
├── public/
│   ├── fonts/                # FreeSans fallback
│   └── images/
│       ├── shoes/            # shoe cut-outs for the wheel and the grid (edited PNGs, saved as WebP)
│       ├── shoes-orig/       # the original cut-outs (no longer used)
│       ├── detail/           # three product views per shoe for the pop-up
│       ├── story/            # photos for Virgil's story
│       └── virgil*.jpg       # portrait
└── concept/index.html        # the original single-file version, kept as a snapshot (not deployed)
```

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
```

`npm run build` writes the static site to `dist/`; `npm run preview` serves that build.

The single-file concept still opens straight in a browser: `concept/index.html`.

## Deploy

Push to GitHub and import the repository in Vercel. `vercel.json` sets the Framework Preset to **Astro**, so the build command (`astro build`) and output directory (`dist`) need no further settings. The site is served at `the-ten-story.zoltanzsamboki.dev`.

## Process

Designed by Zoltan and built iteratively with Claude, from the first wheel sketch to the phone dial. Each change was reviewed visually in the browser on desktop and phone before the next step.

## Credits

- Concept reference: Sotheby's, Oliver Vonderahe, on Nike × Off-White "The Ten" (9 March 2023).
- Photos of Virgil Abloh are from Wikimedia Commons under CC BY-SA, except the three `nike-*.jpg` story photos, which are from Nike's announcement of The Ten (© Nike, not CC-licensed). Each source is credited on the page.
- Shoe product photos are from retailer product pages and are used here for study purposes only.

## Disclaimer

This is a non-commercial design study. It is not affiliated with Nike, Off-White or the estate of Virgil Abloh. Nike, Off-White and "The Ten" are trademarks of their respective owners.
