// The Hunt: the ground around the nest, and what it is worth to hold it.
//
// Combat used to be a side system, and the arithmetic said why: soldiers are
// 15.8% of the food budget and they bought nothing the colony grows on. Held
// ground multiplies foraging, so the army becomes leverage on the 79.4% that
// goes to foragers rather than a tax on it. That is the whole idea.
//
// Imports nothing but bestiary.js and terrain.js, which are both leaves: ants.js needs the
// territory figure and raids.js needs the board, so this has to sit below both.

import { monsterChoices, monsterById, modifierById, topGradeFor, monsterFullName,
  MODIFIERS, modifierPower } from "./bestiary.js";
import { newLandSeed, surveyCells, placeAreas } from "./terrain.js";
import { doorstepRegions } from "./regions.js";

export const SECTORS = 6;
export const RINGS = 5;
export const CELLS = SECTORS * RINGS;      // thirty, shown at once, always

// A monster advances one ring on this clock. From the outer ring that is about
// seven and a half minutes to the nest, deliberately close to the six-minute
// raid cadence the game already had, so the feel does not lurch.
export const ADVANCE_SECONDS = 90;

// how often something new appears on the rim
export const SPAWN_SECONDS = 110;

// A fresh circle is not empty ground with a trickle of arrivals -- it is
// already somebody's. Between these many creatures are standing on it when it
// opens, and they are what a colony has to break before the ground is its own.
export const BASE_MONSTERS_MIN = 5;
export const BASE_MONSTERS_MAX = 10;

// ...and until every one of them is dead, empty ground CANNOT be occupied.
// That was the wall: a cell could only ever be claimed by killing something
// standing on it, so nineteen cells sat empty and unclaimable at any moment and
// no circle could ever be completed however many columns marched. Breaking the
// resident population is what opens the ground.
//
// Holding ground then costs what it is worth. Defence battles scale with how
// much of the circle the colony occupies -- gently at first and steeply at the
// end, so early expansion is free and a nearly-complete circle is defended at
// real cost. Without it the optimal play is to rush every cell and never fight
// for any of them.
export const HOLD_PRESSURE = 4;
export const HOLD_EXPONENT = 2;

// ...and how much of the board anything is allowed to occupy at once. Without
// it a colony that simply never marched filled 27 of 30 cells in an hour, which
// is the wall of red the design explicitly refused. With it the pressure is
// real and the board stays legible.
export const MAX_ON_BOARD = 10;

// Strength is two-dimensional: distance is the difficulty inside a circle, the
// tier is the difficulty between them.
export const RING_SCALE = 1.6;
export const TIER_SCALE = 2.4;

// What a held cell adds to foraging, per ring out. The far cells are worth more
// because they cost more to take: a full board is 0.008 x 6 x (1+2+3+4+5) =
// x1.72, which is inside the x4.85 Amdahl ceiling for the forager share with
// room left for the tier bonus on top.
export const CELL_YIELD = 0.008;

// What a MERGED tier pays, for ever. This is the number to watch: tiers do not
// stop, so a linear bonus here would eventually make the map the whole game.
// It goes as the square root, so twenty-five tiers is worth five times one
// rather than twenty-five times -- and the real brake is TIER_SCALE, which
// makes each circle far harder than the last.
export const TIER_YIELD = 0.4;

// travel is per ring, each way
export const TRAVEL_SECONDS = 12;

