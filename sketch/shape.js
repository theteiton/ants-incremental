// Where the rooms of a nest lie. A sketch for choosing a design, not the game.
//
// One logical plane for every screen: W units wide (a phone's width), and deep
// by a scale that is fine near the top and coarse far down, as real nests have
// their rooms close together at the top and far apart below (Tschinkel 2004).
// A screen only stretches it. Once a room lies somewhere it never moves, and no
// room grows beyond the ground kept for it.

import { landRng } from "../js/terrain.js?v=20270102e";
import { AIR } from "../js/humid.js?v=20270102e";

export const W = 358;
const DEEP = 330, FINE = 45;
export const yOf = cm => DEEP * Math.log(1 + Math.max(0, cm) / FINE);
export const cmOf = y => FINE * (Math.exp(Math.max(0, y) / DEEP) - 1);
export const FOUNDED = 50;             // a founding shaft is 30 to 50 cm deep
// how far down the ground is open when `cm` have been dug
export const bottomCm = cm => Math.max(cm, FOUNDED + cm * 0.75);

// ground kept for a building at its largest: wide and high, the name below it
export const SIZE = { gallery: [124, 40], brood: [100, 36], royal: [80, 38], garden: [94, 48], guard: [84, 34], scent: [68, 32],
  aphids: [92, 40], larder: [66, 30], granary: [82, 34], midden: [80, 36], yard: [78, 32], masons: [64, 30] };
const HALL = [72, 40];
export const sizeOf = k => SIZE[k] || HALL;
export const NAME = 15;
// 0 to 1, how much of that ground a level fills
export const fill = n => 0.44 + 0.56 * (1 - Math.exp(-n / 13));
export const storeys = n => Math.ceil(Math.max(1, n) / 3);

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------------------------------------------------------------- the ground

function smooth(rng, nx, ny) {
  const v = []; for (let i = 0; i < nx * ny; i++) v.push(rng() * 2 - 1);
  const at = (i, j) => v[clamp(j, 0, ny - 1) * nx + clamp(i, 0, nx - 1)];
  const s = t => t * t * (3 - 2 * t);
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = s(x - i), b = s(y - j);
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
}

// The same make as humid.js rollGround (damper with depth, veins, dry pockets, one
// side wetter), read at any point and not for 48 boxes.
export function ground(seed) {
  const rng = landRng(seed + "|shape"), between = (a, b) => a + (b - a) * rng();
  const top = between(14, 34), rise = between(36, 60), tilt = between(-12, 12), low = yOf(240);
  const veins = [], pockets = [];
  for (let i = 0; i < 3; i++) veins.push({ y: between(40, low), lean: between(-0.35, 0.35), by: between(24, 42), w: between(26, 46), x: between(0, W), far: between(110, 240) });
  for (let i = 0; i < 3; i++) pockets.push({ x: between(20, W - 20), y: between(90, low), by: between(24, 42), r: between(50, 84) });
  const rough = smooth(rng, 12, 40), end = yOf(1000) + 40;
  const stones = [];
  for (let t = 0; t < 60 && stones.length < 3 + end / 130; t++) {
    const s = { x: between(12, W - 12), y: between(150, end), r: between(9, 19), turn: between(0, 6.28), id: t };
    if (stones.some(o => Math.hypot(o.x - s.x, o.y - s.y) < 70)) continue;
    stones.push(s);
  }
  const damp = (x, y) => {
    let d = top + rise * Math.min(1, y / low) + tilt * (x / W * 2 - 1) + 9 * rough(x / 40, y / 40);
    for (const v of veins) d += v.by * Math.max(0, 1 - Math.abs(y - v.y - v.lean * (x - W / 2)) / v.w) * clamp(1.5 - Math.abs(x - v.x) / v.far, 0, 1);
    for (const p of pockets) d -= p.by * Math.max(0, 1 - Math.hypot(x - p.x, y - p.y) / p.r);
    return clamp(d, 3, 98);
  };
  return { damp, stones, end };
}

// ------------------------------------------------------------------ the nest

function shaftLine(rng, x0, yTop, drift) {
  const phase = rng() * 6.28, amp = 7 + rng() * 4;
  // a helix seen from the side; its turns lie further apart below
  const at = y => x0 + drift * Math.min(1, (y - yTop) / 300) + amp * Math.min(1, (y - yTop) / 30) * Math.sin(phase + (y - yTop) / (13 + y * 0.012));
  return { at, yTop };
}

