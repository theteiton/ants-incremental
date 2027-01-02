// The nest drawn as a page of an atlas: soil in washes and ink, damp as
// watercolour, rooms as dark hollows with what is in them. A sketch.

import { HULL, W, yOf, cmOf, bottomCm, fill, storeys, sizeOf, NAME, wayOut, build } from "./shape.js?v=14";
import { landRng } from "../js/terrain.js?v=20270102e";

export const INK = "#33261a";
const PAPER = "#ece0c4", HOLE = "#352519", HOLE2 = "#4a3524", FLOOR = "#6b4f36";
const LINE = "#2a1b10";
export const SKYH = 46;
const KIND = { gallery: "#d8b07a", brood: "#f3c9b8", royal: "#f0c75e", garden: "#b9cf96", guard: "#d2735f", scent: "#c99ac2", aphids: "#b7cf62",
  larder: "#c9805f", granary: "#dfc07f", midden: "#9a8a5c", yard: "#cf8d78", masons: "#bdb6aa", cistern: "#7fb0c4", infirmary: "#9dbf86", captives: "#c8a8a0",
  jars: "#e2a13c", stone: "#aaa298", vault: "#e0a06a", bastion: "#b0604c", habit: "#cbb086", founders: "#d9c9a8" };
const TITLES = { gallery: "Gallery", brood: "Brood", royal: "Queen", garden: "Garden", guard: "Guard", scent: "Scent", aphids: "Aphids", larder: "Larder",
  granary: "Granary", midden: "Midden", yard: "Training", masons: "Masons", cistern: "Cistern", infirmary: "Infirmary", captives: "Captives", jars: "Living Larder",
  stone: "Stone Halls", vault: "Warm Vault", bastion: "Bastion", habit: "Habits", founders: "Founders" };

// An earth nest, or what stands in its place
export const SKINS = {
  earth: { soil: ["#eadcbd", "#dfcba3", "#d2b98d", "#c3a87d", "#b59a72"], wet: [86, 128, 142], edge: LINE },
  plant: { soil: ["#dfe3bd", "#cfd8a4", "#bfcc92", "#aebd84", "#9eb07a"], wet: [70, 130, 96], edge: "#33421f" },
  amber: { soil: ["#f6dd98", "#efc76a", "#e6b04a", "#d99a3a", "#c98a32"], wet: [176, 84, 20], edge: "#5e3510" },
  chain: { soil: ["#d8b79a", "#c99d7c", "#b98767", "#a87456", "#98654a"], wet: [120, 48, 30], edge: "#3c150c" }
};

const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const css = (c, a) => a === undefined ? `rgb(${c.map(Math.round)})` : `rgba(${c.map(Math.round)},${a})`;

// --------------------------------------------------------------------- ants

export function ant(ctx, x, y, turn, s, color, load) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.scale(s, s);
  ctx.strokeStyle = color; ctx.lineWidth = 0.11; ctx.lineCap = "round"; ctx.beginPath();
  for (const k of [-1, 1]) for (const l of [-0.28, 0, 0.28]) { ctx.moveTo(l * 0.5, 0); ctx.lineTo(l * 1.5, 0.3 * k); ctx.lineTo(l * 2.3, 0.52 * k); }
  ctx.moveTo(0.55, 0.08); ctx.lineTo(0.95, 0.3); ctx.moveTo(0.55, -0.08); ctx.lineTo(0.95, -0.3); ctx.stroke();
  ctx.fillStyle = color; ctx.beginPath();
  ctx.ellipse(-0.55, 0, 0.36, 0.24, 0, 0, 6.3); ctx.ellipse(0, 0, 0.24, 0.14, 0, 0, 6.3); ctx.ellipse(0.46, 0, 0.21, 0.19, 0, 0, 6.3); ctx.fill();
  if (load) { ctx.fillStyle = load; ctx.beginPath(); ctx.arc(0.85, 0, 0.2, 0, 6.3); ctx.fill(); }
  ctx.restore();
}
export const ANT = { forager: "#b8402f", digger: "#8a5a2c", nurse: "#c9705f", soldier: "#4a160f", queen: "#8c3320" };
const LIT = { forager: "#e0705c", digger: "#e2b27a", nurse: "#f0a49a", soldier: "#d2604a", queen: "#ffd36b" };

// ------------------------------------------------------------------- a room

// The hollow: one chamber, and a bay more for every three levels, none of it
// outside the ground kept for the room. Floors are flat.
export function hollows(r) {
  const f = r.free ? 1 : fill(r.level), n = Math.min(8, storeys(r.level)), w = r.w, h = r.h, out = [];
  const mw = w * 0.5 * f * (n > 1 ? 0.72 : 0.96), mh = h * (0.62 + 0.38 * f) * (n > 3 ? 0.86 : 0.94);
  out.push([r.x, r.y, mw, mh, 1]);
  const jig = landRng("bay" + r.k + r.id), full = w * 0.5 * f;
  const spots = [[0.98, 0, 0.3, 0.62], [-0.98, 0, 0.3, 0.66], [0.48, 0.42, 0.34, 0.6], [-0.5, 0.4, 0.34, 0.62], [0, 0.55, 0.36, 0.5], [0.82, 0.3, 0.22, 0.5], [-0.84, 0.28, 0.22, 0.5]];
  for (let i = 0; i < n - 1 && i < 7; i++) {
    const [px, py, bw, bh] = spots[i], rw = full * (bw + jig() * 0.05), rh = mh * bh;
    const x = r.x + Math.sign(px) * Math.min(Math.abs(px) * full, full - rw), y = r.y - Math.min(py * mh, h - rh);
    out.push([x, y, rw, rh, 0]);
  }
  return out;
}
function hollowPath(ctx, [x, y, rw, rh]) {
  const low = Math.min(5, rh * 0.2), up = rh - low;
  ctx.moveTo(x - rw, y - low);
  ctx.bezierCurveTo(x - rw * 1.02, y - low - up * 0.66, x - rw * 0.56, y - rh, x, y - rh);
  ctx.bezierCurveTo(x + rw * 0.56, y - rh, x + rw * 1.02, y - low - up * 0.66, x + rw, y - low);
  ctx.bezierCurveTo(x + rw * 0.96, y, x + rw * 0.6, y, x, y);
  ctx.bezierCurveTo(x - rw * 0.6, y, x - rw * 0.96, y, x - rw, y - low);
  ctx.closePath();
}
const roomPath = (ctx, r) => { ctx.beginPath(); for (const e of r.hollows) hollowPath(ctx, e); };