// ---------------------------------------------------------------- the ground
//
// Every cell used to be identical, so the only decision the board offered was
// how far out to push. An area has a KIND now, rolled when the circle is built,
// and holding it pays what that ground is actually good for -- so which cell to
// take is a decision as well as how far.
//
// The weights lean hard towards the food kinds on purpose. Measured, a colony
// is food-bound sixty minutes out of sixty and the cap and the brood are worth
// x1.02 by Amdahl however generous they are, so a board full of loam and seeps
// would be a board full of nothing. The rarer kinds are spice, not staples.
export const AREAS = [
  { id: "forage", name: "Foraging ground", kind: "food", yield: 0.010, weight: 30,
    note: "Open ground with trails already worn into it. The plainest thing the map offers and the most useful." },
  { id: "aphid", name: "Aphid pasture", kind: "food", yield: 0.018, weight: 12,
    note: "A stand of plants under a herd the colony milks for honeydew. Real ants keep these, defend them, and move them." },
  { id: "seedbed", name: "Seed bed", kind: "food", yield: 0.014, weight: 14,
    note: "Grass gone to seed, and enough of it to granary. What the harvester ants live on." },
  { id: "carrion", name: "Carrion field", kind: "protein", yield: 0.05, weight: 12,
    note: "Something died here and nothing else has claimed it yet." },
  { id: "midden", name: "Midden", kind: "egg", yield: 0.012, weight: 10,
    note: "The refuse heap of a nest that is no longer there. Everything a brood chamber needs, already broken down." },
  { id: "ridge", name: "Stony ridge", kind: "strength", yield: 0.06, weight: 10,
    note: "High, hard, and defensible. An army that holds it is fighting downhill." },
  { id: "loam", name: "Deep loam", kind: "cap", yield: 0.09, weight: 7,
    note: "Soft going a long way down. Room for chambers without a season of digging." },
  { id: "seep", name: "Warm seep", kind: "brood", yield: 0.07, weight: 5,
    note: "Ground that stays warm and damp. Eggs left here come on faster than they have any right to." }
];

export function areaById(id) {
  return AREAS.find(a => a.id === id) || AREAS[0];
}

const AREA_TOTAL = AREAS.reduce((n, a) => n + a.weight, 0);

export function rollArea(rng) {
  let roll = (rng || Math.random)() * AREA_TOTAL;
  for (const a of AREAS) {
    roll -= a.weight;
    if (roll <= 0) return a.id;
  }
  return AREAS[0].id;
}

export function huntUnlocked(game) {
  return !!(game.hunt && game.hunt.open);
}

// How well each kind of ground suits a spot, from its height and wetness (both
// ranks in [0, 1] within the circle, so 0.5 is the middle of this board). The
// order is who chooses first: the rarest and most particular ground goes down
// before the plain kinds, and foraging ground, which grows anywhere, takes what
// is left. Only WHERE a kind sits changes; how many of each was rolled does not.
const AREA_ORDER = ["seep", "ridge", "loam", "aphid", "seedbed", "midden", "carrion", "forage"];

function areaFit(id, elev, wet) {
  switch (id) {
    case "ridge": return elev * 2 - wet * 0.3;               // the tops
    case "seep": return wet * 1.5 + (1 - elev);              // warm and wet and low
    case "loam": return (1 - elev) * 1.5 + wet * 0.3;        // soil collects in hollows
    case "aphid": return wet * 1.5 - Math.abs(elev - 0.5);   // green, damp, midslope
    case "seedbed": return (1 - wet) * 1.5 - Math.abs(elev - 0.6); // dry open grass
    case "midden": return 1 - Math.abs(elev - 0.4) * 2;      // an old nest, on a shoulder
    case "carrion": return 1 - Math.abs(wet - 0.5) * 2;      // wherever it fell
    default: return 0;
  }
}

// ------------------------------------------------------------------ the board
// A fresh circle is rolled, not laid out, so no two are the same and a player
// is reading a new board each tier rather than the same thirty cells again.
// With a `land` seed the ground is surveyed first and each kind placed where it
// belongs (terrain.js); without one it is the old independent roll, which is
// what a test that only wants thirty cells still gets.
export function newBoard(rng, land, tier) {
  const cells = [];
  for (let ring = 1; ring <= RINGS; ring++) {
    for (let sector = 0; sector < SECTORS; sector++) {
      cells.push({ ring, sector, area: rollArea(rng), monster: null, mod: null,
        held: false, guard: 0 });
    }
  }
  if (land) {
    surveyCells(cells, land, tier || 0, RINGS, SECTORS);
    placeAreas(cells, cells.map(c => c.area), areaFit, AREA_ORDER, rng);
  }
  return cells;
}

