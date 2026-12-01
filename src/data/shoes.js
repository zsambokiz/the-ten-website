/* The ten shoes and the texts that go with them. */
export const SPECS = {
  "Air Jordan 1":    { cut: "high", sole: 12, airText: true, foamText: true, floatSwoosh: true, swooshX: 170, swooshScale: 1.05, laceText: true },
  "Blazer Mid":      { cut: "mid",  sole: 9,  floatSwoosh: true, stitchSole: true, swooshX: 184, swooshScale: 1.3 },
  "Air Force 1 Low": { cut: "low",  sole: 16, stitchSole: true, airText: true, swooshX: 176, swooshScale: 1 },
  "Air Max 97":      { cut: "low",  sole: 18, soleType: "air97", swooshX: 118, swooshScale: .45 },
  "Zoom Fly SP":     { cut: "low",  sole: 22, soleType: "zoom", rocker: true, swooshX: 172, swooshScale: .9 },
  "Chuck Taylor":    { cut: "high", sole: 11, soleType: "chuck", mark: "star" },
  "Air Max 90":      { cut: "low",  sole: 18, soleType: "air90", airText: true, swooshX: 164, swooshScale: .8 },
  "React Hyperdunk": { cut: "high", sole: 20, soleType: "zoom", swooshX: 172, swooshScale: .9 },
  "Air Presto":      { cut: "low",  sole: 20, soleType: "presto", strap: true, airText: true, laceText: true, swooshX: 104, swooshScale: .5 },
  "Air VaporMax":    { cut: "low",  sole: 14, soleType: "vapor", floatSwoosh: true, swooshX: 174, swooshScale: .85 }
};

/* The ten, clockwise. Add "src" (transparent PNG, toe pointing outward/up)
   to replace a numbered placeholder with a real photo. */
export const REVEALING = "Revealing: cut open by hand with a seam ripper and an X-ACTO knife, so the construction shows.";
export const GHOSTING = "Ghosting: translucent uppers that let you see straight through to the build underneath.";
/* where the toe tip sits across each photo, as a share of the shoe's length (measured from the cutouts).
   The photos are turned 90deg, so this becomes a sideways shift that puts every toe on the centre line, above the name */
export const TOE = { aj1: .2068, blazer: .2051, af1: .1334, am97: .109, zoom: .047, chuck: .1771, am90: .1387, hyper: .1689, presto: .082, vapor: .1172 };
export const toeOf = s => TOE[(s.src || "").split("/").pop().replace(".webp", "")] || 0;

/* numbered in the order Nike's announcement lists them (21 Aug 2017): the five Revealing, then the five Ghosting. The article itself
   prints no numbers. SHOES below is in the same order, so the 1/10 counter and these numbers always match */
export const NUM = { aj1: 1, am90: 2, presto: 3, vapor: 4, blazer: 5, chuck: 6, zoom: 7, af1: 8, hyper: 9, am97: 10 };
export const numOf = sh => NUM[(sh.src || "").split("/").pop().split(".")[0]] || 0;
/* TEST, grid view: the big name behind the highlighted shoe (.g-big in grid.css).
   lines: how the name is split; the second line fills the grid's width and the shoe stands on it, over the end of the first.
   "Blazer Mid" starts with "Nike", because "Mid" alone stretched to the full width would leave no room for the shoe.
   foot: the empty space under the sole in the photo, divided by the photo's width. Measure it again if a photo changes */
