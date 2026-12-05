/* Original line drawings of the ten silhouettes. Side profile, toe to the right.
   viewBox 0 0 240 120, ground at y=104. Pure function: spec -> SVG string. */
export function sneakerSVG(sp) {
  const G = 104;
  const sole = sp.sole || 12;
  const ys = G - sole;
  const yc = { low: 60, mid: 44, high: 26 }[sp.cut];
  const heelX = 26, toeX = 222;
  const ghost = sp.group === "Ghosting";
  const up = [];
  const st = 'fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round"';
  const mono = 'font-family="Helvetica Neue, Helvetica, FreeSans Web, Arial, sans-serif" fill="currentColor" stroke="none"';

  /* sole */
  if (sp.soleType === "vapor") {
    up.push(`<path ${st} stroke-width="1.6" d="M${heelX},${ys} L${toeX-6},${ys} Q${toeX+2},${ys} ${toeX-2},${ys+6}"/>`);
    for (let x = heelX + 4; x < toeX - 14; x += 18)
      up.push(`<path ${st} stroke-width="1.4" d="M${x},${ys+1} q0,${sole-2} 8,${sole-2} q8,0 8,-${sole-2}"/>`);
  } else {
    const toeLift = sp.rocker ? 10 : 4;
    up.push(`<path ${st} stroke-width="1.8" d="M${heelX-2},${ys} L${heelX-4},${G-3} Q${heelX-4},${G} ${heelX},${G} L${toeX-22},${G} Q${toeX-4},${G} ${toeX+2},${G-toeLift} L${toeX+2},${ys} Z"/>`);
    up.push(`<path ${st} stroke-width="1" d="M${heelX-3},${G-4} L${toeX-18},${G-4} Q${toeX-4},${G-4} ${toeX+1},${G-toeLift-3}"/>`);
    if (sp.stitchSole) up.push(`<path ${st} stroke-width=".8" stroke-dasharray="2 2" d="M${heelX+2},${ys+4} L${toeX-2},${ys+4}"/>`);
    if (sp.soleType === "air90") up.push(`<rect ${st} stroke-width="1.2" x="${heelX+12}" y="${ys+3}" width="26" height="${sole-9}" rx="2"/><path ${st} stroke-width=".8" d="M${heelX+21},${ys+3} v${sole-9} M${heelX+30},${ys+3} v${sole-9}"/>`);
    if (sp.soleType === "air97") {
      up.push(`<path ${st} stroke-width="1.2" d="M${heelX+6},${ys+4} H${toeX-24} M${heelX+6},${G-7} H${toeX-24}"/>`);
      for (let i = 0; i < 8; i++) up.push(`<path ${st} stroke-width=".8" d="M${heelX+14+i*20},${ys+4} v${sole-11}"/>`);
    }
    if (sp.soleType === "presto") for (let x = heelX + 18; x < toeX - 20; x += 22)
      up.push(`<path ${st} stroke-width="1" d="M${x},${G-4} q6,-${sole*.55} 12,0"/>`);
    if (sp.soleType === "zoom") up.push(`<path ${st} stroke-width="1" d="M${heelX},${ys+sole*.45} C${heelX+60},${ys+sole*.35} ${toeX-60},${ys+sole*.55} ${toeX},${ys+sole*.65}"/>`);
    if (sp.soleType === "chuck") {
      up.push(`<path ${st} stroke-width="1" d="M${heelX-3},${ys+4} H${toeX-6}"/>`);
      up.push(`<path ${st} stroke-width="1.2" d="M${toeX-34},${ys} C${toeX-30},${ys-14} ${toeX-12},${ys-16} ${toeX+2},${ys}"/>`);
    }
    if (sp.airText) up.push(`<text x="${heelX+(sp.soleType==="air90"?44:14)}" y="${ys+sole*.62}" font-size="6" letter-spacing=".5" ${mono}>"AIR"</text>`);
  }

  /* upper */
  const tongueX = sp.cut === "low" ? 104 : 96;
  const vampX = sp.cut === "low" ? 168 : 162;
  const vampY = ys - (sp.cut === "low" ? 26 : 28);
  const upper =
    `M${heelX},${ys} C${heelX-8},${ys-14} ${heelX-4},${yc+16} ${heelX+8},${yc} ` +
    `L${heelX+46},${yc+(sp.cut==="high"?2:4)} Q${tongueX-8},${yc+12} ${tongueX-4},${yc+4} ` +
    `L${tongueX+2},${yc-6} L${tongueX+10},${yc-4} L${vampX},${vampY} ` +
    `C${vampX+30},${vampY+2} ${toeX-2},${ys-18} ${toeX+2},${ys} Z`;
  up.push(`<path ${st} stroke-width="1.9" ${ghost ? 'stroke-dasharray="5 3"' : ""} d="${upper}"/>`);

  if (ghost) up.push(`<path ${st} stroke-width="1" d="M${heelX+10},${ys-2} C${heelX+4},${ys-16} ${heelX+8},${yc+18} ${heelX+16},${yc+8} L${tongueX},${yc+10} L${vampX-6},${vampY+8} C${vampX+24},${vampY+10} ${toeX-12},${ys-14} ${toeX-8},${ys-2}"/>`);
  else {
    up.push(`<path ${st} stroke-width=".8" stroke-dasharray="2 2" d="M${heelX+6},${ys-4} C${heelX},${ys-16} ${heelX+2},${yc+18} ${heelX+12},${yc+6} L${heelX+44},${yc+9}"/>`);
    for (let i = 0; i < 5; i++) up.push(`<path ${st} stroke-width=".7" d="M${heelX+14+i*6},${yc+2} l-4,8"/>`);
    if (sp.foamText) up.push(`<text x="${heelX+12}" y="${yc-3}" font-size="5.5" letter-spacing=".5" ${mono}>"FOAM"</text>`);
  }
  if (sp.cut !== "low") up.push(`<path ${st} stroke-width="1" d="M${heelX+8},${yc+18} C${heelX+30},${yc+22} ${tongueX-10},${yc+24} ${tongueX+10},${yc+14}"/>`);
  if (sp.strap) up.push(`<path ${st} stroke-width="1.4" d="M${heelX+2},${yc+14} L${heelX+30},${ys-6} M${heelX+8},${yc+10} L${heelX+36},${ys-10}"/>`);

  /* laces */
  const n = sp.cut === "low" ? 5 : 7;
  for (let i = 0; i < n; i++) {
    const t = (i + .6) / (n + .4);
    const x = tongueX + 8 + t * (vampX - tongueX - 10);
    const y = yc - 2 + t * (vampY - yc + 2);
    up.push(`<circle cx="${x}" cy="${y+3}" r="1.3" fill="currentColor"/><path ${st} stroke-width="1.3" d="M${x-5},${y-1} l10,-3"/>`);
  }

  /* brand mark */
  if (sp.mark === "star") {
    const cx = heelX + 22, cy = (yc + ys) / 2 + 2;
    up.push(`<circle ${st} stroke-width="1.2" cx="${cx}" cy="${cy}" r="9"/><path ${st} stroke-width="1" d="M${cx},${cy-5} l1.5,3.5 3.8,.3 -2.9,2.5 .9,3.7 -3.3,-2 -3.3,2 .9,-3.7 -2.9,-2.5 3.8,-.3 z"/>`);
    up.push(`<path ${st} stroke-width="1" d="M${heelX-2},${ys-2} H${toeX-30}"/>`);
  } else {
    const k = sp.swooshScale || 1, sx = sp.swooshX || 170, sy = ys - 6;
    const q = Math.min(k, (ys - yc - 10) / 40);   // keep the tip inside the upper
    const d = `M${sx},${sy} C${sx-30*k},${sy+6*q} ${sx-70*k},${sy-6*q} ${sx-112*k},${sy-34*q} ` +
              `C${sx-76*k},${sy-14*q} ${sx-34*k},${sy+2*q} ${sx-14*k},${sy-1*q} ` +
              `C${sx-4*k},${sy-2*q} ${sx+2*k},${sy-4*q} ${sx},${sy} Z`;
    up.push(`<path ${st} stroke-width="1.5" ${sp.floatSwoosh ? 'stroke-dasharray="3 2" transform="translate(0,-4)"' : ""} d="${d}"/>`);
  }

  /* Off-White details */
  const zx = tongueX + 14, zy = yc + 4;
  up.push(`<g transform="rotate(28 ${zx} ${zy})"><rect x="${zx-2}" y="${zy-3}" width="20" height="4" rx="2" fill="var(--tie, #e1251b)"/><rect x="${zx-5}" y="${zy-4.5}" width="5" height="7" rx="1" fill="var(--tie, #e1251b)"/></g>`);
  if (sp.laceText) up.push(`<text x="${vampX-36}" y="${vampY-8}" transform="rotate(-24 ${vampX-36} ${vampY-8})" font-size="5" letter-spacing=".4" ${mono}>"SHOELACES"</text>`);

  return `<svg viewBox="0 0 240 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${up.join("")}</svg>`;
}
