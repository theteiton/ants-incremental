// Where she came down.
//
// At a nuptial flight the queen is offered three landing places, each a real
// seeded land whose own ground makes it that habitat (worldmap.js startRegion),
// and each habitat has ONE rule that changes what the player does there:
//
//   river     the river rises on a clock. Close the entrance in time and the
//             nest stays dry; leave it open and the water takes brood
//             and workers and stops the nest until it drains, and carries
//             drowned insects in. After
//             it falls the bank is rich for a while.
//   hills     the nest is cut into rock. A room needs a space, and only depth
//             opens spaces, so diggers decide how large the nest can be and
//             the player decides what each space becomes.
//   farmland  the field is ploughed on a clock. A pass clears the Doorstep of
//             everything but its bosses, so the ground starts empty and open,
//             pays double, and is lost again at the next pass.
//
// A colony that did not choose (the first one, a trial, a new matriline, and
// every save from before this) stands on neutral land: habitat null, no rule.
// startRegion() still names the country it is in; that name alone does nothing.
//
// The land seed itself lives where it always has, in game.hunt.land. What is
// here belongs to one nest and is in the save as game.landing.
//
// A leaf: it imports only terrain.js and worldmap.js, because ants.js, dig.js
// and hunt.js all read it. What it needs from them is handed to landTick.

import { spacesTaken } from "./buildings.js";
import { landRng, newLandSeed } from "./terrain.js";
import { startRegion } from "./worldmap.js";
import { plantGrows, reach } from "./lives.js";

// exported so the balance sims can try other values
export const RIVER = { first: 240, calm: 420, rising: 90, flood: 45, silt: 165,
  hatch: 1.3, bank: 2, brood: 0.25, ants: 0.06, wet: 180, haul: 0.1 };
export const HILLS = { spaces: 15, layersPerSpace: 1, work: 5, cost: 0.5, mine: 2.5,
  finds: 2, excavator: 0.2 };
export const FARM = { every: 1200, warn: 120, ground: 2, spawn: 0.4, column: 1 / 3 };

// spaces a colony leaves for its galleries when it cuts a room by itself
export const HILLS_KEEP = 3;
export const HABITATS = ["river", "hills", "farmland"];
export const OFFERS = 3;
// how the chronicle says it
export const LAND_WORDS = { river: "on a river bank", hills: "in stony hills", farmland: "on a ploughed field" };

function blank(habitat) {
  return { habitat: habitat || null, phase: "calm", clock: 0, soaked: false, wet: 0,
    times: 0, last: null, offers: null };
}

// ------------------------------------------------------------- reading it

export function habitatOf(game) {
  return (game && game.landing && game.landing.habitat) || null;
}

export function onLand(game, id) {
  return habitatOf(game) === id;
}

// The seed of the land this colony stands on, rolled now if nothing has needed
// it yet (a first colony, before the Hunt opens).
export function landSeed(game) {
  if (!game.hunt) game.hunt = {};
  if (!game.hunt.land) game.hunt.land = newLandSeed();
  return game.hunt.land;
}

// The dice a chosen land's ground is rolled with, so what was said about it
// before the flight is what is there. Null on neutral land, which rolls freely.
export function groundRng(game, tier) {
  return habitatOf(game) ? offerRng(game.hunt.land, tier) : null;
}

export function offerRng(land, tier) {
  return landRng(land + "|ground|" + (tier || 0));
}

// ------------------------------------------------------------- the offers
//
// Rolled once and kept in the save, so closing the window or reloading the page
// never draws a better three.
export function landingOffers(game) {
  if (!game.landing) game.landing = blank();
  const kept = game.landing.offers;
  if (Array.isArray(kept) && kept.length === OFFERS) return kept;
  const ids = HABITATS.slice();
  while (ids.length > OFFERS) ids.splice(Math.floor(Math.random() * ids.length), 1);
  game.landing.offers = ids.map(rollOffer).filter(Boolean);
  return game.landing.offers;
}

// a seed whose own ground makes it this habitat; about one land in ten is a
// given kind, so this is a few dozen cheap looks
function rollOffer(habitat) {
  for (let i = 0; i < 2000; i++) {
    const land = newLandSeed();
    if (startRegion(land).id === habitat) return { habitat, land };
  }
  return null;
}

// She comes down. `offer` is one of landingOffers, or nothing for neutral land.
// `canClose` is whether this colony has an entrance to close at all.
export function landAt(game, offer, canClose) {
  const known = offer && HABITATS.indexOf(offer.habitat) >= 0 && offer.land;
  game.landing = blank(known ? offer.habitat : null);
  game.hunt.land = known ? offer.land : newLandSeed();
  if (onLand(game, "river")) {
    game.landing.clock = RIVER.first;
    // ants that live beside a river know how to stop the door
    if (canClose && game.dig) game.dig.research = true;
  }
  if (onLand(game, "farmland")) game.landing.clock = FARM.every;
  return game.landing;
}

