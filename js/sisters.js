// The sisters: how many daughters a line may send out, which ant each of them is,
// what she brings to the nest being played, and the order she follows.
//
//   places   a place for a daughter with each of the tiers 7, 8, 9 and 10, and
//            two more from the great trial of tier 7 (SEVEN_PAYS)
//   kind     a daughter is founded as an ant the line has been, and lives like
//            her (lives.js, species.js). `seat.kind`, null while she is whatever
//            the line is now; a new matriline leaves every other nest the ant it was
//   brings   by her way of life (BRINGS), and one level of her own trait
//   order    `seat.order`: grow, food, guard or fly
//
// What they bring goes to the nest being played, and never into a trial. It is
// reckoned here once a second and kept on the line (kin.gift, kin.lent), where
// hunt.js and tree.js read it without knowing this file.
//
// Every number is a first pick by Claude, except what the levels of the trial are
// for: those are Teiton's (2 January 2027).

import { antById, givesOf, pathOf, tierOf } from "./tree.js";
import { GENERIC, currentSpecies } from "./species.js";
import { bestTrialLevel } from "./challenges.js";
import { nests } from "./supercolony.js";
import { population } from "./ants.js";

// exported so the balance sims can try other values
export const SISTERS = {
  from: 7, to: 10,        // the tiers that give a place each
  before: 5,              // the places of a save that had daughters before there were any
  send: 0.3,              // of what she gathers, under "food"
  most: 1,                // all of them together send no more than this much of what you gather
  stand: 0.25,            // strength her army adds at your gate
  eats: 0.3,              // ...and what of her food it eats there
  pays: 0.5,              // of what a flight by hand would, when she flies by herself
  wings: { queens: 6, last: true, land: null, size: 20 },  // how she flies (autoflight.js)
  young: 300, fine: 6     // away, after a flight of hers, in steps this short
};

// The great trial of tier 7 by level. The trial itself is not in the game yet: until
// one with this id is there nobody has a level of it.
export const SEVEN = "great7";
export const SEVEN_PAYS = [
  { place: 1, says: "One more daughter can walk out" },
  { fly: true, says: "Sisters can be told to fly by themselves" },
  { more: 0.25, says: "Everything sisters bring is a quarter more" },
  { more: 0.25, says: "Everything sisters bring is another quarter more" },
  { place: 1, says: "One more daughter can walk out, the last one" }
];
export const sevenLevel = game => Math.min(SEVEN_PAYS.length, bestTrialLevel(game, SEVEN));
const paid = (game, key) => SEVEN_PAYS.slice(0, sevenLevel(game)).reduce((n, l) => n + (Number(l[key]) || 0), 0);

// ------------------------------------------------------------- the places

// the highest tier any line of this supercolony has come to
export const tierReached = game => Math.max((game.kin && game.kin.tier) || 0, tierOf(currentSpecies(game)));

export function daughterPlaces(game) {
  const tier = Math.max(0, Math.min(SISTERS.to, tierReached(game)) - SISTERS.from + 1);
  return Math.max(game.kin && game.kin.before ? SISTERS.before : 0, tier && tier + paid(game, "place"));
}
export const daughtersLeft = game => Math.max(0, daughterPlaces(game) - nests(game).length);

// what gives the next place, or null when nothing does any more
export function nextPlace(game) {
  const tier = tierReached(game), level = sevenLevel(game);
  if (tier < SISTERS.to) return { tier: Math.max(SISTERS.from, tier + 1) };
  const at = SEVEN_PAYS.findIndex((l, i) => i >= level && l.place);
  return at < 0 ? null : { level: at + 1 };
}

// A tier once reached and an ant once been stay with the supercolony, whatever
// line comes after (kin.js keeps both, and no reset takes them).
export function noteLine(game) {
  const kin = game.kin, now = currentSpecies(game);
  if (!kin || now === GENERIC) return;
  if (tierOf(now) > kin.tier) kin.tier = tierOf(now);
  for (const id of pathOf(game)) if (!kin.been.includes(id)) kin.been.push(id);
}

// ------------------------------------------------------------- who she is

// every ant she can be, this line's first and the latest of each first
export function sisterKinds(game) {
  const path = pathOf(game), been = (game.kin && game.kin.been) || [];
  return path.concat().reverse().concat(been.filter(id => !path.includes(id)).reverse()).filter(antById);
}

// the ant of a nest, also of one seen from outside
export const kindOf = (game, nest) => (nest.seat && nest.seat.kind) || currentSpecies(game);

const STRONG = ["strength", 0.25], FOOD = ["food", 0.14], ROOM = ["cap", 0.12];
export const BRINGS = { root: ["strength", 0.15], lone: STRONG, pack: ["protein", 0.5], trail: FOOD, keeper: FOOD,
  elem: ["brood", 0.15], rooted: ROOM, amber: ROOM, joined: ROOM, unburied: STRONG };

export function bringsOf(kind) {
  const a = antById(kind);
  return a ? { kind: BRINGS[a.branch][0], most: BRINGS[a.branch][1], group: a.branch, trait: givesOf(kind)[0][0] } : null;
}

// ------------------------------------------------------------- her order

export const SISTER_ORDERS = ["grow", "food", "guard", "fly"];
export const orderOpen = (game, order) => SISTER_ORDERS.includes(order) && (order !== "fly" || paid(game, "fly") > 0);
export function orderOf(game, nest) {
  const order = nest.seat && nest.seat.order;
  return order && orderOpen(game, order) ? order : "grow";
}

// what a save holds of both, made safe
export function cleanSister(seat) {
  if (!seat) return;
  if (!antById(seat.kind) && seat.kind !== GENERIC) seat.kind = null;
  if (!SISTER_ORDERS.includes(seat.order)) delete seat.order;
}

// ------------------------------------------------------------- what they bring

// Each sister with what she brings now. A larger one brings more, up to the size
// of the nest being played, and of two with one way of life the smaller brings
// half, a third one a third.
export function sisterReport(game) {
  const mine = Math.max(1, population(game)), more = 1 + paid(game, "more"), seen = {};
  const out = nests(game).map((nest, index) => {
    const kind = kindOf(game, nest), ants = population(nest), b = bringsOf(kind);
    return { nest, index, kind, ants, order: orderOf(game, nest), brings: b, share: 0, nth: 0,
      size: Math.min(1, Math.sqrt(ants / mine)) };
  });
  for (const s of out.slice().sort((a, b) => b.ants - a.ants)) {
    if (!s.brings || !s.ants) continue;
    s.nth = seen[s.brings.group] = (seen[s.brings.group] || 0) + 1;
    s.share = s.brings.most * more * s.size / s.nth;
  }
  return out;
}

export function noteSisters(game) {
  const kin = game.kin;
  if (!kin) return;
  kin.gift = kin.lent = null;
  kin.senders = 0;
  if (!nests(game).length || !game.seat) return;
  const gift = { no: game.seat.no }, levels = {};
  for (const s of sisterReport(game)) {
    if (s.order === "guard") gift.strength = (gift.strength || 0) + SISTERS.stand * s.size;
    if (s.order === "food") kin.senders++;
    if (!s.share) continue;
    gift[s.brings.kind] = (gift[s.brings.kind] || 0) + s.share;
    levels[s.brings.trait] = (levels[s.brings.trait] || 0) + 1;
  }
  kin.gift = gift;
  kin.lent = { no: gift.no, levels };
}
