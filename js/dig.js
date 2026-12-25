import { broodCapacity, casteFoodPerSecond, effectTotal, foodPerSecond, incubationTime, isUnlocked,
  population, populationCap } from "./ants.js";
import { EGG_PROTEIN_COST, homeDefence, monsterPower, raidsUnlocked } from "./raids.js";
import { rosterFor } from "./hunt.js";
import { inRoster, monsterById } from "./bestiary.js";
import { sealedActive, singleQueen, speciesTrialScale } from "./challenges.js";
import { nomadic } from "./matriline.js";
import { nestFlooded, landDigSpeed, landExtraCrew, landFindMult, landMineMult, landRoomCostMult,
  landSurfaceMult, spacesFree, steadyLand } from "./landing.js";
import { AIR, airEgg, airFood, airHatch, airStrength, outerRooms, ownSpot, roomAt, settleRooms, spotOpen,
  withMove, withRoom } from "./humid.js";
import { deepStrength, deepTick, forkWaits, gardenPoints, layerDone, legFinds, nextLayerWork, oldFaces,
  rootWorkers, shutInMult } from "./forks.js";
import { eventLayMult } from "./events.js";
import { foundingQueens } from "./alates.js";

// The shaft. Diggers, a caste of their own, dig straight down and mine, and whatever the ground holds turns up as they go: seeds, roots,
// grubs, water, fungus, a chamber nobody is using, now and then something very
// old, and now and then something that lives down there. It is the colony's
// second way to grow, and it needs nothing from the board above it, so a nest
// boxed in by what roams the surface can still feed its brood.
//
// Mining needs a place to stand: the workings hold MINE_PLACES ants, doubled by
// each Workings room. Diggers take the places first and mine at full rate,
// MINE_BASE of a forager's food at the surface rising MINE_PER_LAYER a layer to
// MINE_MAX. While the entrance is closed the foragers have nothing to gather,
// so they take whatever places are left and mine at MINE.worker of a digger's
// rate. Diggers past the places wait. Each layer is dearer than the last
// (x LAYER_GROWTH), so the shaft deepens as the crew at the face grows.
//
// The queen lays at most LAY_BASE eggs a second, banked for LAY_STORE seconds,
// doubled by each Royal chamber and raised by the queen's upgrade line.
//
// Two things the shaft opens:
// - Close the entrance: a research from 1 m down. While closed, no attack finds
//   the nest and nothing marches or pushes out, but whatever is gathered
//   outside comes in at CLOSED_SURFACE (nothing: everyone stays below). Held
//   ground outside still fights for itself under the region rule.
// - Rooms: every room answers one need. Galleries hold the population, brood
//   rooms the eggs that develop at once, the royal chamber the laying rate, the
//   workings the mining places, the fungus garden food, the guard chamber
//   fighting strength. Each costs `growth` times the last. All but the working
//   faces stand on a spot of the nest map, and the spot matters (humid.js).
// Below 2 m the shaft forks (forks.js).
// Everything here is per run and per nest.

// exported so the balance sims can try other values
export const MINE = { base: 0.6, perLayer: 0.04, max: 1.6, worker: 0.35 };
const CLOSE_DEPTH = 10;
const CLOSE_COST_SECONDS = 120;
const CLOSED_SURFACE = 0;
const MINE_PLACES = 10;
const LAY_BASE = 0.5;
const LAY_STORE = 60;
const LAY_STORE_MIN = 10;
const GARDEN_DEPTH = 5;
const MOVE_SECONDS = 20;
const MOVE_MIN = 50;
// `unlock` says when the need the room answers first shows up
export const ROOMS = {
  gallery: { name: "Gallery", base: 300, cost: 500, growth: 4,
    text: "Room for the colony to live in. Each one doubles how many ants the nest can hold." },
  brood: { name: "Brood room", base: 12, cost: 300, growth: 4,
    text: "Room for eggs and larvae. Each one doubles how many develop at once." },
  royal: { name: "Royal chamber", base: LAY_BASE, cost: 400, growth: 4,
    unlock: game => !singleQueen(game),
    text: "Where the queen lays. Each one doubles how many eggs she can lay." },
  workings: { name: "Working faces", one: "a working face", base: MINE_PLACES, step: 2, cost: 500, growth: 8,
    unlock: game => isUnlocked(game, "digger"),
    text: "Faces cut into the shaft wall. Each one doubles how many ants can mine at once." },
  garden: { name: "Fungus garden", cost: 5000, growth: 4,
    unlock: game => ((game.dig && game.dig.depth) || 0) >= GARDEN_DEPTH,
    text: "A bed of cultivated fungus. Each one adds 5% to all food, and up to 15% where it is wet." },
  guard: { name: "Guard chamber", cost: 20000, growth: 4,
    unlock: game => raidsUnlocked(game),
    text: "Soldiers posted below. Each one adds 5% fighting strength, and up to 15% close to the entrance." }
};
export const ROOM_KINDS = Object.keys(ROOMS);
const GRANTED = ["gallery", "brood", "royal", "workings"];

