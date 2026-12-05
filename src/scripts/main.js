/* Wheel, grid, pop-ups and the intro animation. */
import { GHOSTING, REVEALING, SHOES, SPECS, numOf, toeOf, STORY_CARDS, BIG } from "../data/shoes.js";
import { sneakerSVG } from "./sneaker-svg.js";

const N = SHOES.length, STEP = 360 / N;
/* the three shoes on show sit wider apart on the orbit than a tenth of it, so the side ones reach toward the screen edges */
const SPREAD_WIDE = 36;   /* close together, like the Sotheby's ring */
const SPREAD_NARROW = 50;   /* under 600px: more room between the three shoes */
const narrowMQ = matchMedia("(max-width: 599px)");
/* phones held upright: the whole ring of ten is on show, the highlighted shoe pulled out bigger at 12 o'clock (see fit()) */
const ringMQ = matchMedia("(max-width: 640px) and (orientation: portrait)");
ringMQ.addEventListener("change", () => { if (typeof fit === "function") fit(); if (typeof render === "function") render(); });
let SPREAD = narrowMQ.matches ? SPREAD_NARROW : SPREAD_WIDE;
/* half circle: on every screen except phones held upright (the full ring), the wheel shows the top half of its circle,
   five shoes show at once, 30deg apart (HALF_GAP), on a wheel that turns as one piece. Phones held upright keep the full ring */
const tallScreenMQ = matchMedia("(orientation: portrait)");
/* EXPERIMENT ?full (e.g. localhost:3108/?full): on desktop too, the full ring of ten in the middle of the screen with the 1/10 counter in its centre,
   and the heading and portrait in the top right corner (as in the grid view). Without ?full nothing changes */
const FULL_EXP = new URLSearchParams(location.search).has("full");
if (FULL_EXP) document.documentElement.classList.add("exp-full");
const isRing = () => ringMQ.matches || FULL_EXP;
/* EXPERIMENT ?old (e.g. localhost:3108/?old): the first version on desktop and tablets, three shoes on a wide arc (the highlighted one and its two neighbours) */
const OLD_EXP = new URLSearchParams(location.search).has("old");
const halfArc = () => !isRing() && !OLD_EXP;   /* the default: half of the circle, five shoes */
/* half circle: the five on show sit 30deg apart (closer than a tenth of the circle, 36deg). The wheel still turns as one piece: each shoe keeps
   its place on it while it is on show; only the hidden ones at the bottom, out of sight, are moved round to the other side */
const HALF_GAP = 30;
tallScreenMQ.addEventListener("change", () => { if (typeof fit === "function") fit(); if (typeof render === "function") render(); });
document.getElementById("stage").style.setProperty("--spread", SPREAD + "deg");
narrowMQ.addEventListener("change", e => {
  SPREAD = e.matches ? SPREAD_NARROW : SPREAD_WIDE;
  document.getElementById("stage").style.setProperty("--spread", SPREAD + "deg");
  if (typeof render === "function") render();
});

const stage = document.getElementById("stage");
const wheel = document.getElementById("wheel");

const slots = SHOES.map((s, i) => {
  const el = document.createElement("div");
  el.className = "slot";
  el.style.setProperty("--i", i);
  const n = String(i + 1).padStart(2, "0");
  el.innerHTML = `<span class="label">"${s.name}"</span>
    <button class="hit" type="button" tabindex="-1" aria-label="View the shoe: ${s.name}">
      <span class="shoe drawn">${s.src ? `<img src="${s.src}" alt="" style="--toe:${toeOf(s)}">` : sneakerSVG({ ...SPECS[s.name], group: s.group })}
        <span class="view" aria-hidden="true"><span>"View</span><b>the shoe"</b></span>
      </span>
      <span class="g-cta"><i class="zt">"View the details"</i></span>
    </button>`;
  el.querySelector(".hit").addEventListener("click", () => {
    if (el.classList.contains("is-active")) openModal(i);
    else if (isRing()) turnTo(i);   /* phones (full ring): tapping any other shoe turns the dial until that shoe is the highlighted one */
    else if (halfArc() && el.classList.contains("is-arc")) { const idx = currentIdx(); halfTurn(((i - idx + N + N / 2) % N) - N / 2); }   /* half circle: any shoe on show turns to the middle */
    else if (el.classList.contains("is-near")) turn(Math.sign(parseFloat(el.style.getPropertyValue("--rel"))));   /* desktop arc: the shoe left or right of the highlighted one turns the wheel one step to bring it to the middle; it never opens the details */
  });
  wheel.appendChild(el);
  return el;
});

const now = document.createElement("div");
now.className = "now";
now.innerHTML = `<button type="button" class="now-arrow" data-dir="-1" aria-label="Previous shoe">←</button><span class="now-name" role="button" tabindex="0" aria-live="polite"><i class="zt"><i class="zt-in"></i></i></span><button type="button" class="now-arrow" data-dir="1" aria-label="Next shoe">→</button>`;
stage.appendChild(now);
const nowName = now.querySelector(".now-name");
/* the name under the wheel opens the highlighted shoe's details, like the shoe itself */
nowName.addEventListener("pointerdown", e => e.stopPropagation());   /* not a wheel drag */
nowName.addEventListener("click", e => { e.stopPropagation(); if (!loading) openModal(currentIdx()); });
nowName.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); openModal(currentIdx()); } });
now.querySelectorAll(".now-arrow").forEach(b => {
  b.addEventListener("pointerdown", e => e.stopPropagation());   /* not a wheel drag */
  b.addEventListener("click", e => { e.stopPropagation(); turn(+b.dataset.dir); });
});
let nameTimer = 0;
function showName(name) {
  const t = `"${name}"`;
  const txt = nowName.querySelector(".zt-in");
  if (txt.textContent === t) return;
  const put = () => {
    txt.textContent = t;
    nowName.style.setProperty("--zw", (nowName.querySelector(".zt").offsetLeft + txt.offsetWidth) + "px");   /* head + the new name: the full zip tie */
    now.classList.add("in");          /* 0 to 100% */
  };
  clearTimeout(nameTimer);
  if (!txt.textContent) { put(); return; }
  if (document.getElementById("modal")?.open) {   /* the pop-up steps through the shoes: behind it the zip tie stays closed, only the name changes */
    nowName.style.transition = "none"; put(); void nowName.offsetWidth; nowName.style.transition = "";
    return;
  }
  now.classList.remove("in");         /* 100% to 0 first */
  nameTimer = setTimeout(put, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300);
}
addEventListener("resize", () => {     /* the label's font size changes with the screen: re-measure */
  const txt = nowName.querySelector(".zt-in");
  if (txt.textContent) nowName.style.setProperty("--zw", (nowName.querySelector(".zt").offsetLeft + txt.offsetWidth) + "px");
});