function inside(ctx, r, T) {
  const rng = landRng("in" + r.k + r.id), R = (a, b) => a + (b - a) * rng(), [, , rw, rh] = r.hollows[0], x = r.x, y = r.y - 2.5;
  const full = r.hollows.reduce((m, e) => Math.max(m, Math.abs(e[0] - x) + e[2]), 0) * 0.9, big = Math.min(1, 0.45 + r.level / 40), s = T.s;
  const dotAt = (px, py, a, b, c, turn) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(px, py, a, b, turn || 0, 0, 6.3); ctx.fill(); };
  const heap = (n, high, wide, draw) => { const p = []; for (let i = 0; i < n; i++) { const u = R(-1, 1), v = Math.pow(rng(), 1.5) * (1 - u * u); p.push([x + u * wide, y - v * high]); } p.sort((a, b) => a[1] - b[1]); p.forEach(draw); };
  // what is heaped up is solid underneath
  const mound = (high, wide, color) => { ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x - wide, y + 4); for (let i = 0; i <= 16; i++) { const u = i / 8 - 1; ctx.lineTo(x + u * wide, y - high * (1 - u * u) * (0.9 + 0.12 * Math.sin(i * 2.3))); } ctx.lineTo(x + wide, y + 4); ctx.fill(); };
  const lot = 0.34 + 0.5 * big;
  const k = r.k;
  if (k === "gallery" || k === "habit" || k === "founders") {
    const pillars = k === "gallery" ? Math.min(5, storeys(r.level) - 2) : 0;
    for (let i = 0; i < pillars; i++) { const px = x + (i - (pillars - 1) / 2) * full * 1.5 / Math.max(2, pillars); ctx.fillStyle = "#8a6a48"; ctx.beginPath(); ctx.moveTo(px - 4, y + 3); ctx.quadraticCurveTo(px - 1, y - rh / 2, px - 4.5, y - rh); ctx.lineTo(px + 4.5, y - rh); ctx.quadraticCurveTo(px + 1, y - rh / 2, px + 4, y + 3); ctx.fill(); }
    const n = Math.round(4 + big * 9); for (let i = 0; i < n; i++) ant(ctx, x + R(-0.92, 0.92) * full, y - R(1, rh * 0.34), rng() < 0.5 ? R(-0.3, 0.3) : Math.PI + R(-0.3, 0.3), s * 0.92, k === "founders" ? "#a58a64" : LIT.forager);
    if (k === "habit") { ctx.strokeStyle = "rgba(240,215,170,.5)"; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - full, y - 2 - i * 3); ctx.quadraticCurveTo(x, y - 7 - i * 3, x + full, y - 2 - i * 3); ctx.stroke(); } }
  } else if (k === "brood" || k === "vault") {
    mound(rh * lot * 0.78, full * 0.84, "#b08b74"); heap(Math.round(20 + big * 60), rh * lot * 0.8, full * 0.84, ([a, b]) => { const t = R(-0.9, 0.9); dotAt(a, b, 2.9, 1.75, "#caa58d", t); dotAt(a - 0.3, b - 0.3, 2.5, 1.4, "#fbeee0", t); });
    for (let i = 0; i < 3; i++) ant(ctx, x + R(-0.8, 0.8) * full, y - R(rh * 0.3, rh * 0.6), R(-0.6, 3.6), s * 0.9, LIT.nurse);
    if (k === "vault") { ctx.fillStyle = "rgba(240,140,50,.35)"; ctx.fillRect(x - full, y - 5, full * 2, 8); }
  } else if (k === "royal") {
    heap(Math.round(6 + big * 18), rh * 0.3, full * 0.35, ([a, b]) => dotAt(a - full * 0.48, b, 2.1, 1.4, "#fbeee0", R(-1, 1)));
    ant(ctx, x + full * 0.18, y - rh * 0.33, 0.06, s * 2.5, LIT.queen);
    for (let i = 0; i < 5; i++) { const a = i * 1.15 + 0.5; ant(ctx, x + full * 0.18 + Math.cos(a) * s * 3, y - rh * 0.33 + Math.sin(a) * s * 1.15, a + Math.PI, s * 0.72, LIT.nurse); }
  } else if (k === "garden") {
    mound(rh * (lot + 0.06), full * 0.9, "#6f7f5a"); heap(Math.round(40 + big * 70), rh * (lot + 0.12), full * 0.9, ([a, b]) => { const q = R(2.4, 4.6); dotAt(a, b, q, q * 0.84, "#7f8f68"); dotAt(a - 0.5, b - 0.8, q * 0.82, q * 0.66, rng() < 0.5 ? "#dfe6cb" : "#c8d5ad"); });
    for (let i = 0; i < 3; i++) ant(ctx, x + R(-0.7, 0.7) * full, y - R(rh * 0.5, rh * 0.8), R(0, 6), s * 0.8, "#5b3a1e", "#7fa653");
  } else if (k === "guard" || k === "bastion") {
    const n = Math.round(2 + big * 5); for (let i = 0; i < n; i++) ant(ctx, x - full * 0.82 + i * full * 1.64 / Math.max(1, n - 1), y - 4.5 - (i % 2) * 4, r.side > 0 ? Math.PI : 0, s * 1.28, LIT.soldier);
    if (k === "bastion") { ctx.fillStyle = "#8d8272"; for (const q of [-1, 1]) for (let j = 0; j < 4; j++) ctx.fillRect(x + q * full * 0.3 - 4, y - 4 - j * 5, 8, 4); }
  } else if (k === "scent") {
    for (let i = 0; i < 5; i++) { ctx.strokeStyle = ["#d9a0d0", "#b57cae", "#e6bfe0"][i % 3]; ctx.lineWidth = 1.3; ctx.beginPath(); for (let t = 0; t <= 24; t++) { const a = x - full + t / 24 * full * 2, b = y - 3 - i * rh * 0.15 - Math.sin(t * 0.55 + i * 1.3) * 2.6; t ? ctx.lineTo(a, b) : ctx.moveTo(a, b); } ctx.stroke(); }
  } else if (k === "aphids") {
    for (let i = 0; i < 6 + big * 4; i++) { const a = x + R(-0.85, 0.85) * full, l = rh * R(0.35, 0.7); ctx.strokeStyle = "#d8c08a"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(a, y - rh); ctx.quadraticCurveTo(a + R(-7, 7), y - rh + l * 0.5, a + R(-5, 5), y - rh + l); ctx.stroke(); for (let j = 0; j < 2 + big * 3; j++) dotAt(a + R(-3.5, 3.5), y - rh + R(0.3, 1) * l, 1.9, 1.5, "#c3dc63"); }
    for (let i = 0; i < 3; i++) ant(ctx, x + R(-0.8, 0.8) * full, y - 4, R(-0.3, 0.3), s * 0.9, "#c9a94a");
  } else if (k === "larder") {
    mound(rh * lot * 0.45, full * 0.8, "#5a3326"); heap(Math.round(12 + big * 26), rh * lot * 0.5, full * 0.8, ([a, b]) => { dotAt(a, b, R(2.4, 4.6), R(1.4, 2.4), ["#a5553c", "#7c3a2b", "#c98a6a", "#5f6b4a"][Math.floor(rng() * 4)], R(-1, 1)); });
  } else if (k === "granary") {
    mound(rh * lot * 0.8, full * 0.86, "#96703a"); heap(Math.round(24 + big * 60), rh * lot * 0.85, full * 0.86, ([a, b]) => { const t = R(-1, 1); dotAt(a, b, 2.9, 1.9, "#a67c3c", t); dotAt(a - 0.4, b - 0.4, 2.3, 1.35, rng() < 0.3 ? "#f0dca0" : "#dcb870", t); });
  } else if (k === "midden") {
    mound(rh * lot * 0.7, full * 0.88, "#574a30"); heap(Math.round(30 + big * 60), rh * lot * 0.74, full * 0.88, ([a, b]) => dotAt(a, b, R(1.3, 3), R(1, 2), ["#8c7a4e", "#6c5c3c", "#a99a6c", "#57482f"][Math.floor(rng() * 4)], R(-1, 1)));
    for (let i = 0; i < 4; i++) { const a = x + R(-0.7, 0.7) * full, b = y - rh * lot * 0.5; ctx.strokeStyle = "#e6dcc0"; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a, b - 5); ctx.stroke(); dotAt(a, b - 5.5, 2.8, 1.5, "#e6dcc0"); }
  } else if (k === "yard") {
    const n = Math.round(1 + big * 2); for (let i = 0; i < n; i++) { const a = x + (i - (n - 1) / 2) * full * 1.3 / Math.max(1, n); ant(ctx, a - s * 1.0, y - 5 - (i % 2) * 5, 0.12, s * 1.1, LIT.soldier); ant(ctx, a + s * 1.0, y - 5 - (i % 2) * 5, Math.PI - 0.12, s * 1.1, "#e6a15f"); }
  } else if (k === "masons" || k === "stone") {
    for (let j = 0; j < 3; j++) for (let i = 0; i < 9 - j * 2; i++) { const a = x + (i - (8 - j * 2) / 2) * full * 0.2; if (Math.abs(a - x) < full) dotAt(a, y - 3 - j * 5, 2.9 - j * 0.35, 2.4 - j * 0.3, ["#bdb6aa", "#9a9388", "#d4cec2"][(i + j) % 3]); }
  } else if (k === "cistern") {
    ctx.fillStyle = "#5f9fb8"; ctx.beginPath(); ctx.ellipse(x, y, full * 0.92, rh * 0.42, 0, Math.PI, 0); ctx.fill(); ctx.strokeStyle = "#cfe6ee"; ctx.lineWidth = 1; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - full * (0.6 - i * 0.16), y - 4 - i * 3.4); ctx.lineTo(x + full * (0.5 - i * 0.14), y - 4 - i * 3.4); ctx.stroke(); }
  } else if (k === "infirmary") {
    for (let i = -1; i <= 1; i++) { dotAt(x + i * full * 0.56, y - 2, full * 0.23, 4.5, "#7fa05c"); ant(ctx, x + i * full * 0.56, y - 7, 0.1, s * 0.95, LIT.soldier); }
  } else if (k === "captives") {
    for (let i = -2; i <= 2; i++) { ctx.strokeStyle = "#a88a78"; ctx.lineWidth = 1.2; ctx.strokeRect(x + i * full * 0.35 - 5.5, y - 12, 11, 11); dotAt(x + i * full * 0.35, y - 6, 3.2, 2, i % 2 ? "#dcd6e8" : "#fbeee0", 0.4); }
  } else if (k === "jars") {
    const n = Math.round(4 + big * 5); for (let i = 0; i < n; i++) { const a = x + (i - (n - 1) / 2) * full * 1.7 / n, u = (a - x) / rw, b = y - rh * Math.sqrt(Math.max(0.1, 1 - u * u)) * 0.92 + 9 + (i % 2) * 4; dotAt(a, b, 4.3, 4.6, "#8a4d12"); dotAt(a, b, 3.7, 4, "#eaa838"); dotAt(a - 1.2, b - 1.4, 1.1, 1.1, "#fff0c0"); dotAt(a, b - 5.6, 1.4, 1.6, "#6d221b"); }
  }
}

