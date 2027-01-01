// Where the rooms stand, and how damp it is there.
//
// The nest map is a grid: COLS spots to a row, two either side of the shaft,
// and a new row for every 20 cm dug. Every spot has a dampness of its own, read
// from the land seed, so each run's ground is different: damper with depth as a
// rule, but with wet veins, dry pockets, one side wetter than the other, and
// stone where nothing can be cut.
//
// Each kind of room does its old work wherever it stands. What the place adds:
//   gallery  dry        its stores keep: a little more food
//   brood    damp       eggs develop faster
//   royal    in between every egg costs less food
//   garden   wet        2.4% more food a level in the wrong air, 7% in the right one
//   guard    by the door, whatever the damp: 3% strength a level far below, 9% at the top
// Humidity is only ever a property of a place. Nothing is stored or spent.
//
// Rooms change the air next to them: a garden makes the spots beside, above and
// below it damper, a gallery drier.
//
// There is one of each building and game.dig[kind] is its level. Where it stands
// is { k: kind, s: spot }, in game.dig.rooms, per run and per nest; s is
// -1 for one with no place (every open spot was taken), which stands in the
// outer nest, works as before and gains nothing from the air. `o` marks a room
// a save had before the map: it never pays less than it did then. The array is
// REPLACED on every change, never edited, because the sums are kept per array.
//
// A leaf like landing.js: it knows nothing of prices. dig.js builds and moves.

import { landRng } from "./terrain.js";
import { habitatOf, landSeed } from "./landing.js";
import { mutantSum } from "./mutants.js";
import { hallSum } from "./halls.js";
import { boostOffMap } from "./boosts.js";
import { trait, traitDeep } from "./traits.js";
import { traitLevel } from "./tree.js";
import { reach } from "./lives.js";

export const COLS = 4;
export const ROWS = 12;
export const LAYERS_PER_ROW = 2;
const FIRST_ROWS = 2;

// `want` is the damp a room likes, `fade` how far outside it the gain is gone.
// exported so the balance sims can try other values
// `base` and `gain` are for ONE level of the building; every level adds the same.
export const AIR = {
  gallery: { want: [0, 35], fade: 22, pays: "food", base: 0, gain: 0.008 },
  brood: { want: [55, 75], fade: 18, pays: "hatch", base: 0, gain: 0.024 },
  royal: { want: [40, 56], fade: 16, pays: "egg", base: 0, gain: 0.005 },
  garden: { want: [78, 100], fade: 28, pays: "food", base: 0.024, gain: 0.046 },
  guard: { rows: [1, 7], pays: "strength", base: 0.02, gain: 0.04 },
  // the third stage: each wants something else of its spot
  aphids: { rows: [0, 5], pays: "aphid", base: 0, gain: 0.03 },
  larder: { want: [18, 42], fade: 20, pays: "protein", base: 0.02, gain: 0.03 },
  midden: { beside: "garden", pays: "shape", base: 0.004, gain: 0.012 },
  masons: { stone: true, pays: "build", base: 0.006, gain: 0.01 },
  scent: { rows: [0, 6], pays: "rally", base: 0.008, gain: 0.014 },
  yard: { beside: "guard", pays: "learn", base: 0.02, gain: 0.03 },
  granary: { want: [0, 20], fade: 20, pays: "offline", base: 0.1, gain: 0.25 }
};
export const PLACED = Object.keys(AIR);
export const BREATH = { garden: 12, gallery: -8 };
const EGG_LEAST = 0.6;
// what a garden or guard chamber from before the map paid, for each of the two
// levels it became
const OLD_PAY = { garden: 0.07, guard: 0.035 };
// the least a spot must suit a room for the colony to take it by itself
export const FAIR = 1 / 3;
// how much each kind of gain counts when the colony picks a spot by itself
const WORTH = { food: 1, egg: 1, hatch: 0.35, strength: 0.4, aphid: 0.3, protein: 0.3, shape: 0.5, build: 1, rally: 0.3, learn: 0.2, offline: 0.1 };

// ------------------------------------------------------------- the ground

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

