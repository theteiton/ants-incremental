import { casteFoodPerSecond, runPeakCount, effectTotal, foodCap, foodPerSecond, isUnlocked,
  population, populationCap, soldierCount } from "./ants.js";
import { hallPriceMult, trait } from "./traits.js";
import { EGG_PROTEIN_COST, homeDefence, monsterPower, nestFound, raidsUnlocked } from "./raids.js";
import { rosterFor } from "./hunt.js";
import { inRoster, monsterById } from "./bestiary.js";
import { sealedActive, singleQueen, speciesTrialScale, underSky } from "./challenges.js";
import { nomadic } from "./matriline.js";
import { nestFlooded, landDigSpeed, landExtraCrew, landFindMult, landMineMult, landRoomCostMult,
  landSurfaceMult, outOfRock, spacesFree, steadyLand } from "./landing.js";
import { AIR, airEgg, airFood, airHatch, airStrength, outerRooms, ownSpot, roomAt, settleRooms, spotOpen,
  withMove, withRoom } from "./humid.js";
import { winterDigSpeed, winterMineMult, winterSurfaceMult } from "./winter.js";
import { deepStrength, deepTick, forkWaits, gardenPoints, layerDone, legFinds, nextLayerWork, oldFaces,
  rootWorkers, shutInMult } from "./forks.js";
import { galleryEase, grown, housedInRooms, levelFromCount, needsSpace, PRICE_STEP } from "./buildings.js";
import { opensFirst } from "./firsthour.js";
import { eventLayMult } from "./events.js";
import { foundingQueens } from "./alates.js";
import { studyCombat, studyGarden, studyHatch, studyStores } from "./research.js";
import { tableMult } from "./royaltable.js";
import { LAYER_EXP, teach } from "./mutants.js";
import { boost } from "./boosts.js";
import { hallBase, raiseHall } from "./halls.js";
import { herdPay, herdsWatched, minePay, minePlacesMult, pasture, shutInWorker, wayOf, wayRoomPrice } from "./ways.js";
import { roomNames, roomShort, roomText, roomWord, withAn } from "./words.js";
import { herdMilk, herdSize, lifeDigs, lives, reach, scraps, shutRoom, sourceLife } from "./lives.js";

// The shaft. Diggers, a caste of their own, dig straight down and mine, and whatever the ground holds turns up as they go: seeds, roots,
// grubs, water, fungus, a chamber nobody is using, now and then something very
// old, and now and then something that lives down there. It is the colony's
// second way to grow, and it needs nothing from the board above it, so a nest
// boxed in by what roams the surface can still feed its brood.
//
// Mining needs a place to stand: the workings hold MINE_PLACES ants, and more
// with each level. Diggers take the places first and mine at full rate,
// MINE_BASE of a forager's food at the surface rising MINE_PER_LAYER a layer to
// MINE_MAX. While the entrance is closed the foragers have nothing to gather,
// so they take whatever places are left and mine at MINE.worker of a digger's
// rate. Diggers past the places wait. Each layer is dearer than the last
// (x LAYER_GROWTH), so the shaft deepens as the crew at the face grows.
//
// The queen lays at most LAY_BASE eggs a second, banked for LAY_STORE seconds,
// raised by the Royal chamber and by the queen's upgrade line.
//
// Two things the shaft opens:
// - Close the entrance: a research from 1 m down. While closed, no attack finds
//   the nest and nothing marches or pushes out, but whatever is gathered
//   outside comes in at CLOSED_SURFACE (nothing: everyone stays below). Held
//   ground outside still fights for itself under the region rule.
// - Buildings: one of each, raised in levels, and each answers one need. The
//   gallery holds the population, the brood room the eggs that develop at once,
//   the royal chamber the laying rate, the workings the mining places, the fungus
//   garden food, the guard chamber soldiers and strength. Every level costs twice
//   the last; excavators make all of them cheaper. All but the working faces
//   stand on a spot of the nest map, and the spot matters (humid.js).
// Below 2 m the shaft forks (forks.js).
// Everything here is per run and per nest.

