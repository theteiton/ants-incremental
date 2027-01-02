// The way of living: which ONE way of getting food a colony stands on, picked at
// the landing for that colony alone (game.way, per nest). null gathers as every
// colony did before there were ways.
//
// A way is a rule of its own and not a better rate. Tested as plain rates all of
// them ended close together and were played the same way.
//
//   gather  what is brought in from outside, more with every region held round
//           the nest. Nothing with the entrance shut
//   mine    the mine: more places, and every layer pays. When nothing can be gathered outside the workers go down too
//   hunt    soldiers bring prey home, more the more fights have been won lately.
//           They cost a fraction of what they do elsewhere
//   herd    honeydew: every region held is pasture for more aphids, and a herd
//           gives nothing unless a soldier watches it
//
// Every other source pays WAY.other. The founders, the wings, protein, spoils and
// the winter store are no part of it.
//
// Every figure is asked for here and used in one place: outside and prey in
// ants.js foodPerSecond, the mine and the aphids in dig.js, the root hall in
// forks.js, the price of a soldier in ants.js eggCurve, the shares in game.js
// managedCaste.
import { boost } from "./boosts.js";
import { anAnt, capital } from "./words.js";
import { tableMult } from "./royaltable.js";
import { nomadic, dulosis, gardenActive } from "./matriline.js";
import { dangerRule } from "./danger.js";
import { currentSpecies, nestAnt, speciesRatios } from "./species.js";
import { otherFood, roadCarries } from "./challenges.js";
import { lifeFor, lifeShares, lifeWay, livesByFights, packFigure, picksWay } from "./lives.js";

// exported so the balance sims can try other values; every number is Claude's
export const WAY = {
  other: 0.5,
  gather: { out: 1.1, region: 0.025 },
  mine: { rate: 1.4, layer: 0.002, deep: 40, places: 2, worker: 0.5 },
  hunt: { each: 1, egg: 0.06, rest: 0.4, kill: 0.1, most: 6, half: 300, from: 16, columns: 1, push: 0.5 },
  herd: { milk: 0.71, places: 2, price: 0.2, region: 0.1, watch: 2, alone: 30, from: 16 }
};

export const WAYS = [
  { id: "gather", name: "Gatherers", ratios: { forager: 0, excavator: 3, digger: 12, nurse: 5, soldier: 5, scout: 0, herder: 1, gardener: 2 } },
  { id: "mine", name: "Miners", ratios: { forager: 0, excavator: 3, digger: 40, nurse: 5, soldier: 5, scout: 0, herder: 1, gardener: 2 } },
  { id: "hunt", name: "Hunters", ratios: { forager: 0, excavator: 3, digger: 10, nurse: 5, soldier: 20, scout: 0, herder: 1, gardener: 2 } },
  { id: "herd", name: "Herders", ratios: { forager: 0, excavator: 3, digger: 10, nurse: 5, soldier: 10, scout: 0, herder: 20, gardener: 2 } }
];

const INDEX = {};
for (const w of WAYS) INDEX[w.id] = w;

export function wayById(id) {
  return INDEX[id] || null;
}

export function wayOf(game) {
  return game.way || null;
}

export function cleanWay(id) {
  return INDEX[id] ? id : null;
}

// ------------------------------------------------------------- the choice

// from the second flight of the line on, through every reset
export function waysOpen(game) {
  return ((game.stats && game.stats.flightsEver) || 0) > 0;
}

// Why this line cannot live so, or null.
export function wayBarred(game, id) {
  const ant = nestAnt(game), next = lifeFor(ant);
  if (next && !picksWay({ life: next }) && lifeWay({ life: next }) !== id) return capital(anAnt(ant)) + " lives one way only, and it is not this one.";
  if (nomadic(game) && (id === "mine" || id === "herd")) return capital(anAnt("eciton")) + " has no nest, so she has no mine and no barn.";
  if (dulosis(game) && (id === "mine" || id === "herd")) return "A Slave-Maker lays only soldiers, who neither dig nor milk.";
  if (gardenActive(game) && id !== "gather") return capital(anAnt("atta")) + " lives on her fungus, and it grows on nothing but leaves from outside.";
  return null;
}

// A queen has landed: `id` is what was picked for her colony. What the picked
// way cannot be for this line is no way at all.
export function beginWay(game, id) {
  const way = lifeWay(game) || (picksWay(game) ? cleanWay(id) : null);
  game.way = way && !wayBarred(game, way) ? way : null;
  game.kills = 0;
  // she came down with an aphid in her jaws
  if (game.way === "herd" && game.dig) game.dig.aphids = 1;
}

// ------------------------------------------------------------- the shares
//
// Standing Orders lay to these while the colony lives so. The player's own shares
// (settings.ratios) are for a colony without a way and are never touched; what is
// changed during a run is kept for the next colony of the same way.
export function wayShares(game, id) {
  const kept = game.settings.wayShares && game.settings.wayShares[id];
  return kept || Object.assign({}, INDEX[id].ratios, gardenActive(game) ? { nurse: 15 } : null);
}

export function casteShares(game) {
  const hers = lifeShares(game);
  if (hers) return (game.settings.lifeShares && game.settings.lifeShares[game.life.g]) || hers;
  const her = otherAnt(game), set = game.settings;
  if (her && set.sisterShares && set.sisterShares[her]) return set.sisterShares[her];
  if (her && speciesRatios(her)) return speciesRatios(her);
  return (game.way ? wayShares(game, game.way) : her && speciesRatios(currentSpecies(game)) ? USUAL : set.ratios) || {};
}
// A sister of another kind (sisters.js) lays to shares of her own, and what the
// player changes in her nest is kept for her kind.
const otherAnt = game => nestAnt(game) === currentSpecies(game) ? null : nestAnt(game);
const USUAL = { forager: 0, excavator: 3, digger: 15, nurse: 5, soldier: 8, herder: 3, gardener: 2 };