export function roomOpen(game, kind) {
  const room = ROOMS[kind];
  return !!room && (!room.unlock || room.unlock(game));
}
export const LAYER_CM = 10;
const LAYER_WORK = 600;
const LAYER_GROWTH = 1.35;
const EXCAVATOR_DIG = 0.01;
const EXCAVATOR_DIG_MAX = 1;
const FIND_SECONDS = 12;
const FIND_SECONDS_PER_LAYER = 1.5;
const SPRING_MULT = 1.25;
const SPRING_TIME = 240;
const SPRING_MAX = 900;
const FUNGUS_EACH = 0.03;
const FUNGUS_MAX = 5;
const CHAMBER_SHARE = 0.03;
const CHAMBER_MIN = 5;
const CHAMBERS_MAX = 10;
const HAZARD_SCALE = 0.3;
const HAZARD_GROWTH = 1.06;
const HAZARD_DEEPEST = 40;
const HAZARD_LOSS = 0.05;
const HAZARD_BLOCK = 180;
const LOG_MAX = 8;

export const STRATA = [
  { from: 0, name: "Topsoil",
    finds: { seeds: 50, grubs: 30, tuber: 20 } },
  { from: 5, name: "Root mat",
    finds: { seeds: 25, tuber: 25, grubs: 20, fungus: 15, seep: 15 } },
  { from: 10, name: "Clay",
    finds: { tuber: 20, grubs: 15, cicada: 15, seep: 15, chamber: 20, fungus: 10, hazard: 8 } },
  { from: 15, name: "Gravel",
    finds: { midden: 20, cicada: 15, seep: 15, chamber: 20, fungus: 10, tuber: 15, relic: 10, hazard: 10 } },
  { from: 20, name: "Bedrock seams",
    finds: { midden: 25, cicada: 15, seep: 15, chamber: 20, fungus: 10, relic: 12, hazard: 12 } }
];

export const RELICS = [
  { id: "amber", name: "Amber drop", text: "A worker sealed in resin before there were grasses. Eggs develop 10% faster." },
  { id: "jaw", name: "Fossil jaw", text: "The mandible of an ant the size of a wasp. Fighting strength +10%." },
  { id: "comb", name: "Petrified brood comb", text: "Cells cut by a nest that died in stone. Brood slots +10%." }
];

// What lives in the ground, drawn from this run's own roster when it has one.
const BURROWERS = ["rove", "antlion", "centipede", "scorpion", "shrew", "echidna",
  "numbat", "aardvark", "pangolin", "armadillo", "pichi", "badger", "wolverine", "wyrm"];

function blankDig() {
  return { depth: 0, work: 0, fungus: 0, spring: 0, chambers: 0, chamberCount: 0,
    relics: [], blocked: 0, log: [], finds: 0, research: false, closed: false,
    gallery: 0, brood: 0, royal: 0, workings: 0, garden: 0, guard: 0, queen: LAY_STORE_MIN };
}

export function digState(game) {
  if (!game.dig || typeof game.dig !== "object") game.dig = blankDig();
  const d = game.dig;
  const fresh = blankDig();
  for (const key in fresh) if (d[key] === undefined) d[key] = fresh[key];
  if (!Array.isArray(d.relics)) d.relics = [];
  if (!Array.isArray(d.log)) d.log = [];
  return d;
}