// ------------------------------------------------------------ near and far
//
// The ground reads outward from easy to deadly. A cell's strength already grows
// by RING_SCALE with every ring; on top of that, WHAT stands there follows the
// ring too: close to the nest the weaker of the creatures this colony can meet
// and only the light modifiers, out at the rim the strongest and every modifier
// up to Ancient. Nothing near the nest is ever an Ancient, and the best trophies
// are out where the hard fights are.
export const NEAR_RINGS = 2;

// the deepest modifier grade a ring can carry: starveling and plain next to
// the nest, Great from ring 2, Gravid from 3, Ancient from 4
export function ringGradeCap(ring) {
  return ring + 1;
}

// `choices` is weakest first (monsterChoices). Two draws per creature, the
// same as before the gradient, so a seeded board stays as cheap to roll.
export function residentFor(choices, ring, rng) {
  const roll = rng || Math.random;
  const list = choices && choices.length ? choices : monsterChoices(0);
  const t = Math.max(0, Math.min(1, (ring - 1) / (RINGS - 1)));
  const at = Math.round(t * (list.length - 1) + (roll() - 0.5) * 2);
  const picked = list[Math.max(0, Math.min(list.length - 1, at))];
  const top = Math.min(topGradeFor(picked), ringGradeCap(ring));
  const open = MODIFIERS.filter(m => m.grade <= top);
  return { monster: picked.id, mod: open[Math.floor(roll() * open.length)].id };
}

// How a fight looks from the nest before anyone marches: the creature's
// strength against the whole army. The bands follow the send choices, so
// "beatable" means half the army wins it and "too strong" means even
// everything would lose today.
export const DANGER = [
  { id: "easy", name: "beatable", upTo: 0.5 },
  { id: "fair", name: "a close fight", upTo: 1 },
  { id: "hard", name: "too strong", upTo: 2 },
  { id: "deadly", name: "deadly", upTo: Infinity }
];

export function dangerOf(strength, army) {
  const ratio = army > 0 ? strength / army : Infinity;
  return DANGER.find(d => ratio <= d.upTo) || DANGER[DANGER.length - 1];
}

// Puts the resident population on a fresh circle. Called wherever a board is
// created, because a board without them can be occupied from the first second
// and the whole point is that it cannot.
export function seedBoard(game, basePower, rng) {
  const h = game.hunt;
  if (!h || !h.cells) return 0;
  const roll = rng || Math.random;
  const want = BASE_MONSTERS_MIN +
    Math.floor(roll() * (BASE_MONSTERS_MAX - BASE_MONSTERS_MIN + 1));
  const free = h.cells.filter(c => !c.monster && !c.held);
  const choices = monsterChoices(Math.max(1, basePower) * Math.pow(TIER_SCALE, h.tier || 0));
  let placed = 0;
  for (let i = 0; i < want && free.length; i++) {
    // the first one always stands close in, so a new circle opens with
    // something the colony can try itself against before the hard ground
    const near = i === 0 ? free.filter(c => c.ring <= NEAR_RINGS) : [];
    const pool = near.length ? near : free;
    const cell = pool[Math.floor(roll() * pool.length)];
    free.splice(free.indexOf(cell), 1);
    const picked = residentFor(choices, cell.ring, roll);
    cell.monster = picked.monster;
    cell.mod = picked.mod;
    cell.base = true;
    placed++;
  }
  h.baseLeft = placed;
  h.baseCount = placed;
  return placed;
}

// The ground is only open once the residents are gone.
export function canOccupy(game) {
  const h = game.hunt;
  return !!h && h.open && (h.baseLeft || 0) <= 0;
}

