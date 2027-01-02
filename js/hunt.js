// The Hunt: the ground around the nest, and what it is worth to hold it.
//
// Combat used to be a side system, and the arithmetic said why: soldiers are
// 15.8% of the food budget and they bought nothing the colony grows on. Held
// ground multiplies foraging, so the army becomes leverage on the 79.4% that
// goes to foragers rather than a tax on it. That is the whole idea.
//
// Imports nothing but bestiary.js, names.js, terrain.js, regions.js and worldmap.js, which
// sit below everything else: ants.js needs the
// territory figure and raids.js needs the board, so this has to sit below both.

import { foeLeft, trait, traitDeep } from "./traits.js";
import { boost } from "./boosts.js";
import { monsterChoices, monsterById, modifierById, topGradeFor, monsterFullName,
  MODIFIERS, MODIFIER_WEIGHTS, modifierPower, runRoster } from "./bestiary.js";
import { newLandSeed, surveyCells, placeAreas } from "./terrain.js";
import { doorstepRegions } from "./regions.js";
import { startRegion } from "./worldmap.js";
import { creatureName } from "./names.js";
import { colonySleeps, isWinter, winterFoeMult } from "./winter.js";
import { bareField, groundRng, landGroundMult, landSeed } from "./landing.js";
import { homeShare, sisterGift, sisterHomes } from "./kin.js";
import { dangerRule } from "./danger.js";

export const SECTORS = 6;
export const RINGS = 5;
export const CELLS = SECTORS * RINGS;      // thirty, shown at once, always

// On this clock everything that roams may take a step. It used to be a march
// one ring inward, so the whole board walked at the nest; now each creature
// wanders like an animal in its own country: ROAM_CHANCE of a step, to any
// region its own borders on, in or out or round. One that blunders onto ground
// the colony holds still fights for it, but nothing is walking at the nest.
export const ADVANCE_SECONDS = 90;
export const ROAM_CHANCE = 0.6;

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
// for any of them. It was x5 with the circle whole while a whole circle folded
// away at once; now the ground is held for good (js/homeground.js), so it is less.
export const HOLD = { pressure: 0.5, exponent: 2 };

// ...and how much of the board anything is allowed to occupy at once. Without
// it a colony that simply never marched filled 27 of 30 cells in an hour, which
// is the wall of red the design explicitly refused. With it the pressure is
// real and the board stays legible.
export const MAX_ON_BOARD = 10;

// Strength follows distance, and the nest's own attacker. Circles taken by
// earlier nests decide WHAT lives on new ground (TIER_SCALE), not how strong it
// is against this nest: every nest has to win its own metre before it can go on.
export const RING_SCALE = 1.6;
// Ring 1 against a nest raid. At 1 a colony with no lineage, whose army runs
// at about 0.65 of a raid, met nothing on the Doorstep it could beat.
export const DOORSTEP_BASE = 0.4;
export const TIER_SCALE = 2.4;