// exported so the balance sims can try other values
export const MINE = { base: 0.6, perLayer: 0.04, max: 1.6, worker: 0.35 };
export const CLOSE_DEPTH = 10;
const CLOSE_COST_SECONDS = 120;
const CLOSED_SURFACE = 0;
const MINE_PLACES = 10;
const LAY_BASE = 0.5;
const LAY_STORE = 60;
const LAY_STORE_MIN = 10;
export const GARDEN_DEPTH = 5;
// buildings that open with the size of the nest
export const ROOM_SIZE = { scent: 100, aphids: 150, granary: 400 };
const MOVE_SECONDS = 20;
const MOVE_MIN = 50;
// One of each, raised in levels (buildings.js). `unlock` says when the need the
// building answers first shows up. Prices are tuned so that the level a colony
// needs next costs it about half a minute of income.
export const ROOMS = {
  gallery: { name: "Gallery", short: "Room for more ants.", base: 30, cost: 1500,
    names: ["Gallery", "Vaulted gallery", "Pillared hall", "Great hall", "Buried city"],
    text: "Room for the colony to live in. Three levels double how many ants the nest holds." },
  brood: { name: "Brood room", short: "More eggs develop at once.", base: 3, cost: 6000,
    names: ["Brood room", "Nursery", "Warm nursery", "Brood halls", "Brood quarter"],
    text: "Room for eggs and larvae. Three levels double how many develop at once." },
  royal: { name: "Royal chamber", short: "The queen lays faster.", base: LAY_BASE, cost: 10000,
    names: ["Royal chamber", "Royal hall", "Court", "Palace", "Great palace"],
    unlock: game => !singleQueen(game),
    text: "Where the queen lays. Three levels double how many eggs she can lay." },
  workings: { name: "Working faces", short: "More ants can mine.", base: MINE_PLACES, cost: 1500,
    names: ["Working faces", "Long faces", "Mine", "Deep mine", "Great mine"],
    unlock: game => isUnlocked(game, "digger") || diggers(game) > 0,
    text: "Faces cut into the shaft wall. Three levels double how many ants can mine at once." },
  garden: { name: "Fungus garden", short: "More of all food, best where it is wet.", cost: 40000,
    names: ["Fungus garden", "Fungus terraces", "Fungus hall", "Fungus forest"],
    unlock: game => reach(game) >= GARDEN_DEPTH,
    text: "A bed of cultivated fungus. Each level adds 2.4% to all food, and up to 7% where it is wet." },
  guard: { name: "Guard chamber", short: "Posts for soldiers and more strength, best near the entrance.", base: 5, cost: 40000,
    names: ["Guard chamber", "Guard hall", "Gatehouse", "Bastion", "Citadel"],
    unlock: game => raidsUnlocked(game),
    text: "Posts for soldiers. Those who live here take no room in the galleries and fight half as hard again at the gate. Each level adds posts and 2% fighting strength, up to 6% close to the entrance." },
  // What follows is not needed to grow, and each asks for another kind of spot:
  // the colony that wants everything runs out of food, and of good places.
  scent: { name: "Scent hall", short: "A rally brings more, best near the entrance.", cost: 20000,
    names: ["Scent hall", "Scent gallery", "Great scent hall"],
    unlock: game => runPeakCount(game, "population") >= ROOM_SIZE.scent,
    text: "The way to the food is painted on its walls. Each level makes a rally bring 0.8% more, and up to 2.2% close to the entrance." },
  aphids: { name: "Aphid barn", short: "Honeydew from herders, best near the surface.", base: 5, cost: 25000,
    names: ["Aphid barn", "Aphid byre", "Aphid halls", "Aphid quarter"],
    unlock: game => wayOf(game) === "herd" || runPeakCount(game, "population") >= ROOM_SIZE.aphids,
    text: "Aphids on living roots, milked for honeydew whether the entrance is open or not. Three levels double the places. A place with a herder at it brings four times as much. Best close to the surface." },
  larder: { name: "Larder", short: "More protein, best where it is fairly dry.", cost: 60000,
    names: ["Larder", "Cold larder", "Great larder"],
    unlock: game => raidsUnlocked(game),
    text: "Meat keeps here. Each level brings 2% more protein from hunting and battles, and up to 5% where it is fairly dry." },
  granary: { name: "Granary", short: "Longer work while you are away, best where it is dry.", cost: 60000,
    names: ["Granary", "Deep granary", "Great granary"],
    unlock: game => runPeakCount(game, "population") >= ROOM_SIZE.granary,
    text: "Seeds bitten so they cannot sprout. Each level lets the colony work 6 minutes longer while you are away, and up to 21 in dry ground." },
  midden: { name: "Midden", short: "Better ground for every building, best next to the garden.", cost: 80000,
    names: ["Midden", "Deep midden", "Great midden"],
    unlock: game => ((game.dig && game.dig.garden) || 0) >= 3,
    text: "A heap that warms and feeds the ground around it. Each level makes what every other building gets from its spot worth 0.4% more, and 1.6% when the heap lies next to the garden." },
  yard: { name: "Training yard", short: "Mutants and heroes learn faster, best next to the guard chamber.", cost: 120000,
    names: ["Training yard", "Training hall", "Great training hall"],
    unlock: game => (game.raidsWon || 0) >= 5,
    text: "Old fighters bite young ones until they bite back. Each level makes mutants and heroes learn 2% faster, and 5% next to the guard chamber." },
  masons: { name: "Masons' yard", short: "Cheaper buildings, best next to stone.", cost: 150000,
    names: ["Masons' yard", "Masons' hall", "Great masons' hall"],
    unlock: game => ((game.dig && game.dig.gallery) || 0) >= 12 || lives(game, "joined") && reach(game) >= 14,
    text: "Pebbles sorted by size, ready to be laid. Each level makes buildings 0.6% cheaper, and 1.6% next to stone." }
};
export const ROOM_KINDS = Object.keys(ROOMS);
// called by how the colony lives, as its workers are (words.js)
for (const kind of ROOM_KINDS) {
  const { name, names, short, text } = ROOMS[kind];
  const read = { name: () => roomWord(kind, name), names: () => roomNames(kind, names), short: () => roomShort(kind, short), text: () => roomText(kind, text) };
  for (const key in read) Object.defineProperty(ROOMS[kind], key, { get: read[key], enumerable: true });
}
const GRANTED = ["gallery", "brood", "royal", "workings"];