export function newNest(seed, deepCm, design) {
  const rng = landRng(seed + "|nest" + (design === "A" ? "a" : ""));
  const g = ground(seed), end = yOf(bottomCm(deepCm));
  const nest = { seed, design, g, end, rng, rooms: [], lines: [], deepCm };
  const x0 = design === "A" ? W * 0.345 : W * (0.47 + rng() * 0.06);
  const main = shaftLine(rng, x0, 0, design === "A" ? 4 : (rng() - 0.5) * 26);
  nest.shafts = [addShaft(nest, main, 0, end, null)];
  if (design === "A") {
    // further shafts leave the first within 40 cm of the surface
    const from = yOf(13), x1 = W * 0.76, line = shaftLine(rng, x1, from + 34, -4);
    nest.second = { line, from };
  }
  const lines = [main].concat(nest.second ? [nest.second.line] : []);
  g.stones = g.stones.filter(s => lines.every(l => Math.abs(s.x - l.at(s.y)) > s.r + 12));
  return nest;
}
function addShaft(nest, line, y0, y1, parent) {
  const pts = []; for (let y = y0; y < y1; y += 4) pts.push([line.at(y), y]); pts.push([line.at(y1), y1]);
  const l = { pts, parent, shaft: true, at: line.at, y0, y1, w: 1 }; nest.lines.push(l); return l;
}
// the shaft goes deeper: what lies there already stays where it is
export function deepen(nest, cm) {
  nest.deepCm = cm; nest.end = yOf(bottomCm(cm));
  nest.shafts.forEach((s, i) => { const to = i ? Math.max(s.y0 + 40, nest.end * 0.93) : nest.end; for (let y = s.pts[s.pts.length - 1][1] + 4; y <= to; y += 4) s.pts.push([s.at(y), y]); s.y1 = s.pts[s.pts.length - 1][1]; });
  nest.walk = null; return nest;
}
export function openSecond(nest) {
  if (nest.shafts.length > 1 || !nest.second) return;
  const { line, from } = nest.second, main = nest.shafts[0], i = Math.round(from / 4), P = main.pts[i], pts = [];
  const E = [line.at(line.yTop), line.yTop];
  for (let t = 0; t <= 1.001; t += 0.05) pts.push(cubic(P, [P[0] + 60, P[1] + 2], [E[0] - 10, E[1] - 34], E, t));
  const join = { pts, parent: main, i, w: 1 };
  nest.lines.push(join);
  const l = addShaft(nest, line, line.yTop, Math.max(line.yTop + 40, nest.end * 0.93), join); l.i = pts.length - 1;
  nest.shafts.push(l);
}
function cubic(a, b, c, d, t) {
  const u = 1 - t, q = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
  return [q[0] * a[0] + q[1] * b[0] + q[2] * c[0] + q[3] * d[0], q[0] * a[1] + q[1] * b[1] + q[2] * c[1] + q[3] * d[1]];
}

// a room is its floor: x the middle, y the floor; it reaches h up and the name down
const box = r => ({ l: r.x - r.w / 2, r: r.x + r.w / 2, t: r.y - r.h, b: r.y + NAME });
function clash(a, b, gx, gy) { return a.l < b.r + gx && a.r > b.l - gx && a.t < b.b + gy && a.b > b.t - gy; }

function freeFor(nest, r, gap) {
  const b = box(r);
  if (b.l < 4 || b.r > W - 4 || b.t < 20 || r.y > nest.end - 4) return false;
  if (nest.hull) for (const y of [r.y - r.h, r.y - r.h / 2, r.y + 8]) { const half = nest.hull(y / (nest.end + 46)) * W - 9; if (b.l < W / 2 - half || b.r > W / 2 + half) return false; }
  for (const o of nest.rooms) if (clash(b, box(o), gap, gap)) return false;
  for (const s of nest.g.stones) if (b.l < s.x + s.r + 1 && b.r > s.x - s.r - 1 && b.t < s.y + s.r && b.b > s.y - s.r) return false;
  for (const s of nest.shafts) for (let y = Math.max(s.y0, b.t - 2); y <= Math.min(s.y1, b.b); y += 6) { const x = s.at(y); if (x > b.l - 7 && x < b.r + 7) return false; }
  return true;
}