// ------------------------------------------------------------- the whole page

// `V`: { w, h (pixels), sx, sy (from logical to page), rs (how wide rooms are drawn) }
export function view(nest, width) {
  const sx = width / W, wide = width > 560;
  const sy = wide ? 0.94 : 1, rs = wide ? Math.min(sx, 1.42) : 1;
  const low = nest.end + (nest.deepShown ? 0 : 0) + 46;
  return { sx, sy, rs, wide, width, height: Math.round(SKYH + low * sy), s: wide ? 7.4 : 6.2, x: x => x * sx, y: y => SKYH + y * sy };
}

// the rooms as this screen shows them
export function onScreen(nest, V) {
  return nest.rooms.map(r => {
    const o = Object.assign({}, r, { x: V.x(r.x), y: V.y(r.y), w: r.w * V.rs, h: r.h * V.sy, side: Math.sign(r.x - r.line.pts[0][0]) || 1, free: nest.design === "C" });
    o.hollows = hollows(o); return o;
  });
}

function soilPage(nest, V, skin, k) {
  // soil, damp and contour lines, worked out on a coarse grid and let run like a wash
  const step = 3, w = Math.ceil(V.width / step), h = Math.ceil((V.height - SKYH) / step), c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d"), im = g.createImageData(w, h), soil = skin.soil.map(rgb), fine = landRng(nest.seed + "grain");
  const wave = []; for (let i = 0; i < 5; i++) wave.push([fine() * 6, 0.02 + fine() * 0.02, 5 + fine() * 7]);
  const D = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) D[j * w + i] = nest.g.damp(i * step / V.sx, j * step / V.sy);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const y = j * step / V.sy, x = i * step / V.sx; let band = 0; while (band < 4 && y > yOf(LAYERS[band + 1][0]) + Math.sin(x * wave[band][1] * 3 + wave[band][0]) * wave[band][2]) band++;
    const d = D[j * w + i], a = Math.pow(Math.max(0, d - 22) / 78, 1.25) * 0.66; let col = mixc(soil[band], skin.wet, a);
    const n = (fine() - 0.5) * 9, o = (j * w + i) * 4; im.data[o] = col[0] + n; im.data[o + 1] = col[1] + n; im.data[o + 2] = col[2] + n; im.data[o + 3] = 255;
  }
  g.putImageData(im, 0, 0); c.lines = contours(D, w, h, step); return c;
}
// lines of equal damp, as a map draws heights
function contours(D, w, h, step) {
  const out = [];
  for (const level of [35, 50, 65, 80]) { const seg = [];
    for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = D[j * w + i], b = D[j * w + i + 1], c = D[(j + 1) * w + i + 1], d = D[(j + 1) * w + i], p = [];
      const cut = (u, v, x0, y0, x1, y1) => { if ((u < level) !== (v < level)) { const t = (level - u) / (v - u); p.push((i + x0 + (x1 - x0) * t) * step, (j + y0 + (y1 - y0) * t) * step); } };
      cut(a, b, 0, 0, 1, 0); cut(b, c, 1, 0, 1, 1); cut(c, d, 1, 1, 0, 1); cut(d, a, 0, 1, 0, 0);
      if (p.length >= 4) seg.push(p);
    }
    out.push([level, seg]); }
  return out;
}
const LAYERS = [[0, "Topsoil"], [50, "Root mat"], [100, "Clay"], [150, "Gravel"], [200, "Bedrock seams"]];