// How much more the ground of a ring pays than ring 1. It used to be the ring
// itself, five times as much at the edge, when a whole circle was rare; now
// every nest takes one, and a circle that nearly doubled food, room and brood
// at once made a colony four times as large in two hours.
export const RING_PAY = 0.15;
export function ringWorth(ring) {
  return 1 + RING_PAY * (ring - 1);
}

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
//
// The creatures a circle opens with carry every form their ring allows equally
// often: they are the ground to conquer. What wanders in afterwards (`strays`)
// comes by the weights its strength is balanced for (bestiary.js), as at the
// nest's door. Drawn evenly, one in three was Great, and nearly every region
// that fell, fell to one.
export function residentFor(choices, ring, rng, strays) {
  const roll = rng || Math.random;
  const list = choices && choices.length ? choices : monsterChoices(0);
  const t = Math.max(0, Math.min(1, (ring - 1) / (RINGS - 1)));
  const at = Math.round(t * (list.length - 1) + (roll() - 0.5) * 2);
  const picked = list[Math.max(0, Math.min(list.length - 1, at))];
  const top = Math.min(topGradeFor(picked), ringGradeCap(ring));
  const open = MODIFIERS.filter(m => m.grade <= top);
  if (!strays) return { monster: picked.id, mod: open[Math.floor(roll() * open.length)].id };
  let left = roll() * open.reduce((n, m) => n + MODIFIER_WEIGHTS[m.id], 0);
  return { monster: picked.id, mod: (open.find(m => (left -= MODIFIER_WEIGHTS[m.id]) < 0) || open[0]).id };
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

// Scouts are how the colony knows what it faces. Ring 1 is seen from the nest;
// each ring further out needs twice the scouts of the one before it
// (SCOUTS_RING2 for ring 2). A creature beyond that shows as unknown.
const SCOUTS_RING2 = 5;
export const UNKNOWN = { id: "unknown", name: "not scouted", upTo: Infinity };

export function scoutReach(game) {
  const scouts = (game.ants && game.ants.scout) || 0;
  let reach = 1;
  while (scouts >= scoutsForRing(reach + 1, game) && reach < 20) reach++;
  return reach;
}

export function scoutsForRing(ring, game) {
  return ring <= 1 ? 0 : Math.ceil(SCOUTS_RING2 * Math.pow(2, ring - 2) * (1 - (game ? trait(game, "ownlight") : 0)));
}

export function scouted(game, cell) {
  return !!cell && ((cell.ring || 0) <= scoutReach(game) || (!!cell.boss && traitDeep(game, "ownlight")));
}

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
  const bare = bareField(game);
  const want = bare ? 0 : BASE_MONSTERS_MIN +
    Math.floor(roll() * (BASE_MONSTERS_MAX - BASE_MONSTERS_MIN + 1));
  const free = h.cells.filter(c => !c.monster && !c.held);
  const choices = monsterChoices(Math.max(1, basePower) * Math.pow(TIER_SCALE, h.tier || 0),
    rosterFor(game));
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
    nameCreature(game, cell, false);
    placed++;
  }
  h.baseLeft = placed;
  // a bare field counts as opened, or it would be seeded again every tick
  h.baseCount = bare ? 1 : placed;
  placeBosses(game, choices, roll);
  return placed;
}

// ------------------------------------------------------------- the land's own
//
// Which creatures live in this run's land (bestiary.js runRoster), read from
// the land seed and the habitat the nest stands in. Null before there is any
// land, which offers every creature, as before rosters.
export function rosterFor(game) {
  const h = game && game.hunt;
  if (!h || !h.land) return null;
  const start = startRegion(h.land);
  return runRoster(h.land, start ? start.id : null);
}

// The ones worth a name get one: every boss, and anything Great or deeper. The
// names come from the run's own tongue (names.js), numbered in the order they
// were given, so a run names its creatures the same way every time.
export const NAMED_GRADE = 3;
export function nameCreature(game, cell, boss) {
  const h = game.hunt;
  delete cell.name;
  if (!h || !h.land || !cell.monster) return null;
  if (!boss && modifierById(cell.mod).grade < NAMED_GRADE) return null;
  if (typeof h.named !== "number") h.named = 0;
  const start = startRegion(h.land);
  cell.name = creatureName(h.land, h.named++, start ? start.id : null, boss);
  return cell.name;
}

// ------------------------------------------------------------------ the bosses
//
// Every circle has creatures that do not roam. A boss stands on its own region
// from the moment the circle opens until it is killed, out where the hard
// ground is (ring BOSS_RING or further), and it guards what is round it: a
// creature on any region next to a living boss fights BOSS_GUARD harder, and
// empty ground next to it cannot be walked onto until it falls. It is not one
// of the residents that keep the circle shut, so the near ground can be taken
// first; but the circle cannot be completed with a boss still standing on it.
// It is the strongest creature the colony can meet, in the deepest form its
// ring allows, BOSS_POWER stronger again, and killing it always hands over the
// grade it wore and BOSS_REWARD times the spoils.
export const BOSS_RING = 3;
export const BOSS_POWER = 1.2;
export const BOSS_GUARD = 0.5;
export const BOSS_REWARD = 2;

