import { casteFoodPerSecond, foodPerSecond, isUnlocked, population, populationCap } from "./ants.js";
import { EGG_PROTEIN_COST, homeDefence, monsterPower, raidsUnlocked } from "./raids.js";
import { rosterFor } from "./hunt.js";
import { inRoster, monsterById } from "./bestiary.js";
import { sealedActive } from "./challenges.js";
import { nomadic } from "./matriline.js";

// The shaft. Diggers, a caste of their own, dig straight down and mine, and whatever the ground holds turns up as they go: seeds, roots,
// grubs, water, fungus, a chamber nobody is using, now and then something very
// old, and now and then something that lives down there. It is the colony's
// second way to grow, and it needs nothing from the board above it, so a nest
// boxed in by what roams the surface can still feed its brood.
//
// Every digger also mines all the time: MINE_BASE of a forager's food at the
// surface, rising MINE_PER_LAYER a layer to MINE_MAX, so the deeper the shaft the
// more the colony lives on what it mines. Each layer is dearer than the last
// (x LAYER_GROWTH), so the shaft deepens as the digging crew grows.
//
// Two things the shaft opens:
// - Close the entrance: a research from 1 m down. While closed, no attack finds
//   the nest and nothing marches or pushes out, but whatever is gathered
//   outside comes in at CLOSED_SURFACE. Held ground outside still fights for
//   itself under the region rule. A colony that mines enough can live closed.
// - Rooms: the population and the brood are capped by the galleries and brood
//   rooms the colony has built, which is what stops the counts running away.
//   Each room doubles its cap and costs ROOM_GROWTH times the last.
// Everything here is per run and per nest.

const MINE_BASE = 0.6;
const MINE_PER_LAYER = 0.04;
const MINE_MAX = 1.6;
const CLOSE_DEPTH = 10;
const CLOSE_COST_SECONDS = 120;
const CLOSED_SURFACE = 0.5;
export const ROOMS = {
  gallery: { name: "Gallery", base: 300, cost: 500, growth: 4,
    text: "Room for the colony to live in. Each one doubles how many ants the nest can hold." },
  brood: { name: "Brood room", base: 12, cost: 300, growth: 4,
    text: "Room for eggs and larvae. Each one doubles how many develop at once." }
};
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
    gallery: 0, brood: 0 };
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
  return Math.min(MINE_MAX, MINE_BASE + MINE_PER_LAYER * depth);
}

// what the diggers bring up every second, whatever the entrance is doing
export function digMining(game) {
  const n = diggers(game);
  return n > 0 ? n * casteFoodPerSecond(game, "forager") * mineMult(game) : 0;
}

// ---------------------------------------------------------------- the entrance

export function entranceClosed(game) {
  return !!(game.dig && game.dig.closed && game.dig.research);
}