// the way in: from the nearest stretch of tunnel, going down or level, round
// whatever stands between
function wayIn(nest, r, longest) {
  const E = [r.x, r.y - 5]; let best = null;
  for (const line of nest.lines) for (let i = 0; i < line.pts.length; i += line.shaft ? 2 : line.stub ? 1 : 3) {
    const P = line.pts[i]; if (!line.shaft && i < 4) continue;
    const dx = E[0] - P[0], dy = E[1] - P[1], side = Math.sign(dx) || 1, door = [r.x - side * (r.w * 0.3), E[1]];
    if (P[1] < 10 || Math.abs(dx) < r.w * 0.3 || dy < -8 || dy > 130) continue;
    const reach = Math.hypot(door[0] - P[0], dy); if (reach > longest) continue;
    const cost = reach * (1 + 0.5 * clamp(dy / (Math.abs(dx) + 1) - 1, 0, 3)) + (line.shaft ? 0 : 10);
    if (best && cost >= best.cost) continue;
    const gap = door[0] - P[0];
    const c1 = [P[0] + gap * 0.3, P[1] + dy * 0.1 + 2], c2 = [door[0] - gap * 0.42, E[1] + 1], pts = [];
    for (let t = 0; t <= 1.001; t += 0.0625) pts.push(cubic(P, c1, c2, door, t));
    let ok = true;
    for (let n = 1; n < pts.length && ok; n++) {
      const [x, y] = pts[n];
      for (const o of nest.rooms) { const b = box(o); if (x > b.l - 2 && x < b.r + 2 && y > b.t - 3 && y < b.b - (n < 4 ? 9 : 0)) { ok = false; break; } }
      for (const s of nest.g.stones) if (Math.hypot(x - s.x, y - s.y) < s.r + 4) ok = false;
      for (const s of nest.shafts) if (y > s.y0 && y < s.y1 && n > 2 && (x - s.at(y)) * (pts[1][0] - s.at(pts[1][1])) < 0) ok = false;
    }
    if (!ok) continue;
    pts.push([r.x, E[1]]);
    best = { cost, pts, parent: line, i };
  }
  return best;
}

// --------------------------------------------------- how a place suits a room

const near = (a, b) => clash(box(a), box(b), 30, 30);
export const BREATH = { garden: 12, gallery: -8 };
export function dampAt(nest, r, list) {
  let d = nest.g.damp(r.x, r.y - r.h / 2);
  for (const o of list || nest.rooms) if (o !== r && o.k !== r.k && BREATH[o.k] && near(o, r)) d += BREATH[o.k];
  return clamp(d, 0, 100);
}
export function suits(nest, r) {
  const air = AIR[r.k]; if (!air) return 0;
  const row = cmOf(r.y) / 20;
  if (air.rows) return clamp((air.rows[1] - row + 1.5) / (air.rows[1] - air.rows[0]), 0, 1);
  if (air.beside) return nest.rooms.some(o => o !== r && o.k === air.beside && near(o, r)) ? 1 : 0;
  if (air.stone) return nest.g.stones.some(s => { const b = box(r); return s.x > b.l - s.r - 24 && s.x < b.r + s.r + 24 && s.y > b.t - s.r - 24 && s.y < b.b + s.r + 24; }) ? 1 : 0;
  const d = dampAt(nest, r), off = Math.max(air.want[0] - d, d - air.want[1], 0);
  return clamp(1 - off / air.fade, 0, 1);
}
export const pays = (nest, r) => { const a = AIR[r.k]; return a ? a.base + a.gain * suits(nest, r) : 0; };

// ------------------------------------------------------------- finding a place

const FAR = { A: 30, B: 104, C: 130 };
function measure(nest, k, level) {
  let [w, h] = sizeOf(k);
  // C: a room takes what it needs now, and a great one needs a great deal
  if (nest.design === "C") { w *= 0.66; h *= 0.84; }
  return [w, h];
}

// a player who leaves ground between the rooms, so that they can spread
const crowded = (nest, r) => { let n = 0; for (const o of nest.rooms) if (clash(box(r), box(o), 46, 26)) n += 0.22; for (const s of nest.shafts) if (Math.abs(r.x - s.at(r.y)) < r.w / 2 + 26) n += 0.1; return n; };