export function digUnlocked(game) {
  return isUnlocked(game, "excavator");
}

// Under Sealed Nest the soil sets like stone, and a nomadic column has no nest
// to dig under -- the same two places an excavator digs nothing.
export function digBarred(game) {
  if (sealedActive(game)) return "The soil has set like stone. Nothing can be dug here, and no room can be built.";
  if (nomadic(game)) return "A column on the march has no nest to dig under.";
  return null;
}

export function diggers(game) {
  if (digBarred(game)) return 0;
  return game.ants.digger || 0;
}

export function mineMult(game) {
  const depth = (game.dig && game.dig.depth) || 0;
  return Math.min(MINE.max, MINE.base + MINE.perLayer * depth) * landMineMult(game);
}

export function minePlaces(game) {
  if (digBarred(game)) return 0;
  const w = ROOMS.workings;
  return Math.floor(w.base * Math.pow(w.step, (game.dig && game.dig.workings) || 0) * oldFaces(game));
}

// diggers at a face; the rest wait for room
export function miningDiggers(game) {
  if (nestFlooded(game)) return 0;
  return Math.min(diggers(game), minePlaces(game));
}

// foragers and founders who cannot go up take the places left over
export function miningWorkers(game) {
  if (!entranceClosed(game) || digBarred(game) || nestFlooded(game)) return 0;
  const free = Math.max(0, minePlaces(game) - miningDiggers(game));
  return Math.min(free, (game.ants.forager || 0) + (game.ants.nanitic || 0) - rootWorkers(game));
}

// how fast a shut-in forager mines, as a share of a digger
export function shutInRate(game) {
  return MINE.worker * shutInMult(game);
}

// the crew at the face, counted in diggers
function crew(game) {
  return miningDiggers(game) + miningWorkers(game) * shutInRate(game);
}

// what the workings bring up every second, whatever the entrance is doing
export function digMining(game) {
  const n = crew(game);
  return n > 0 ? n * casteFoodPerSecond(game, "forager") * mineMult(game) : 0;
}

// ------------------------------------------------------------------- the queen

export function layRate(game) {
  if (digBarred(game)) return Infinity;
  const n = singleQueen(game) ? 0 : (game.dig && game.dig.royal) || 0;
  // queens who came down together all lay, until the founding generation is grown
  return LAY_BASE * Math.pow(2, n) * (1 + effectTotal(game, "layRate")) * foundingQueens(game) * eventLayMult(game) *
    speciesTrialScale(game, "solenopsis");
}

export function layStore(game) {
  return Math.max(LAY_STORE_MIN, layRate(game) * LAY_STORE);
}

// eggs she can lay right now
export function queenEggs(game) {
  if (digBarred(game)) return Infinity;
  const d = game.dig;
  const q = d && typeof d.queen === "number" ? d.queen : layStore(game);
  return Math.max(0, q);
}

export function useQueenEggs(game, n) {
  if (digBarred(game) || !(n > 0)) return;
  const d = digState(game);
  d.queen = Math.max(0, queenEggs(game) - n);
}

// ---------------------------------------------------------------- the entrance

export function entranceClosed(game) {
  return !!(game.dig && game.dig.closed && game.dig.research);
}

export function surfaceMult(game) {
  return entranceClosed(game) ? CLOSED_SURFACE : landSurfaceMult(game);
}

export function closeResearchReady(game) {
  const d = game.dig;
  return !!d && !d.research && (d.depth || 0) >= CLOSE_DEPTH;
}

export function closeResearchCost(game) {
  return Math.max(100, foodPerSecond(game) * CLOSE_COST_SECONDS);
}

export function researchClose(game) {
  const d = digState(game);
  if (!closeResearchReady(game)) return false;
  const cost = closeResearchCost(game);
  if (game.food < cost) return false;
  game.food -= cost;
  d.research = true;
  return true;
}

export function setEntrance(game, closed) {
  const d = digState(game);
  if (!d.research) return false;
  d.closed = !!closed;
  return true;
}

// ------------------------------------------------------------------- the rooms