// One of the residents has been killed. Monotone: a wandering spawn that later
// stands on the same cell does not put the count back up.
export function clearBase(game, cell) {
  const h = game.hunt;
  if (!h || !cell || !cell.base) return;
  cell.base = false;
  h.baseLeft = Math.max(0, (h.baseLeft || 0) - 1);
}

// What holding this much of a circle costs when something comes for it. Mild
// early, steep at the end: at a fifth of the board it is x1.16, at half x2.00,
// and with the whole circle held x5.00.
export function holdPressure(game) {
  const h = game.hunt;
  if (!h || !h.open || !h.cells) return 1;
  let held = 0;
  for (const c of h.cells) if (c.held && !c.monster) held++;
  return 1 + HOLD_PRESSURE * Math.pow(held / CELLS, HOLD_EXPONENT);
}

export function initHunt(game) {
  if (!game.hunt) game.hunt = {};
  const h = game.hunt;
  if (typeof h.tier !== "number") h.tier = 0;
  // The lie of the land. A new nest (or a new flight, which drops the cells)
  // gets new ground; a save from before there was any keeps the ground kinds it
  // already had and is only surveyed for height, so nothing under the player
  // changes but the relief.
  if (!h.cells || h.cells.length !== CELLS) {
    h.land = newLandSeed();
    h.cells = newBoard(null, h.land, h.tier);
  } else if (!h.land || h.cells.some(c => typeof c.elev !== "number")) {
    if (!h.land) h.land = newLandSeed();
    surveyCells(h.cells, h.land, h.tier, RINGS, SECTORS);
  }
  if (typeof h.spawnTimer !== "number") h.spawnTimer = SPAWN_SECONDS;
  // a save from before the residents existed has an open board with none on it;
  // it is treated as already broken rather than retro-seeded under the player
  if (typeof h.baseLeft !== "number") { h.baseLeft = 0; h.baseCount = 0; }
  if (typeof h.advanceTimer !== "number") h.advanceTimer = ADVANCE_SECONDS;
  // A save from before War Parties carries a single `march`; it becomes a list
  // of one, and the old field is dropped so nothing can read it by accident.
  if (!Array.isArray(h.marches)) h.marches = h.march ? [h.march] : [];
  delete h.march;
  if (typeof h.open !== "boolean") h.open = false;
  return h;
}

export function cellAt(game, index) {
  const h = game.hunt;
  return h && h.cells ? h.cells[index] : null;
}

export function occupied(game) {
  const h = game.hunt;
  if (!h || !h.cells) return [];
  return h.cells.filter(c => c.monster);
}

export function heldCells(game) {
  const h = game.hunt;
  if (!h || !h.cells) return [];
  return h.cells.filter(c => c.held && !c.monster);
}

export function boardClear(game) {
  const h = game.hunt;
  if (!h || !h.cells) return false;
  return h.cells.every(c => c.held && !c.monster);
}

// ---------------------------------------------------------------- what it pays
//
// Held ground and merged tiers, as one multiplier on foraging. Read by
// foodPenalty's sibling in ants.js -- it is a gain, so it does not belong in
// the penalty term.
// What the ground pays, by kind. A cell is worth its area's yield scaled by how
// far out it sits -- the deep ground costs more to take and is worth more to
// hold. Merged circles keep paying into food for ever, which is what makes
// finishing one worth doing.
export function territoryOf(game, kind) {
  const h = game.hunt;
  if (!h || !h.open) return 1;
  let held = 0;
  for (const c of h.cells) {
    if (!c.held || c.monster) continue;
    const area = areaById(c.area);
    if (area.kind !== kind) continue;
    held += area.yield * c.ring;
  }
  if (kind === "food") {
    held += TIER_YIELD * Math.sqrt(Math.max(0, h.tier || 0));
  }
  return 1 + held;
}