/* fit: the upright highlighted shoe gets all the height between the heading and the name line */
const headLine2 = document.querySelector(".headline .l2");
const tallScreen = matchMedia("(orientation: portrait)");   /* phones and tablets held upright: the shoe is centred under the heading */
const themeSwitch = document.querySelector(".switch.theme");
function fit() {
  if (document.body.classList.contains("mode-grid")) return;   /* the grid's small heading would make the (hidden) wheel's shoes grow: keep the wheel as it was */
  const H = stage.clientHeight, W = stage.clientWidth;
  const headBottom = headLine2.getBoundingClientRect().bottom - stage.getBoundingClientRect().top;
  const k = Math.max(1, Math.min(W / 1440, H / 900));   /* past 1440x900 the composition scales up as one (CSS uses the same rule) */
  const gap = Math.max(40, Math.min(H, 900 * k) * .07), nameRoom = 64 * k;   /* breathing room under the heading; the room for the name's zip tie, which also grows with the screen */
  let len = H - headBottom - gap - nameRoom;
  len = Math.max(160, Math.min(len, 400 * k, W * .85));   /* on narrow screens the width limits it; past 1440x900 it grows with the screen */
  let rise = nameRoom + len / 2;
  if (tallScreen.matches) {   /* tablets in portrait: a bigger shoe, centred in the space between the heading and the name line */
    const avail = H - headBottom - nameRoom;
    len = Math.max(160, Math.min(W * .85, avail * .92, 800));   /* 25% bigger than before (was .68 / .85 / 640) */
    rise = H - (headBottom + avail / 2);
  }
  stage.classList.toggle("ring", isRing());
  stage.classList.toggle("half", halfArc());
  stage.style.removeProperty("--r");
  stage.style.removeProperty("--half-name");
  if (halfArc()) {
    /* half circle (desktop and tablets): five shoes on show, 30deg apart. The outer two (1st and 5th, 60deg out) always sit just above the
       bottom of the screen. The highlighted shoe gets the full desktop size (400px at 1440x900) and its place under the heading when the
       screen is wide enough; on narrower screens the circle is limited by the width, the shoes shrink with it and the highlighted shoe sits lower,
       so the outer shoes stay at the bottom. rise = the highlighted shoe's centre above the screen bottom, low = the outer shoes' centre above it */
    const c72 = Math.cos(2 * HALF_GAP * Math.PI / 180), s72 = Math.sin(2 * HALF_GAP * Math.PI / 180);   /* the outer shoes' angle (60deg) */
    const Lcap = 470 * k;   /* bigger than the old arc's 400px: the half circle is about the shoes */
    let L = Lcap, r = 0, low = 0;
    for (let n = 0; n < 12; n++) {   /* size and circle depend on each other: settle them together (converges in a few rounds) */
      low = nameRoom * .4 + L * .22;
      r = (H - headBottom - gap - L * .22 - low) / (1 - c72);   /* as big as the height allows */
      r = Math.max(80, Math.min(r, (W / 2 - 16 - L * .42) / s72));   /* ...and the width: the outer shoes stay inside the screen */
      L = Math.min(Lcap, r * .92);   /* never so big that it touches its neighbours */
    }
    len = Math.max(100, L * .85);   /* all the shoes 15% smaller than the room allows, on the same circle: the highlighted one only just reaches into the heading */
    rise = low + r * (1 - c72);
    stage.style.setProperty("--r", r + "px");
    /* the name label goes to the circle's centre; when that is below the screen, as high as it can go and still be "the centre":
       level with the outer shoes, in the middle of the opening between them */
    stage.style.setProperty("--half-name", Math.max(48, Math.max(rise - r, low) - 36 * k) + "px");   /* 36px lower, so the highlighted shoe, which grows on hover, never touches it */
  }
  if (isRing()) {
    /* s = length of a shoe on the ring, r = ring radius (shoes nearly touching), A = length of the highlighted shoe,
       which stands on the ring at 12 o'clock and reaches up towards the heading */
    const linkBottom = document.getElementById("menu-btn").getBoundingClientRect().bottom - stage.getBoundingClientRect().top;   /* the dial starts under the header and the menu box; the boxes the menu opens lie over the dial */
    const top = Math.max(headBottom + 18, linkBottom + 8), bottom = H - nameRoom - 14, avail = bottom - top;   /* the name line stays at the bottom of the screen, under the dial */
    const K = 1.6;   /* the highlighted shoe is 1.6 times the others, never double */
    const s = Math.min(W * .33, avail / (2.52 + K)), A = K * s;
    const r = .96 * s, outer = r + s / 2, spare = Math.max(0, avail - (2.52 * s + A));
    const yc = bottom - outer - spare / 2;   /* ring centre */
    len = A; rise = H + r - yc;
    stage.style.setProperty("--r", r + "px");
    stage.style.setProperty("--ring-k", s / A);
    stage.style.setProperty("--ring-lift", (.1 * s + A / 2) + "px");
    stage.style.setProperty("--tip-y", (yc - r - .1 * s - A / 2) + "px");   /* the "Tap to open the details" arrow points at the middle of the highlighted shoe... */
    stage.style.setProperty("--tip-gap", (.1 * A + 22) + "px");   /* ...and stops a little left of its sole */
    document.body.style.setProperty("--ring-cy", yc + "px");   /* where the 1/10 counter goes: the middle of the dial */
  }
  stage.style.setProperty("--shoe-len", len + "px");
  stage.style.setProperty("--rise", rise + "px");
  stage.style.setProperty("--head-bottom", headBottom + "px");
}
fit();
addEventListener("resize", fit);
addEventListener("resize", () => setTimeout(fit, 650));   /* again once the heading has finished sliding (rotating a tablet moves it) */
if (document.fonts) document.fonts.ready.then(fit);

/* light / dark: follows the device until the visitor picks one; the pick is remembered on this device
   (Base.astro applies a remembered pick before the first paint) */
const darkMQ = matchMedia("(prefers-color-scheme: dark)");
function showTheme() {
  const t = document.documentElement.dataset.theme || (darkMQ.matches ? "dark" : "light");
  themeSwitch.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.theme === t)));
}
showTheme();
darkMQ.addEventListener("change", showTheme);
themeSwitch.querySelectorAll("button").forEach(b => b.addEventListener("click", e => {
  e.stopPropagation();
  document.documentElement.dataset.theme = b.dataset.theme;
  try { localStorage.setItem("ten-theme", b.dataset.theme); } catch (err) {}
  showTheme();
  requestAnimationFrame(() => themeSwitch.querySelector('[aria-pressed="false"]')?.focus({ preventScroll: true }));   /* only one icon shows and it swaps, so keep the keyboard focus on what is now showing */
}));

/* the tick: a very short, bright click, made in the browser (no sound file). Browsers only allow sound after a touch or a key press, so it is switched on by the first one */
let actx = null, tickBuf = null;
function unlockSound() {
  try {
    if (!actx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = new AC();
      const n = Math.floor(actx.sampleRate * .03), d = (tickBuf = actx.createBuffer(1, n, actx.sampleRate)).getChannelData(0);
      for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / n, 6);   /* a burst of noise that dies away within 30ms */
    }
    if (actx.state !== "running") actx.resume();
  } catch (e) {}
}
["touchstart", "touchend", "pointerdown", "keydown"].forEach(ev => window.addEventListener(ev, unlockSound, { passive: true }));
/* the sound switch (bottom right on phones, a box in the top left column on desktop and tablets): the choice is remembered on this device */
let soundOn = true;
try { soundOn = localStorage.getItem("ten-sound") !== "off"; } catch (e) {}
const soundBtn = document.getElementById("sound");
function showSound() {
  soundBtn.setAttribute("aria-pressed", soundOn);
  soundBtn.setAttribute("aria-label", soundOn ? "Sound on. Switch the tick sound off" : "Sound off. Switch the tick sound on");
}
showSound();
soundBtn.addEventListener("click", () => {
  soundOn = !soundOn; showSound();
  try { localStorage.setItem("ten-sound", soundOn ? "on" : "off"); } catch (e) {}
  if (soundOn) { unlockSound(); tick(); }   /* one tick to confirm it is back on */
});
function tick() {
  if (!soundOn || !actx || actx.state !== "running") return;
  const src = actx.createBufferSource(), band = actx.createBiquadFilter(), vol = actx.createGain();
  src.buffer = tickBuf; band.type = "bandpass"; band.frequency.value = 2600; band.Q.value = 1.2; vol.gain.value = .5;
  src.connect(band).connect(vol).connect(actx.destination); src.start();
}
/* step grows forever in either direction, so the wheel never "rewinds" */
let step = 0;
let dialRot = null;   /* phones: the wheel's angle in degrees while a finger is turning it like a dial (null = resting on a shoe) */
let lastIdx = null;
function render() {
  const idx = ((step % N) + N) % N;
  slots.forEach((el, i) => {
    const on = i === idx;
    const d = Math.min((i - idx + N) % N, (idx - i + N) % N);
    el.classList.toggle("is-active", on);
    el.classList.toggle("is-near", d === 1);
    el.classList.toggle("is-arc", halfArc() && d <= 2);   /* half circle: five on show */
    el.querySelector(".hit").tabIndex = on ? 0 : -1;
    const sd = ((i - idx + N + N / 2) % N) - N / 2;   /* signed distance from the highlighted shoe */
    el.style.setProperty("--rel", Math.max(-1, Math.min(1, sd)));
    el.style.setProperty("--a", isRing() ? `${i * STEP}deg` : halfArc() ? `${(sd + step) * HALF_GAP}deg` : `${sd * SPREAD}deg`);   /* half circle: (sd + step) stays the same for a shoe while it is on show, so it rides the turning wheel */   /* like the phone ring, every shoe keeps its own tenth of the circle and the wheel itself turns (below) */
  });
  /* full ring: the whole wheel turns as one piece, so all ten shoes travel together on every turn; the angle never rewinds */
  wheel.style.rotate = isRing() ? `${dialRot === null ? -step * STEP : dialRot}deg` : halfArc() ? `${-step * HALF_GAP}deg` : "";   /* half circle: the whole wheel spins too (CSS eases rotate); shoes fade out as they leave the five on show */
  wheel.style.setProperty("--wrot", halfArc() ? `${-step * HALF_GAP}deg` : "0deg");   /* for the shadows: the wheel's angle once it has turned */   /* while a finger is turning the dial, the wheel sits exactly where the finger has put it */
  if (lastIdx !== null && idx !== lastIdx && mode === "wheel") tick();   /* one tick for every shoe that passes (phones and desktop) */
  lastIdx = idx;
  showName(SHOES[idx].name);
  if (typeof showCount === "function") showCount(idx);
}
function turn(dir) { if (modal.open || story.open || loading) return; step += dir; render(); }
/* half circle: a clicked shoe two places out turns the wheel two steps in one glide; one tick for each shoe that passes the top,
   read off the wheel's real angle while it turns (so two shoes = two ticks, in time with the movement) */