export function setCasteShares(game, shares) {
  if (lifeShares(game)) game.settings.lifeShares = Object.assign({}, game.settings.lifeShares, { [game.life.g]: shares });
  else if (otherAnt(game)) game.settings.sisterShares = Object.assign({}, game.settings.sisterShares, { [otherAnt(game)]: shares });
  else if (game.way) game.settings.wayShares = Object.assign({}, game.settings.wayShares, { [game.way]: shares });
  else game.settings.ratios = shares;
}

export function cleanWayShares(data) {
  const out = {};
  for (const w of WAYS) if (data && data[w.id] && typeof data[w.id] === "object") out[w.id] = Object.assign({}, data[w.id]);
  return out;
}

// ------------------------------------------------------------- the rules

// regions of the nest's own map that are held now and give anything (danger.js "poor")
export function regionsHeld(game) {
  if (dangerRule(game, "poor")) return 0;
  const cells = game.hunt && game.hunt.cells;
  let n = 0;
  if (cells) for (const c of cells) if (c.held && !c.monster) n++;
  return n;
}

// every source but the one she lives on; a trial about one source sets its own share
const other = game => otherFood(game) ?? WAY.other;

// What a forager outside is worth. Gatherers know every trail by heart: what
// makes a rally better counts for them all the time (in a rally it is counted
// already, ants.js rallyMultiplier), and Broad Shoulders carry more home.
export function outsidePay(game) {
  if (!game.way) return roadCarries(game);
  if (game.way !== "gather") return other(game);
  return (WAY.gather.out + WAY.gather.region * regionsHeld(game)) *
    (game.rallyTime > 0 ? 1 : boost(game, "rally")) * tableMult(game, "dig");
}

// what an ant in the mine is worth, on top of what the depth pays anyone
export function minePay(game) {
  const left = otherFood(game) ?? 1;
  if (!game.way) return left;
  if (game.way !== "mine") return other(game);
  return WAY.mine.rate + WAY.mine.layer * Math.min(WAY.mine.deep, (game.dig && game.dig.depth) || 0);
}

export function minePlacesMult(game) {
  return game.way === "mine" ? WAY.mine.places : 1;
}

// a forager shut in below, as a share of a digger
export function shutInWorker(game, usual) {
  return game.way === "mine" ? WAY.mine.worker : usual;
}

// honeydew, and the root hall's as well
export function herdPay(game) {
  if (!game.way) return otherFood(game) ?? 1;
  return game.way === "herd" ? WAY.herd.milk : other(game);
}

// How many times the places of the barn there are herds. Every region held is
// pasture, but only as good as the season and the way out to it: `out` is what
// everything from outside is worth now (dig.js surfaceMult), nothing with the
// entrance shut.
export function pasture(game, out) {
  return game.way === "herd" ? WAY.herd.places * (1 + WAY.herd.region * regionsHeld(game) * Math.min(1, out)) : 1;
}

// what is left of the price of the building a way lives on
export function wayRoomPrice(game, kind) {
  return game.way === "herd" && kind === "aphids" ? WAY.herd.price : 1;
}

export function herdsWatched(game, soldiers) {
  return game.way === "herd" ? WAY.herd.alone + WAY.herd.watch * soldiers : Infinity;
}

// Prey: a soldier out brings this many foragers' worth. Fights won lately mean
// tracks, carcasses and beaten neighbours; each fades by half in WAY.hunt.half.
// `bonus` is what makes hunting for protein richer (raids.js huntBonus): it
// counts here by its square root, as it runs to hundreds in an old line.
export function preyPay(game, bonus) {
  return game.way === "hunt" ? WAY.hunt.each * Math.sqrt(bonus) * preyLeft(game) * tableMult(game, "fight") : 0;
}

// the share of the full worth that the fights won lately leave
export function preyLeft(game) {
  return WAY.hunt.rest + WAY.hunt.kill * Math.min(WAY.hunt.most, game.kills || 0);
}

// one more column on the road, and pushes into the Territory twice as often
export function moreColumns(game) {
  return game.way === "hunt" ? WAY.hunt.columns : 0;
}

export function pushWait(game) {
  return game.way === "hunt" ? WAY.hunt.push : packFigure(game, "push");
}

export function killMade(game) {
  if (game.way === "hunt" || livesByFights(game)) game.kills = (game.kills || 0) + 1;
}

export function waysTick(game, dt) {
  if (game.kills > 0) game.kills *= Math.pow(0.5, dt / WAY.hunt.half);
}

export function cleanKills(n) {
  return Number.isFinite(n) && n > 0 ? n : 0;
}

// The price of a soldier among Hunters, as the share of the usual one. A Slave-Maker
// already pays a forager's price for hers.
export function soldierPrice(game) {
  return game.way === "hunt" && !dulosis(game) ? WAY.hunt.egg : 1;
}

// the caste a way lives on can be laid from its first days
export function wayUnlock(game, casteId, usual) {
  if (game.way === "hunt" && casteId === "soldier") return Math.min(usual, WAY.hunt.from);
  if (game.way === "herd" && casteId === "herder") return Math.min(usual, WAY.herd.from);
  return usual;
}