export function territoryYield(game) {
  return territoryOf(game, "food");
}

export function territoryProtein(game) { return territoryOf(game, "protein"); }
export function territoryStrength(game) { return territoryOf(game, "strength"); }
export function territoryCap(game) { return territoryOf(game, "cap"); }
export function territoryBrood(game) { return territoryOf(game, "brood"); }
export function territoryEgg(game) {
  // the midden makes an egg cheaper, so it moves the other way
  return 1 / territoryOf(game, "egg");
}

// ------------------------------------------------------------- the garrison
//
// Held ground IS the nest, so anything walking into it starts a defence battle
// where it stands -- the question the board asks is WHO fights it. An
// ungarrisoned cell pulls the home army out to the frontier; a garrisoned one
// defends itself and the home army stays home.
//
// The garrison is Phragmotic Guards and only Guards. She is a living door, she
// already never hunts, and this is the first job in the game that is hers
// alone: posting her costs the nest nothing in protein and everything in
// flexibility, because a Guard on a cell is a Guard not at the gate.
//
// A posted Guard is NOT removed from the roster. She still counts for
// population, the cap and the egg price -- `guard` is an assignment count, and
// the invariant is that the posted total never exceeds the Guards that exist.
export function garrisonedGuards(game) {
  const h = game.hunt;
  if (!h || !h.cells) return 0;
  let n = 0;
  for (const c of h.cells) n += c.guard || 0;
  return n;
}

export function garrisonAvailable(game) {
  return Math.max(0, (game.ants.guard || 0) - garrisonedGuards(game));
}

// Guards die, and when they do the postings have to come back inside the count
// they are drawn from. Called from every path that can kill one.
export function clampGarrisons(game) {
  const h = game.hunt;
  if (!h || !h.cells) return;
  let left = game.ants.guard || 0;
  for (const c of h.cells) {
    if (!c.guard) continue;
    const keep = Math.min(c.guard, left);
    c.guard = keep;
    left -= keep;
  }
}

// Posting is a click and unposting is a click; nothing does either on the
// player's behalf. A cell only holds a garrison while the colony holds it.
export function setGarrison(game, index, count) {
  const cell = cellAt(game, index);
  if (!cell || !cell.held || cell.monster) return 0;
  const want = Math.max(0, Math.floor(count));
  const room = garrisonAvailable(game) + (cell.guard || 0);
  cell.guard = Math.min(want, room);
  return cell.guard;
}

// what a single cell is worth to hold, for the panel to say
export function cellWorth(cell) {
  const area = areaById(cell.area);
  return { area, gain: area.yield * cell.ring };
}

// ------------------------------------------------------------- what lives there
//
// A cell's attacker is scaled by how far out it sits and by how many circles
// the colony has already taken.
export function cellPower(game, cell, basePower) {
  const tier = (game.hunt && game.hunt.tier) || 0;
  return basePower * Math.pow(RING_SCALE, cell.ring - 1) *
    Math.pow(TIER_SCALE, tier) * modifierPower(monsterById(cell.monster), cell.mod);
}

export function cellName(cell) {
  if (!cell || !cell.monster) return "";
  return monsterFullName(monsterById(cell.monster), cell.mod);
}

function spawn(game, basePower, rng) {
  const h = game.hunt;
  // the ground can only hold so many at once
  if (h.cells.filter(c => c.monster).length >= MAX_ON_BOARD) return null;
  // the rim only, and only where there is room
  const rim = h.cells.filter(c => c.ring === RINGS && !c.monster);
  if (!rim.length) return null;
  const cell = rim[Math.floor(rng() * rim.length)];
  const choices = monsterChoices(basePower * Math.pow(TIER_SCALE, h.tier || 0));
  const picked = residentFor(choices, cell.ring, rng);
  cell.monster = picked.monster;
  cell.mod = picked.mod;
  cell.held = false;
  return cell;
}