export function bossCount(tier) {
  return (tier || 0) >= 2 ? 2 : 1;
}

function placeBosses(game, choices, roll) {
  const h = game.hunt;
  const list = choices && choices.length ? choices : monsterChoices(0);
  const kind = list[list.length - 1];
  let placed = 0;
  for (let i = 0; i < bossCount(h.tier); i++) {
    const free = h.cells.map((c, j) => j).filter(j => {
      const c = h.cells[j];
      return c.ring >= BOSS_RING && !c.monster && !c.held &&
        !neighboursOf(h, j).some(n => h.cells[n] && h.cells[n].boss);
    });
    if (!free.length) break;
    const cell = h.cells[free[Math.floor(roll() * free.length)]];
    const top = Math.min(topGradeFor(kind), ringGradeCap(cell.ring));
    const mod = ["ancient", "great", "plain"].find(id => modifierById(id).grade <= top) || "plain";
    cell.monster = kind.id;
    cell.mod = mod;
    cell.boss = true;
    nameCreature(game, cell, true);
    placed++;
  }
  return placed;
}

// The regions a cell borders on the map, the same idea of "next to" the player
// sees. Without a land seed the board is plain rings and spokes.
export function neighboursOf(h, index) {
  const cell = h.cells[index];
  if (!cell) return [];
  if (h.land) {
    try {
      const links = doorstepRegions(h.land, h.tier, RINGS, SECTORS).map.adj[index];
      if (links) return links.filter(j => j >= 0 && j < h.cells.length);
    } catch (e) { /* fall through to the plain grid */ }
  }
  const out = [];
  h.cells.forEach((c, j) => {
    const round = Math.min(Math.abs(c.sector - cell.sector), SECTORS - Math.abs(c.sector - cell.sector));
    if ((c.ring === cell.ring && round === 1) || (c.sector === cell.sector && Math.abs(c.ring - cell.ring) === 1)) out.push(j);
  });
  return out;
}

// the living boss that guards this cell, if any (a boss does not guard itself)
export function guardOf(game, cell) {
  const h = game && game.hunt;
  if (!h || !h.cells || !cell || cell.boss) return null;
  const index = h.cells.indexOf(cell);
  if (index < 0) return null;
  for (const j of neighboursOf(h, index)) {
    const c = h.cells[j];
    if (c && c.boss && c.monster) return c;
  }
  return null;
}

export function bossesLeft(game) {
  const h = game.hunt;
  return h && h.cells ? h.cells.filter(c => c.boss && c.monster).length : 0;
}

// The ground is only open once the residents are gone.
export function canOccupy(game) {
  const h = game.hunt;
  return !!h && h.open && (h.baseLeft || 0) <= 0;
}

// ...and this one piece of it is open: the circle is, or its creatures are
// asleep for the winter, and no boss guards it
export function canOccupyCell(game, cell) {
  return (canOccupy(game) || (huntUnlocked(game) && isWinter(game))) && !guardOf(game, cell);
}

// One of the residents has been killed. Monotone: a wandering spawn that later
// stands on the same cell does not put the count back up.
export function clearBase(game, cell) {
  const h = game.hunt;
  if (!h || !cell || !cell.base) return;
  cell.base = false;
  h.baseLeft = Math.max(0, (h.baseLeft || 0) - 1);
}

// Workers posted to each region the colony holds, as a share of its foragers.
// They gather there and stand with the Guards when something walks in, and
// they die with the region if it falls.
export const REGION_WORKERS = 0.01;

// With the entrance closed they are inside with everyone else.
export function postedWorkers(game) {
  if (game.dig && game.dig.closed && game.dig.research) return 0;
  return Math.floor((game.ants.forager || 0) * REGION_WORKERS);
}