const serif = (px, b) => `${b || ""} ${px}px Georgia, "Times New Roman", serif`;
function halo(ctx, text, x, y, font, color, back, align) {
  ctx.font = font; ctx.textAlign = align || "center"; ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round"; ctx.strokeStyle = back || "rgba(244,234,210,.86)"; ctx.lineWidth = 3.4; ctx.strokeText(text, x, y); ctx.fillStyle = color || INK; ctx.fillText(text, x, y);
}

export function paper(ctx, nest, V, o) {
  const skin = SKINS[o.skin || "earth"], rng = landRng(nest.seed + "|marks"), R = (a, b) => a + (b - a) * rng(), earth = !o.skin || o.skin === "earth";
  const { width: w, height: h } = V, rooms = onScreen(nest, V);
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, SKYH); sky.addColorStop(0, "#f8f2e3"); sky.addColorStop(1, "#e3e4cf"); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, SKYH + 2);
  ctx.save();
  if (!earth) { shell(ctx, nest, V, o.skin); ctx.clip(); }
  ctx.imageSmoothingEnabled = true; const page = soilPage(nest, V, skin); ctx.drawImage(page, 0, SKYH, page.width * 3, page.height * 3);
  for (const [level, seg] of page.lines) { ctx.strokeStyle = css(mixc(skin.wet, [20, 40, 60], 0.35), level === 50 || level === 80 ? 0.5 : 0.3); ctx.lineWidth = 0.8; ctx.beginPath(); for (const p of seg) { ctx.moveTo(p[0], SKYH + p[1]); ctx.lineTo(p[2], SKYH + p[3]); } ctx.stroke(); }
  // what the ground is made of, in ink
  ctx.strokeStyle = "rgba(60,40,22,.34)"; ctx.fillStyle = "rgba(60,40,22,.3)"; ctx.lineWidth = 0.9;
  const marks = w * (h - SKYH) / (earth ? 520 : 900);
  for (let i = 0; i < marks; i++) {
    const x = R(0, w), y = R(SKYH + 6, h), cm = cmOf((y - SKYH) / V.sy); ctx.beginPath();
    if (!earth) { if (o.skin === "amber") { ctx.globalAlpha = 0.5; ctx.arc(x, y, R(0.6, 2.6), 0, 6.3); ctx.stroke(); ctx.globalAlpha = 1; } else { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 1.5, y + 5, x + R(-1, 1), y + 11); ctx.stroke(); } }
    else if (cm < 50) { ctx.arc(x, y, R(0.4, 1), 0, 6.3); ctx.fill(); }
    else if (cm < 100) { if (i % 2) { ctx.moveTo(x, y); ctx.quadraticCurveTo(x + R(-5, 5), y + 4, x + R(-7, 7), y + R(5, 9)); ctx.stroke(); } else { ctx.arc(x, y, 0.7, 0, 6.3); ctx.fill(); } }
    else if (cm < 150) { ctx.moveTo(x, y); ctx.lineTo(x + R(4, 9), y + R(-1, 1)); ctx.stroke(); }
    else if (cm < 200) { ctx.ellipse(x, y, R(1.4, 3.8), R(1, 2.6), R(0, 3), 0, 6.3); ctx.stroke(); }
    else if (i % 2) { ctx.moveTo(x, y); ctx.lineTo(x + R(6, 15), y - R(3, 8)); ctx.stroke(); }
  }
  if (o.skin === "chain") for (let i = 0; i < w * (h - SKYH) / 74; i++) { const c = ["#7a3322", "#8f4630", "#a65c40", "#6a2a1c", "#b87252"][Math.floor(rng() * 5)]; ant(ctx, R(0, w), R(SKYH, h), R(0, 6.28), V.s * 0.9, c); }
  // stones, hatched on the side away from the light
  for (const s of nest.g.stones) {
    if (V.y(s.y) > h + 20 || o.faces && Math.hypot(s.x - nest.shafts[0].at(nest.end), (s.y - nest.end - 8) * 2) < 70) continue;
    const x = V.x(s.x), y = V.y(s.y), q = landRng("st" + s.id), pts = []; if (!earth) continue;
    for (let i = 0; i < 9; i++) { const a = s.turn + i / 9 * 6.28; pts.push([x + Math.cos(a) * s.r * V.rs * (0.86 + q() * 0.26), y + Math.sin(a) * s.r * 0.84 * (0.86 + q() * 0.24)]); }
    ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.fillStyle = "#b9b1a2"; ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 1.3; ctx.lineJoin = "round"; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.strokeStyle = "rgba(42,27,16,.5)"; ctx.lineWidth = 0.9; for (let i = -6; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x + i * 4, y + s.r); ctx.lineTo(x + i * 4 + s.r * 1.3, y - s.r * 0.15); ctx.stroke(); } ctx.restore();
  }
  // borders between the layers
  if (earth) for (let b = 1; b < 5; b++) { const y0 = V.y(yOf(LAYERS[b][0])); if (y0 > h - 8) break; ctx.strokeStyle = "rgba(60,40,22,.4)"; ctx.setLineDash([7, 4]); ctx.lineWidth = 0.9; ctx.beginPath(); for (let x = 0; x <= w; x += 8) { const y = y0 + Math.sin(x * 0.021 + b * 2) * 4 + Math.sin(x * 0.05 + b) * 2; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.setLineDash([]); }
  // ground the nest may not use yet
  const endY = V.y(nest.end);
  if (earth && h - endY > 4) { const f = ctx.createLinearGradient(0, endY, 0, h); f.addColorStop(0, "rgba(51,38,26,0)"); f.addColorStop(1, "rgba(51,38,26,.34)"); ctx.fillStyle = f; ctx.fillRect(0, endY, w, h - endY); }

  // ---- hollows: all ink first, then all the dark, so that everything runs together
  const tun = l => (l.shaft ? 10 : 7.5) * (V.wide ? 1.1 : 1);
  const trace = l => { ctx.beginPath(); l.pts.forEach((p, i) => i ? ctx.lineTo(V.x(p[0]), V.y(p[1])) : ctx.moveTo(V.x(p[0]), V.y(p[1]))); };
  const ghosts = o.ghosts || [];
  ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = skin.edge;
  // a soft shade under the edge, as cut out of the paper
  ctx.save(); ctx.globalAlpha = 0.2; ctx.translate(2.2, 2.6); for (const l of nest.lines) { trace(l); ctx.lineWidth = tun(l) + 4; ctx.stroke(); } for (const r of rooms) { roomPath(ctx, r); ctx.lineWidth = 5; ctx.stroke(); } ctx.restore();
  for (const l of nest.lines) { trace(l); ctx.lineWidth = tun(l) + 3; ctx.stroke(); }
  for (const r of rooms) { roomPath(ctx, r); ctx.lineWidth = o.lit === r.k ? 9 : 3.4; ctx.strokeStyle = o.lit === r.k ? "#fffaf0" : skin.edge; ctx.stroke(); if (o.lit === r.k) { ctx.lineWidth = 5; ctx.strokeStyle = "#a8402a"; ctx.stroke(); } }
  // the face at the foot of the shaft
  if (o.faces) face(ctx, nest, V, o, 0, skin);
  ctx.strokeStyle = HOLE; for (const l of nest.lines) { trace(l); ctx.lineWidth = tun(l); ctx.stroke(); }
  for (const r of rooms) { const g = ctx.createLinearGradient(0, r.y - r.h, 0, r.y); g.addColorStop(0, HOLE); g.addColorStop(0.7, HOLE2); g.addColorStop(1, FLOOR); roomPath(ctx, r); ctx.fillStyle = g; ctx.fill(); }
  if (o.faces) face(ctx, nest, V, o, 1, skin);
  for (const r of rooms) {
    ctx.save(); roomPath(ctx, r); ctx.clip(); ctx.fillStyle = KIND[r.k]; ctx.globalAlpha = 0.34; ctx.fillRect(r.x - r.w, r.y - 4, r.w * 2, 6); ctx.globalAlpha = 1; inside(ctx, r, V); ctx.restore();
  }
  for (const d of o.deep || []) deepRoom(ctx, nest, V, d, skin);
  ctx.restore();
  if (!earth) {
    shell(ctx, nest, V, o.skin); ctx.strokeStyle = skin.edge; ctx.lineWidth = 3; ctx.stroke();
    const c = w / 2, H0 = h - SKYH;
    if (o.skin === "plant") for (const [dx, a, l] of [[-46, -2.5, 46], [-26, -1.9, 40], [40, -0.6, 48], [22, -1.15, 38], [-62, 2.75, 40], [60, 0.3, 42]]) { ctx.save(); ctx.translate(c + dx, 42); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(l * 0.5, -l * 0.34, l, 0); ctx.quadraticCurveTo(l * 0.5, l * 0.34, 0, 0); ctx.fillStyle = a < -1.5 ? "#6f9a4a" : "#86ad5c"; ctx.fill(); ctx.strokeStyle = skin.edge; ctx.lineWidth = 1.2; ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(l * 0.9, 0); ctx.stroke(); ctx.restore(); }
    if (o.skin === "amber") { ctx.save(); shell(ctx, nest, V, o.skin); ctx.clip(); ctx.strokeStyle = "rgba(255,248,214,.55)"; ctx.lineCap = "round"; for (const [q, lw] of [[0.06, 7], [0.105, 3]]) { ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 20; i++) { const t = 0.16 + i * 0.016 * (q < 0.1 ? 1.5 : 1), px = c - (HULL.amber(t) - q) * w, py = SKYH + t * H0; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); } ctx.restore(); }
  }
  top(ctx, nest, V, o, earth, rng);
  for (const g of ghosts) ghost(ctx, nest, V, g, o);
  // names under the floors, as on a map
  const px = V.wide ? 13 : 12;
  for (const r of rooms) {
    const t = (o.names || TITLES)[r.k] || TITLES[r.k], f = serif(px, "600"), lv = String(r.level); ctx.font = f;
    const a = ctx.measureText(t).width, b = ctx.measureText(lv).width + 4, x = Math.max(4, Math.min(V.width - 12 - a - b, r.x - (a + b) / 2));
    halo(ctx, t, x, r.y + px, f, INK, undefined, "left"); halo(ctx, lv, x + a + 4, r.y + px, serif(px, "700"), "#8c3320", undefined, "left");
  }
  if (earth) ruler(ctx, nest, V, rooms);
  return rooms;
}
function ghost(ctx, nest, V, g, o) {
  const r = { k: g.k, id: 99, x: V.x(g.x), y: V.y(g.y), w: g.w * V.rs, h: g.h * V.sy, level: g.level || 8 }; r.hollows = hollows(r);
  const C = { good: "#3a682b", fair: "#8a5a10", poor: "#a52e1d" }[g.tone] || INK;
  ctx.save(); ctx.lineCap = "round";
  if (g.way) { ctx.beginPath(); g.way.pts.forEach((p, i) => i ? ctx.lineTo(V.x(p[0]), V.y(p[1])) : ctx.moveTo(V.x(p[0]), V.y(p[1]))); ctx.setLineDash([2, 6]); ctx.strokeStyle = C; ctx.lineWidth = 4; ctx.stroke(); }
  const b = [r.x - r.w / 2, r.y - r.h, r.w, r.h + 1]; ctx.beginPath(); ctx.roundRect(...b, 15); ctx.fillStyle = g.hand ? "rgba(58,104,43,.38)" : "rgba(250,243,226,.9)"; ctx.fill(); ctx.setLineDash(g.chosen ? [] : [6, 4]); ctx.strokeStyle = C; ctx.lineWidth = g.chosen ? 3 : 2; ctx.stroke(); ctx.setLineDash([]);
  if (g.hand) {
    if (g.room) { ctx.setLineDash([3, 4]); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.roundRect(r.x - g.room[0] * V.rs / 2, r.y - g.room[1] * V.sy, g.room[0] * V.rs, g.room[1] * V.sy + 2, 18); ctx.stroke(); ctx.setLineDash([]); }
    const by = r.y - Math.max(r.h, g.room ? g.room[1] * V.sy : 0) - 42; ctx.beginPath(); ctx.roundRect(r.x - 46, by, 92, 36, 8); ctx.fillStyle = "#fffaf0"; ctx.fill(); ctx.lineWidth = 2; ctx.stroke(); ctx.textAlign = "center"; ctx.fillStyle = C; ctx.font = "700 14px system-ui, sans-serif"; ctx.fillText(g.big, r.x, by + 16); ctx.fillStyle = INK; ctx.font = "11.5px system-ui, sans-serif"; ctx.fillText(g.small, r.x, by + 30);
    ctx.fillStyle = "rgba(51,38,26,.22)"; ctx.strokeStyle = "rgba(51,38,26,.6)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(r.x + 8, r.y + 2, 15, 0, 6.3); ctx.fill(); ctx.stroke();
  } else if (g.big) { ctx.font = `700 ${V.wide ? 14 : 12.5}px system-ui, sans-serif`; ctx.fillStyle = C; ctx.textAlign = "center"; ctx.fillText(g.big, r.x, r.y - r.h / 2 + 0); ctx.font = `${V.wide ? 12 : 11}px system-ui, sans-serif`; ctx.fillStyle = INK; ctx.fillText(g.small || "", r.x, r.y - r.h / 2 + 13); }
  ctx.restore();
}