export const BIG = {
  aj1:    { lines: ["Air", "Jordan 1"], foot: .014 },
  am90:   { lines: ["Air", "Max 90"], foot: .015 },
  presto: { lines: ["Air", "Presto"], foot: .021 },
  vapor:  { lines: ["Air", "VaporMax"], foot: .015 },
  blazer: { lines: ["Nike", "Blazer Mid"], foot: .021 },
  chuck:  { lines: ["Chuck", "Taylor"], foot: .010 },
  zoom:   { lines: ["Zoom", "Fly SP"], foot: .034 },
  af1:    { lines: ["Air", "Force 1 Low"], foot: .011 },
  hyper:  { lines: ["React", "Hyperdunk"], foot: .018 },
  am97:   { lines: ["Air", "Max 97"], foot: .020 }
};
export const SHOES = [
  { name: "Air Jordan 1",    group: "Revealing", src: "images/shoes/aj1.webp", price: 190,
    note: "The first Air Jordan of The Ten. Intentional zip tie, exposed foam, sans-serif text in quotation marks and a deconstructed floating Swoosh." },
  { name: "Air Max 90",      group: "Revealing", src: "images/shoes/am90.webp", price: 160 },
  { name: "Air Presto",      group: "Revealing", src: "images/shoes/presto.webp", price: 160,
    note: "Heel strap, aged caging, a tonal stitched-on Swoosh, a red zip tie, and \"AIR\" and \"SHOELACES\" printed on the shoe." },
  { name: "Air VaporMax",    group: "Revealing", src: "images/shoes/vapor.webp", price: 250 },
  { name: "Blazer Mid",      group: "Revealing", src: "images/shoes/blazer.webp", price: 130,
    note: "First taken apart in The Ten in 2017. It came back the following year as the \"All Hallows Eve\" pair with an oversized orange Swoosh." },
  { name: "Chuck Taylor",    group: "Ghosting",  src: "images/shoes/chuck.webp", price: 130 },
  { name: "Zoom Fly SP",     group: "Ghosting",  src: "images/shoes/zoom.webp", price: 170 },
  { name: "Air Force 1 Low", group: "Ghosting",  src: "images/shoes/af1.webp", price: 170 },
  { name: "React Hyperdunk", group: "Ghosting",  src: "images/shoes/hyper.webp", price: 200 },
  { name: "Air Max 97",      group: "Ghosting",  src: "images/shoes/am97.webp", price: 160 }
];

/* photo cards in the story pop-up */
export const STORY_CARDS = [
  { src: "images/story/virgil-columbia-blazer.jpg", alt: "Virgil Abloh with an Off-White Nike Blazer on the table in front of him, Columbia GSAPP, 2017", cap: "With an Off-White Blazer · Columbia GSAPP, New York, Feb 2017 · Photo: GSAPPstudent · CC BY-SA 4.0" },
  { src: "images/story/virgil-columbia-talk.jpg", alt: "Virgil Abloh lecturing at Columbia GSAPP, 2017", cap: "Lecturing on design · Columbia GSAPP, New York, Feb 2017 · Photo: GSAPPstudent · CC BY-SA 4.0" },
  { src: "images/story/nike-workshop.jpg", alt: "Virgil Abloh seen from above, working on a sneaker at a table covered with shoes, markers and loose Swooshes", cap: "Working on the shoes · \"The Ten\", 2017 · Photo: Nike" },
  { src: "images/story/nike-markers.jpg", alt: "A hand holding a bunch of paint markers, next to a black shoelace with orange tips", cap: "Markers and \"SHOELACES\" · \"The Ten\", 2017 · Photo: Nike" },
  { src: "images/story/nike-portrait.jpg", alt: "Portrait of Virgil Abloh in a white T-shirt with a hand-drawn Swoosh and the word LOGO in quotation marks", cap: "Virgil Abloh, \"LOGO\" T-shirt · \"The Ten\", 2017 · Photo: Nike" },
  { src: "images/story/virgil-paris.jpg", alt: "Virgil Abloh at Paris Fashion Week, 2019", cap: "Paris Fashion Week, March 2019 · Photo: Myles Kalus Anak Jihem · CC BY-SA 4.0" },
  { src: "images/story/maybach.jpg", alt: "The Mercedes-Maybach S-Class designed by Virgil Abloh", cap: "Mercedes-Maybach S-Class by Virgil Abloh, finished after his death · Photo: Tokumeigakarinoaoshima · CC BY-SA 4.0" }
];