// Where a monster steps next: one ring in, onto ground its region borders on
// the map (regions.js), keeping to its own sector when that one borders and
// otherwise taking the nearest that does. A board with no land seed, or a
// region that borders nothing further in, falls back to straight down the
// sector, which is how the board walked before it was cut along the land.
function inwardFrom(h, index) {
  const cell = h.cells[index];
  const straight = h.cells.find(c => c.ring === cell.ring - 1 && c.sector === cell.sector);
  if (!h.land) return straight;
  let links;
  try {
    links = doorstepRegions(h.land, h.tier, RINGS, SECTORS).map.adj[index];
  } catch (e) {
    return straight;
  }
  const inward = (links || []).map(j => h.cells[j]).filter(c => c && c.ring === cell.ring - 1);
  if (!inward.length) return straight;
  const around = c => {
    const d = Math.abs(c.sector - cell.sector);
    return Math.min(d, SECTORS - d);
  };
  return inward.sort((a, b) => around(a) - around(b) || a.sector - b.sector)[0];
}

// Everything on the board steps one ring inward. A monster reaching ring 1 does
// not "arrive at the nest" -- held ground IS the nest, so it has already been
// fought for wherever it walked into held ground.
function advance(game) {
  const h = game.hunt;
  const moved = [];
  // innermost first, so two monsters never swap through each other
  const order = h.cells.map((c, i) => i).sort((a, b) => h.cells[a].ring - h.cells[b].ring);
  for (const i of order) {
    const cell = h.cells[i];
    if (!cell.monster || cell.ring <= 1) continue;
    const target = inwardFrom(h, i);
    if (!target || target.monster) continue;
    target.monster = cell.monster;
    target.mod = cell.mod;
    // walking into ground the colony holds is what a defence battle IS
    if (target.held) moved.push(target);
    target.held = false;
    cell.monster = null;
    cell.mod = null;
  }
  return moved;
}

// `rng` is passed in so a test can make the board deterministic.
// `rate` is handed in for the same reason `max` is on marchReady: the figure
// comes from ants.js, which imports this file.
export function huntTick(game, dt, basePower, rng, rate) {
  const h = game.hunt;
  if (!h || !h.open) return { spawned: null, breached: [] };
  const roll = rng || Math.random;
  let spawned = null;
  let breached = [];

  h.spawnTimer -= dt;
  while (h.spawnTimer <= 0) {
    spawned = spawn(game, basePower, roll) || spawned;
    h.spawnTimer += SPAWN_SECONDS / Math.max(0.05, rate || 1);
  }
  h.advanceTimer -= dt;
  let guard = 0;
  while (h.advanceTimer <= 0 && guard++ < 64) {
    breached = breached.concat(advance(game));
    h.advanceTimer += ADVANCE_SECONDS;
  }
  return { spawned, breached };
}

// ------------------------------------------------------------- the expedition
//
// One at a time, and the soldiers sent CANNOT defend the nest while they are
// gone. That is the decision the game was short of: push out to grow, or hold
// back to survive.
// One army was the whole decision the board offered, and measured on a mastered
// colony that became the wall instead: it outguns the weakest cell by x643 to
// x3,907, marches 97.8% of the time, and still merges no circles in four hours
// because a single column cannot walk to thirty cells faster than they refill.
// War Parties is the protein line that lifts it.
export function marchesOut(game) {
  const h = game.hunt;
  if (!h) return [];
  return Array.isArray(h.marches) ? h.marches : [];
}

// `max` is handed in rather than read: it comes from the upgrade lines in
// ants.js, and ants.js imports this file.
export function marchReady(game, max) {
  const h = game.hunt;
  if (!h || !h.open) return false;
  return marchesOut(game).length < Math.max(1, max || 1);
}

export function travelTime(cell) {
  return TRAVEL_SECONDS * cell.ring;
}