// every place where this building could go now, best first
export function placesFor(nest, k, level) {
  const [w0, h] = measure(nest, k, level), out = [];
  const darts = landRng(nest.seed + "|darts" + k);
  const gap = nest.design === "C" ? 2 : 5;
  const look = (x, y, w) => {
    const r = { k, x, y, w, h, level };
    if (!freeFor(nest, r, gap)) return;
    const way = wayIn(nest, r, FAR[nest.design]); if (!way) return;
    r.way = way; r.fit = suits(nest, r);
    r.score = nest.design === "B" ? r.fit * 0.8 - way.cost / 900 - y / 1300 + (way.parent.shaft ? 0 : way.parent.stub ? 0.34 : 0.2) + darts() * 0.35
      : nest.design === "C" ? r.fit - way.cost / 1100 - y / 4200 - crowded(nest, r) : r.fit - way.cost / 420 - y / 2600;
    out.push(r);
  };
  if (nest.design === "A") {
    for (const s of nest.shafts) for (const side of [-1, 1]) for (let y = Math.max(s.y0 + 44, 52); y < nest.end - 6; y += 5) {
      const sx = s.at(y), other = nest.shafts.find(o => o !== s);
      const far = side < 0 ? (other && other.y1 > y && other.at(y) < sx ? other.at(y) + 14 : 5) : (other && other.at(y) > sx ? other.at(y) - 14 : W - 5);
      const room = Math.abs(far - sx) - 13; if (room < 58) continue;
      const w = Math.min(w0, room); look(sx + side * (13 + w / 2), y, w);
    }
  } else {
    const n = Math.round(nest.end * 1.5);
    for (let i = 0; i < n; i++) look(6 + w0 / 2 + darts() * (W - 12 - w0), 52 + darts() * (nest.end - 56), w0);
  }
  return out.sort((a, b) => b.score - a.score);
}

export function dig(nest, r, level) {
  const line = { pts: r.way.pts, parent: r.way.parent, i: r.way.i, w: 0.7 };
  const room = { k: r.k, x: r.x, y: r.y, w: r.w, h: r.h, level, line, id: nest.rooms.length };
  nest.lines.push(line); nest.rooms.push(room);
  if (nest.design === "B") goOn(nest, room);
  return room;
}

// C: what a building of this level would like to have
export function wants(k, level) { const [w, h] = sizeOf(k), g = 1 - Math.exp(-level / 17); return [w * (0.55 + 1.25 * g), h * (0.8 + 0.75 * g)]; }
// C: every room spreads until it has what it wants or meets something
export function swell(nest, levels) {
  for (const r of nest.rooms) if (levels[r.k]) r.level = levels[r.k];
  for (let turn = 0; turn < 90; turn++) { let any = false;
    for (const r of nest.rooms) {
      const [w, h] = wants(r.k, r.level);
      for (const way of [0, 1, 2]) {
        if (way < 2 ? r.w >= w : r.h >= h) continue;
        const t = way === 2 ? Object.assign({}, r, { h: r.h + 1.5 }) : Object.assign({}, r, { w: r.w + 2, x: r.x + (way ? 1 : -1) });
        const rest = Object.assign({}, nest, { rooms: nest.rooms.filter(o => o !== r) });
        if (!freeFor(rest, t, 3)) continue;
        const b = box(t); let hit = false;
        for (const l of nest.lines) { if (l === r.line || l.shaft) continue; for (const [x, y] of l.pts) if (x > b.l - 5 && x < b.r + 5 && y > b.t - 5 && y < b.b - 4) hit = true; }
        if (hit) continue;
        r.w = t.w; r.h = t.h; r.x = t.x; any = true;
      }
    }
    if (!any) break; }
  for (const r of nest.rooms) { const [w, h] = wants(r.k, r.level); r.room = Math.min(1, r.w * r.h / (w * h)); }
  nest.walk = null; return nest;
}