export function surfaceMult(game) {
  return entranceClosed(game) ? CLOSED_SURFACE : 1;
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

// A colony saved before rooms existed gets the rooms its nest already is, so
// nothing it had is taken away by the load: enough galleries to hold its cap
// and enough brood rooms for the slots its nurses tend.
export function grantRoomsForSave(game, readCap, readBrood) {
  const d = game.dig;
  if (!d || typeof d !== "object") return;
  for (const [kind, read] of [["gallery", readCap], ["brood", readBrood]]) {
    if (typeof d[kind] === "number") continue;
    d[kind] = 64;
    const raw = read(game);
    const base = ROOMS[kind].base;
    d[kind] = isFinite(raw) && raw > base ? Math.ceil(Math.log2(raw / base)) : 0;
  }
}

export function roomCost(game, kind) {
  const room = ROOMS[kind];
  const n = (game.dig && game.dig[kind]) || 0;
  return room.cost * Math.pow(room.growth, n);
}

export function buildRoom(game, kind) {
  if (!ROOMS[kind] || digBarred(game)) return false;
  const d = digState(game);
  const cost = roomCost(game, kind);
  if (game.food < cost) return false;
  game.food -= cost;
  d[kind] = (d[kind] || 0) + 1;
  return true;
}

export function layerWork(depth) {
  return LAYER_WORK * Math.pow(LAYER_GROWTH, depth);
}

export function digSpeed(game) {
  const n = diggers(game);
  if (n <= 0) return 0;
  return n * (1 + Math.min(EXCAVATOR_DIG_MAX, EXCAVATOR_DIG * (game.ants.excavator || 0)));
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
  return Math.max(0, layerWork(d.depth) - d.work) / speed + Math.max(0, d.blocked);
}

// -------------------------------------------------------- what the finds do

export function digFoodMult(game) {
  const d = game.dig;
  return d && d.fungus > 0 ? 1 + FUNGUS_EACH * Math.min(FUNGUS_MAX, d.fungus) : 1;
}

function hasRelic(game, id) {
  const d = game.dig;
  return !!(d && Array.isArray(d.relics) && d.relics.indexOf(id) >= 0);
}

export function digHatchMult(game) {
  const spring = game.dig && game.dig.spring > 0 ? SPRING_MULT : 1;
  return spring * (hasRelic(game, "amber") ? 1.1 : 1);
}

export function digBroodMult(game) {
  return hasRelic(game, "comb") ? 1.1 : 1;
}

export function digCombatMult(game) {
  return hasRelic(game, "jaw") ? 1.1 : 1;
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

function burrower(game) {
  const roster = rosterFor(game);
  const here = BURROWERS.filter(id => monsterById(id) && (!roster || inRoster(roster, id)));
  const list = here.length ? here : ["rove"];
  return monsterById(list[Math.floor(Math.random() * list.length)]);
}

// A log line keeps its amounts as numbers, so the page formats them the way
// it formats every other number (panels.js fmt). `{n}` marks where it goes.
function note(d, depth, text, n, f) {
  const entry = { depth, text };
  if (n !== undefined) entry.n = n;
  if (f !== undefined) entry.f = f;
  d.log.unshift(entry);
  if (d.log.length > LOG_MAX) d.log.length = LOG_MAX;
}

function giveFood(game, amount) {
  game.food += amount;
  game.stats.foodEarned += amount;
  if (game.run) game.run.foodEarned = (game.run.foodEarned || 0) + amount;
}

function giveProtein(game, eggs) {
  const amount = eggs * EGG_PROTEIN_COST;
  game.protein += amount;
  game.stats.proteinEarned = (game.stats.proteinEarned || 0) + amount;
  return amount;
}

function eggsWorth(game, share, depth) {
  return Math.max(4, Math.round(population(game) * share * (1 + depth / 10)));
}

// One layer is through. What was in it is decided here, once.
function openLayer(game, d, depth) {
  const weights = Object.assign({}, stratumAt(depth).finds);
  if (!raidsUnlocked(game)) delete weights.hazard;
  if ((d.chamberCount || 0) >= CHAMBERS_MAX) delete weights.chamber;
  if (d.fungus >= FUNGUS_MAX) delete weights.fungus;
  if (RELICS.every(r => d.relics.indexOf(r.id) >= 0)) delete weights.relic;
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
    const power = monsterPower(game) * HAZARD_SCALE * Math.pow(HAZARD_GROWTH, Math.max(0, depth - 10));
    if (homeDefence(game) >= power) {
      const got = giveProtein(game, eggsWorth(game, 0.02, depth));
      note(d, cm, "The shaft broke into the burrow of a " + beast.name +
        ". The nest drove it off: +{n} protein.", got);
    } else {
      const lost = Math.min(game.ants.forager, Math.ceil(diggers(game) * HAZARD_LOSS));
      game.ants.forager -= lost;
      d.blocked = HAZARD_BLOCK;
      note(d, cm, "The shaft broke into the burrow of a " + beast.name +
        ". {n} diggers died, and nobody digs for three minutes.", lost);
    }
  }
}

export function digTick(game, dt) {
  const d = digState(game);
  if (d.spring > 0) d.spring = Math.max(0, d.spring - dt);
  let left = dt;
  if (d.blocked > 0) {
    const wait = Math.min(d.blocked, left);
    d.blocked -= wait;
    left -= wait;
  }
  if (left <= 0) return;
  const speed = digSpeed(game);
  if (speed <= 0) return;
  d.work += speed * left;
  let guard = 0;
  while (d.work >= layerWork(d.depth) && guard++ < 64) {
    d.work -= layerWork(d.depth);
    openLayer(game, d, d.depth);
    d.depth++;
    if (d.depth * LAYER_CM > (game.stats.deepestDig || 0)) game.stats.deepestDig = d.depth * LAYER_CM;
    if (d.blocked > 0) {
      d.work = 0;
      break;
    }
  }
}