let halfRun = 0;
function halfTurn(d) {
  if (!d || modal.open || story.open || loading) return;
  if (Math.abs(d) === 1) { turn(d); return; }   /* one step: render() ticks once, as for a scroll or a key */
  const run = ++halfRun, from = -step * HALF_GAP, t0 = performance.now();
  lastIdx = ((step + d) % N + N) % N;   /* the ticks come from the loop below, not from render() */
  step += d; render();
  let ticked = 0;
  (function follow() {
    if (run !== halfRun) return;
    const gone = Math.abs((parseFloat(getComputedStyle(wheel).rotate) || 0) - from);
    const passed = Math.min(Math.abs(d), Math.floor(gone / HALF_GAP + .5));
    while (ticked < passed) { ticked++; tick(); }
    if (ticked < Math.abs(d) && performance.now() - t0 < 1000) requestAnimationFrame(follow);
    else while (ticked < Math.abs(d)) { ticked++; tick(); }
  })();
}
/* phones: a tapped shoe turns the shortest way round to the top (right side anticlockwise, left side clockwise).
   A tap turns slower than a finger on the dial: a calm glide, a little longer for every shoe it travels,
   with one tick each time a shoe passes the top (read off the wheel's real angle while it moves) */
let turnRun = 0;
function turnTo(i) {
  if (modal.open || story.open || loading) return;
  const idx = ((step % N) + N) % N, d = ((i - idx + N + N / 2) % N) - N / 2;
  if (!d) return;
  const run = ++turnRun, dur = .7 + .25 * Math.abs(d);   /* 0.95s for one shoe, up to 1.95s for half the ring */
  wheel.style.transitionDuration = dur + "s";
  wheel.style.transitionTimingFunction = "cubic-bezier(.45,.05,.2,1)";   /* eases in and out, so the turn is easy to follow */
  const from = -step * STEP;
  lastIdx = i;   /* the ticks come from the loop below, not from render() */
  step += d; render();
  /* the big size follows the glide, not the tap: the old shoe stays big until it has left the top,
     and the tapped shoe grows during the last stretch, so it is full size as it arrives */
  const show = k => slots.forEach((el, j) => el.classList.toggle("is-active", j === k));
  show(idx);
  let ticked = 0;
  const t0 = performance.now(), total = Math.abs(d) * STEP;
  (function follow() {
    if (run !== turnRun) { render(); return; }
    const ang = parseFloat(getComputedStyle(wheel).rotate) || 0, gone = Math.abs(ang - from);
    const passed = Math.min(Math.abs(d), Math.round(gone / STEP));
    while (ticked < passed) { ticked++; tick(); }
    show(gone < STEP * .4 ? idx : total - gone < STEP * .9 ? i : -1);
    if (performance.now() - t0 < dur * 1000 + 60) requestAnimationFrame(follow);
    else { while (ticked < Math.abs(d)) { ticked++; tick(); } wheel.style.transitionDuration = wheel.style.transitionTimingFunction = ""; render(); }
  })();
}
/* counter at the top centre: 1/10, 2/10 ... follows the wheel (display only, not clickable) */
const count = document.createElement("div");
count.className = "count"; count.setAttribute("role", "status");
count.innerHTML = `<span class="c-now">1</span><span class="c-total">/${N}</span>`;
stage.after(count);
const countNow = count.querySelector(".c-now");
function showCount(idx) { countNow.textContent = idx + 1; count.setAttribute("aria-label", `Shoe ${idx + 1} of ${N}`); }

/* ---------- modal ---------- */
const modal = document.getElementById("modal");
let modalIdx = 0;   /* the shoe the pop-up shows */
const viewsOf = s => { const key = s.src ? s.src.split("/").pop().split(".")[0] : ""; return s.src ? [1, 2, 3].map(n => `images/detail/${key}-${n}.jpg`) : []; };
/* the photos of the shoes before and after the one on show are loaded and decoded ahead, so stepping to them never shows an empty column */
const photoCache = new Map();
function photo(src) {
  if (!photoCache.has(src)) { const im = new Image(); im.src = src; photoCache.set(src, im.decode().catch(() => {})); }
  return photoCache.get(src);
}
function preloadAround(i) { [-1, 1].forEach(d => viewsOf(SHOES[(i + d + N) % N]).forEach(photo)); }
function fillModal(i, stepping) {
  modalIdx = i;
  const s = SHOES[i];
  const n = String(i + 1).padStart(2, "0");
  document.getElementById("m-tag").textContent = `"${s.group.toUpperCase()}"`;
  const mImg = document.getElementById("m-img");
  /* the old photo stays until the new one is decoded, then they swap in one frame: the column is never empty. Not draggable, so a mouse can swipe it; keeps the zoom button */
  const setMain = (src, dir) => {
    const im = new Image(); im.src = src; im.alt = s.name; im.draggable = false;
    const swap = () => { if (!im.isConnected && mImg.dataset.want === src) { mImg.querySelectorAll("img, .drawing").forEach(x => x.remove()); mImg.prepend(im); if (dir) slideIn(im, dir); } };
    mImg.dataset.want = src;
    if (!stepping && !mImg.querySelector("img")?.src.endsWith(src)) mImg.querySelectorAll("img, .drawing").forEach(x => x.remove());   /* opening: never show the last shoe's photo */
    if (im.complete && im.naturalWidth) swap(); else im.decode().then(swap, swap);
  };
  /* gallery: the three Farfetch views (side, angled, sole); the wheel cutout is not used here */
  const views = viewsOf(s);
  if (views.length) setMain(views[0], stepping);
  else { mImg.dataset.want = ""; mImg.querySelectorAll("img, .drawing").forEach(x => x.remove()); mImg.insertAdjacentHTML("afterbegin", `<div class="drawing">${sneakerSVG({ ...SPECS[s.name], group: s.group })}</div>`); }
  preloadAround(i);
  document.getElementById("m-zoom").hidden = !views.length;   /* a drawing has nothing to zoom into */
  const th = document.getElementById("m-thumbs");
  th.innerHTML = views.map((v, k) =>
    `<button type="button" class="${k ? "" : "is-on"}" data-src="${v}" aria-label="View ${k + 1}"><img src="${v}" alt=""></button>`).join("");
  th.querySelectorAll("button").forEach(b => b.addEventListener("click", () => {
    th.querySelectorAll("button").forEach(x => x.classList.toggle("is-on", x === b));
    setMain(b.dataset.src);
    if (zoomOpen()) { zImg.src = b.dataset.src; if (zImg.complete) zoomLayout(); }   /* zoomed in: the new view shows zoomed too */
  }));
  document.getElementById("m-price").textContent = s.price ? "$" + s.price : "-";
  const pr = document.querySelector(".price"), pin = pr.querySelector(".pin");   /* restart the swing each time the pop-up opens, and the pin's counter-turn with it; stepping to another shoe inside it, the tag only changes its price */
  if (!stepping) { pr.style.animation = pin.style.animation = "none"; void pr.offsetWidth; pr.style.animation = pin.style.animation = ""; }
  document.getElementById("m-num").textContent = `${String(numOf(s) || i + 1).padStart(2, "0")} / 10  ·  c. 2017`;
  const nameEl = document.getElementById("m-name");
  nameEl.textContent = `"${s.name}"`;
  nameEl.classList.toggle("is-long", Math.max(...s.name.split(" ").map(w => w.length)) > 7);   /* VaporMax, Hyperdunk */
  document.getElementById("m-note").textContent =
    (s.note ? s.note + " " : "") + (s.group === "Revealing" ? REVEALING : GHOSTING);
  closeZoom(true);
}
function openModal(i) {
  fillModal(i);
  modal.showModal();
  requestAnimationFrame(() => modal.classList.add("is-open"));
}
/* the arrows, a swipe on the photo or the Left / Right keys step to the shoe before or after, in the pop-up itself.
   Behind the veil the wheel (or the grid) quietly follows: the same shoe is highlighted when the pop-up closes, without a tick */
/* the new shoe slides in from the side it comes from. The photo itself is moved, not its column: fading the column would cut the photo off
   from the page behind it, and its white background (blended away with multiply) would show while it moves */