// What holding this much of a circle costs when something comes for it. Mild
// early, steeper at the end: at half the board it is x1.13, and with the whole
// circle held x1.50.
export function holdPressure(game) {
  const h = game.hunt;
  if (!h || !h.open || !h.cells) return 1;
  let held = 0;
  for (const c of h.cells) if (c.held && !c.monster) held++;
  return 1 + HOLD.pressure * Math.pow(held / CELLS, HOLD.exponent);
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
    landSeed(game);
    h.cells = newBoard(groundRng(game, h.tier), h.land, h.tier);
  } else if (!h.land || h.cells.some(c => typeof c.elev !== "number")) {
    if (!h.land) h.land = newLandSeed();
    surveyCells(h.cells, h.land, h.tier, RINGS, SECTORS);
  }
  if (typeof h.spawnTimer !== "number") h.spawnTimer = SPAWN_SECONDS;
  // a save from before the residents existed has an open board with none on it;
  // it is treated as already broken rather than retro-seeded under the player
  if (typeof h.baseLeft !== "number") { h.baseLeft = 0; h.baseCount = 0; }
  // Before step 2 a resident that walked off left its mark on the empty cell,
  // and killing it elsewhere then never counted, so an old save can hold a
  // circle that could not open. Marks sit only under a living creature, and the
  // count is never more than the residents still standing.
  for (const c of h.cells) if (c.base && !c.monster) c.base = false;
  h.baseLeft = Math.min(h.baseLeft, h.cells.filter(c => c.base && c.monster || c.wait && c.wait.base).length);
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

// The nest's own ground is the whole circle, a metre each way. It comes before
// anything further out (Teiton's rule, 25 December): all of it has to be held
// at once, and then the way to the next scale is open for the run, whatever is
// lost and retaken afterwards.
export function groundWon(game) {
  const h = game.hunt;
  if (!h || !h.cells) return false;
  if (h.won) return true;
  // ground already taken in the Territory, by a save from before this rule
  const beyond = h.world && h.world.territory && h.world.territory.cells;
  if (boardClear(game) || (beyond && beyond.some(c => c.held))) h.won = true;
  return !!h.won;
}

// Circles this line has taken whole, this nest's own included.
export function circlesTaken(game) {
  const h = game.hunt;
  return h ? Math.max(0, h.tier || 0) + (h.whole ? 1 : 0) : 0;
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
  let held = homeGround(game.seat, kind);
  const kin = kinGround(game, kind) + sisterGift(game, kind);
  if (!h || !h.open) return 1 + held + kin;
  // at some levels of Danger what the nest holds out there gives nothing
  if (!dangerRule(game, "poor")) for (const c of h.cells) {
    if (!c.held || c.monster) continue;
    const area = areaById(c.area);
    if (area.kind !== kind) continue;
    held += area.yield * ringWorth(c.ring);
  }
  held *= landGroundMult(game) * (kind === "food" || traitDeep(game, "richground") ? 1 + trait(game, "richground") : 1);
  if (kind === "food") {
    // this nest's own circle pays by being held; it counts here once the line
    // has moved on from it
    held += TIER_YIELD * Math.sqrt(Math.max(0, h.tier || 0));
  }
  return 1 + held + kin;
}

// ...and what the sister nests share of theirs (kin.js)
export function kinGround(game, kind) {
  const homes = sisterHomes(game);
  if (!homes.length) return 0;
  let total = 0;
  for (const home of homes) total += homeGround(home, kind);
  return total * homeShare(game);
}

// A daughter nest lives on the ground she was founded on (supercolony.js), so it
// pays her HOME_GROUND times what holding it from a distance pays, for good.
export const HOME_GROUND = 4;
export function homeGround(seat, kind) {
  if (!seat || !seat.area) return 0;
  const area = areaById(seat.area);
  return area.kind === kind ? area.yield * seat.ring * HOME_GROUND : 0;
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
  return { area, gain: area.yield * ringWorth(cell.ring) };
}

// ------------------------------------------------------------- what lives there
//
// A cell's attacker is scaled by how far out it sits and by how many circles
// the colony has already taken.
// A boss is BOSS_POWER stronger, and anything a boss guards BOSS_GUARD stronger.
export function cellPower(game, cell, basePower) {
  const boss = cell.boss ? BOSS_POWER * (1 - (cell.worn || 0)) : (guardOf(game, cell) ? 1 + BOSS_GUARD : 1);
  return plainPower(game, cell, basePower) * modifierPower(monsterById(cell.monster), cell.mod) * boss *
    winterFoeMult(game);
}

