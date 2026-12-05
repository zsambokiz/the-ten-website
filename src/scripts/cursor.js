import { inDragZone } from "./main.js";

/* ---------- orange cursor (mouse and touchpad only) ---------- */
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.documentElement.classList.add("has-cur");
  const cur = document.createElement("div");
  cur.className = "cur"; cur.setAttribute("aria-hidden", "true");
  cur.innerHTML = '<span class="c-pill"><i class="zt"><i class="zt-in"></i></i></span>'
    /* story photos: a filled orange hand instead of the zip tie, open over the cards, a closed fist while a card is held (thick round strokes for the fingers, a filled palm) */
    + '<span class="c-hand"><svg class="h-open" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><g fill="var(--paper)" stroke="var(--paper)" stroke-width="5"><path d="M8.5 13V6.2M11.5 12V4.2M14.5 12V4.8M17.5 13V7.4M7.8 16.8L4.2 13.2"/><path class="palm" d="M7 12.5h12v3.5a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 7 16.5z"/></g><g fill="var(--tie)" stroke="var(--tie)" stroke-width="2.8"><path d="M8.5 13V6.2M11.5 12V4.2M14.5 12V4.8M17.5 13V7.4M7.8 16.8L4.2 13.2"/><path class="palm" d="M7 12.5h12v3.5a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 7 16.5z"/></g></svg><svg class="h-closed" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><g fill="var(--paper)" stroke="var(--paper)" stroke-width="5"><path d="M8.5 13V10.2M11.5 12.5V9.4M14.5 12.5V9.4M17.5 13V10.8M7.4 16.2L5.6 15"/><path class="palm" d="M7 12.2h12v3.8a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 7 16.5z"/></g><g fill="var(--tie)" stroke="var(--tie)" stroke-width="2.8"><path d="M8.5 13V10.2M11.5 12.5V9.4M14.5 12.5V9.4M17.5 13V10.8M7.4 16.2L5.6 15"/><path class="palm" d="M7 12.2h12v3.8a6 6 0 0 1-6 6h-.5A5.5 5.5 0 0 1 7 16.5z"/></g></svg></span>';
  document.body.appendChild(cur);
  const pill = cur.querySelector(".c-pill");
  const stageEl = document.getElementById("stage");
  const modalEl = document.getElementById("modal"), storyEl = document.getElementById("story");
  let x = -100, y = -100, raf = 0;
  let side = "r", want = "r", flipping = false;   /* which way the zip tie points: r (normal) or l ("Previous") */

  /* what the pill says over each kind of element; null = just the dot */
  function labelFor(t) {
    if (!t || !t.closest) return null;
    if (t.closest(".m-close")) return "Close";
    if (t.closest(".s-back")) return "Back";
    if (t.closest(".m-more")) return "Read";
    if (t.closest("#s-prev")) return "Back";
    if (t.closest("#s-next")) return "Next";
    if (t.closest(".m-thumbs button")) return "Show";
    if (t.closest("#zoom")) return "Zoom out";
    if (t.closest("#m-zoom")) return t.closest("#m-zoom").classList.contains("is-on") ? "Zoom out" : "Zoom";
    if (t.closest("#m-img img")) return "Zoom";
    if (t.closest("#m-prev")) return "Previous";
    if (t.closest("#m-next")) return "Next";
    if (t.closest("dialog")) return null;
    /* the top-left icon boxes: the zip tie names them (their own black-and-white label stays for keyboard focus and phones) */
    if (t.closest(".story-link")) return "Read the story";
    if (t.closest(".info-btn")) return "Navigation";
    const snd = t.closest(".sound");
    if (snd) return snd.getAttribute("aria-pressed") === "true" ? "Sound off" : "Sound on";
    const sw = t.closest(".switch button");
    if (sw) return { wheel: "Wheel view", grid: "Grid view", dark: "Dark mode", light: "Light mode" }[sw.dataset.mode || sw.dataset.theme] || null;
    if (t.closest(".switch")) return null;
    if (t.closest(".now-name")) return "View the details";
    if (t.closest(".profile")) return "Virgil";
    if (t.closest(".g-top")) return "View the details";
    if (t.closest(".g-cell")) return "Select";
    if (document.body.classList.contains("mode-grid")) return null;
    if (stageEl.classList.contains("is-loading")) return null;
    if (stageEl.classList.contains("is-grabbing")) return "Drag";
    if (t.closest(".slot.is-active .hit")) return "View the details";
    if (t.closest(".slot.is-near .hit") || t.closest(".stage.half .slot.is-arc .hit") || t.closest(".stage.ring .slot .hit")) return "Select";   /* a neighbour: the click turns it to the middle */
    if (t.closest(".stage") && typeof inDragZone === "function" && inDragZone(x, y)) return "Drag";
    return null;
  }
  function paint() {
    raf = 0;
    /* a pop-up sits in the top layer, so the cursor moves inside whichever one is open */
    const host = storyEl.open ? storyEl : modalEl.open ? modalEl : document.body;
    if (cur.parentNode !== host) host.appendChild(cur);
    cur.style.transform = `translate(${x}px, ${y}px)`;
    const t = document.elementFromPoint(x, y);
    const grabbing = storyEl.open && !!storyEl.querySelector(".card.is-dragging");   /* the held card keeps the closed hand even when the mouse leaves the cards */
    const hand = storyEl.open && (grabbing || !!(t && t.closest && t.closest("#s-cards")));
    cur.classList.toggle("is-hand", hand); cur.classList.toggle("is-grabbing", grabbing);
    const l = hand ? null : labelFor(t);
    /* "Previous" turns the zip tie round (see cursor.css). First the open strap goes back in and the tail on the right disappears,
       then the tie turns and slides out to the left with its tail there; leaving it, the same in reverse */
    want = l && t.closest("#m-prev, #s-prev") ? "l" : "r";
    if (want !== side) {
      if (!flipping) {
        flipping = true;
        const wasOpen = cur.classList.contains("has-label");
        cur.classList.remove("has-label"); cur.classList.add("tail-off");
        setTimeout(() => {
          side = want; cur.classList.toggle("is-left", side === "l");
          requestAnimationFrame(() => { cur.classList.remove("tail-off"); flipping = false; queue(); });
        }, wasOpen ? 300 : 150);
      }
      return;
    }
    if (flipping) return;
    if (l) {
      const txt = pill.querySelector(".zt-in"), q = `"${l}"`;
      if (txt.textContent !== q) { txt.textContent = q; pill.style.setProperty("--zw", (16 + txt.offsetWidth) + "px"); }   /* full length of the zip tie for this word */
    }
    cur.classList.toggle("has-label", !!l);
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; cur.classList.add("is-in"); queue(); }, { passive: true });
  addEventListener("pointerdown", e => { if (e.pointerType === "mouse") { cur.classList.add("is-down"); queue(); } });
  addEventListener("pointerup", () => { cur.classList.remove("is-down"); queue(); });
  document.addEventListener("mouseleave", () => cur.classList.remove("is-in"));
  /* the wheel turns under a still mouse (scroll, keys, pop-ups closing): refresh the label */
  addEventListener("wheel", queue, { passive: true });
  addEventListener("keydown", () => setTimeout(queue, 60));
  modalEl.addEventListener("close", queue); storyEl.addEventListener("close", queue);
})();