export function roomOpen(game, kind) {
  const room = ROOMS[kind];
  if (!room || shutRoom(game, kind)) return false;
  const early = opensFirst(game, "room." + kind);
  return early !== undefined ? early : !room.unlock || room.unlock(game);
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
    gallery: 0, brood: 0, royal: 0, workings: 0, garden: 0, guard: 0, scent: 0, aphids: 0, larder: 0, granary: 0, midden: 0,
    yard: 0, masons: 0, halls: {}, lv: 1, queen: LAY_STORE_MIN };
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
  const early = opensFirst(game, "tab.dig");
  return early !== undefined ? early : isUnlocked(game, "excavator");
}

// Under Sealed Nest the soil sets like stone, and a nomadic column has no nest
// to dig under -- the same two places an excavator digs nothing.
export function digBarred(game) {
  if (sealedActive(game)) return "The soil has set like stone. Nothing can be dug here, and no room can be built.";
  if (nomadic(game)) return "A column on the march has no nest to dig under.";
  return null;
}

// (the Joined have nobody at a face: who stands in the diggers' place is the nest)
export function diggers(game) {
  if (digBarred(game) || lives(game, "joined")) return 0;
  return game.ants.digger || 0;
}

export function mineMult(game) {
  return Math.min(MINE.max, MINE.base + MINE.perLayer * reach(game)) * sourceLife(game, !nestFound(game)) * (lifeDigs(game) ? landMineMult(game) : 1) * winterMineMult(game) * minePay(game) * underSky(game, "water");
}