// a plain creature on this ground, with no boss near
export function plainPower(game, cell, basePower) {
  return basePower * DOORSTEP_BASE * Math.pow(RING_SCALE, cell.ring - 1) * foeLeft(game, cell.boss);
}

// "Great Monitor Lizard", or with a name "Krazhik, Great Monitor Lizard"
export function cellName(cell) {
  if (!cell || !cell.monster) return "";
  const kind = monsterFullName(monsterById(cell.monster), cell.mod);
  return cell.name ? cell.name + ", " + kind : kind;
}

function spawn(game, basePower, rng) {
  const h = game.hunt;
  // the ground can only hold so many at once
  if (h.cells.filter(c => c.monster || c.wait).length >= MAX_ON_BOARD) return null;
  // the rim only, only where there is room, and never on ground the colony
  // holds: what wants that has to walk in and fight for it
  const rim = h.cells.filter(c => c.ring === RINGS && !c.monster && !c.held);
  // With the whole rim held, what comes walks in over the edge of the map onto
  // held ground, and whoever guards it fights it there.
  const edge = h.cells.filter(c => c.ring === RINGS);
  const over = !rim.length && edge.every(c => c.held && !c.monster && !c.wait);
  if (!rim.length && !over) return null;
  const cell = over ? edge[Math.floor(rng() * edge.length)] : rim[Math.floor(rng() * rim.length)];
  const choices = monsterChoices(basePower * Math.pow(TIER_SCALE, h.tier || 0), rosterFor(game));
  const picked = residentFor(choices, cell.ring, rng, true);
  cell.monster = picked.monster;
  cell.mod = picked.mod;
  nameCreature(game, cell, false);
  if (over) cell.held = false;
  return { cell, over };
}