// Where nothing can be dug (Sealed Nest, a nomadic column) no room limits apply.
// Empty chambers found in the shaft count as gallery room too.
export function roomPopCap(game) {
  if (digBarred(game)) return Infinity;
  const n = (game.dig && game.dig.gallery) || 0;
  return ROOMS.gallery.base * Math.pow(2, n) + digCapAdd(game);
}

export function roomBroodCap(game) {
  if (digBarred(game)) return Infinity;
  const n = (game.dig && game.dig.brood) || 0;
  return ROOMS.brood.base * Math.pow(2, n);
}

export function roomFoodMult(game) {
  if (digBarred(game)) return 1;
  return 1 + airFood(game) + gardenPoints(game) * ((game.dig && game.dig.garden) || 0);
}

export function roomCombatMult(game) {
  if (digBarred(game)) return 1;
  return 1 + airStrength(game);
}

// A colony saved before rooms existed gets the rooms its nest already is, so
// nothing it had is taken away by the load: enough galleries to hold its cap,
// brood rooms for the slots its nurses tend, a royal chamber that lays as fast
// as that brood develops and workings for every digger it has.
export function grantRoomsForSave(game, readCap, readBrood) {
  const d = game.dig;
  if (!d || typeof d !== "object") return;
  const reads = {
    gallery: readCap,
    brood: readBrood,
    royal: g => readBrood(g) / incubationTime(g),
    workings: g => g.ants.digger || 0
  };
  const steps = { workings: ROOMS.workings.step };
  for (const kind of GRANTED) {
    if (typeof d[kind] === "number") continue;
    d[kind] = 64;
    const raw = reads[kind](game);
    const base = ROOMS[kind].base;
    const step = steps[kind] || 2;
    d[kind] = isFinite(raw) && raw > base ? Math.ceil(Math.log(raw / base) / Math.log(step)) : 0;
  }
  if (typeof d.garden !== "number") d.garden = 0;
  if (typeof d.guard !== "number") d.guard = 0;
  if (typeof d.queen !== "number") d.queen = layStore(game);
  settleRooms(game);
}

export function roomCost(game, kind) {
  const room = ROOMS[kind];
  const n = (game.dig && game.dig[kind]) || 0;
  return room.cost * Math.pow(room.growth, n) * landRoomCostMult(game);
}

// What laying costs in the royal chambers' air, as a share of the plain price.
export function roomEggMult(game) {
  return digBarred(game) ? 1 : airEgg(game);
}

// `spot` is a place on the nest map (humid.js). Without one, or with one that
// cannot be used, the colony takes one itself; with none free the
// room goes into the outer nest. Working faces are cut at the shaft's foot and
// need no spot.
export function buildRoom(game, kind, spot) {
  if (!ROOMS[kind] || digBarred(game) || !roomOpen(game, kind) || spacesFree(game) < 1) return false;
  const d = digState(game);
  const cost = roomCost(game, kind);
  if (game.food < cost) return false;
  game.food -= cost;
  if (AIR[kind]) {
    settleRooms(game);
    const free = spotOpen(game, spot) && !roomAt(game, spot);
    d.rooms = withRoom(game, kind, free ? spot : ownSpot(game, kind));
  }
  d[kind] = (d[kind] || 0) + 1;
  return true;
}

// Moving a room, or two that change places, costs time and not a price that
// climbs with the rooms: MOVE_SECONDS of the colony's food for each one moved.
export function moveCost(game, to) {
  return Math.max(MOVE_MIN, foodPerSecond(steadyLand(game)) * MOVE_SECONDS) * (roomAt(game, to) ? 2 : 1);
}

export function moveRoom(game, from, to) {
  if (digBarred(game) || from === to || !roomAt(game, from) || !spotOpen(game, to)) return false;
  const cost = moveCost(game, to);
  if (game.food < cost) return false;
  game.food -= cost;
  digState(game).rooms = withMove(game, from, to);
  return true;
}

export function layerWork(depth) {
  return LAYER_WORK * Math.pow(LAYER_GROWTH, depth);
}

export function digSpeed(game) {
  if (digBarred(game)) return 0;
  const n = crew(game) + landExtraCrew(game);
  if (n <= 0) return 0;
  return n * (1 + Math.min(EXCAVATOR_DIG_MAX, EXCAVATOR_DIG * (game.ants.excavator || 0))) * landDigSpeed(game);
}