// what a save holds, made safe; anything unreadable is neutral land
export function cleanLanding(data) {
  const out = blank();
  if (!data || typeof data !== "object") return out;
  if (HABITATS.indexOf(data.habitat) >= 0) out.habitat = data.habitat;
  if (["calm", "rising", "flood", "silt"].indexOf(data.phase) >= 0) out.phase = data.phase;
  for (const key of ["clock", "wet", "times"]) {
    if (Number.isFinite(data[key]) && data[key] >= 0) out[key] = data[key];
  }
  out.soaked = !!data.soaked;
  if (data.last && typeof data.last === "object") out.last = data.last;
  if (Array.isArray(data.offers) && data.offers.length === OFFERS &&
      data.offers.every(o => o && o.land && HABITATS.indexOf(o.habitat) >= 0)) out.offers = data.offers;
  return out;
}

// ------------------------------------------------------------- the river

export function landHatchMult(game) {
  return !onLand(game, "river") ? 1 : nestFlooded(game) ? 0 : RIVER.hatch;
}

// what is gathered outside, on top of whether the entrance is open
export function landSurfaceMult(game) {
  if (!onLand(game, "river")) return 1;
  const phase = game.landing.phase;
  return phase === "flood" ? 0 : phase === "silt" ? RIVER.bank : 1;
}

// the lower rooms are under water: nothing develops and nobody mines
export function nestFlooded(game) {
  return onLand(game, "river") && (game.landing.wet || 0) > 0;
}

// The colony as it would stand with the river in its bed, for anything priced or
// paid once from a rate: three minutes of flood or of rich bank would otherwise
// set the price of an hour's dig, or pay an answer twice over or not at all.
// Winter goes with it: without a season the colony stands in an ordinary month.
export function steadyLand(game) {
  const river = onLand(game, "river");
  const season = !!(game.winter && game.winter.phase === "winter");
  if (!river && !season) return game;
  const out = Object.assign({}, game);
  if (river) out.landing = Object.assign({}, game.landing, { phase: "calm", wet: 0 });
  if (season) out.winter = null;
  return out;
}

function soak(game, L, env) {
  L.soaked = true;
  L.wet = RIVER.wet;
  const eggs = Array.isArray(game.eggs) ? game.eggs : [];
  // the lowest and least developed go first, which is the back of the queue
  const lost = Math.floor(eggs.length * RIVER.brood);
  if (lost > 0) eggs.length -= lost;
  let drowned = 0;
  for (const id of env.workers || []) {
    const n = Math.floor((game.ants[id] || 0) * RIVER.ants);
    if (n > 0) { game.ants[id] -= n; drowned += n; }
  }
  const got = env.population * RIVER.haul * env.eggProtein;
  game.protein = (game.protein || 0) + got;
  if (game.stats) game.stats.proteinEarned = (game.stats.proteinEarned || 0) + got;
  L.last = { k: "soaked", n: lost, a: drowned, p: got };
  return L.last;
}

const NEXT = { calm: "rising", rising: "flood", flood: "silt", silt: "calm" };

function riverTick(game, L, dt, env, events) {
  // the founding eggs are all she has, so the water waits for the first workers
  if (!(game.emerged > 0)) return;
  if (L.wet > 0) L.wet = Math.max(0, L.wet - dt);
  // a river in its bed freezes there (winter.js); one already rising goes on
  if (env.frozen && L.phase === "calm") return;
  L.clock -= dt;
  let guard = 0;
  while (L.clock <= 0 && guard++ < 64) {
    // an entrance left open lets the water in, whenever in the flood it is open
    if (L.phase === "flood" && !L.soaked) {
      L.last = { k: "dry" };
      events.push(L.last);
    }
    L.phase = NEXT[L.phase] || "calm";
    L.clock += RIVER[L.phase];
    if (L.phase === "flood") { L.soaked = false; L.times++; }
    if (L.phase === "flood" && !env.closed) events.push(soak(game, L, env));
  }
  if (L.phase === "flood" && !L.soaked && !env.closed) events.push(soak(game, L, env));
}

// The snow comes down the river at the thaw: the next rise is this close.
export function meltWater(game, seconds) {
  const L = game.landing;
  if (onLand(game, "river") && L.phase === "calm") L.clock = Math.min(L.clock, seconds);
}

// ------------------------------------------------------------- the hills