// Everything that roams may take a step: ROAM_CHANCE each, to a region its own
// borders on, chosen at random among those with nothing standing on them, in
// any direction. A boss never moves. Walking onto ground the colony holds is
// what a defence battle IS, so those cells come back to be fought. A creature
// carries its name with it, and a resident stays a resident wherever it walks.
function roam(game, rng, pending) {
  const h = game.hunt;
  const roll = rng || Math.random;
  const moved = [];
  const order = h.cells.map((c, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const stepped = new Set();
  for (const i of order) {
    const cell = h.cells[i];
    // one that has just walked onto held ground waits there to be fought
    if (!cell.monster || cell.boss || stepped.has(i) || (pending && pending.includes(cell))) continue;
    if (roll() >= ROAM_CHANCE) continue;
    const open = neighboursOf(h, i).filter(j => h.cells[j] && !h.cells[j].monster && !h.cells[j].wait);
    if (!open.length) continue;
    const to = open[Math.floor(roll() * open.length)];
    const target = h.cells[to];
    target.monster = cell.monster;
    target.mod = cell.mod;
    if (cell.name) target.name = cell.name; else delete target.name;
    target.base = !!cell.base;
    cell.base = false;
    if (target.held) moved.push(target);
    target.held = false;
    cell.monster = null;
    cell.mod = null;
    delete cell.name;
    stepped.add(to);
  }
  return moved;
}

// Ground a line with the Long Watch has lost is not lost yet. What beat it
// steps back (`wait`) for as long as the watch lasts (`watch`, in seconds), and
// the ground goes on paying. Then it comes again, and that fight decides
// (`second`).
export function beginWatch(game, cell) {
  const minutes = trait(game, "longwatch");
  if (!(minutes > 0) || cell.second || !cell.monster) return false;
  cell.wait = { monster: cell.monster, mod: cell.mod, name: cell.name || null, base: !!cell.base };
  cell.watch = minutes * 60;
  cell.monster = null;
  cell.mod = null;
  cell.base = false;
  delete cell.name;
  cell.held = true;
  cell.lost = false;
  return true;
}

function watchTick(h, dt) {
  const back = [];
  for (const cell of h.cells) {
    if (!cell.wait || (cell.watch -= dt) > 0) continue;
    cell.monster = cell.wait.monster;
    cell.mod = cell.wait.mod;
    cell.base = cell.wait.base;
    if (cell.wait.name) cell.name = cell.wait.name;
    endWatch(cell);
    if (cell.held) { cell.second = true; back.push(cell); }
    cell.held = false;
  }
  return back;
}
export function endWatch(cell) { delete cell.wait; delete cell.watch; }

// `rng` is passed in so a test can make the board deterministic.
// `rate` is handed in for the same reason `max` is on marchReady: the figure
// comes from ants.js, which imports this file.
export function huntTick(game, dt, basePower, rng, rate) {
  const h = game.hunt;
  if (!h || !h.open) return { spawned: null, breached: [] };
  const roll = rng || Math.random;
  let spawned = null;
  let breached = watchTick(h, dt);

  h.spawnTimer -= dt;
  while (h.spawnTimer <= 0) {
    const came = spawn(game, basePower, roll);
    if (came) spawned = came.cell;
    if (came && came.over) breached.push(came.cell);
    h.spawnTimer += SPAWN_SECONDS / Math.max(0.05, rate || 1);
  }
  h.advanceTimer -= dt;
  let guard = 0;
  while (h.advanceTimer <= 0 && guard++ < 64) {
    breached = breached.concat(roam(game, roll, breached));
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

export function travelTime(cell, game) {
  return TRAVEL_SECONDS * cell.ring / (game ? boost(game, "march") * (1 + trait(game, "allout")) : 1);
}

export function sendMarch(game, index, share, max) {
  // nothing leaves a nest whose entrance is closed (dig.js)
  if (game.dig && game.dig.closed && game.dig.research) return null;
  // or out of one that sleeps through the end of a winter
  if (colonySleeps(game)) return null;
  // and a nest with nobody in it sends nobody
  if (!Object.values(game.ants || {}).some(n => n > 0)) return null;
  const h = game.hunt;
  if (!marchReady(game, max)) return null;
  const cell = cellAt(game, index);
  if (!cell) return null;
  // Something to fight, or -- once the residents are broken -- empty ground to
  // walk onto and hold. Occupying is how a circle is ever completed.
  const occupying = !cell.monster && !cell.held && canOccupyCell(game, cell);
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
  const march = { cell: index, share: part, out: travelTime(cell, game), fighting: false, home: 0 };
  if (occupying) march.walk = true;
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

// A circle taken whole counts for good, once a nest. It stays where it is, held
// and guarded, and the next scale opens; what the line keeps of it when it moves
// on is banked with the flight (game.js refoundColony). Until 26 December it
// folded into the nest and a harder thirty were rolled in its place.
export function circleWhole(game) {
  const h = game.hunt;
  if (!h || h.whole || !boardClear(game)) return false;
  h.whole = true;
  h.won = true;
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
    // what is left of the step once it has arrived is spent on the way home
    let left = dt;
    if (m.out > 0) {
      left = dt - m.out;
      m.out = Math.max(0, m.out - dt);
      if (m.out > 0) continue;
      const cell = cellAt(game, m.cell);
      // it may have walked off while the army was on the road, which is its own
      // small lesson about sending an army a long way
      // and one sent to walk onto empty ground turns back from whatever has
      // stepped there since: it is a handful of ants, and no army came with it
      if (cell && cell.monster && !m.walk) result = fight(cell, m) || result;
      // ...and empty ground is simply walked onto, with nobody to fight
      else if (cell && !cell.monster && !cell.held && canOccupyCell(game, cell)) { cell.held = true; cell.lost = false; }
      m.home = travelTime(cell || { ring: 1 }, game);
      if (!(left > 0)) continue;
    }
    if (m.home > 0) {
      m.home = Math.max(0, m.home - left);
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
    m.home = travelTime(cellAt(game, m.cell) || { ring: 1 }, game);
    any = true;
  });
  return any;
}