export function stratumAt(depth) {
  let s = STRATA[0];
  for (const x of STRATA) if (depth >= x.from) s = x;
  return s;
}

export function digSecondsLeft(game) {
  const d = digState(game);
  const speed = digSpeed(game);
  if (speed <= 0) return Infinity;
  return Math.max(0, nextLayerWork(game) - d.work) / speed + Math.max(0, d.blocked);
}

// -------------------------------------------------------- what the finds do

export function wildFungusMult(game) {
  const d = game.dig;
  return d && d.fungus > 0 ? 1 + FUNGUS_EACH * Math.min(FUNGUS_MAX, d.fungus) : 1;
}

// wild fungus found in the shaft and the gardens the colony built
export function digFoodMult(game) {
  return wildFungusMult(game) * roomFoodMult(game);
}

function hasRelic(game, id) {
  const d = game.dig;
  return !!(d && Array.isArray(d.relics) && d.relics.indexOf(id) >= 0);
}

export function digHatchMult(game) {
  const spring = game.dig && game.dig.spring > 0 ? SPRING_MULT : 1;
  return spring * (hasRelic(game, "amber") ? 1.1 : 1) * (digBarred(game) ? 1 : airHatch(game));
}

export function digBroodMult(game) {
  return hasRelic(game, "comb") ? 1.1 : 1;
}

export function digCombatMult(game) {
  return (hasRelic(game, "jaw") ? 1.1 : 1) * roomCombatMult(game) * deepStrength(game);
}

export function digCapAdd(game) {
  const d = game.dig;
  return d && d.chambers > 0 ? d.chambers : 0;
}

// ------------------------------------------------------------------- the dig

function findSeconds(depth) {
  return FIND_SECONDS + FIND_SECONDS_PER_LAYER * depth;
}

function pick(weights) {
  let total = 0;
  for (const k in weights) total += weights[k];
  let r = Math.random() * total;
  for (const k in weights) {
    r -= weights[k];
    if (r < 0) return k;
  }
  return Object.keys(weights)[0];
}

export function burrower(game) {
  const roster = rosterFor(game);
  const here = BURROWERS.filter(id => monsterById(id) && (!roster || inRoster(roster, id)));
  const list = here.length ? here : ["rove"];
  return monsterById(list[Math.floor(Math.random() * list.length)]);
}

// A log line keeps its amounts as numbers, so the page formats them the way
// it formats every other number (panels.js fmt). `{n}` marks where it goes.
export function note(d, depth, text, n, f) {
  const entry = { depth, text };
  if (n !== undefined) entry.n = n;
  if (f !== undefined) entry.f = f;
  d.log.unshift(entry);
  if (d.log.length > LOG_MAX) d.log.length = LOG_MAX;
}

export function giveFood(game, amount) {
  game.food += amount;
  game.stats.foodEarned += amount;
  if (game.run) game.run.foodEarned = (game.run.foodEarned || 0) + amount;
}

export function giveProtein(game, eggs) {
  const amount = eggs * EGG_PROTEIN_COST;
  game.protein += amount;
  game.stats.proteinEarned = (game.stats.proteinEarned || 0) + amount;
  return amount;
}

export function eggsWorth(game, share, depth) {
  return Math.max(4, Math.round(population(game) * share * (1 + depth / 10)));
}