function rollGround(seed, habitat) {
  const rng = landRng(seed + "|damp");
  const between = (lo, hi) => lo + (hi - lo) * rng();
  const top = between(12, 38) + (habitat === "river" ? 16 : habitat === "hills" ? -8 : 0);
  const rise = between(34, 66);
  const tilt = between(-13, 13);
  const veins = [];
  const count = (rng() < 0.55 ? 1 : 2) + (habitat === "hills" ? 1 : 0);
  for (let i = 0; i < count; i++) veins.push({ row: between(0, ROWS), lean: between(-1.2, 1.2), by: between(24, 42) });
  const pockets = [];
  for (let i = rng() < 0.5 ? 1 : 2; i > 0; i--) pockets.push({ row: between(2.5, ROWS), col: between(0, COLS - 1), by: between(26, 44) });
  const out = [];
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      let damp = top + rise * row / (ROWS - 1) + tilt * (col < COLS / 2 ? 1 : -1) + between(-6, 6);
      for (const v of veins) damp += v.by * Math.max(0, 1 - Math.abs(row - v.row - v.lean * (col - 1.5)) / 1.5);
      for (const p of pockets) damp -= p.by * Math.max(0, 1 - Math.hypot(row - p.row, (col - p.col) * 0.9) / 2.4);
      // bare turned earth dries out
      if (habitat === "farmland" && row < 3) damp -= 10;
      out.push(Math.round(clamp(damp, 3, 99)));
    }
  }
  // stone: one spot in seven, but at most one of the first rows
  let early = 1;
  for (let n = 4 + Math.floor(rng() * 5); n > 0; n--) {
    const at = Math.floor(rng() * out.length);
    if (at < FIRST_ROWS * COLS && early-- <= 0) continue;
    out[at] = null;
  }
  return out;
}

const grounds = new Map();

// the damp of every spot before anything is built, null where it is stone
export function groundOf(game) {
  const key = landSeed(game) + "|" + (habitatOf(game) || "");
  let g = grounds.get(key);
  if (!g) {
    if (grounds.size > 12) grounds.clear();
    g = rollGround(landSeed(game), habitatOf(game));
    grounds.set(key, g);
  }
  return g;
}

export function openRows(game) {
  const depth = reach(game);
  return Math.min(ROWS, FIRST_ROWS + Math.floor(depth / LAYERS_PER_ROW));
}

// the depth, in layers, at which a row is reached
export function rowOpensAt(row) {
  return Math.max(0, row - FIRST_ROWS + 1) * LAYERS_PER_ROW;
}

const besides = [];
for (let s = 0; s < ROWS * COLS; s++) {
  const col = s % COLS;
  besides.push([s - COLS, s + COLS, col % 2 ? s - 1 : s + 1].filter(x => x >= 0 && x < ROWS * COLS));
}

// ------------------------------------------------------------ the rooms

export function rooms(game) {
  const list = game.dig && game.dig.rooms;
  return Array.isArray(list) ? list : [];
}

export function roomAt(game, spot) {
  return spot < 0 ? null : rooms(game).find(r => r.s === spot) || null;
}

export function outerRooms(game) {
  return rooms(game).filter(r => r.s < 0);
}

export function spotOpen(game, spot) {
  return Number.isInteger(spot) && spot >= 0 && spot < openRows(game) * COLS && groundOf(game)[spot] !== null;
}

export function freeSpots(game) {
  const taken = new Set(rooms(game).map(r => r.s));
  const out = [];
  for (let s = 0; s < openRows(game) * COLS; s++) if (spotOpen(game, s) && !taken.has(s)) out.push(s);
  return out;
}

// the air at a spot with these rooms standing
export function dampAt(game, spot, list) {
  const raw = groundOf(game)[spot];
  if (raw === null || raw === undefined) return null;
  let damp = raw;
  for (const r of list || rooms(game)) if (BREATH[r.k] && besides[spot].indexOf(r.s) >= 0) damp += BREATH[r.k];
  return clamp(damp, 0, 100);
}

// how well a spot suits a kind of room, 0 to 1, by its damp or its depth
export function fitOf(kind, spot, damp) {
  const air = AIR[kind];
  if (!air || spot < 0 || !(air.rows || air.want)) return 0;
  if (air.rows) return clamp((air.rows[1] - Math.floor(spot / COLS)) / (air.rows[1] - air.rows[0]), 0, 1);
  const off = Math.max(air.want[0] - damp, damp - air.want[1], 0);
  return clamp(1 - off / air.fade, 0, 1);
}

// ...and by what stands next to it, for the kinds that care about that
export function suits(game, kind, spot, list) {
  const air = AIR[kind];
  if (!air || spot < 0) return 0;
  if (air.beside) return besides[spot].some(s => (list || rooms(game)).some(r => r.s === s && r.k === air.beside)) ? 1 : 0;
  if (air.stone) return besides[spot].some(s => groundOf(game)[s] === null) ? 1 : 0;
  return fitOf(kind, spot, air.rows ? 0 : dampAt(game, spot, list));
}