const ROOM_KEYS = ["gallery", "brood", "royal", "workings", "garden", "guard", "scent", "aphids", "larder", "granary", "midden", "yard", "masons"];

// How many storeys the rock has space for, and how many are cut: a building
// takes one more with every third level (buildings.js). Infinity everywhere else.
export function roomSpaces(game) {
  if (!onLand(game, "hills")) return Infinity;
  const depth = reach(game);
  return HILLS.spaces + Math.floor(depth / HILLS.layersPerSpace);
}

// Among Herders (ways.js) the herds stand on open ground, so their barn needs no space
export function outOfRock(game, kind) {
  return game.way === "herd" && kind === "aphids";
}

export function roomsCut(game) {
  const d = game.dig || {};
  return ROOM_KEYS.reduce((n, k) => n + (outOfRock(game, k) || k === "gallery" && plantGrows(game) ? 0 : spacesTaken(d[k] || 0)), 0);
}

export function spacesFree(game) {
  return Math.max(0, roomSpaces(game) - roomsCut(game));
}

// the depth, in layers, that opens the next space
export function nextSpaceAt(game) {
  return (roomSpaces(game) - HILLS.spaces + 1) * HILLS.layersPerSpace;
}

export function landRoomCostMult(game) { return onLand(game, "hills") ? HILLS.cost : 1; }
export function landMineMult(game) { return onLand(game, "hills") ? HILLS.mine : 1; }
export function landDigSpeed(game) { return onLand(game, "hills") ? 1 / HILLS.work : 1; }
export function landFindMult(game, kind) {
  return onLand(game, "hills") && (kind === "relic" || kind === "chamber") ? HILLS.finds : 1;
}
// excavators cut rock too, at a share of a digger, so a line that cannot lay
// diggers still opens spaces
export function landExtraCrew(game) {
  return onLand(game, "hills") ? HILLS.excavator * ((game.ants && game.ants.excavator) || 0) : 0;
}

// ------------------------------------------------------------- the farmland

export function landGroundMult(game) {
  return onLand(game, "farmland") ? FARM.ground : 1;
}

// little comes out onto bare earth, so creatures arrive slowly
export function landSpawnMult(game) {
  return onLand(game, "farmland") ? FARM.spawn : 1;
}

// a fresh circle here has bosses at its margin and nobody else on it
export function bareField(game) {
  return onLand(game, "farmland");
}

// The plough. Everything on the Doorstep goes but the bosses, who live at the
// field's margin where it cannot turn. Guards walk home; a column caught out
// in the open loses a share of the fighters that went.
export function plough(game, fighters) {
  const h = game.hunt;
  const out = { k: "ploughed", held: 0, beasts: 0, lost: 0 };
  if (!h || !h.cells) return out;
  const marches = Array.isArray(h.marches) ? h.marches : [];
  const away = Math.min(1, marches.reduce((n, m) => n + (m.share || 0), 0));
  for (const id of fighters || []) {
    const fell = Math.floor((game.ants[id] || 0) * away * FARM.column);
    if (fell > 0) { game.ants[id] -= fell; out.lost += fell; }
  }
  h.marches = [];
  for (const c of h.cells) {
    if (c.boss && c.monster) continue;
    if (c.held && !c.monster) out.held++;
    if (c.monster) out.beasts++;
    c.monster = null;
    c.mod = null;
    c.base = false;
    c.held = false;
    c.guard = 0;
    delete c.name; delete c.wait; delete c.watch; delete c.second;
  }
  h.baseLeft = 0;
  h.baseCount = Math.max(1, h.baseCount || 0);
  return out;
}

function farmTick(game, L, dt, env, events) {
  // nobody ploughs frozen ground (winter.js)
  if (!game.hunt || !game.hunt.open || env.frozen) return;
  L.clock -= dt;
  let guard = 0;
  while (L.clock <= 0 && guard++ < 64) {
    L.clock += FARM.every;
    L.times++;
    L.last = plough(game, env.fighters);
    events.push(L.last);
  }
}

// ------------------------------------------------------------- the clock
//
// `env`: closed (nothing gets in at the entrance), frozen (it is winter), population, eggProtein (what
// one egg eats), workers (the caste ids that can drown) and fighters (the ones
// that march). Returns what happened,
// newest last; the caller recounts the brood and the garrisons if anything did.
export function landTick(game, dt, env) {
  const L = game.landing;
  const events = [];
  if (!L || !L.habitat || !(dt > 0)) return events;
  if (L.habitat === "river") riverTick(game, L, dt, env, events);
  else if (L.habitat === "farmland") farmTick(game, L, dt, env, events);
  return events;
}
