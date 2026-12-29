// The world around the Hunt: one map, from the doorstep out to a coast.
//
// Level 1 is the Hunt board itself (hunt.js), a metre each way from the nest. The four levels
// beyond it are drawn from the same land seed on terrain.js's world field, so
// zooming out shows the same hillside rather than a new one, and each opens as
// the nest grows. In this first phase they can be seen and read but not fought
// over: combat still happens on the doorstep.
//
// A level's sectors are generated ONCE, the first time it opens, and kept in the
// save. The drawing is repainted from the seed, but which ground a sector is and
// where the rival colonies stand never change under the player -- not when the
// game reloads and not when this generator is changed later.
//
// The thirty sectors are cut along the land (regions.js): each keeps its ring
// and sector, and also where it sits, which sectors it touches and whether it
// touches the level below. That is kept with the rest, so the ground the
// colony can step onto never moves either.
//
// Imports only terrain.js and regions.js, so it sits beside hunt.js below
// everything else.

import { landRng, surveyWorld, placeAreas, worldField, cellCentre } from "./terrain.js";
import { boardRegions, REGION_GRID, REGION_VIEW } from "./regions.js";

export const WORLD_RINGS = 5;
export const WORLD_SECTORS = 6;

// A sector's ground at each scale. `w` is how often a level rolls it, `fit`
// where it belongs (height and wetness are ranks, 0 to 1, within the level).
const K = (id, name, w, fit, note) => ({ id, name, w, fit, note });

// `radius` is how far a level reaches from the nest, in metres: its ground is
// sampled that far out, the scale bar is measured on it and `span` says it, so
// one number is behind all three. `closed` levels have
// nothing to do on them yet: they never open and no screen names them. What a
// save already keeps of one stays in it, for the day the level opens.
export const LEVELS = [
  { id: "doorstep", name: "Doorstep", span: "1 m", radius: 1, unlockAt: 0,
    note: "The ground the colony can reach in a morning. This is where the army fights for its first regions." },
  { id: "territory", name: "Territory", span: "30 m", radius: 30, unlockAt: 0,
    note: "Every stone and stem the colony's trails run past, and the trails of its neighbours.",
    kinds: [
      K("litter", "Leaf litter", 26, (e, w) => 1 - Math.abs(w - 0.55) * 2, "Dead leaves a hand deep, and everything that lives in them."),
      K("grass", "Grass tussocks", 24, (e, w) => (1 - w) - Math.abs(e - 0.5), "Stems to climb and seed to carry."),
      K("stone", "Flat stone", 12, (e) => e * 2, "Warm in the morning, and something always lives under it."),
      K("tree", "Aphid tree", 12, (e, w) => w * 1.2 + (1 - Math.abs(e - 0.5)), "A trunk with a herd on every twig."),
      K("roots", "Root mat", 12, (e) => (1 - e) * 1.2, "Soft soil held together by roots, easy to dig."),
      K("puddle", "Puddle", 6, (e, w) => w * 2 + (1 - e), "Water that stays a day after the rain.")
    ],
    rivals: [2, 3] },
  { id: "meadow", name: "Meadow", span: "1 km", radius: 1000, unlockAt: 25000, closed: true,
    note: "The field the nest is one point in, with other colonies at every edge.",
    kinds: [
      K("meadow", "Open meadow", 28, (e, w) => 1 - Math.abs(e - 0.5) - Math.abs(w - 0.5), "Grass and flowers as far as an ant can walk in a week."),
      K("edge", "Woodland edge", 18, (e, w) => w + e * 0.5, "Shade, deadwood and the first trees."),
      K("hedge", "Hedgerow", 14, (e) => 1 - Math.abs(e - 0.6) * 2, "A line of thorn with a world inside it."),
      K("knoll", "Rocky knoll", 12, (e) => e * 2, "Thin soil over stone, the warmest ground in the field."),
      K("bare", "Bare ground", 14, (e, w) => (1 - w) * 1.5, "Packed earth where nothing grows and everything crosses."),
      K("stream", "Stream", 8, (e, w) => (1 - e) * 1.5 + w, "Running water, and a bank that floods.")
    ],
    rivals: [3, 5] },
  { id: "valley", name: "Valley", span: "30 km", radius: 30000, unlockAt: 250000, closed: true,
    note: "Habitats rather than places: each one decides which ants can live there at all.",
    kinds: [
      K("woodland", "Woodland", 22, (e, w) => w + e * 0.4, "Old trees, deep litter, cool summers."),
      K("steppe", "Steppe", 20, (e, w) => (1 - w) * 1.5, "Dry grass to the horizon; harvesters thrive here."),
      K("farmland", "Farmland", 18, (e) => 1 - Math.abs(e - 0.35) * 2, "Turned every spring, which is hard on a nest."),
      K("hills", "Hills", 14, (e) => e * 2, "Stone, scrub and long slopes to the sun."),
      K("scrub", "Scrub", 14, (e, w) => 1 - Math.abs(w - 0.4) * 2, "Thorn and bare patches, hot and open."),
      K("river", "Riverbank", 12, (e, w) => (1 - e) * 1.5 + w, "Wet ground along the river, rich and often flooded.")
    ],
    rivals: [0, 0] },
  { id: "coast", name: "Coast", span: "1,500 km", radius: 1500000, unlockAt: 2500000, closed: true,
    note: "The scale of the largest colonies ever found: one line of nests along a whole coast.",
    kinds: [
      K("plain", "Coastal plain", 24, (e) => 1 - e, "Flat, warm and easy to cross."),
      K("forest", "Forest belt", 20, (e, w) => w + 0.3, "Forest from the hills to the sea."),
      K("interior", "Dry interior", 18, (e, w) => (1 - w) * 1.5 + e * 0.3, "Hot and dry, with long gaps between water."),
      K("mountains", "Mountains", 14, (e) => e * 2, "A wall no colony crosses on foot."),
      K("delta", "River delta", 10, (e, w) => (1 - e) + w * 1.5, "Silt and channels where the rivers reach the sea."),
      K("islands", "Island chain", 14, (e, w) => 1 - Math.abs(e - 0.3) - w * 0.3, "Land in pieces, reached only by flight.")
    ],
    rivals: [0, 0] }
];

