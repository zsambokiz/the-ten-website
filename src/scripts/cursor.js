import { inDragZone } from "./main.js";

/* ---------- orange cursor (mouse and touchpad only) ---------- */
(() => {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  document.documentElement.classList.add("has-cur");
  const cur = document.createElement("div");
  cur.className = "cur"; cur.setAttribute("aria-hidden", "true");
  cur.innerHTML = '<span class="c-pill"><i class="zt"><i class="zt-in"></i></i></span>';
  document.body.appendChild(cur);
  const pill = cur.querySelector(".c-pill");
  const stageEl = document.getElementById("stage");
  const modalEl = document.getElementById("modal"), storyEl = document.getElementById("story");
  let x = -100, y = -100, raf = 0;

  /* what the pill says over each kind of element; null = just the dot */
  function labelFor(t) {
    if (!t || !t.closest) return null;
    if (t.closest(".m-close")) return "Close";
    if (t.closest(".m-more")) return "Read";
    if (t.closest("#s-cards")) return "Drag";
    if (t.closest("#s-prev")) return "Back";
    if (t.closest("#s-next")) return "Next";
    if (t.closest(".m-thumbs button")) return "Show";
    if (t.closest("dialog")) return null;
    /* the top-left icon boxes: the zip tie names them (their own black-and-white label stays for keyboard focus and phones) */
    if (t.closest(".story-link")) return "Read the story";
    if (t.closest(".info-btn")) return "Navigation";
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
    if (t.closest(".stage") && typeof inDragZone === "function" && inDragZone(x, y)) return "Drag";
    return null;
  }
  function paint() {
    raf = 0;
    /* a pop-up sits in the top layer, so the cursor moves inside whichever one is open */
    const host = storyEl.open ? storyEl : modalEl.open ? modalEl : document.body;
    if (cur.parentNode !== host) host.appendChild(cur);
    cur.style.transform = `translate(${x}px, ${y}px)`;
    const l = labelFor(document.elementFromPoint(x, y));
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