function face(ctx, nest, V, o, step, skin) {
  const s = nest.shafts[0], x = V.x(s.at(s.y1)), y = V.y(s.y1) + 8, wd = Math.min(V.width * 0.36, 30 + o.faces * 3.4) * 0.5;
  ctx.beginPath(); hollowPath(ctx, [x, y, wd, 21]); if (!step) { ctx.strokeStyle = skin.edge; ctx.lineWidth = 3.4; ctx.stroke(); return; }
  ctx.fillStyle = HOLE2; ctx.fill(); ctx.strokeStyle = "#a98352"; ctx.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const a = x - wd + 4 + i * (wd * 2 - 8) / 11; ctx.beginPath(); ctx.moveTo(a, y - 1); ctx.lineTo(a + 3, y - 6); ctx.stroke(); }
}

// where a way below 2 m led (forks.js): the last few by name, the rest as nooks
function deepRoom(ctx, nest, V, d, skin) {
  const s = nest.shafts[0], y = V.y(yOf(d.cm)), x0 = V.x(s.at(yOf(d.cm))), q = d.side, far = d.small ? 17 : V.wide ? 56 : 36, rw = d.small ? 7 : V.wide ? 44 : 29, x = x0 + q * far;
  const e = [x, y + 4, rw, d.small ? 9 : 22];
  ctx.strokeStyle = skin.edge; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x0, y - 4); ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); hollowPath(ctx, e); ctx.lineWidth = 3.2; ctx.stroke();
  if (!d.small) { ctx.beginPath(); ctx.moveTo(x0, y - 4); ctx.lineTo(x0 - q * 17, y + 5); ctx.lineWidth = 8; ctx.stroke(); ctx.strokeStyle = HOLE; ctx.lineWidth = 5; ctx.stroke(); }
  ctx.strokeStyle = HOLE; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x0, y - 4); ctx.lineTo(x, y); ctx.stroke(); ctx.beginPath(); hollowPath(ctx, e); ctx.fillStyle = HOLE2; ctx.fill();
  if (d.small) return;
  ctx.save(); ctx.clip();
  if (d.kind === "stream") { ctx.fillStyle = "#5f9fb8"; ctx.fillRect(x - rw, y - 5, rw * 2, 10); ctx.strokeStyle = "#cfe6ee"; ctx.lineWidth = 1; for (const k of [0, 4]) { ctx.beginPath(); ctx.moveTo(x - rw * 0.6, y - 2 + k); ctx.lineTo(x + rw * 0.5, y - 2 + k); ctx.stroke(); } }
  else if (d.kind === "roots") { ctx.strokeStyle = "#c9a873"; ctx.lineWidth = 1.4; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * rw * 0.25, y - 20); ctx.lineTo(x + i * rw * 0.25 + 3, y - 4); ctx.stroke(); } }
  else if (d.kind === "cavern") { ctx.fillStyle = "#ffd36b"; for (const k of [-6, 6]) { ctx.beginPath(); ctx.arc(x + k, y - 7, 2, 0, 6.3); ctx.fill(); } }
  else if (d.kind === "termites") { ctx.fillStyle = "#f0dcb8"; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.arc(x + i * rw * 0.2, y - 3 - Math.abs(i % 3) * 3, 1.9, 0, 6.3); ctx.fill(); } }
  ctx.restore();
  halo(ctx, d.name, x + q * (rw + 5), y + 1, serif(V.wide ? 12.5 : 11.5, "italic"), INK, undefined, q > 0 ? "left" : "right");
}