function slideIn(el, dir) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  el.animate([{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: "none" }], { duration: 380, easing: "cubic-bezier(.22,.8,.25,1)" });
}
let stepRun = 0;
async function modalStep(dir) {
  if (!modal.open) return;
  const run = ++stepRun, i = (modalIdx + dir + N) % N;
  modalIdx = i;   /* a second quick press goes on from here */
  const first = viewsOf(SHOES[i])[0];
  if (first) await photo(first);   /* the new photo is ready before the old one goes: nothing flashes through */
  if (run !== stepRun || !modal.open) return;
  fillModal(i, dir);
  lastIdx = i;   /* silent: render() ticks only when the shoe changes from lastIdx */
  step += ((i - currentIdx() + N + N / 2) % N) - N / 2; render();   /* by the shortest way to the shoe on show, so quick presses that skipped a photo still line up */
  if (mode === "grid") renderGrid();
  modal.querySelectorAll(".m-text > :not(.m-close)").forEach(el => slideIn(el, dir));   /* the text slides; the close button stays put. The photo slides as it swaps in (fillModal) */
}
document.getElementById("m-prev").addEventListener("click", e => { e.stopPropagation(); modalStep(-1); });
document.getElementById("m-next").addEventListener("click", e => { e.stopPropagation(); modalStep(1); });
modal.addEventListener("keydown", e => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  if (zoomOpen()) return;
  e.preventDefault(); modalStep(e.key === "ArrowRight" ? 1 : -1);
});
/* swipe: a quick sideways drag across the left column (not while zoomed in, where a drag looks around the photo) */
let mSwipe = null;
const mVisual = modal.querySelector(".m-visual");
mVisual.addEventListener("pointerdown", e => { if (!zoomOpen() && !e.target.closest("button")) mSwipe = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; });
mVisual.addEventListener("pointerup", e => {
  if (!mSwipe || mSwipe.id !== e.pointerId) return;
  const dx = e.clientX - mSwipe.x, dy = e.clientY - mSwipe.y, fast = performance.now() - mSwipe.t < 700;
  mSwipe = null;
  if (fast && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { mSwiped = true; setTimeout(() => { mSwiped = false; }, 400); modalStep(dx < 0 ? 1 : -1); }
});
mVisual.addEventListener("pointercancel", () => { mSwipe = null; });
let mSwiped = false;   /* a swipe that ends on the photo must not also zoom into it */
mVisual.addEventListener("click", e => { if (mSwiped) { mSwiped = false; e.stopPropagation(); } }, true);
/* desktop and tablets: the "i" box opens the hint (hover does too, in CSS); a click elsewhere, Escape or the grid view closes it */
const infoBtn = document.getElementById("info-btn");
const setInfo = open => infoBtn.setAttribute("aria-expanded", String(open));
infoBtn.addEventListener("click", e => { e.stopPropagation(); setInfo(infoBtn.getAttribute("aria-expanded") !== "true"); });
document.addEventListener("click", e => { if (!e.target.closest("#info-btn")) setInfo(false); }, true);
window.addEventListener("keydown", e => { if (e.key === "Escape" && infoBtn.getAttribute("aria-expanded") === "true") { setInfo(false); infoBtn.focus(); } });
/* phones: the menu box opens and closes the Wheel/Grid, story and Light/Dark boxes; a choice, a tap elsewhere or Escape closes it */
const menuBtn = document.getElementById("menu-btn");
function setMenu(open) { document.body.classList.toggle("menu-open", open); menuBtn.setAttribute("aria-expanded", String(open)); menuBtn.setAttribute("aria-label", open ? "Close menu" : "Menu"); }
menuBtn.addEventListener("click", e => { e.stopPropagation(); setMenu(!document.body.classList.contains("menu-open")); });
document.addEventListener("click", e => {
  if (!document.body.classList.contains("menu-open")) return;
  if (e.target.closest(".menu-btn")) return;
  if (e.target.closest(".switch button, .story-link") || !e.target.closest(".switch, .story-link")) setMenu(false);
}, true);   /* capture: the switch buttons stop their clicks from bubbling */
window.addEventListener("keydown", e => { if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); menuBtn.focus(); } });
/* story pop-up */
const story = document.getElementById("story");
/* the photo cards */
const cardsBox = document.getElementById("s-cards"), capEl = document.getElementById("s-cap"), dotsEl = document.getElementById("s-dots");
let cardAt = 0;
const cardEls = STORY_CARDS.map((c, i) => {
  const d = document.createElement("div"); d.className = "card"; d.innerHTML = `<img src="${c.src}" alt="${c.alt}" draggable="false">`;
  cardsBox.appendChild(d); return d;
});
dotsEl.innerHTML = STORY_CARDS.map(() => "<i></i>").join("");
function layoutCards() {
  const n = cardEls.length;
  cardEls.forEach((el, i) => {
    const k = (i - cardAt + n) % n;             /* 0 = on top, 1 = behind it, 2 = behind that */
    el.style.zIndex = n - k;
    el.classList.toggle("is-hidden", k > 2);
    el.style.opacity = "";
    el.style.transform = k === 0 ? "" : k === 1 ? "translateY(10px) scale(.96) rotate(-2.5deg)" : "translateY(20px) scale(.92) rotate(2deg)";
  });
  capEl.textContent = STORY_CARDS[cardAt].cap;
  dotsEl.querySelectorAll("i").forEach((d, i) => d.classList.toggle("on", i === cardAt));
}
/* how far the top card can move to one side and still stay inside the photo column, so it never slides under the text */
const cardsVisual = cardsBox.closest(".m-visual");
function cardRoom(dir) {
  const v = cardsVisual.getBoundingClientRect(), c = cardsBox.getBoundingClientRect();
  return Math.max(24, (dir > 0 ? v.right - c.right : c.left - v.left) - 16);   /* less a little for the tilted corners */
}
function flyCard(dir) {                           /* the top card slides to one side, fading out before the column's edge; the next one comes up */
  const n = cardEls.length, top = cardEls[cardAt];
  top.classList.remove("is-dragging");
  top.style.transform = `translateX(${dir * cardRoom(dir)}px) rotate(${dir * 4}deg)`; top.style.opacity = "0";
  setTimeout(() => { top.classList.add("is-hidden"); cardAt = (cardAt + 1) % n; layoutCards(); }, 320);
}
function backCard() {                             /* the previous card fades back in from the left */
  const n = cardEls.length; cardAt = (cardAt - 1 + n) % n;
  const el = cardEls[cardAt];
  el.classList.add("is-dragging"); el.classList.remove("is-hidden"); el.style.zIndex = n + 1;
  el.style.transform = `translateX(${-cardRoom(-1)}px) rotate(-4deg)`; el.style.opacity = "0";
  requestAnimationFrame(() => requestAnimationFrame(() => { el.classList.remove("is-dragging"); layoutCards(); }));
}
document.getElementById("s-next").addEventListener("click", () => flyCard(1));
document.getElementById("s-prev").addEventListener("click", backCard);
/* swipe / drag the top card: it follows the finger up to the column's edge, fading as it goes */
let cdrag = null;
cardsBox.addEventListener("pointerdown", e => {
  const top = cardEls[cardAt]; if (e.target.closest(".card") !== top) return;
  cdrag = { x0: e.clientX, dx: 0, el: top, roomR: cardRoom(1), roomL: cardRoom(-1) }; top.classList.add("is-dragging"); top.setPointerCapture(e.pointerId); e.preventDefault();
});
cardsBox.addEventListener("pointermove", e => {
  if (!cdrag) return; cdrag.dx = e.clientX - cdrag.x0;
  const room = cdrag.dx > 0 ? cdrag.roomR : cdrag.roomL, x = Math.max(-room, Math.min(room, cdrag.dx));
  cdrag.el.style.transform = `translateX(${x}px) rotate(${x / 40}deg)`;
  cdrag.el.style.opacity = String(1 - .6 * Math.abs(x) / room);
});
const endCardDrag = () => {
  if (!cdrag) return; const { dx, el } = cdrag; cdrag = null;
  if (Math.abs(dx) > 80) flyCard(dx > 0 ? 1 : -1);
  else { el.classList.remove("is-dragging"); el.style.transform = ""; el.style.opacity = ""; }
};
cardsBox.addEventListener("pointerup", endCardDrag); cardsBox.addEventListener("pointercancel", endCardDrag);
story.addEventListener("keydown", e => { if (e.key === "ArrowRight") flyCard(1); if (e.key === "ArrowLeft") backCard(); });
layoutCards();
function openStory() { setFullStory(false); story.showModal(); requestAnimationFrame(() => story.classList.add("is-open")); story.querySelector(".m-text").scrollTop = 0; story.querySelector(".m-inner").scrollTop = 0; }
function closeStory() { story.classList.remove("is-open"); setTimeout(() => story.close(), 250); }
/* "Read the full story": the pop-up becomes one wide column with the full story; the photos and the short version step aside. "Back" (or Escape) returns */
const fullStory = document.getElementById("s-full"), fullOpen = document.getElementById("s-full-open");
function setFullStory(on) {
  story.classList.toggle("is-full", on);
  fullStory.hidden = !on;
  fullOpen.setAttribute("aria-expanded", String(on));
  story.querySelector(".m-text").scrollTop = 0; story.querySelector(".m-inner").scrollTop = 0;
  if (on) document.getElementById("s-full-back").focus({ preventScroll: true }); else if (story.open) fullOpen.focus({ preventScroll: true });
}
fullOpen.addEventListener("click", () => setFullStory(true));
document.getElementById("s-full-back").addEventListener("click", () => setFullStory(false));
document.getElementById("story-link").addEventListener("click", openStory);
document.getElementById("s-close").addEventListener("click", closeStory);
story.addEventListener("cancel", e => { e.preventDefault(); if (story.classList.contains("is-full")) setFullStory(false); else closeStory(); });   /* Escape: first back to the short version, then closes */
story.addEventListener("click", e => { if (e.target === story) closeStory(); });
function closeModal() {
  if (typeof closeZoom === "function") closeZoom(true);
  modal.classList.remove("is-open");
  setTimeout(() => modal.close(), 250);
}
document.getElementById("m-close").addEventListener("click", closeModal);

