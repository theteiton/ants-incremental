import { population, populationCap, casteFoodPerSecond, effectTotal, foodPerSecond } from "./ants.js";
import { homeDefence, huntRate, monsterPower, raidsUnlocked } from "./raids.js";
import { dangerFoe } from "./danger.js";
import { LAYER_CM, burrower, digBarred, digSpeed, digState, diggers, eggsWorth, entranceClosed, giveFood,
  giveProtein, layerWork, miningDiggers, miningWorkers, note, surfaceMult } from "./dig.js";
import { nestFlooded, steadyLand } from "./landing.js";
import { herdPay, outsidePay } from "./ways.js";

// Below 2 m the shaft forks. At each fork the crew stops and the player picks
// one of two ways; the leg that follows is LEG_LAYERS deep, turns up its own
// kind of finds, and ends at a place that stays with the colony for the run.
// Then the shaft forks again, without end.
//
// The two ways are always of different kinds, so they never pay the same thing:
//   wet  - water and roots: work for ants that have no place, which is what a
//          closed nest is short of
//   old  - something else dug here first: room, stores and ready-cut faces
//   dark - something lives there: strength, protein and relics, for soldiers
//
// Layers get dearer without limit, so legs are priced on their own: a fixed
// price rising LEG_GROWTH a fork, held between LEG_MIN and LEG_MAX seconds of
// the crew that starts it. A fork waits for ever and nothing picks for the
// player; the crew loosens rock meanwhile, worth at most BANK_SHARE of the leg.
//
// All of it lives in game.dig.deep, per run and per nest.

export const FORK_DEPTH = 20;
export const FORKS = { layers: 3, work: 600000, growth: 1.25, min: 1200, max: 1500, bank: 0.5,
  size: 0.05, root: 2.5, fish: 0.02, garden: 0.02, faces: 0.25, room: 0.12, strip: 180,
  strength: 0.05, toll: 0.2, beast: 1.15, raid: 1.25, warHunt: 0.5, warRise: 0.004, warToll: 0.002 };

const SCOUTS_FIRST = 5;
const SCOUTS_MOST = 160;

export const WAYS = {
  wet: { name: "The wet way", hint: "The air is damp and the clay is dark. Water runs somewhere below.",
    offers: "Ends at water or at roots: protein, or work for foragers that goes on with the entrance closed.",
    finds: { seep: 30, grubs: 30, fungus: 20, cicada: 20 } },
  old: { name: "The old way", hint: "The wall gives too easily, and it smells of ants that are not here any more.",
    offers: "Ends in a nest or in workings another colony left: room, stores, or more places to mine.",
    finds: { midden: 35, chamber: 30, seeds: 15, relic: 10, grubs: 10 } },
  dark: { name: "The dark way", hint: "Dry, silent, and something moves when the digging stops.",
    offers: "Ends at something alive: strength, relics and protein, paid for in soldiers.",
    finds: { hazard: 35, cicada: 25, grubs: 25, relic: 15 } }
};

export const PLACES = {
  stream: { way: "wet", name: "Underground stream",
    gives: "Diggers and shut-in foragers with no place at a face fish here for protein, and every fungus garden adds 2 points more food." },
  roots: { way: "wet", name: "Root hall",
    gives: "Foragers tend root aphids here at two and a half times what they gather outside, whether the entrance is open or closed." },
  nest: { way: "old", name: "Abandoned nest",
    gives: "Move in for room, or strip it for food." },
  faces: { way: "old", name: "Old workings",
    gives: "Faces another colony cut: more places to mine." },
  cavern: { way: "dark", name: "Held cavern",
    gives: "Something lives here that never comes up. Beating it is worth a relic, protein and lasting strength." },
  termites: { way: "dark", name: "Termite galleries",
    gives: "A war for the soldiers, open or closed: protein and Majors, paid for in soldiers." }
};

export const DEEP_RELICS = [
  { id: "lung", name: "Stone lung", text: "Foragers shut in below mine at twice the rate." },
  { id: "lamp", name: "Cold lamp", text: "Every place below holds half as many ants again." },
  { id: "claw", name: "Digging claw", text: "Every way below takes a quarter less work." }
];

const OLD_NESTS = ["harvester ants", "leafcutters", "carpenter ants", "honeypot ants", "weaver ants", "trap-jaw ants"];

function read(game) {
  const deep = game.dig && game.dig.deep;
  return deep && typeof deep === "object" ? deep : null;
}