function ruler(ctx, nest, V, rooms) {
  const x = V.width - 5; ctx.strokeStyle = "rgba(51,38,26,.7)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, SKYH); ctx.lineTo(x, V.height - 6); ctx.stroke();
  for (const cm of [10, 20, 30, 40, 50, 75, 100, 150, 200, 300, 400, 500, 600, 700, 800, 900, 1000]) {
    const y = V.y(yOf(cm)); if (y > V.height - 8) break; const big = [20, 50, 100, 200, 500, 1000].includes(cm); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - (big ? 7 : 4), y); ctx.stroke();
    if (!big) continue;
    // on whichever side no room stands in the way
    const hit = (a, b) => rooms.some(r => r.x - r.w / 2 - 12 < b && r.x + r.w / 2 + 12 > a && r.y - r.h - 4 < y + 6 && r.y + 18 > y - 8), t = cm < 100 ? cm + " cm" : cm / 100 + " m", f = "11px system-ui, sans-serif";
    if (!hit(x - 44, x)) halo(ctx, t, x - 9, y + 4, f, INK, undefined, "right"); else if (!hit(0, 44)) halo(ctx, t, 6, y + 4, f, INK, undefined, "left");
  }
}

// the outline of a nest nobody dug
function shell(ctx, nest, V, skin) {
  const q = landRng("shell" + skin), L = [], H0 = V.height - SKYH; for (let i = 0; i <= 80; i++) { const t = 1 - Math.pow(1 - i / 80, 1.7); L.push([HULL[skin](t) * V.width - (skin === "chain" ? q() * 3 : 0), SKYH + t * (H0 - 4)]); }
  ctx.beginPath(); ctx.moveTo(V.width / 2, L[0][1] - 3); L.forEach(p => ctx.lineTo(V.width / 2 + p[0], p[1])); L.reverse().forEach(p => ctx.lineTo(V.width / 2 - p[0], p[1])); ctx.closePath();
}