/* zoom: the photo grows inside the left column of the pop-up, to twice the size that fits the column. With a mouse the photo follows the pointer
   (pointer at the column's left edge shows the photo's left edge); with a finger, drag it round. A click or tap without a drag, the zoom box or Escape zooms back out */
const zoom = document.getElementById("zoom"), zImg = document.getElementById("z-img"), mZoom = document.getElementById("m-zoom");
let zw = 0, zh = 0, zx = .5, zy = .5, zDrag = null, zMoved = false;
const zoomOpen = () => !zoom.hidden;
function zoomLayout() {
  const nw = zImg.naturalWidth || 1, nh = zImg.naturalHeight || 1, k = Math.min(zoom.clientWidth / nw, zoom.clientHeight / nh) * 2;
  zw = nw * k; zh = nh * k;
  zImg.style.width = zw + "px"; zImg.style.height = zh + "px";
  zoomPan();
}
function zoomPan() {
  const W = zoom.clientWidth, H = zoom.clientHeight;
  const x = zw > W ? -(zw - W) * zx : (W - zw) / 2, y = zh > H ? -(zh - H) * zy : (H - zh) / 2;
  zImg.style.transform = `translate(${x}px, ${y}px)`;
}
function openZoom() {
  const img = document.querySelector("#m-img img");
  if (!img || zoomOpen()) return;
  zx = zy = .5; zImg.alt = img.alt;
  zoom.hidden = false;   /* first, so the column view has its size */
  zImg.onload = zoomLayout; zImg.src = img.src;
  if (zImg.complete) zoomLayout();
  mZoom.classList.add("is-on"); mZoom.setAttribute("aria-label", "Zoom back out");
  requestAnimationFrame(() => zoom.classList.add("is-open"));
}
function closeZoom(now) {
  if (!zoomOpen()) return;
  zoom.classList.remove("is-open");
  mZoom.classList.remove("is-on"); mZoom.setAttribute("aria-label", "Zoom into the photo");
  if (now) zoom.hidden = true; else setTimeout(() => { if (!zoom.classList.contains("is-open")) zoom.hidden = true; }, 200);
}
mZoom.addEventListener("click", e => { e.stopPropagation(); zoomOpen() ? closeZoom() : openZoom(); });
document.getElementById("m-img").addEventListener("click", e => { if (e.target.matches("img")) openZoom(); });
zoom.addEventListener("pointermove", e => {
  const clamp = v => Math.max(0, Math.min(1, v));
  if (e.pointerType === "mouse") { const r = zoom.getBoundingClientRect(); zx = clamp((e.clientX - r.left) / r.width); zy = clamp((e.clientY - r.top) / r.height); zoomPan(); return; }
  if (!zDrag) return;
  const dx = e.clientX - zDrag.x, dy = e.clientY - zDrag.y;
  if (Math.hypot(dx, dy) > 8) zMoved = true;
  zx = clamp(zDrag.zx - dx / Math.max(1, zw - zoom.clientWidth)); zy = clamp(zDrag.zy - dy / Math.max(1, zh - zoom.clientHeight));
  zoomPan();
});
zoom.addEventListener("pointerdown", e => { zMoved = false; if (e.pointerType !== "mouse") zDrag = { x: e.clientX, y: e.clientY, zx, zy }; });
zoom.addEventListener("pointerup", () => { zDrag = null; });
zoom.addEventListener("pointercancel", () => { zDrag = null; });
zoom.addEventListener("click", () => { if (zMoved) { zMoved = false; return; } closeZoom(); });
addEventListener("resize", () => { if (zoomOpen()) zoomLayout(); });
modal.addEventListener("cancel", e => { e.preventDefault(); if (zoomOpen()) closeZoom(); else closeModal(); });   /* Escape: first zooms back out, then closes */
modal.addEventListener("click", e => { if (e.target === modal) closeModal(); });

/* one shoe per scroll gesture: accumulate, then lock briefly */
let acc = 0, locked = false;
const THRESHOLD = 40, LOCK_MS = 420;
function feed(delta) {
  if (locked || loading) return;   /* scrolling during the intro does nothing, and is not saved up for afterwards */
  acc += delta;
  if (Math.abs(acc) >= THRESHOLD) {
    turn(Math.sign(acc));
    acc = 0; locked = true;
    setTimeout(() => { locked = false; }, LOCK_MS);
  }
}
window.addEventListener("wheel", e => { if (mode === "grid" || modal.open || story.open) return; e.preventDefault(); feed(e.deltaY || e.deltaX); }, { passive: false });   /* while a pop-up is open the wheel leaves scrolling (touchpad too) to the pop-up */

/* touch: swipe left/right or up/down. The turn follows the distance the finger has travelled, not the time it stays down:
   one shoe once the swipe passes 28px, one more for every further 140px; dragging back turns it back */
const SWIPE_START = 28, SWIPE_STEP = 140;
let tx = null, ty = null, swiped = 0;
/* phones (full ring): the ring is a dial, like the click wheel of an old iPod. Put a finger anywhere on it and move it round the centre:
   the ring turns with the finger, forwards and back, a new shoe is highlighted (with a tick) every tenth of a turn,
   and on letting go it settles on the nearest shoe */
let dial = null;   /* { cx, cy: ring centre; ang: the finger's last angle round it; on: the finger has moved far enough to count as a turn, not a tap } */
const angleAt = (x, y) => Math.atan2(y - dial.cy, x - dial.cx) * 180 / Math.PI;
function dialMove(x, y) {
  if (!dial.on) {
    if (Math.hypot(x - tx, y - ty) < 8) return;
    turnRun++; wheel.style.transitionDuration = wheel.style.transitionTimingFunction = "";   /* a finger on the dial takes over from a tap-turn still gliding */
    dial.on = true; dial.ang = angleAt(x, y); dialRot = -step * STEP;
    stage.classList.add("is-dialing");
    return;
  }
  const a = angleAt(x, y);
  if (Math.hypot(x - dial.cx, y - dial.cy) < dial.dead) { dial.ang = a; return; }   /* right at the centre the angle swings wildly, so nothing turns there */
  let d = a - dial.ang; d -= Math.round(d / 360) * 360;   /* shortest way round */
  dial.ang = a; dialRot += d;
  step = Math.round(-dialRot / STEP);
  render();
}
window.addEventListener("touchstart", e => {
  tx = e.touches[0].clientX; ty = e.touches[0].clientY; swiped = 0; dial = null;
  if (isRing() && mode === "wheel" && !loading && !modal.open && !story.open && e.touches.length === 1 && !e.target.closest(".switch, .story-link, .profile, .sound, .menu-btn")) {
    const c = wheel.getBoundingClientRect();
    dial = { cx: c.left, cy: c.top, ang: 0, on: false, dead: parseFloat(getComputedStyle(stage).getPropertyValue("--r")) * .25 || 24 };
  }
}, { passive: true });
window.addEventListener("touchmove", e => {
  if (ty === null || modal.open || story.open || mode === "grid") return;
  if (e.cancelable) e.preventDefault();
  if (isRing()) { if (dial) dialMove(e.touches[0].clientX, e.touches[0].clientY); return; }
  const dx = tx - e.touches[0].clientX, dy = ty - e.touches[0].clientY;
  const d = Math.abs(dx) > Math.abs(dy) ? dx : dy, far = Math.abs(d);
  const want = far < SWIPE_START ? 0 : Math.sign(d) * (1 + Math.floor((far - SWIPE_START) / SWIPE_STEP));
  while (swiped !== want) { const dir = Math.sign(want - swiped); turn(dir); swiped += dir; }
}, { passive: false });
const endTouch = () => {
  tx = ty = null;
  if (dial && dial.on) { stage.classList.remove("is-dialing"); dialRot = null; render(); }   /* let go: the ring glides onto the nearest shoe */
  dial = null;
};
window.addEventListener("touchend", endTouch); window.addEventListener("touchcancel", endTouch);