// The same three steps the map shows while a building is being placed, and "none"
// for one in the outer nest. Nothing for what needs no spot.
export const GOOD = 0.8;
export function spotGrade(game, kind) {
  if (!AIR[kind]) return "";
  const r = rooms(game).find(x => x.k === kind);
  if (!r || r.s < 0) return "none";
  const fit = suits(game, kind, r.s);
  return fit >= GOOD ? "good" : fit >= FAIR ? "fair" : "poor";
}

// the midden feeds the ground of all the others, never its own
function shapeOf(game, list) {
  const heap = list.find(r => r.k === "midden");
  const own = heap ? (AIR.midden.base + AIR.midden.gain * suits(game, "midden", heap.s, list)) * levelOf(game, "midden") : 0;
  return boostOffMap(game, "shape") * (1 + own);
}

// Gardeners at the beds make the garden pay up to half as much again.
// Beds that doubled every three levels made a higher garden pay LESS with the
// same gardeners, since a smaller share of it was tended. At this pace a level
// always adds.
export function gardenBeds(game) { return Math.max(4, Math.round(2.3 * Math.pow(levelOf(game, "garden"), 1.5))); }
export function tended(game) {
  if (!levelOf(game, "garden")) return 0;
  return Math.min(1, ((game.ants && game.ants.gardener) || 0) / gardenBeds(game));
}
export const TENDED_GAIN = 0.5;
function tendMult(game) { return 1 + TENDED_GAIN * tended(game) * boostOffMap(game, "tend"); }

// How much of its gain a building gets from its spot. The Dry Feet of a line
// take part of what the wrong damp costs; they move no stone and no door.
function airShare(game, r, list) {
  const fit = suits(game, r.k, r.s, list);
  if (!AIR[r.k].want || r.s < 0) return fit;
  const kept = fit + (1 - fit) * trait(game, "dryfeet");
  return traitDeep(game, "dryfeet") ? Math.max(0.5, kept) : kept;
}

function payOf(game, r, list) {
  const air = AIR[r.k];
  const shape = r.k === "midden" ? 1 : shapeOf(game, list);
  const each = Math.max(air.base + air.gain * airShare(game, r, list) * shape, (r.o && OLD_PAY[r.k]) || 0);
  return each * levelOf(game, r.k) * (r.k === "garden" ? tendMult(game) : 1);
}

export function levelOf(game, kind) {
  return Math.floor((game.dig && game.dig[kind]) || 0);
}

// what one more level of a building adds where it stands
export function levelPays(game, r) {
  const n = levelOf(game, r.k);
  return n > 0 ? payOf(game, r, rooms(game)) / n : 0;
}

// what one standing room gives from where it stands
export function roomPays(game, r) { return payOf(game, r, rooms(game)); }

function tally(game, list) {
  const out = {};
  for (const k of PLACED) out[AIR[k].pays] = 0;
  for (const r of list) if (AIR[r.k]) out[AIR[r.k].pays] += payOf(game, r, list);
  return out;
}

const NONE = tallyOfNothing();
function tallyOfNothing() { const out = {}; for (const k in AIR) out[AIR[k].pays] = 0; return out; }
const sums = new WeakMap();

function air(game) {
  const list = rooms(game);
  if (!list.length) return NONE;
  const levels = PLACED.map(k => levelOf(game, k)).join() + "|" + ((game.ants && game.ants.gardener) || 0) + "|" +
    mutantSum(game, "shape") + "|" + mutantSum(game, "tend") + "|" + hallSum(game, "shape") + "|" + traitLevel(game, "dryfeet");
  let kept = sums.get(list);
  if (!kept || kept.levels !== levels) sums.set(list, kept = { levels, sum: tally(game, list) });
  return kept.sum;
}

// a building that never got a line in the list pays the least
function unlisted(game, kind) {
  const n = levelOf(game, kind);
  return !n || rooms(game).some(r => r.k === kind) ? 0 : n * AIR[kind].base;
}

export function airFood(game) { return air(game).food + unlisted(game, "garden"); }
// what the map gives to anything else: "protein", "build", "learn"... (boosts.js)
export function airSum(game, pays) {
  return air(game)[pays] || 0;
}
export function airStrength(game) { return air(game).strength + unlisted(game, "guard"); }
export function airHatch(game) { return 1 + air(game).hatch; }
export function airEgg(game) { return Math.max(EGG_LEAST, 1 - air(game).egg); }