function top(ctx, nest, V, o, earth, rng) {
  const R = (a, b) => a + (b - a) * rng(), w = V.width, x0 = V.x(nest.shafts[0].at(0));
  if (!earth) {
    if (o.skin === "plant" || o.skin === "chain") { ctx.strokeStyle = "#4a3320"; ctx.lineWidth = 15; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-8, 22); ctx.bezierCurveTo(w * 0.3, 8, w * 0.6, 24, w + 8, 10); ctx.stroke(); ctx.strokeStyle = "#8a6a48"; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = "rgba(42,27,16,.5)"; ctx.lineWidth = 0.9; for (let i = 0; i < w / 14; i++) { ctx.beginPath(); ctx.moveTo(i * 14, 15 + (i % 3) * 3); ctx.lineTo(i * 14 + 9, 14 + (i % 3) * 3); ctx.stroke(); } }
    else { ctx.fillStyle = "#8a6a48"; ctx.fillRect(0, 0, w, 32); ctx.strokeStyle = "rgba(42,27,16,.6)"; ctx.lineWidth = 1; for (let i = 0; i < w / 9; i++) { ctx.beginPath(); ctx.moveTo(i * 9, 0); ctx.lineTo(i * 9 + R(-3, 3), 32); ctx.stroke(); } }
    ctx.fillStyle = HOLE; ctx.beginPath(); ctx.ellipse(x0, o.skin === "amber" ? 36 : 44, 9, 6, 0, 0, 6.3); ctx.fill(); ctx.strokeStyle = LINE; ctx.lineWidth = 1.5; ctx.stroke(); return;
  }
  // grass
  ctx.strokeStyle = "#4f6b38"; ctx.lineCap = "round"; ctx.lineWidth = 1.2;
  for (let x = 2; x < w; x += R(2.4, 5.5)) { if (Math.abs(x - x0) < 42) continue; const l = R(4, 11); ctx.beginPath(); ctx.moveTo(x, SKYH + 1); ctx.quadraticCurveTo(x + R(-1, 1), SKYH - l * 0.6, x + R(-4, 4), SKYH - l); ctx.stroke(); }
  for (let i = 0; i < w / 120; i++) { const x = R(20, w - 20); if (Math.abs(x - x0) < 56) continue; ctx.strokeStyle = "#4f6b38"; ctx.beginPath(); ctx.moveTo(x, SKYH); ctx.quadraticCurveTo(x + 2, SKYH - 13, x + 1, SKYH - 22); ctx.stroke(); ctx.fillStyle = i % 2 ? "#a8402a" : "#d9a441"; for (let p = 0; p < 5; p++) { ctx.beginPath(); ctx.arc(x + 1 + Math.cos(p * 1.26) * 3, SKYH - 23 + Math.sin(p * 1.26) * 3, 2, 0, 6.3); ctx.fill(); } }
  ctx.strokeStyle = LINE; ctx.lineWidth = 1.4; ctx.beginPath(); for (let x = 0; x <= w; x += 6) { const y = SKYH + 1 + Math.sin(x * 0.05) * 0.8; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  // the hill grows with what was carried out
  const big = 0.55 + 0.45 * Math.min(1, nest.rooms.reduce((n, r) => n + r.level, 0) / 220), mw = (V.wide ? 74 : 46) * big, mh = 23 * big;
  ctx.fillStyle = "#d9c08f"; ctx.beginPath(); ctx.moveTo(x0 - mw, SKYH + 2); ctx.bezierCurveTo(x0 - mw * 0.5, SKYH - 2, x0 - mw * 0.35, SKYH - mh, x0 - 8, SKYH - mh); ctx.lineTo(x0 - 4, SKYH + 4); ctx.lineTo(x0 + 4, SKYH + 4); ctx.lineTo(x0 + 8, SKYH - mh); ctx.bezierCurveTo(x0 + mw * 0.35, SKYH - mh, x0 + mw * 0.5, SKYH - 2, x0 + mw, SKYH + 2); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "rgba(60,40,22,.45)"; for (let i = 0; i < mw * 1.6; i++) { const u = R(-1, 1), x = x0 + u * mw * 0.86; if (Math.abs(x - x0) < 9) continue; ctx.beginPath(); ctx.arc(x, SKYH - R(0, 1) * mh * Math.pow(1 - Math.abs(u), 1.3) * 0.9, 0.8, 0, 6.3); ctx.fill(); }
  ctx.strokeStyle = HOLE; ctx.lineWidth = 9; ctx.lineCap = "butt"; ctx.beginPath(); ctx.moveTo(x0, SKYH - mh + 1); ctx.lineTo(x0, SKYH + 7); ctx.stroke(); nest.hill = [x0, SKYH - mh, mw];
}