// One layer is through. What was in it is decided here, once.
function openLayer(game, d, depth) {
  const weights = Object.assign({}, legFinds(game) || stratumAt(depth).finds);
  if (!raidsUnlocked(game)) delete weights.hazard;
  if ((d.chamberCount || 0) >= CHAMBERS_MAX) delete weights.chamber;
  if (d.fungus >= FUNGUS_MAX) delete weights.fungus;
  if (RELICS.every(r => d.relics.indexOf(r.id) >= 0)) delete weights.relic;
  for (const k in weights) weights[k] *= landFindMult(game, k);
  const kind = pick(weights);
  const fps = foodPerSecond(game);
  const T = findSeconds(depth);
  const cm = (depth + 1) * LAYER_CM;
  d.finds = (d.finds || 0) + 1;
  if (kind === "seeds" || kind === "tuber" || kind === "midden") {
    const mult = kind === "seeds" ? 1 : kind === "tuber" ? 1.6 : 3;
    const amount = fps * T * mult;
    giveFood(game, amount);
    const what = kind === "seeds" ? "A cache of seeds some other ant buried and forgot"
      : kind === "tuber" ? "A swollen root, soft enough to cut"
      : "An old midden, rotted down to something a larva can eat";
    note(d, cm, what + ": +{n} food.", amount);
  } else if (kind === "grubs" || kind === "cicada") {
    const eggs = eggsWorth(game, kind === "grubs" ? 0.03 : 0.06, depth);
    const got = giveProtein(game, eggs);
    if (kind === "cicada") giveFood(game, fps * T);
    if (kind === "grubs") note(d, cm, "A nest of beetle grubs: +{n} protein.", got);
    else note(d, cm, "A cicada nymph, years from the surface: +{n} protein and +{f} food.", got, fps * T);
  } else if (kind === "seep") {
    d.spring = Math.min(SPRING_MAX, Math.max(0, d.spring) + SPRING_TIME);
    note(d, cm, "A water seep. The brood develops 25% faster while it lasts.");
  } else if (kind === "fungus") {
    d.fungus = Math.min(FUNGUS_MAX, (d.fungus || 0) + 1);
    note(d, cm, "Wild fungus on a dead root. The colony carries a piece home: food +3% for this colony.");
  } else if (kind === "chamber") {
    const room = Math.max(CHAMBER_MIN, Math.round(populationCap(game) * CHAMBER_SHARE));
    d.chambers = (d.chambers || 0) + room;
    d.chamberCount = (d.chamberCount || 0) + 1;
    note(d, cm, "An empty chamber, already dug: room for {n} more ants.", room);
  } else if (kind === "relic") {
    const left = RELICS.filter(r => d.relics.indexOf(r.id) < 0);
    const relic = left[Math.floor(Math.random() * left.length)];
    d.relics.push(relic.id);
    note(d, cm, relic.name + ". " + relic.text);
  } else if (kind === "hazard") {
    const beast = burrower(game);
    const power = monsterPower(game) * HAZARD_SCALE * Math.pow(HAZARD_GROWTH, Math.min(HAZARD_DEEPEST, Math.max(0, depth - 10)));
    if (homeDefence(game) >= power) {
      const got = giveProtein(game, eggsWorth(game, 0.02, depth));
      note(d, cm, "The shaft broke into the burrow of a " + beast.name +
        ". The nest drove it off: +{n} protein.", got);
    } else {
      const lost = Math.min(game.ants.digger || 0, Math.ceil(diggers(game) * HAZARD_LOSS));
      game.ants.digger = (game.ants.digger || 0) - lost;
      d.blocked = HAZARD_BLOCK;
      note(d, cm, "The shaft broke into the burrow of a " + beast.name +
        ". {n} diggers died, and nobody digs for three minutes.", lost);
    }
  }
}

export function digTick(game, dt) {
  const d = digState(game);
  if (!digBarred(game)) d.queen = Math.min(layStore(game), queenEggs(game) + layRate(game) * dt);
  if (d.spring > 0) d.spring = Math.max(0, d.spring - dt);
  deepTick(game, dt);
  let left = dt;
  if (d.blocked > 0) {
    const wait = Math.min(d.blocked, left);
    d.blocked -= wait;
    left -= wait;
  }
  if (left <= 0) return;
  const speed = digSpeed(game);
  if (speed <= 0) return;
  if (forkWaits(game, speed * left)) return;
  d.work += speed * left;
  let guard = 0;
  while (d.work >= nextLayerWork(game) && guard++ < 64) {
    d.work -= nextLayerWork(game);
    openLayer(game, d, d.depth);
    d.depth++;
    if (d.depth * LAYER_CM > (game.stats.deepestDig || 0)) game.stats.deepestDig = d.depth * LAYER_CM;
    if (outerRooms(game).length) settleRooms(game);
    if (layerDone(game) || d.blocked > 0) {
      d.work = 0;
      break;
    }
  }
}