/* mouse: grab the wheel and drag left or right (drag left = next shoe) */
let dragX = null, dragged = false;
/* the drag area is only the wheel band: under the heading, above the name line, and not out at the far edges */
export function inDragZone(x, y) {
  const top = document.querySelector(".headline").getBoundingClientRect().bottom;
  const bottom = innerHeight - 56;
  return y > top && y < bottom && x > innerWidth * .1 && x < innerWidth * .9;
}
stage.addEventListener("pointerdown", e => {
  if (e.pointerType !== "mouse" || e.button !== 0 || modal.open || story.open || mode === "grid") return;
  if (!inDragZone(e.clientX, e.clientY)) return;
  dragX = e.clientX; dragged = false; acc = 0;
  stage.classList.add("is-grabbing");
});
window.addEventListener("pointermove", e => {
  if (dragX === null) return;
  const dx = dragX - e.clientX;
  if (Math.abs(dx) > 4) dragged = true;
  feed(dx * 1.2); dragX = e.clientX;
});
window.addEventListener("pointerup", () => {
  if (dragX === null) return;
  dragX = null; acc = 0; stage.classList.remove("is-grabbing");
});
/* a drag never counts as a click on the highlighted shoe */
stage.addEventListener("click", e => { if (dragged) { e.stopPropagation(); e.preventDefault(); dragged = false; } }, true);
stage.addEventListener("dragstart", e => e.preventDefault());

/* Tab turns the dial: with the highlighted shoe focused, Tab turns to the next shoe and Shift+Tab to the one before,
   and the focus moves with it. After one full round of the ten, Tab moves on to the boxes in the top left corner
   (Light/Dark, Wheel/Grid, the story, "i"); Shift+Tab back past where it came in leaves as usual. A keyboard is never trapped */
let tabPos = 0;   /* how many shoes Tab has turned since the focus came into the dial */
wheel.addEventListener("focusin", e => {
  if (e.relatedTarget && wheel.contains(e.relatedTarget)) return;   /* moving between shoes inside the dial */
  const fromAfter = e.relatedTarget && (wheel.compareDocumentPosition(e.relatedTarget) & Node.DOCUMENT_POSITION_FOLLOWING);
  tabPos = fromAfter ? N - 1 : 0;   /* coming back with Shift+Tab: the whole round lies behind */
});
wheel.addEventListener("keydown", e => {
  if (e.key !== "Tab" || mode === "grid" || modal.open || story.open || loading) return;
  const dir = e.shiftKey ? -1 : 1, next = tabPos + dir;
  if (next < 0) return;   /* Shift+Tab back past where it came in: leave the dial as usual */
  if (next > N - 1) {   /* the round is done: on to the boxes in the top left corner, top to bottom (each shows its label on focus) */
    const first = [...document.querySelectorAll(".switch.theme button, .switch:not(.theme) button, .story-link, .info-btn")]
      .find(b => b.offsetParent && getComputedStyle(b).visibility === "visible");
    if (first) { e.preventDefault(); first.focus(); }
    return;
  }
  e.preventDefault(); tabPos = next; turn(dir);
  slots[currentIdx()].querySelector(".hit").focus({ preventScroll: true });
});