// -------------------------------------------------------- what moves, each frame

const jit = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
function walkers(nest, V) {
  if (nest.walk) return nest.walk;
  const main = nest.shafts[0], out = { rooms: {}, foot: path(wayOut(main)) };
  for (const r of nest.rooms) out.rooms[r.k] = path(wayOut(r.line));
  function path(p) { const q = p.map(a => [V.x(a[0]), V.y(a[1])]); const len = [0]; for (let i = 1; i < q.length; i++) len.push(len[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); return { q, len, all: len[len.length - 1] }; }
  return nest.walk = out;
}
function along(p, d) { let i = 1; while (i < p.q.length - 1 && p.len[i] < d) i++; const a = p.q[i - 1], b = p.q[i], t = Math.max(0, Math.min(1, (d - p.len[i - 1]) / (p.len[i] - p.len[i - 1] || 1))); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, Math.atan2(b[1] - a[1], b[0] - a[0])]; }

export function crowd(ctx, nest, V, o, now) {
  const P = walkers(nest, V), t = now / 1000, n = o.ants, hill = nest.hill || [V.x(nest.shafts[0].at(0)), 30, 40], kinds = nest.rooms.map(r => r.k);
  const go = (p, i, color, load) => { const speed = 26 + 16 * jit(i, 3), c = (t * speed / p.all + jit(i, 4) * 2) % 2, up = c < 1, [x, y, a] = along(p, (up ? c : 2 - c) * p.all), side = up ? 1.9 : -1.9; ant(ctx, x - Math.sin(a) * side, y + Math.cos(a) * side, up ? a : a + Math.PI, V.s * 0.86, color, up ? load && "" : load); };
  const many = Math.min(44, 4 + Math.round(Math.log2(n) * 2.3));
  for (let i = 0; i < many; i++) { const k = ["gallery", "larder", "granary", "brood"].filter(k => P.rooms[k])[i % 3] || kinds[i % kinds.length]; if (P.rooms[k]) go(P.rooms[k], i, LIT.forager, i % 2 ? "#d9a441" : "#7fa653"); }
  if (o.faces) for (let i = 0; i < Math.min(14, 2 + o.faces * 0.6); i++) go(P.foot, i + 50, LIT.digger, "#c3a87d");
  // along the ground
  for (let i = 0; i < many * 0.45; i++) { if (o.skin) { const u = (t * 0.02 * (1 + jit(i, 5)) + jit(i, 6) * 2) % 2, b = u < 1; ant(ctx, (b ? u : 2 - u) * V.width, (o.skin === "amber" ? 24 : 13 + 3 * Math.sin((b ? u : 2 - u) * 5)) + jit(i, 8) * 5, b ? 0 : Math.PI, V.s * 0.86, "#8e2f26"); continue; } const c = (t * 0.05 * (1 + jit(i, 5)) + jit(i, 6) * 2) % 2, dir = jit(i, 7) < 0.5 ? -1 : 1, u = c < 1 ? c : 2 - c, x = hill[0] + dir * (12 + u * V.width * 0.6), up = Math.max(0, 1 - Math.abs(x - hill[0]) / hill[2]); if (x < 4 || x > V.width - 4) continue; ant(ctx, x, SKYH - 2.5 - (SKYH - hill[1]) * Math.pow(up, 1.6), (c < 1) === (dir > 0) ? 0 : Math.PI, V.s * 0.86, ANT.forager, c > 1 ? "#7fa653" : ""); }
}

// rooms on a plain shelf of soil, to compare them
export function shelf(ctx, list, w, h, s) {
  ctx.fillStyle = "#dfcba3"; ctx.beginPath(); ctx.roundRect(0, 0, w, h, 6); ctx.fill(); const q = landRng("shelf"); ctx.fillStyle = "rgba(60,40,22,.25)"; for (let i = 0; i < w * h / 500; i++) { ctx.beginPath(); ctx.arc(q() * w, q() * h, 0.8, 0, 6.3); ctx.fill(); }
  const V = { s }; list.forEach((r, i) => { r.id = i + 1; r.side = 1; r.hollows = hollows(r);
    ctx.lineJoin = "round"; ctx.strokeStyle = LINE; ctx.lineWidth = 3.4; roomPath(ctx, r); ctx.stroke(); const g = ctx.createLinearGradient(0, r.y - r.h, 0, r.y); g.addColorStop(0, HOLE); g.addColorStop(0.7, HOLE2); g.addColorStop(1, FLOOR); ctx.fillStyle = g; ctx.fill();
    ctx.save(); roomPath(ctx, r); ctx.clip(); ctx.fillStyle = KIND[r.k]; ctx.globalAlpha = 0.34; ctx.fillRect(r.x - r.w, r.y - 4, r.w * 2, 6); ctx.globalAlpha = 1; inside(ctx, r, V); ctx.restore();
    halo(ctx, r.say, r.x, r.y + 17, serif(14, "600")); if (r.sub) halo(ctx, r.sub, r.x, r.y + 33, "12.5px system-ui, sans-serif", "#5b4632"); });
}
export { TITLES };