export function sendMarch(game, index, share, max) {
  const h = game.hunt;
  if (!marchReady(game, max)) return null;
  const cell = cellAt(game, index);
  if (!cell) return null;
  // Something to fight, or -- once the residents are broken -- empty ground to
  // walk onto and hold. Occupying is how a circle is ever completed.
  const occupying = !cell.monster && !cell.held && canOccupy(game);
  if (!cell.monster && !occupying) return null;
  // no two columns to the same cell: they would arrive separately and the
  // second would find nothing
  if (marchesOut(game).some(m => m.cell === index)) return null;
  // Whatever is already committed cannot be committed again. The armies share
  // one colony, so the shares add up and the last one out gets what is left.
  const committed = marchShare(game);
  const room = Math.max(0, 1 - committed);
  if (room <= 0.01) return null;
  const part = Math.max(0.05, Math.min(room, share));
  const march = { cell: index, share: part, out: travelTime(cell), fighting: false, home: 0 };
  if (!Array.isArray(h.marches)) h.marches = [];
  h.marches.push(march);
  return march;
}

// how much of the colony's strength is away, and therefore not defending
// Every column that is away, added together: the nest defends with whatever
// none of them took.
export function marchShare(game) {
  let out = 0;
  for (const m of marchesOut(game)) out += m.share;
  return Math.min(1, out);
}

// A circle taken whole collapses inward and becomes the nest. The tier is
// banked -- it survives a flight, which is what makes finishing a circle worth
// doing before flying -- and a fresh thirty appear outside it, harder by
// TIER_SCALE. This is why the board has no edge.
export function mergeTier(game) {
  const h = game.hunt;
  if (!h || !boardClear(game)) return false;
  h.tier = (h.tier || 0) + 1;
  // The circle became the nest, so every door those Guards were holding is
  // interior now and they walk back in. Rolling the new board drops the
  // postings, which is the whole of bringing them home -- the ants themselves
  // were never off the roster.
  // a new circle is rolled fresh, so the ground beyond is never the ground behind
  // the same country further out: the land seed stays and the tier moves the slice
  if (!h.land) h.land = newLandSeed();
  h.cells = newBoard(null, h.land, h.tier);
  h.baseLeft = 0;
  h.baseCount = 0;
  h.spawnTimer = SPAWN_SECONDS;
  h.advanceTimer = ADVANCE_SECONDS;
  return true;
}

// The march: out, fight, home. `fight` is handed in by game.js, because the
// resolution belongs to raids.js and this module sits below it.
export function marchTick(game, dt, fight) {
  const h = game.hunt;
  const list = marchesOut(game);
  if (!list.length) return null;
  let result = null;
  // walked backwards, because a column that gets home is spliced out
  for (let i = list.length - 1; i >= 0; i--) {
    const m = list[i];
    if (m.out > 0) {
      m.out = Math.max(0, m.out - dt);
      if (m.out > 0) continue;
      const cell = cellAt(game, m.cell);
      // it may have walked off while the army was on the road, which is its own
      // small lesson about sending an army a long way
      if (cell && cell.monster) result = fight(cell) || result;
      // ...and empty ground is simply walked onto, with nobody to fight
      else if (cell && !cell.held && canOccupy(game)) cell.held = true;
      m.home = travelTime(cell || { ring: 1 });
      continue;
    }
    if (m.home > 0) {
      m.home = Math.max(0, m.home - dt);
      if (m.home <= 0) list.splice(i, 1);
    } else {
      list.splice(i, 1);
    }
  }
  return result;
}

// Recalls one column, or every column that is still on its way out.
export function recallMarch(game, index) {
  const list = marchesOut(game);
  let any = false;
  list.forEach((m, i) => {
    if (index !== undefined && i !== index) return;
    if (m.home > 0) return;
    m.out = 0;
    m.fighting = false;
    m.home = travelTime(cellAt(game, m.cell) || { ring: 1 });
    any = true;
  });
  return any;
}