window.addEventListener("keydown", e => {
  if (modal.open || story.open || mode === "grid") return;
  if (e.key === " " && e.target.closest && e.target.closest("button")) return;   /* Space on a focused button presses that button; the arrows still turn the wheel from anywhere */
  if (["ArrowDown", "ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); turn(1); }
  if (["ArrowUp", "ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); turn(-1); }
});

render();

/* ---------- layout switch: wheel <-> grid ---------- */
let mode = "wheel";
const gTop = document.getElementById("g-top");
const gCells = document.getElementById("g-cells");
function currentIdx() { return ((step % N) + N) % N; }
let gridOrder = null;   /* fixed places for the nine: only the clicked shoe and the highlighted one swap */
/* TEST (Zoltan): the highlighted shoe's name in big letters on two lines (.g-big in grid.css, the split is BIG in shoes.js).
   Measures the visible letters, outline included, at 200px; CSS turns that into sizes, so everything follows the grid on resize.
   All in em: --first and --per-em: how wide the first and second line are; --edge: the empty space before a line's first letter; --cap: how tall a capital is.
   --ratio: the photo's height / width */
const bigPen = document.createElement("canvas").getContext("2d");
function fitBigName() {
  const el = gTop.querySelector(".g-big"), img = gTop.querySelector("img");
  if (!el) return;
  const cs = getComputedStyle(el), STROKE = .028, set = (k, v) => gTop.style.setProperty(k, v);
  bigPen.font = `${cs.fontWeight} 200px ${cs.fontFamily}`;
  const [first, second] = [...el.children].map(l => {
    const m = bigPen.measureText(l.textContent.toUpperCase());
    l.style.setProperty("--edge", m.actualBoundingBoxLeft / 200 + STROKE / 2);
    return (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 200 + STROKE;
  });
  set("--first", first); set("--per-em", second);
  set("--cap", bigPen.measureText("T").actualBoundingBoxAscent / 200 + STROKE / 2);
  if (img.naturalWidth) set("--ratio", img.naturalHeight / img.naturalWidth);
  else img.addEventListener("load", fitBigName, { once: true });
}
document.fonts?.addEventListener("loadingdone", fitBigName);   /* machines without Helvetica: measure again once the web font is in */
function renderGrid() {
  const idx = currentIdx(), top = SHOES[idx];
  if (!gridOrder) gridOrder = Array.from({ length: N - 1 }, (_, k) => (idx + 1 + k) % N);
  const pos = gridOrder.indexOf(idx);
  if (pos >= 0) {                                          /* the new highlight leaves its cell; the old highlight takes that cell */
    const prev = [...Array(N).keys()].find(i => i !== idx && !gridOrder.includes(i));
    gridOrder[pos] = prev;
  }
  /* the grid shows the same edited cut-outs as the wheel */
  const gridSrc = sh => sh.src;
  const big = BIG[top.src.split("/").pop().split(".")[0]];   /* TEST: the big name */
  gTop.style.setProperty("--foot", big.foot);
  gTop.innerHTML = `<span class="g-big" aria-hidden="true"><span>"${big.lines[0]}</span><span>${big.lines[1]}"</span></span><img src="${gridSrc(top)}" alt=""><span class="g-name"><span class="g-num">${numOf(top)}.</span>"${top.name}"</span><span class="g-cta"><i class="zt">"View the details"</i></span><span class="g-tip" aria-hidden="true">"Tap" for a<br>closer look<svg viewBox="0 0 52 34" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><path stroke-dasharray="3 3" d="M49 1C48 17 33 25 27 16C23 9 33 5 35 14C37 25 20 31 5 27" /><path d="M11 21L4 27L12 31" /></svg></span>`;   /* g-tip: the phone hint, to the right of the shoe (see responsive.css) */
  fitBigName();
  gTop.setAttribute("aria-label", `View the shoe: ${top.name}`);
  gCells.innerHTML = "";
  gridOrder.forEach(i => {                           /* the other nine, each in its own fixed place */
    const sh = SHOES[i];
    const b = document.createElement("button");
    b.type = "button"; b.className = "g-cell";
    b.setAttribute("aria-label", `Highlight ${sh.name}`);
    b.innerHTML = `<img src="${gridSrc(sh)}" alt=""><span class="g-num">${numOf(sh)}.</span>`;
    b.addEventListener("click", () => highlight(i));
    gCells.appendChild(b);
  });
  placeGridTip();
}
/* phones, grid view: where the "Tap for a closer look" note goes.
   It sits in the middle of the white space between the Wheel/Grid switch and the nine-box grid, on the right.
   It must never touch the highlighted shoe, so the shoe's real outline is read from its photo (the see-through parts don't count),
   and if the note or its arrow would come within 8px of it, the note moves up or down by the smallest step that clears it; if nothing clears, it stays hidden */
const outlines = new Map();   /* photo address -> its outline, as a small grid of filled / empty squares */
function outlineOf(img) {
  if (outlines.has(img.src)) return outlines.get(img.src);
  let o = null;
  try {
    const w = 96, h = Math.max(1, Math.round(w * img.naturalHeight / img.naturalWidth));
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, solid = new Uint8Array(w * h);
    for (let k = 0; k < w * h; k++) solid[k] = d[k * 4 + 3] > 20 ? 1 : 0;
    o = { w, h, solid };
  } catch (e) {}
  outlines.set(img.src, o);
  return o;
}
function touchesShoe(o, ir, x0, y0, x1, y1) {   /* does this box (screen position) cover any filled part of the photo shown at ir? */
  if (!o) return !(x1 < ir.left || x0 > ir.right || y1 < ir.top || y0 > ir.bottom);   /* outline unknown: treat the whole photo as solid */
  const cx0 = Math.max(0, Math.floor((x0 - ir.left) / ir.width * o.w)), cx1 = Math.min(o.w - 1, Math.floor((x1 - ir.left) / ir.width * o.w));
  const cy0 = Math.max(0, Math.floor((y0 - ir.top) / ir.height * o.h)), cy1 = Math.min(o.h - 1, Math.floor((y1 - ir.top) / ir.height * o.h));
  for (let y = cy0; y <= cy1; y++) for (let x = cx0; x <= cx1; x++) if (o.solid[y * o.w + x]) return true;
  return false;
}
function placeGridTip() {
  const tip = gTop.querySelector(".g-tip"), img = gTop.querySelector("img"), sw = document.getElementById("menu-btn");   /* phones: the switches live in the menu, so the note goes between the menu box and the grid */
  if (!tip || !img) return;
  if (getComputedStyle(tip).display === "none") return;   /* not a phone */
  if (!img.complete || !img.naturalWidth) { tip.style.visibility = "hidden"; img.addEventListener("load", placeGridTip, { once: true }); return; }
  const PAD = 8, o = outlineOf(img), ir = img.getBoundingClientRect(), box = gTop.getBoundingClientRect();
  const from = sw.getBoundingClientRect().bottom, to = gCells.getBoundingClientRect().top;
  tip.style.top = "0px";
  const parts = [tip.firstChild, tip.querySelector("svg")].map(n => {   /* the text and the arrow, measured separately (the arrow reaches further left) */
    let r; if (n.nodeType === 3) { const rg = document.createRange(); rg.selectNodeContents(tip); rg.setEndBefore(tip.querySelector("svg")); r = rg.getBoundingClientRect(); } else r = n.getBoundingClientRect();
    return { x0: r.left, x1: r.right, y0: r.top - box.top, y1: r.bottom - box.top };
  });
  const h = tip.offsetHeight, mid = (from + to) / 2 - h / 2 - box.top;   /* the ideal place, measured from the top of the highlighted box */
  const lo = from + 6 - box.top, hi = to - 6 - h - box.top;
  const words = [...gTop.querySelectorAll(".g-big span")].map(w => w.getBoundingClientRect());   /* TEST: the big name, which the note must not touch either */
  const offName = (x0, y0, x1, y1) => words.every(w => x1 < w.left || x0 > w.right || y1 < w.top || y0 > w.bottom);
  const clear = top => parts.every(p => offName(p.x0 - PAD, box.top + top + p.y0 - PAD, p.x1 + PAD, box.top + top + p.y1 + PAD) && !touchesShoe(o, ir, p.x0 - PAD, box.top + top + p.y0 - PAD, p.x1 + PAD, box.top + top + p.y1 + PAD));
  let best = null;
  for (let d = 0; best === null && (mid - d >= lo || mid + d <= hi); d += 2) {
    if (mid - d >= lo && clear(mid - d)) best = mid - d;
    else if (mid + d <= hi && clear(mid + d)) best = mid + d;
  }
  if (best === null) { tip.style.visibility = "hidden"; return; }
  tip.style.top = best + "px"; tip.style.visibility = "";
}
addEventListener("resize", placeGridTip);
addEventListener("resize", () => setTimeout(placeGridTip, 700));   /* again once the layout has settled */
function highlight(i) {
  const idx = currentIdx();
  let d = (i - idx + N) % N; if (d > N / 2) d -= N;      /* shortest way round, so the wheel agrees */
  const go = () => { step += d; render(); renderGrid(); };
  document.startViewTransition ? document.startViewTransition(go) : go();
}
gTop.addEventListener("click", () => openModal(currentIdx()));
/* TEST: where the mouse is over the highlighted shoe, -1 to 1 each way; the shoe and the name turn with it (grid.css) */
const lean = (x, y) => { gTop.style.setProperty("--mx", x.toFixed(3)); gTop.style.setProperty("--my", y.toFixed(3)); };
gTop.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  const r = gTop.getBoundingClientRect(), img = gTop.querySelector("img"), at = v => Math.max(-1, Math.min(1, v * 2 - 1));
  /* the whole hover area: the box plus the part of the shoe (at rest; offset* ignores the movement) that sticks out of it, so the mouse can use the full -1 to 1 */
  const top = Math.min(0, img.offsetTop - img.offsetHeight / 2), right = Math.max(r.width, img.offsetLeft + img.offsetWidth / 2);
  lean(at((e.clientX - r.left) / right), at((e.clientY - r.top - top) / (r.height - top)));
});
gTop.addEventListener("pointerleave", () => lean(0, 0));
/* Wheel <-> Grid: the heading (and the portrait) travel. Each heading line moves from the middle of the wheel view to its right-aligned
   place in the grid's top row (and back), shrinking or growing on the way: the layout switches at once, then each line is drawn back
   where it was and glides to its new place (translate + scale, so the text never re-wraps or snaps from centred to right-aligned).
   The wheel is fitted once, to the heading's place in the wheel view, so its shoes keep their size while it fades (no growing) */
const HEAD_EASE = "cubic-bezier(.22,.8,.25,1)";
function setMode(m) {
  const lines = [...document.querySelectorAll(".headline .l1, .headline .l2")], profile = document.querySelector(".profile");
  const textRect = el => { const r = document.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect(); };
  const first = lines.map(textRect), pFirst = profile.getBoundingClientRect();   /* where they are drawn now, mid-glide included */
  [...lines, profile].forEach(el => el.getAnimations().forEach(a => a.cancel()));
  document.body.classList.add("head-flip");   /* no CSS transitions on the heading while it jumps to the new layout */
  mode = m;
  document.body.classList.toggle("mode-grid", m === "grid");
  document.querySelectorAll(".switch [data-mode]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.mode === m)));
  if (m === "grid") renderGrid(); else fit();
  if (m === "wheel") {   /* Grid -> Wheel: the wheel starts small (70%) and zooms in to its normal size while it fades in; Wheel -> Grid it grows and fades out (grid.css) */
    wheel.style.transition = "none"; wheel.style.scale = ".7";
    void wheel.offsetWidth;
    wheel.style.transition = ""; wheel.style.scale = "";
  }
  const last = lines.map(textRect), pLast = profile.getBoundingClientRect();
  document.body.classList.remove("head-flip");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  lines.forEach((l, i) => {
    const I = first[i], F = last[i], box = l.getBoundingClientRect();
    if (!F.width || !I.width) return;
    l.style.transformOrigin = `${F.left - box.left}px ${F.top - box.top}px`;   /* scale around the text's own top-left corner */
    l.animate([{ translate: `${I.left - F.left}px ${I.top - F.top}px`, scale: `${I.width / F.width}` }, { translate: "0px 0px", scale: "1" }],
      { duration: 600, easing: HEAD_EASE });
  });
  const dx = (pFirst.left + pFirst.width / 2) - (pLast.left + pLast.width / 2), dy = pFirst.top - pLast.top;
  profile.animate([{ translate: `${dx}px ${dy}px` }, { translate: "0px 0px" }], { duration: 600, easing: HEAD_EASE });
}
document.querySelectorAll(".switch [data-mode]").forEach(b =>
  b.addEventListener("click", e => {
    e.stopPropagation(); setMode(b.dataset.mode);
    if (document.activeElement === b) requestAnimationFrame(() => document.querySelector('.switch [data-mode][aria-pressed="false"]')?.focus({ preventScroll: true }));   /* desktop shows one icon, the view a click switches to: keep the focus on it */
  }));

/* ---------- loading animation (timeline from the canvas, left to right) ---------- */
let loading = true;
/* during the intro a tap, click or key only skips it: it never also presses what is underneath.
   The click that belongs to the skipping tap can arrive a moment after the intro has gone, so clicks stay blocked for a short while longer */
let introEndedAt = 0;
window.addEventListener("click", e => {
  if (loading || performance.now() - introEndedAt < 450) { e.stopPropagation(); e.preventDefault(); }
}, true);
(function loader() {
  const box = document.getElementById("loader");
  const word = box.querySelector(".ld-word span");
  const ring = box.querySelector(".ld-ring");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let anims = [], timers = [], finished = false;

  function finish() {
    if (finished) return; finished = true; introEndedAt = performance.now();
    anims.forEach(a => a.cancel()); timers.forEach(clearTimeout);
    box.classList.add("is-done");
    stage.classList.remove("is-loading");
    loading = false;
  }
  if (reduce) { finish(); return; }

  /* the ring: the same ten shoes, toes pointing outward, like the Sotheby's photo */
  SHOES.forEach((s, i) => {
    const img = new Image();
    img.src = s.src; img.alt = ""; img.style.setProperty("--i", i); img.style.setProperty("--toe", toeOf(s));
    ring.appendChild(img);
  });

  /* measure the real wheel so the ring can land exactly on it */
  const W = stage.clientWidth, H = stage.clientHeight;
  const probe = getComputedStyle(stage);
  const px = v => { const d = document.createElement("div"); d.style.position = "absolute"; d.style.width = v; stage.appendChild(d); const w = d.getBoundingClientRect().width; d.remove(); return w; };
  const r = px(probe.getPropertyValue("--r"));
  const drop = wheel.getBoundingClientRect().top - stage.getBoundingClientRect().top - H;   /* the wheel centre, measured: on phones it sits on the screen, so this is negative */
  const sideImg = slots[1].querySelector("img");
  const sw = (sideImg && sideImg.offsetWidth) || px("calc(" + probe.getPropertyValue("--slot-h") + " * 1.5 * 1.41)");
  const rTight = sw * 0.88;                        /* shoes nearly touching, like the photo */
  ring.style.setProperty("--ld-r", rTight + "px");
  ring.style.setProperty("--ld-sw", sw + "px");   /* same size the shoes have on the live wheel */
  /* the landing: every ring shoe ends exactly on its live twin - the same angle round the wheel, the same size and the same distance
     from the centre - read off the live wheel (half circle, full ring or the old three), so the hand-over to the real wheel shows no jump.
     Shoes the live wheel does not show (half circle: the five at the back) fade out on the way */
  function landOnWheel() {
    const imgs = [...ring.querySelectorAll("img")];
    slots.forEach((el, i) => {
      const im = imgs[i], live = el.querySelector(".shoe.drawn > img"), shoe = el.querySelector(".shoe");
      if (!im || !live) return;
      const m = new DOMMatrix(getComputedStyle(shoe).transform), k = Math.hypot(m.a, m.b);   /* the shoe's size on the wheel (.8, 1.12 ...) */
      let a = parseFloat(el.style.getPropertyValue("--a")) || 0;
      a += Math.round((i * 36 - a) / 360) * 360;   /* the same angle, taken the short way from where the ring has it */
      im.style.setProperty("--ld-a", a + "deg");
      im.style.setProperty("--k", k * live.offsetWidth / sw);
      im.style.setProperty("--ld-lift", -m.f + "px");   /* phones: the highlighted shoe sits a little further out */
      if (getComputedStyle(el).visibility !== "visible") anims.push(im.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1200, delay: 600, fill: "forwards" }));
    });
  }
  const outer = rTight + sw * 0.5;
  const s1 = 0.33 * Math.min(W, H) / outer;          /* first ring: about two-thirds of the short side */
  const T = (x, y, rot, sc) => `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${sc})`;
  const cx = W / 2, cy = H / 2;

  /* 1: "nike", "×", "off-white" build up in one line, then "The Ten" lands underneath; the block holds, then fades */
  const line = [...box.querySelectorAll(".ld-line span")], big = box.querySelector(".ld-big span");
  const fade = (el, at, dur, out) => timers.push(setTimeout(() => anims.push(el.animate(
    out ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: "ease-in-out", fill: "forwards" })), at));
  /* the heading is revealed letter by letter: first the gray line, then, after a short beat, "The Ten" */
  let tl = 300;
  [...line, big].forEach(el => {
    if (el === big) tl += 700;   /* a slight pause after "off-white" */
    const chars = [...el.textContent];
    el.textContent = ""; el.style.opacity = 1;
    chars.forEach((ch, i) => {
      const s = document.createElement("span"); s.textContent = ch; el.appendChild(s);
      if (ch === "f" && chars[i - 1] === "f") s.className = "ff";   /* keep the two f's of "off-white" apart, as in the hero */
      fade(s, tl, 240); tl += el === big ? 75 : 55;
    });
  });
  const T1 = tl + 1900;                              /* a slight pause on the finished heading (about 1.5s), then it fades; the heading block is gone by here */
  [...line, big].forEach(el => fade(el, T1 - 400, 400, true));
  /* 2: a few words of the story on one screen: line by line, word by word, then a pause to read */
  const factBox = box.querySelector(".ld-fact");
  const FACTS = ["September 2017, New York Fashion Week.", "Ten Nike icons, taken apart and rebuilt by Virgil Abloh.", "Sold out in minutes. Resold for up to ten times retail."];
  factBox.innerHTML = FACTS.map(l => `<div>${l.split(" ").map(w => `<span>${w}</span>`).join(" ")}</div>`).join("");
  const WORDGAP = 170, LINEGAP = 650;               /* slow enough to read along */
  let tw = T1 + 200;
  factBox.querySelectorAll("div").forEach((ln, k) => {
    if (k) tw += LINEGAP;
    ln.querySelectorAll("span").forEach(w => { fade(w, tw, 420); tw += WORDGAP; });
  });
  const T2 = tw + 1900;                              /* hold the finished screen, then let it go */
  timers.push(setTimeout(() => anims.push(factBox.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: "ease-in-out", fill: "forwards" })), T2));
  /* the skip hint goes with the story text, before the ring of shoes starts turning (Zoltan) */
  const skipHint = box.querySelector(".ld-skip");
  timers.push(setTimeout(() => anims.push(skipHint.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, easing: "ease-in-out", fill: "forwards" })), T2));

  /* 4–9: ring appears, spins 0 → 44 → 180 → 235, grows, then drops into the wheel */
  const t0 = T2 + 550;
  timers.push(setTimeout(() => {
    /* turn, move and grow run as separate, overlapping animations so the speed never jumps:
       one long eased turn (passing 44°, 180°, 235°) ending on the Air Jordan 1,
       while the drop and zoom ease in over the second half */
    const D = 6300;   /* a calm turn that finishes briskly */
    ring.style.opacity = 1;
    /* the shoes show up one by one, in ring order, quickly, while the ring is already turning:
       one every 2.7% of the turn, all ten in by about a quarter of the way */
    ring.querySelectorAll("img").forEach((im, i) => {
      im.style.opacity = 0;
      anims.push(im.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 380, delay: 90 + i * D * .027, easing: "ease-out", fill: "both" }));
    });
    anims.push(ring.animate([{ rotate: "0deg" }, { rotate: "360deg" }],
      { duration: D, easing: "cubic-bezier(.45,.05,.4,1)", fill: "both" }));   /* less braking at the end */
    const a = ring.animate([
      { translate: `${cx}px ${cy}px`, scale: s1 },
      { translate: `${cx}px ${H + drop}px`, scale: 1 }
    ], { duration: D * .55, delay: D * .45, easing: "cubic-bezier(.5,0,.2,1)", fill: "both" });
    anims.push(a);
    /* the ring opens out to the wheel radius (transition on the images) */
    /* the heading and portrait come in as the ring settles (artboard 2) */
    timers.push(setTimeout(() => stage.classList.add("show-head"), D * .72));
    timers.push(setTimeout(() => { ring.classList.add("settle"); ring.style.setProperty("--ld-r", r + "px"); landOnWheel(); }, D * .5));
    a.finished.then(() => {
      stage.classList.remove("is-loading");        /* real wheel fades in over the ring */
      anims.push(ring.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: "forwards" }));   /* a quick hand-over to the real wheel */
      timers.push(setTimeout(finish, 470));
    }).catch(() => {});
  }, t0 - 100));   /* ring fades in just as off-white has gone, no overlap */

  /* a click or key skips straight to the hero; on a touch screen only a tap does, so the start of a swipe can't end the intro by accident.
     Scrolling (mouse wheel, touchpad) never skips it (Zoltan) */
  window.addEventListener("pointerdown", e => { if (loading && e.pointerType === "mouse") finish(); }, { passive: true });
  window.addEventListener("keydown", () => { if (loading) finish(); }, { once: true, passive: true });
  let tap = null;
  window.addEventListener("touchstart", e => { tap = loading ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  window.addEventListener("touchend", e => {
    if (!loading || !tap) return;
    const t = e.changedTouches[0], moved = Math.hypot(t.clientX - tap[0], t.clientY - tap[1]);
    tap = null;
    if (moved < 10) { if (e.cancelable) e.preventDefault(); finish(); }   /* no click follows, so the tap can't also open the shoe underneath */
  }, { passive: false });
})();