export function minePlaces(game) {
  if (digBarred(game)) return 0;
  return Math.round(places(game, "workings") * oldFaces(game) * minePlacesMult(game));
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
  return shutInWorker(game, MINE.worker) * shutInMult(game);
}

// the crew at the face, counted in diggers
function crew(game) {
  return miningDiggers(game) + miningWorkers(game) * shutInRate(game);
}

// what the workings bring up every second, whatever the entrance is doing
export function digMining(game) {
  const n = crew(game);
  return n > 0 ? n * casteFoodPerSecond(game, "forager") * mineMult(game) * boost(game, "mine") * tableMult(game, "dig") : 0;
}

// ------------------------------------------------------------------- the queen

export function layRate(game) {
  if (digBarred(game)) return Infinity;
  const n = singleQueen(game) ? 0 : (game.dig && game.dig.royal) || 0;
  // queens who came down together all lay, until the founding generation is grown
  return grown(LAY_BASE, n) * (1 + effectTotal(game, "layRate")) * foundingQueens(game) * eventLayMult(game) * underSky(game, "stone") *
    speciesTrialScale(game, "solenopsis") * tableMult(game, "pace");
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
  const out = landSurfaceMult(game) * winterSurfaceMult(game) * underSky(game, "fire");
  return Math.max(scraps(game), entranceClosed(game) ? Math.min(out, CLOSED_SURFACE + (studyStores(game) + trait(game, "sidedoor")) * out) : out);
}

export function closeResearchReady(game) {
  const d = game.dig;
  return !!d && !d.research && reach(game) >= CLOSE_DEPTH;
}