// ------------------------------------------------------- choosing a spot

// what the colony would have after a change, less what it has: `list` is the
// rooms as they would stand
export function airChange(game, list) {
  const now = tally(game, rooms(game));
  const then = tally(game, list);
  const out = {};
  for (const key in now) out[key] = then[key] - now[key];
  return out;
}

// a building not begun yet is counted at its first level
export function begun(game, kind) {
  return levelOf(game, kind) > 0 ? game : Object.assign({}, game, { dig: Object.assign({}, game.dig, { [kind]: 1 }) });
}

export function withRoom(game, kind, spot) {
  return rooms(game).concat([{ k: kind, s: spot }]);
}

// the rooms after one walks from `from` to `to`; whoever stands there changes
// places with it
export function withMove(game, from, to) {
  return rooms(game).map(r => r.s === from ? { k: r.k, s: to } : r.s === to ? { k: r.k, s: from } : r);
}

function worthOf(change) {
  let n = 0;
  for (const key in change) n += change[key] * WORTH[key];
  return n;
}

// the free spot that pays most today, neighbours counted, the shallowest of
// equals; -1 when every spot is taken
export function bestSpot(game, kind) {
  let best = -1;
  let most = -Infinity;
  const then = begun(game, kind);
  for (const s of freeSpots(game)) {
    const worth = worthOf(airChange(then, withRoom(game, kind, s)));
    if (worth > most + 1e-9) { best = s; most = worth; }
  }
  return best;
}

// Where the colony puts a room nobody chose a place for (Nest Memory, a save
// from before the map): ants cut close to the door, so it is the first free
// spot from the top that suits the room a third of the way. Decent, and leaves
// something for a player who looks.
export function ownSpot(game, kind) {
  const list = rooms(game);
  for (const s of freeSpots(game)) if (suits(game, kind, s, list) >= FAIR) return s;
  return bestSpot(game, kind);
}

// Every room gets a line, and one that has no place gets one from the colony.
// Called at load, when a row opens and when a room is built, so a save from
// before the map, a room found another way and a full nest all end up here.
const SETTLE_ORDER = ["garden", "royal", "brood", "gallery", "guard"].concat(PLACED.slice(5));

export function settleRooms(game) {
  const d = game.dig;
  if (!d) return;
  const old = !Array.isArray(d.rooms);
  if (old) d.rooms = [];
  for (const kind of SETTLE_ORDER) {
    const have = rooms(game).filter(r => r.k === kind).length;
    const want = levelOf(game, kind) > 0 ? 1 : 0;
    if (have > want) {
      // copies from before levels: the one with the best ground stays
      let keep = null;
      if (want) for (const r of rooms(game)) if (r.k === kind && (!keep || payOf(game, r, rooms(game)) > payOf(game, keep, rooms(game)))) keep = r;
      d.rooms = rooms(game).filter(r => r.k !== kind || r === keep);
    }
    for (let n = have; n < want; n++) d.rooms = rooms(game).concat([old ? { k: kind, s: -1, o: 1 } : { k: kind, s: -1 }]);
    let guard = 0;
    while (guard++ < 200) {
      const at = rooms(game).findIndex(r => r.k === kind && r.s < 0);
      if (at < 0) break;
      const room = rooms(game)[at];
      const rest = rooms(game).filter((r, i) => i !== at);
      d.rooms = rest;
      const spot = ownSpot(game, kind);
      d.rooms = spot < 0 ? rest.concat([room]) : rest.concat([Object.assign({}, room, { s: spot })]);
      if (spot < 0) break;
    }
  }
}

// a save's list made safe: unknown kinds, shared or impossible spots go back
// to the outer nest, and settleRooms finds them a place
export function cleanRooms(list) {
  if (!Array.isArray(list)) return undefined;
  const taken = new Set();
  const out = [];
  for (const r of list) {
    if (!r || !AIR[r.k]) continue;
    const ok = Number.isInteger(r.s) && r.s >= 0 && r.s < ROWS * COLS && !taken.has(r.s);
    if (ok) taken.add(r.s);
    out.push(Object.assign({ k: r.k, s: ok ? r.s : -1 }, r.o ? { o: 1 } : {}));
  }
  return out;
}