function deepState(game) {
  const d = digState(game);
  if (!d.deep || typeof d.deep !== "object") {
    d.deep = { from: d.depth, fork: null, leg: null, places: [], relics: [], skulls: 0, bank: 0 };
  }
  if (!Array.isArray(d.deep.places)) d.deep.places = [];
  if (!Array.isArray(d.deep.relics)) d.deep.relics = [];
  return d.deep;
}

export function hasDeepRelic(game, id) {
  const deep = read(game);
  return !!deep && Array.isArray(deep.relics) && deep.relics.indexOf(id) >= 0;
}

export function deepPlaces(game) {
  const deep = read(game);
  return deep && Array.isArray(deep.places) ? deep.places : [];
}

export function currentFork(game) {
  const deep = read(game);
  return (deep && deep.fork) || null;
}

export function currentLeg(game) {
  const deep = read(game);
  return (deep && deep.leg) || null;
}

export function forkCount(game) {
  return deepPlaces(game).length + (currentLeg(game) ? 1 : 0);
}

// ------------------------------------------------------------------- the fork

function shuffled(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// the kind of place met least often this run, so the first six are all new
function placeFor(game, way) {
  const met = kind => deepPlaces(game).filter(p => p.kind === kind).length;
  const kinds = shuffled(Object.keys(PLACES).filter(kind => PLACES[kind].way === way));
  return kinds.sort((a, b) => met(a) - met(b))[0];
}

function openFork(game, deep) {
  const kinds = Object.keys(WAYS).filter(way => way !== "dark" || raidsUnlocked(game));
  deep.leg = null;
  deep.bank = 0;
  deep.fork = { ways: shuffled(kinds).slice(0, 2).map(way => ({ way, place: placeFor(game, way) })) };
}

export function scoutsToRead(game) {
  return Math.min(SCOUTS_MOST, SCOUTS_FIRST * Math.pow(2, deepPlaces(game).length));
}

export function forkRead(game) {
  return (game.ants.scout || 0) >= scoutsToRead(game);
}

function legWork(game) {
  const speed = digSpeed(steadyLand(game));
  const price = FORKS.work * Math.pow(FORKS.growth, deepPlaces(game).length);
  const held = Math.max(speed * FORKS.min, Math.min(speed * FORKS.max, price));
  return Math.max(1, (speed > 0 ? held : price) * (hasDeepRelic(game, "claw") ? 0.75 : 1));
}

export function chooseWay(game, side) {
  const deep = read(game);
  const fork = deep && deep.fork;
  const pick = fork && fork.ways[side];
  if (!pick || digBarred(game)) return false;
  const need = legWork(game);
  deep.leg = { way: pick.way, place: pick.place, side, need, done: 0 };
  deep.fork = null;
  game.dig.work = Math.min(need * FORKS.bank, deep.bank || 0);
  deep.bank = 0;
  return true;
}

// what the next 10 cm costs, on the shaft or on a leg
export function nextLayerWork(game) {
  const leg = currentLeg(game);
  return leg ? leg.need / FORKS.layers : layerWork((game.dig && game.dig.depth) || 0);
}

// A ready-cut tunnel, two layers long (events.js). It ends where the shaft forks,
// and at a fork it can only loosen what the crew could have loosened by waiting.
export function tunnelReach(game) {
  const depth = (game.dig && game.dig.depth) || 0;
  const leg = currentLeg(game);
  if (leg) return Math.min(2, FORKS.layers - leg.done);
  return depth >= FORK_DEPTH ? 0 : Math.min(2, FORK_DEPTH - depth);
}

export function digTunnel(game) {
  const d = digState(game);
  const n = tunnelReach(game);
  d.blocked = 0;
  if (n > 0) {
    d.work += nextLayerWork(game) + (n < 2 ? 0 : currentLeg(game) ? nextLayerWork(game) : layerWork(d.depth + 1));
  } else if (d.depth >= FORK_DEPTH) {
    const deep = deepState(game);
    if (!deep.fork) openFork(game, deep);
    deep.bank = Math.max(deep.bank || 0, digSpeed(steadyLand(game)) * FORKS.max * FORKS.bank);
  }
}

export function legFinds(game) {
  const leg = currentLeg(game);
  return leg ? WAYS[leg.way].finds : null;
}

// Called before the crew digs: true while a fork is waiting for the player.
export function forkWaits(game, work) {
  const d = digState(game);
  if (d.depth < FORK_DEPTH) return false;
  const deep = deepState(game);
  if (deep.leg) return false;
  if (!deep.fork) {
    openFork(game, deep);
    d.work = 0;
  }
  deep.bank = Math.min(digSpeed(game) * FORKS.max * FORKS.bank, (deep.bank || 0) + work);
  return true;
}

// Called after each layer: true when the crew has come to a fork.
export function layerDone(game) {
  const d = digState(game);
  if (d.depth < FORK_DEPTH) return false;
  const deep = deepState(game);
  if (deep.leg) {
    if (++deep.leg.done < FORKS.layers) return false;
    arrive(game, d, deep, deep.leg);
  }
  openFork(game, deep);
  return true;
}

// ----------------------------------------------------------------- the places

function arrive(game, d, deep, leg) {
  const cm = d.depth * LAYER_CM;
  const place = { kind: leg.place, way: leg.way, side: leg.side, depth: cm,
    size: Math.max(10, Math.round(population(game) * FORKS.size)) };
  if (place.kind === "nest") place.of = OLD_NESTS[Math.floor(Math.random() * OLD_NESTS.length)];
  if (place.kind === "cavern") {
    place.beast = burrower(game).name;
    place.power = Math.max(monsterPower(game) * FORKS.raid, homeDefence(game) * FORKS.beast * dangerFoe(game));
  }
  deep.places.push(place);
  note(d, cm, arrivalText(place));
}

export function placeName(place) {
  if (place.kind === "nest" && place.of) return "Abandoned nest of " + place.of;
  if (place.kind === "cavern" && place.beast) return (place.state === "won" ? "Cavern of the blind " : "Cavern held by a blind ") + place.beast;
  return PLACES[place.kind].name;
}

function arrivalText(place) {
  if (place.kind === "stream") return "Water, running in the dark. The way ends at an underground stream.";
  if (place.kind === "roots") return "The roof is all roots, and the roots are crowded with pale aphids.";
  if (place.kind === "nest") return "Galleries, dry and swept. Nobody has lived in this nest of " + place.of + " for a long time.";
  if (place.kind === "faces") return "Old workings, cut by ants and left. The faces are still sound.";
  if (place.kind === "cavern") return "The floor drops away into a cavern. A blind " + place.beast + " lives here and has never seen the surface.";
  return "The wall opens on termite galleries, warm and full of traffic.";
}

function total(game, kind) {
  const lamp = hasDeepRelic(game, "lamp") ? 1.5 : 1;
  let n = 0;
  for (const p of deepPlaces(game)) if (p.kind === kind) n += Math.floor(p.size * lamp);
  return n;
}

function count(game, kind, state) {
  return deepPlaces(game).filter(p => p.kind === kind && (!state || p.state === state)).length;
}

const workers = game => (game.ants.forager || 0) + (game.ants.nanitic || 0);

// nobody gets down there while the lower rooms are under water (landing.js)
const cutOff = game => !!digBarred(game) || nestFlooded(game);

// foragers tending aphids; the hall fills before the faces do
export function rootWorkers(game) {
  return cutOff(game) ? 0 : Math.min(total(game, "roots"), workers(game));
}

export function rootPlaces(game) { return total(game, "roots"); }
export function fishPlaces(game) { return total(game, "stream"); }

// While the entrance is open the hall's foragers are already counted among
// those gathering outside, at whatever outside is worth just then, so only what
// the hall adds to that is counted here.
export function rootFood(game) {
  const n = rootWorkers(game);
  if (!(n > 0)) return 0;
  return n * casteFoodPerSecond(game, "forager") * Math.max(0, FORKS.root * herdPay(game) - outsidePay(game) * surfaceMult(game));
}

// ants with nowhere else to work: diggers past the faces, and shut-in foragers
export function fishers(game) {
  const places = cutOff(game) ? 0 : total(game, "stream");
  if (!(places > 0)) return 0;
  const idle = diggers(game) - miningDiggers(game) +
    (entranceClosed(game) ? Math.max(0, workers(game) - rootWorkers(game) - miningWorkers(game)) : 0);
  return Math.max(0, Math.min(places, idle));
}

function warsOn(game) {
  return cutOff(game) || !raidsUnlocked(game) ? 0 : count(game, "termites", "war");
}

export function deepProtein(game) {
  return fishers(game) * FORKS.fish * (1 + effectTotal(game, "proteinYield")) +
    (warsOn(game) > 0 ? huntRate(game) * FORKS.warHunt * warsOn(game) : 0);
}

export function gardenPoints(game) {
  return FORKS.garden * count(game, "stream");
}

export function oldFaces(game) {
  const lamp = hasDeepRelic(game, "lamp") ? 1.5 : 1;
  let mult = 1;
  for (const p of deepPlaces(game)) if (p.kind === "faces") mult += FORKS.faces * lamp;
  return mult;
}

export function shutInMult(game) {
  return hasDeepRelic(game, "lung") ? 2 : 1;
}

export function deepStrength(game) {
  const deep = read(game);
  return 1 + FORKS.strength * ((deep && deep.skulls) || 0);
}

// -------------------------------------------------------- what the player does

export function nestRoom(game) {
  return Math.max(10, Math.round(populationCap(game) * FORKS.room));
}

export function nestStores(game) {
  return foodPerSecond(steadyLand(game)) * FORKS.strip;
}

export function settleNest(game, index, moveIn) {
  const p = deepPlaces(game)[index];
  if (!p || p.kind !== "nest" || p.state || digBarred(game)) return false;
  const d = digState(game);
  if (moveIn) {
    p.got = nestRoom(game);
    d.chambers = (d.chambers || 0) + p.got;
    p.state = "in";
    note(d, p.depth, "The colony moves into the old nest: room for {n} more ants.", p.got);
  } else {
    p.got = nestStores(game);
    giveFood(game, p.got);
    p.state = "stripped";
    note(d, p.depth, "The old nest is stripped to its walls: +{n} food.", p.got);
  }
  return true;
}

export function cavernReady(game, index) {
  const p = deepPlaces(game)[index];
  return !!p && p.kind === "cavern" && p.state !== "won" && !digBarred(game) && homeDefence(game) >= p.power;
}

// Nothing is sent that cannot win; winning still costs soldiers, fewer the
// further the nest is ahead of what it faces.
export function takeCavern(game, index) {
  if (!cavernReady(game, index)) return false;
  const p = deepPlaces(game)[index];
  const d = digState(game);
  const deep = deepState(game);
  const lost = Math.min(game.ants.soldier || 0, Math.ceil((game.ants.soldier || 0) * FORKS.toll * p.power / homeDefence(game)));
  const got = giveProtein(game, eggsWorth(game, 0.15, 0));
  game.ants.soldier -= lost;
  p.state = "won";
  p.got = got;
  deep.skulls = (deep.skulls || 0) + 1;
  const left = DEEP_RELICS.filter(r => deep.relics.indexOf(r.id) < 0);
  if (left.length) {
    const relic = left[Math.floor(Math.random() * left.length)];
    deep.relics.push(relic.id);
    p.relic = relic.id;
    note(d, p.depth, "The blind " + p.beast + " is dead, and {f} soldiers with it: +{n} protein. In its den: " + relic.name + ". " + relic.text, got, lost);
  } else {
    note(d, p.depth, "The blind " + p.beast + " is dead, and {f} soldiers with it: +{n} protein.", got, lost);
  }
  return true;
}

// how many things below are waiting for the player's word
export function deepWaiting(game) {
  if (digBarred(game)) return 0;
  let n = currentFork(game) ? 1 : 0;
  deepPlaces(game).forEach((p, i) => { if ((p.kind === "nest" && !p.state) || cavernReady(game, i)) n++; });
  return n;
}

export function setWar(game, index, on) {
  const p = deepPlaces(game)[index];
  if (!p || p.kind !== "termites" || digBarred(game)) return false;
  p.state = on ? "war" : null;
  return true;
}

// Every termite war turns soldiers into Majors and buries some of them.
function warTick(game, deep, dt) {
  const n = warsOn(game);
  if (!n) return;
  const held = game.ants.soldier || 0;
  const span = dt / 60 * n;
  deep.rise = (deep.rise || 0) + held * (1 - Math.pow(1 - FORKS.warRise, span));
  deep.toll = (deep.toll || 0) + held * (1 - Math.pow(1 - FORKS.warToll, span));
  const rise = Math.min(held, Math.floor(deep.rise));
  deep.rise -= Math.floor(deep.rise);
  const toll = Math.min(held - rise, Math.floor(deep.toll));
  deep.toll -= Math.floor(deep.toll);
  game.ants.soldier = held - rise - toll;
  game.ants.major = (game.ants.major || 0) + rise;
}

export function deepTick(game, dt) {
  const deep = read(game);
  if (!deep) return;
  const gain = deepProtein(game) * dt;
  if (gain > 0) {
    game.protein += gain;
    game.stats.proteinEarned = (game.stats.proteinEarned || 0) + gain;
  }
  warTick(game, deep, dt);
}