export function closeResearchCost(game) {
  return Math.max(100, foodPerSecond(steadyLand(game)) * CLOSE_COST_SECONDS);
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

// what a building of places holds at its level
export function places(game, kind, level) {
  const n = level === undefined ? (game.dig && game.dig[kind]) || 0 : level;
  return Math.round(grown(ROOMS[kind].base, n));
}

// Room for ants and for eggs: the galleries and the brood rooms are the whole
// of it (ants.js adds what the lineage and the finds give). Where nothing can be
// dug there is only the bare chamber the queen came down in.
export function roomPopCap(game) {
  return digBarred(game) ? ROOMS.gallery.base : places(game, "gallery");
}

// ants who live where they work, in every building but the gallery (buildings.js)
export function workRooms(game) {
  return digBarred(game) ? 0 : housedInRooms(game);
}

export function roomBroodCap(game) {
  return digBarred(game) ? ROOMS.brood.base : places(game, "brood");
}

// Soldiers of any grade who live in the guard chamber. Posted on held ground
// they leave their place here to the next one (raids.js guardsPosted).
export function guardPosts(game) {
  const n = (game.dig && game.dig.guard) || 0;
  return n > 0 && !digBarred(game) ? places(game, "guard", n - 1) : 0;
}

// How much cheaper excavators make every building: by the square root of their
// number, so four times as many save twice as much.
// `flown`: what is left of every price once the line has flown. Its daughters
// have seen a nest built, and a second colony should not wait for room as long
// as the first one did.
export const TUNE = { saves: 0.11, flown: 0.25 };
export const excavatorMult = game => 1 / (1 + TUNE.saves * Math.sqrt((game.ants && game.ants.excavator) || 0));
export function builderMult(game) {
  return excavatorMult(game) / boost(game, "build") / tableMult(game, "dig") * hallPriceMult(game) *
    ((game.prestige && game.prestige.flightsTaken) > 0 ? TUNE.flown : 1);
}

// ---------------------------------------------------------------- the aphids

const HERDED = 4;
export function aphidPlaces(game) {
  const n = (game.dig && game.dig.aphids) || 0;
  return n > 0 && !digBarred(game) ? Math.round(places(game, "aphids", n - 1) * herdSize(game) * pasture(game, surfaceMult(game))) : 0;
}
// herds with a herder; among Herders (ways.js) also with a soldier to watch them
export function herdersAtWork(game) {
  return Math.min(aphidPlaces(game), (game.ants && game.ants.herder) || 0, herdsWatched(game, soldierCount(game)));
}
// honeydew a second: as a forager brings, once for every place and four times
// where a herder stands. It comes from inside, so a closed entrance is no matter.
export function aphidFood(game) {
  const n = aphidPlaces(game);
  if (!(n > 0)) return 0;
  const tended = herdersAtWork(game);
  // a herd on open ground gives nothing with nobody beside it
  const herds = wayOf(game) === "herd" ? HERDED * tended : n + (HERDED - 1) * tended;
  return herds * casteFoodPerSecond(game, "forager") * boost(game, "aphid") * herdPay(game) * herdMilk(game) * (1 + trait(game, "smallherd"));
}

// -------------------------------------------------------- the unique buildings

export function hallPrice(game, id, part) { return hallBase(game, id, part) * landRoomCostMult(game) * builderMult(game); }
export function buildHall(game, id, part) {
  if (digBarred(game)) return false;
  const cost = hallPrice(game, id, part);
  if (!(game.food >= cost)) return false;
  digState(game);
  if (!raiseHall(game, id, part)) return false;
  game.food -= cost;
  return true;
}

export function roomFoodMult(game) {
  if (digBarred(game)) return 1;
  return 1 + airFood(game) + (gardenPoints(game) + studyGarden(game)) * ((game.dig && game.dig.garden) || 0);
}

export function roomCombatMult(game) {
  if (digBarred(game)) return 1;
  return 1 + airStrength(game);
}

// Nothing a nest had is taken away by the load. A save from before levels held
// copies of each room (or, older still, none at all): the counts become the
// level that holds as much, raised further if the nest as it stood, by the rules
// of its day (oldnest.js), held or tended more. `lv` marks a nest that is done.
export function grantRoomsForSave(game, read) {
  const d = game.dig;
  if (!d || typeof d !== "object") return;
  if (!d.lv) {
    const was = {};
    for (const kind of GRANTED.concat(["garden", "guard"])) was[kind] = d[kind];
    const old = read.old(game, was);
    for (const kind in was) {
      const fresh = kind in old.counts ? old.counts[kind] : was[kind] || 0;
      d[kind] = levelFromCount(kind, fresh);
    }
    d.lv = 1;
    if (!digBarred(game)) {
      const rows = [["gallery", read.cap, old.cap], ["brood", read.brood, old.brood]];
      for (const [kind, now, need] of rows) {
        let guard = 0;
        while (now(game) < need && guard++ < 90) d[kind]++;
      }
    }
  }
  for (const kind of ROOM_KINDS) if (typeof d[kind] !== "number") d[kind] = 0;
  if (typeof d.queen !== "number") d.queen = layStore(game);
  settleRooms(game);
}

export function roomCost(game, kind) {
  const n = (game.dig && game.dig[kind]) || 0;
  return ROOMS[kind].cost * Math.pow(PRICE_STEP, n) * (kind === "gallery" ? galleryEase(n) : 1) * landRoomCostMult(game) * builderMult(game) * wayRoomPrice(game, kind) * (1 - paidShare(game, kind));
}

// A colony that keeps its food in its own bodies (Honeypot, the Repletes) can
// never hold the price of a large building at once, so it pays in instalments:
// all it holds goes in, and the share already paid is kept.
function paidShare(game, kind) {
  const paid = game.dig && game.dig.paid;
  return paid && paid[kind] > 0 ? Math.min(1, paid[kind]) : 0;
}

export function byInstalments(game, kind) {
  const holds = foodCap(game);
  return holds > 0 && roomCost(game, kind) > holds * 0.5;
}

// can the next level be paid for now, or a part of it put in?
export function roomPayable(game, kind) {
  return game.food >= roomCost(game, kind) || (byInstalments(game, kind) && game.food >= foodCap(game) * 0.1);
}

// in the hills a building takes one more space in the rock with every storey
export function roomFits(game, kind) {
  return outOfRock(game, kind) || !needsSpace((game.dig && game.dig[kind]) || 0) || spacesFree(game) >= 1;
}

// What laying costs in the royal chambers' air, as a share of the plain price.
export function roomEggMult(game) {
  return digBarred(game) ? 1 : airEgg(game);
}

// The next level of a building. `spot` is a place on the nest map (humid.js) and
// only the first level takes one. Without one, or with one that cannot be used,
// the colony takes one itself; with none free it goes into the outer nest.
// Working faces are cut at the shaft's foot and need no spot.
export function buildRoom(game, kind, spot) {
  if (!ROOMS[kind] || digBarred(game) || !roomOpen(game, kind) || !roomFits(game, kind)) return false;
  const d = digState(game);
  const cost = roomCost(game, kind);
  if (!roomPayable(game, kind)) return false;
  if (game.food < cost) {
    const left = 1 - paidShare(game, kind);
    d.paid = Object.assign({}, d.paid, { [kind]: 1 - left * (1 - game.food / cost) });
    game.food = 0;
    return true;
  }
  game.food -= cost;
  if (d.paid) d.paid = Object.assign({}, d.paid, { [kind]: 0 });
  if (AIR[kind] && !(d[kind] > 0)) {
    settleRooms(game);
    const free = spotOpen(game, spot) && !roomAt(game, spot);
    d.rooms = withRoom(game, kind, free ? spot : ownSpot(game, kind));
  }
  d[kind] = (d[kind] || 0) + 1;
  // the sums kept per list (humid.js) read the levels, so the list is new too
  // a daughter moves into rooms dug before her nest had a map to place them on
  if (AIR[kind]) {
    settleRooms(game);
    d.rooms = (d.rooms || []).slice();
  }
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
  if (digBarred(game) || !lifeDigs(game)) return 0;
  const n = crew(game) + landExtraCrew(game);
  if (n <= 0) return 0;
  return n * (1 + Math.min(EXCAVATOR_DIG_MAX, EXCAVATOR_DIG * (game.ants.excavator || 0))) * landDigSpeed(game) * boost(game, "dig") *
    tableMult(game, "dig") * winterDigSpeed(game) * (1 + trait(game, "softearth"));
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
  return spring * (hasRelic(game, "amber") ? 1.1 : 1) * (digBarred(game) ? 1 : airHatch(game)) * studyHatch(game);
}

export function digBroodMult(game) {
  return hasRelic(game, "comb") ? 1.1 : 1;
}

export function digCombatMult(game) {
  return (hasRelic(game, "jaw") ? 1.1 : 1) * roomCombatMult(game) * deepStrength(game) * studyCombat(game);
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
  const T = findSeconds(depth) * boost(game, "finds");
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
    const eggs = eggsWorth(game, kind === "grubs" ? 0.03 : 0.06, depth) * boost(game, "finds");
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
      note(d, cm, "The shaft broke into the burrow of " + withAn(beast.name) +
        ". The nest drove it off: +{n} protein.", got);
    } else {
      const lost = Math.min(game.ants.digger || 0, Math.ceil(diggers(game) * HAZARD_LOSS));
      game.ants.digger = (game.ants.digger || 0) - lost;
      d.blocked = HAZARD_BLOCK;
      note(d, cm, "The shaft broke into the burrow of " + withAn(beast.name) +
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
    teach(game, "digger", LAYER_EXP);
    d.depth++;
    if (d.depth * LAYER_CM > (game.stats.deepestDig || 0)) game.stats.deepestDig = d.depth * LAYER_CM;
    if (outerRooms(game).length) settleRooms(game);
    if (layerDone(game) || d.blocked > 0) {
      d.work = 0;
      break;
    }
  }
}