// what the colony's neighbours are, by the game's own species
const RIVAL_KINDS = ["Leafcutter", "Fire ant", "Carpenter ant", "Army ant", "Honeypot ant", "Amazon ant"];

export function levelById(id) {
  return LEVELS.find(l => l.id === id) || null;
}

// The Doorstep opens with combat itself, and the Territory once the whole of the
// Doorstep has been held (hunt.js groundWon; Teiton's rules, 24 and 25
// December); the levels beyond open by the size the nest has reached this run.
export function levelOpen(game, index, reach) {
  const level = LEVELS[index];
  if (!level || level.closed) return false;
  if (index === 0) return !!(game.hunt && game.hunt.open);
  if (index === 1) return !!(game.hunt && game.hunt.open && game.hunt.won);
  return !!(game.hunt && game.hunt.open) && reach >= level.unlockAt;
}

// which way the sectors are cut; a level kept under an older cut gets the
// new one laid over it (see openLevels). 2: the level below is drawn at its true
// size in the middle, a thirtieth of the Territory rather than a fifth.
export const GEOMETRY = 2;

// how much of a level's radius the level below it fills
export function innerShare(index) {
  return index > 0 ? LEVELS[index - 1].radius / LEVELS[index].radius : 0;
}

// A level's regions, from the same land as its ground.
export function levelGeometry(seed, index) {
  const level = LEVELS[index];
  if (!level || !seed) return null;
  const view = worldField(seed).sampler((level.radius * 2 * REGION_VIEW) / REGION_GRID,
    level.radius * REGION_VIEW);
  return boardRegions(seed + "|" + level.id, WORLD_RINGS, WORLD_SECTORS,
    (x, y) => view.height(x * level.radius, y * level.radius), innerShare(index));
}

// where each sector sits, what it touches and whether it touches the level below
function attachGeometry(cells, seed, index) {
  const geo = levelGeometry(seed, index);
  if (!geo) return;
  cells.forEach((c, i) => {
    const at = geo.map.centres[i];
    c.x = Math.round(at.x * 1000) / 1000;
    c.y = Math.round(at.y * 1000) / 1000;
    c.adj = geo.map.adj[i].slice();
    c.home = !!geo.map.home[i];
  });
}

function rollKind(level, roll) {
  const total = level.kinds.reduce((n, k) => n + k.w, 0);
  let r = roll * total;
  for (const k of level.kinds) { r -= k.w; if (r <= 0) return k.id; }
  return level.kinds[0].id;
}

