# "THE TEN" — Nike × Off-White

> A deconstructed, interactive landing page for the 2017 Nike × Off-White collaboration by Virgil Abloh.

A design study. Ten shoes sit on a wheel you can turn, open and read about, styled after the collection itself: quotation marks, exposed construction, and the orange zip tie.

**Live:** [the-ten-site.zoltanzsamboki.dev](https://the-ten-site.zoltanzsamboki.dev)

---

## Concept

The idea came from the first article I read on the topic, a Sotheby's piece on "The Ten" that showed all ten shoes arranged in a ring, toes facing out. That ring became the core of the site. The page opens with the ring spinning, which then settles into a large wheel. The visitor turns it one shoe at a time, like flipping through the collection.

The visual language borrows from the shoes: labels in "quotation marks", dashed construction lines, Helvetica, mostly black and white, and the Off-White zip-tie orange `#ff6a13` as the only accent colour.

I worked on the project on 28 November 2026, five years to the day after Virgil Abloh's death.

## Features

- **Intro animation:** "nike × off-white" builds up and "The Ten" appears. Three short facts come in word by word, then the ten shoes spin in a ring and drop into place as the wheel.
- **Shoe wheel:** ten shoes on a large circle, turned one at a time by scroll, mouse drag, touch swipe or the arrow keys. It loops endlessly. The top shoe is in colour with its name below, and a `1/10` counter shows where you are.
- **Shoe details:** clicking the highlighted shoe opens a pop-up with three photos (side, angled, sole), the shoe's group (Revealing or Ghosting), its story, and the 2017 retail price on an orange zip-tie tag.
- **Grid view:** a Wheel/Grid switch lays out all ten shoes on one screen, numbered as in the official collection, with the selected shoe large at the top.
- **Virgil's story:** "Read the story" opens a pop-up with swipeable photo cards and scrollable text about Virgil Abloh.
- **Custom cursor:** with a mouse or touchpad, a small orange dot shows a label in quotes, such as "View the details", "Drag" or "Read". Touch devices keep normal tapping.
- **Responsive and capped:** works on phones and tall screens, and stops growing past a 1440px-wide screen so the layout stays balanced on large monitors.
- **Accessible basics:** keyboard control, focus states, `aria` labels, and reduced motion respected for the swinging price tag.

## Tech

- [Astro](https://astro.build) static site: markup, styles and scripts live in separate files and are bundled at build time.
- Plain CSS and JavaScript (ES modules): no UI framework, no runtime dependencies.
- Native `<dialog>` elements for the pop-ups.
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
│   │   ├── main.js           # wheel, grid, pop-ups, intro animation
│   │   ├── cursor.js         # orange cursor (mouse and touchpad only)
│   │   └── sneaker-svg.js    # line drawings of the silhouettes
│   └── data/shoes.js         # the ten shoes, their texts, the story photo cards
├── public/
│   ├── fonts/                # FreeSans fallback
│   └── images/
│       ├── shoes/            # wheel cut-outs (edited PNGs, saved as WebP)
│       ├── shoes-orig/       # larger cut-outs used in the grid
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

Push to GitHub and import the repository in Vercel. `vercel.json` sets the Framework Preset to **Astro**, so the build command (`astro build`) and output directory (`dist`) need no further settings.

## Process

Designed by Zoltan and built iteratively with Claude: **111 versions** and **79 design comments**, from the first wheel sketch to the final cursor. Each change was reviewed visually in the browser on desktop and phone before the next step.

## Credits

- Concept reference: Sotheby's, Oliver Vonderahe, on Nike × Off-White "The Ten" (9 March 2023).
- Photos of Virgil Abloh are from Wikimedia Commons under CC BY-SA. Each photographer is credited on the page.
- Shoe product photos are from retailer product pages and are used here for study purposes only.

## Disclaimer

This is a non-commercial design study. It is not affiliated with Nike, Off-White or the estate of Virgil Abloh. Nike, Off-White and "The Ten" are trademarks of their respective owners.