// B: behind a room the tunnel goes on a little way, and the next may begin there
function goOn(nest, r) {
  const side = Math.sign(r.x - W * 0.5) || 1, from = [r.x + side * r.w * 0.3, r.y - 5];
  const turns = [[30, 46], [14, 52], [44, 34], [0, 44], [62, 40]], roll = nest.rooms.length % 3;
  for (const out of roll === 1 ? [-side, side] : [side, -side]) for (const [dx, dy] of turns.slice(roll).concat(turns.slice(0, roll))) {
    const A = out === side ? from : [r.x - side * r.w * 0.3, r.y - 5], E = [A[0] + out * dx, A[1] + dy], pts = [];
    if (E[0] < 9 || E[0] > W - 9 || E[1] > nest.end - 10) continue;
    if (nest.hull && Math.abs(E[0] - W / 2) > nest.hull(E[1] / (nest.end + 46)) * W - 16) continue;
    for (let t = 0; t <= 1.001; t += 0.1) pts.push(cubic(A, [A[0] + out * dx * 0.8 + out * 8, A[1] + 3], [E[0] + out * 5, E[1] - dy * 0.5], E, t));
    const ok = pts.every(([x, y], n) => nest.rooms.every(o => { const b = box(o); return o === r ? n < 5 || y > b.b - 6 || Math.abs(x - r.x) > r.w * 0.45 : !(x > b.l - 6 && x < b.r + 6 && y > b.t - 6 && y < b.b + 3); }) &&
      nest.g.stones.every(s => Math.hypot(x - s.x, y - s.y) > s.r + 5) && nest.shafts.every(s => Math.abs(x - s.at(y)) > 15));
    if (!ok) continue;
    nest.lines.push({ pts, parent: r.line, i: r.line.pts.length - 2, w: 0.7, stub: true, back: [r.x, r.y - 5] }); return;
  }
}

// The ants choose: near the door, fair ground. `how` "best" takes what suits most.
export function antsDig(nest, k, level, how) {
  let list = placesFor(nest, k, level);
  if (!list.length && nest.second && nest.shafts.length < 2) { openSecond(nest); list = placesFor(nest, k, level); }
  if (!list.length) return null;
  if (how === "any") return dig(nest, list[Math.floor(nest.rng() * list.length)], level);
  if (how !== "best" && nest.design === "A") {
    const fair = list.filter(r => r.fit >= 1 / 3).sort((a, b) => a.y + a.way.cost - b.y - b.way.cost);
    if (fair.length) return dig(nest, fair[0], level);
  }
  return dig(nest, list[0], level);
}

// B: three to five ends, no two close together
export function ends(nest, k, level, most) {
  const out = [];
  for (const r of placesFor(nest, k, level)) {
    if (out.some(o => clash(box(o), box(r), 6, 6))) continue;
    out.push(r); if (out.length >= (most || 5)) break;
  }
  return out;
}

// `list`: [kind, level, depth in cm when it was begun]
export function build(seed, deepCm, design, list, how, hull) {
  const nest = newNest(seed, list.length && list[0][2] !== undefined ? list[0][2] : deepCm, design), left = [];
  if (hull) { nest.hull = hull; nest.g.stones = []; }
  for (const [k, level, cm] of list) {
    if (cm !== undefined && cm > nest.deepCm) deepen(nest, cm);
    if (design === "A" && nest.rooms.length === 5) openSecond(nest);
    if (!antsDig(nest, k, level, how)) left.push(k);
  }
  if (deepCm > nest.deepCm) deepen(nest, deepCm);
  nest.left = left;
  return nest;
}

// from a place in a line up to the surface
export function wayOut(line, i) {
  const out = []; let l = line, n = i === undefined ? line.pts.length - 1 : i;
  for (let g = 0; l && g < 20; g++) { for (let j = n; j >= 0; j--) out.push(l.pts[j]); n = l.i || 0; l = l.parent; }
  return out;
}

// Nests that nobody digs: half the width at each part of the height, 0 to 1
const arc = x => Math.sqrt(Math.max(0, 1 - x * x));
export const HULL = {
  plant: t => 0.49 * arc(t < 0.56 ? (t - 0.56) / 0.585 : (t - 0.56) / 0.44),
  amber: t => t < 0.25 ? 0.44 + 0.18 * t : 0.485 * Math.pow(arc((t - 0.25) / 0.75), 0.85),
  chain: t => t < 0.42 ? 0.485 : 0.485 * Math.pow(arc((t - 0.42) / 0.58), 0.8)
};

// C: the free place nearest to a finger
export function placeNear(nest, k, level, x, y) {
  const [w, h] = measure(nest, k, level); let best = null, far = 96;
  for (let dx = -92; dx <= 92; dx += 4) for (let dy = -72; dy <= 72; dy += 4) {
    const q = Math.hypot(dx, dy); if (q >= far) continue;
    const r = { k, x: x + dx, y: y + h / 2 + dy, w, h, level }; if (!freeFor(nest, r, 2)) continue;
    const way = wayIn(nest, r, 200); if (!way) continue; r.way = way; r.fit = suits(nest, r); best = r; far = q;
  }
  return best;
}