// Builds a level's thirty sectors from the land seed. Deterministic: the same
// seed always gives the same sectors, so a save that somehow lost them gets the
// same ones back.
export function generateLevel(seed, index) {
  const level = LEVELS[index];
  if (!level || !level.kinds) return null;
  const rng = landRng(seed + "|level|" + level.id);
  const cells = [];
  for (let ring = 1; ring <= WORLD_RINGS; ring++) {
    for (let sector = 0; sector < WORLD_SECTORS; sector++) {
      cells.push({ ring, sector, kind: rollKind(level, rng()), rival: null });
    }
  }
  surveyWorld(cells, seed, level.radius, WORLD_RINGS, WORLD_SECTORS);
  attachGeometry(cells, seed, index);
  const fits = {};
  for (const k of level.kinds) fits[k.id] = k.fit;
  // the rarest ground chooses first, the commonest takes what is left
  const order = level.kinds.slice().sort((a, b) => a.w - b.w).map(k => k.id);
  placeAreas(cells.map(c => { c.area = c.kind; return c; }),
    cells.map(c => c.kind), (id, e, w) => fits[id](e, w), order, rng);
  for (const c of cells) { c.kind = c.area; delete c.area; }
  // rival colonies, never in the innermost ring or on ground touching the
  // level below (that is the colony's own)
  const [lo, hi] = level.rivals;
  const count = lo + Math.floor(rng() * (hi - lo + 1));
  const spots = cells.filter(c => c.ring > 1 && !c.home);
  for (let i = 0; i < count && spots.length; i++) {
    const pick = spots.splice(Math.floor(rng() * spots.length), 1)[0];
    pick.rival = RIVAL_KINDS[Math.floor(rng() * RIVAL_KINDS.length)];
  }
  return cells;
}

// Generates and keeps every level that has opened and is not yet kept. Called
// from the tick; cheap once everything open is stored.
export function openLevels(game, reach) {
  const h = game.hunt;
  if (!h || !h.open || !h.land) return [];
  if (!h.world || typeof h.world !== "object") h.world = {};
  const opened = [];
  for (let i = 1; i < LEVELS.length; i++) {
    const id = LEVELS[i].id;
    const kept = h.world[id];
    if (kept && Array.isArray(kept.cells)) {
      // kept before the sectors were cut along the land: lay the cut over
      // them, leaving their ground, rivals and what is held as they were
      if (kept.geometry !== GEOMETRY && kept.cells.length === WORLD_RINGS * WORLD_SECTORS) {
        attachGeometry(kept.cells, h.land, i);
        kept.geometry = GEOMETRY;
      }
      continue;
    }
    if (!levelOpen(game, i, reach)) continue;
    h.world[id] = { cells: generateLevel(h.land, i), geometry: GEOMETRY };
    if (i === 1 && h.auto === false) h.world[id].auto = false;
    opened.push(id);
  }
  return opened;
}

export function levelCells(game, index) {
  if (index === 0) return (game.hunt && game.hunt.cells) || [];
  const level = LEVELS[index];
  const kept = game.hunt && game.hunt.world && level && game.hunt.world[level.id];
  return kept ? kept.cells : null;
}

export function kindOf(index, id) {
  const level = LEVELS[index];
  return (level && level.kinds && level.kinds.find(k => k.id === id)) || null;
}

// ------------------------------------------------------------ the start region
//
// Whatever land a run's seed rolls, the nest stands somewhere on it, and this
// names where: the Valley habitat that fits the ground under the nest best,
// judged against the Valley's own thirty sectors (height and wetness as ranks,
// the same way every sector is placed). Pure in the seed, so the same run
// always starts in the same place, and nothing is kept in the save. Cheap: it
// reads thirty-one points of the land, not a picture.
const starts = new Map();
function fitRange(kind) {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i <= 10; i++) {
    for (let j = 0; j <= 10; j++) {
      const v = kind.fit(i / 10, j / 10);
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
  }
  return [lo, hi];
}
export function startRegion(seed) {
  if (!seed) return null;
  const kept = starts.get(seed);
  if (kept) return kept;
  const level = levelById("valley");
  const view = worldField(seed).sampler(level.radius / 40, level.radius);
  const points = [{ x: 0, y: 0 }];
  for (let ring = 1; ring <= WORLD_RINGS; ring++) {
    for (let sector = 0; sector < WORLD_SECTORS; sector++) {
      const c = cellCentre(ring, sector, WORLD_RINGS, WORLD_SECTORS);
      points.push({ x: c.x * level.radius, y: c.y * level.radius });
    }
  }
  const hs = points.map(p => view.height(p.x, p.y));
  const ws = points.map((p, i) => view.wet(p.x, p.y) - 0.5 * hs[i]);
  const rank = (list, v) => list.filter(x => x < v).length / (list.length - 1);
  const elev = rank(hs, hs[0]);
  const wet = rank(ws, ws[0]);
  // each kind's fit is stretched to its own 0..1 first: the fits are written
  // for ordering one kind's spots, and raw they would hand the river every start
  let best = level.kinds[0];
  let score = -Infinity;
  for (const k of level.kinds) {
    const [lo, hi] = fitRange(k);
    const s = (k.fit(elev, wet) - lo) / Math.max(1e-6, hi - lo);
    if (s > score) { score = s; best = k; }
  }
  const region = { id: best.id, name: best.name, note: best.note, elev, wet };
  if (starts.size > 16) starts.clear();
  starts.set(seed, region);
  return region;
}
