// Automatic flights: the colony hatches its own winged queens, up to a number the
// player sets, and flies when that many are ready. No queens, no flight.
//
// It does what a hand would, with the hand's own means (alates.js): it waits until
// the colony has the wanted size and room for the wanted number, begins the last
// brood if it was told to, raises what is missing, and flies. Everything costs
// what it costs by hand.
//
// It pays the jelly and the score of the flight and nothing else: it is not counted
// as a flight for Haplotype, a species or the flights achievement, and it opens no Danger. The
// first flight of a line is always the player's own, it flies only the nest being
// played, and never out of a trial.
//
// The orders are game.settings.wings, which no reset touches. The way of living
// and the Danger of the next colony are the ones picked for any flight
// (settings.next). Bought once with Brood Jelly, held in prestige.upgrades under
// an id of its own that is not one of the PRESTIGE_UPGRADES, so a lineage is
// complete without it. A new matriline takes it; the Repletes keep it (keepers.js).
//
// A leaf: game.js asks wingsNext() at the end of a tick and does what it says.
import { QUEENS, lastRoom, queenRoom } from "./alates.js";
import { kindInHand, tableOpen } from "./royaltable.js";

export const WINGS_ID = "prestige_15";
// exported so the balance sims can try other values; every number is Claude's
export const WINGS = {
  price: 40,                                   // Brood Jelly, once
  queens: 6,                                   // what the orders start with
  most: 30,
  sizes: [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000],   // times the size a flight needs
  size: 5,
  young: 600, fine: 2                          // away, a colony younger than this is run in steps this short
};
export const WINGS_LANDS = ["river", "hills", "farmland"];

export function blankWings() {
  return { on: false, queens: WINGS.queens, last: true, land: null, size: WINGS.size };
}

export function cleanWings(data) {
  const out = blankWings();
  if (!data || typeof data !== "object") return out;
  out.on = data.on === true;
  if (Number.isFinite(data.queens)) out.queens = Math.max(1, Math.min(WINGS.most, Math.floor(data.queens)));
  out.last = data.last !== false;
  if (WINGS_LANDS.includes(data.land)) out.land = data.land;
  if (WINGS.sizes.includes(data.size)) out.size = data.size;
  return out;
}

export function wingsOwned(game) {
  return !!(game.prestige && Array.isArray(game.prestige.upgrades) && game.prestige.upgrades.indexOf(WINGS_ID) >= 0);
}

// shown from the royal table on, and as long as it is owned
export function wingsOpen(game) {
  return wingsOwned(game) || tableOpen(game);
}

// Brood Jelly, and plain jelly after that
export function wingsPurse(game) {
  return kindInHand(game, "brood") + ((game.prestige && game.prestige.royalJelly) || 0);
}

const tidy = n => Math.round(n * 100) / 100;
export function buyWings(game) {
  if (wingsOwned(game) || !tableOpen(game) || !(wingsPurse(game) >= WINGS.price)) return false;
  const p = game.prestige, own = Math.min(WINGS.price, kindInHand(game, "brood"));
  p.kinds = Object.assign({}, p.kinds, { brood: tidy(kindInHand(game, "brood") - own) });
  p.royalJelly = tidy(Math.max(0, p.royalJelly - (WINGS.price - own)));
  p.upgrades = p.upgrades.concat([WINGS_ID]);
  return true;
}

// why it stands still, or null when it works
export function wingsHeld(game) {
  if (!game.settings.wings.on) return "off";
  if (game.challenge) return "trial";
  if (!((game.prestige && game.prestige.flightsTaken) > 0)) return "first";
  return null;
}

// The size at which the nest has room for `n`, with a last brood or without one.
// Nobody flies below the gate, so it is never less than that.
export function sizeFor(n, last, gate) {
  const room = last ? Math.ceil(n / QUEENS.last) : n;
  return gate * Math.pow(2, Math.max(0, room - QUEENS.room));
}

// What the orders ask for: the size the colony grows to before anything is raised.
// `most` is what this kind of ant can grow to: a size past it is taken for that.
export function wantedSize(order, gate, most = Infinity) {
  return Math.max(Math.min(order.size * gate, Math.max(gate, most)), sizeFor(order.queens, order.last, gate));
}

// What is to be done now. `v` is the colony: ants, gate, ready, growing, last (it
// is in its last brood), open (one can begin), most (what it can grow to). `do` is fly, begin, off, raise or
// nothing, and `raise` how many.
export function wingsNext(order, v) {
  const need = order.queens, room = v.last ? lastRoom(v.ants, v.gate) : queenRoom(v.ants, v.gate);
  const missing = need - v.ready - v.growing;
  if (v.ready >= need && v.ants >= v.gate && (v.last || v.ants >= Math.min(order.size * v.gate, v.most))) return { do: "fly" };
  if (v.last) {
    // attacks have made it too small for the number, and nothing is laid any more
    if (v.ants < v.gate || room < need) return { do: "off" };
    return missing > 0 ? { do: "raise", raise: missing } : { do: null };
  }
  if (v.ants < wantedSize(order, v.gate, v.most)) return { do: null };
  if (order.last && v.open) return { do: "begin" };
  return missing > 0 && room > v.ready + v.growing ? { do: "raise", raise: missing } : { do: null };
}

// Where they fly: the wanted land if a queen chose it, otherwise where most of
// them went. `places` is alates.js flightPlaces.
export function wingsPlace(order, places) {
  const wanted = places.find(p => p.offer.habitat === order.land);
  return (wanted || places.slice().sort((a, b) => b.queens - a.queens)[0] || {}).offer || null;
}
