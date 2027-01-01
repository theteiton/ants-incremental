// The winged queens.
//
// A nuptial flight needs somebody to fly. From half the flight's size on, the
// colony can raise winged queens: a larva fed far past what a worker gets. Each
// takes a share of the brood room and eats protein while she grows, and when
// she has her wings she picks one of the three landing places (landing.js).
//
//   the first two   never pick the same place, so two queens are a choice
//   every one after either finds a new place or joins a sister
//
// Queens that come down together found together. Each brings her own reserves,
// wings and founding four, lays, and tends her own first brood, so the next
// colony starts faster. When that founding generation is grown only one queen is left,
// which is what happens in real founding groups, and from then on the nest is
// like any other. So the queens cost time in this colony and give it back in
// the next, and nothing they bring piles up from flight to flight.
//
// The last brood is how a colony ends itself: the player stops the laying, what
// is left of the brood hatches, food stays in the store, and the nest has room
// for twice as many winged queens. Where protein is short they eat food, and
// those past the ordinary room live on food alone: the first eats QUEENS.meal
// seconds of what the colony earns, each one after twice the last, and she grows
// as she is fed. So the food of these minutes goes into queens or into the
// store, and the player says which. Called off, the queens past the ordinary
// room are lost.
//
// Per nest, in the save as game.alates. A leaf: it imports only landing.js,
// traits.js and terrain.js, because ants.js reads it.

import { trait } from "./traits.js";
import { landingOffers } from "./landing.js";
import { landRng } from "./terrain.js";

// exported so the balance sims can try other values
export const QUEENS = {
  from: 0.5,       // share of the flight's gate at which raising opens
  room: 3,         // how many the nest can keep, plus one each time it doubles past the gate
  time: 240,       // seconds of brood time each; hatch bonuses shorten it like any egg's
  protein: 20,     // what each of the first `room` eats; every one after costs twice the last
  share: 0.1,      // brood room each takes while she grows
  unfed: 0.25,     // how fast she grows on no protein at all
  last: 2,         // times the room there is in the last brood
  meal: 40,        // seconds of the colony's food the first queen past the ordinary room eats,
                   // each one after twice the last
  slowest: 600     // seconds one of those takes on no food at all
};

function blank() {
  return { ready: [], growing: [], founders: 1, last: 0 };
}

function state(game) {
  if (!game.alates) game.alates = blank();
  return game.alates;
}

// ------------------------------------------------------------- reading it

export function queensReady(game) {
  return (game.alates && game.alates.ready.length) || 0;
}

export function queensGrowing(game) {
  return (game.alates && game.alates.growing.length) || 0;
}

// queens past the first three, each worth one more species point at a flight.
// Those only the last brood has room for bring none: `room` is the ordinary one.
export function extraQueens(game, room) {
  const n = queensReady(game);
  return Math.max(0, (lastBroodOn(game) ? Math.min(n, room) : n) - QUEENS.room);
}

export function lastBroodOn(game) {
  return !!(game.alates && game.alates.last > 0);
}

// what the last brood has room for, ready and growing together
export function lastRoom(pop, gate) {
  return queenRoom(pop, gate) * QUEENS.last;
}

export function queensFrom(gate) {
  return Math.round(gate * QUEENS.from);
}

// how many this nest can keep, ready and growing together
export function queenRoom(pop, gate) {
  if (!(pop >= queensFrom(gate))) return 0;
  return QUEENS.room + Math.max(0, Math.floor(Math.log2(pop / gate) + 1e-9));
}

// the size at which there is room for one more
export function nextQueenAt(pop, gate) {
  const room = queenRoom(pop, gate);
  return room ? gate * Math.pow(2, room - QUEENS.room + 1) : queensFrom(gate);
}

// what the nth queen of this flight eats, counted from 0
export function queenProtein(n) {
  return QUEENS.protein * Math.pow(2, Math.max(0, n - QUEENS.room + 1));
}

// what the nth queen past the ordinary room eats, counted from 0, in seconds of food
export function lastMeal(n) {
  return QUEENS.meal * Math.pow(2, n);
}

export function nextQueenProtein(game) {
  return queenProtein(queensReady(game) + queensGrowing(game)) * (1 - trait(game, "anydaughter"));
}

// What growing queens leave of the brood room. In the last brood nothing new is
// laid, so they lie where the workers' brood has already hatched.
export function queenBroodMult(game) {
  const n = lastBroodOn(game) ? 0 : queensGrowing(game);
  return n ? Math.pow(1 - QUEENS.share, n) : 1;
}

// How many queens founded this nest and are still in it. One, except while the
// founding generation of a shared landing is growing up.
export function foundingQueens(game) {
  return (game.alates && game.alates.founders) || 1;
}

// The places the ready queens picked: each offer with how many flew there, and
// only the ones somebody flew to.
export function flightPlaces(game) {
  const ready = (game.alates && game.alates.ready) || [];
  if (!ready.length) return [];
  return landingOffers(game).map(offer =>
    ({ offer, queens: ready.filter(id => id === offer.habitat).length })).filter(p => p.queens > 0);
}

export function queensAt(game, offer) {
  return offer ? ((game.alates && game.alates.ready) || []).filter(id => id === offer.habitat).length : 0;
}

// ------------------------------------------------------------ raising them

// `earns` is the colony's best steady food rate, which those of the last brood
// are measured in.
export function raiseQueens(game, count, pop, gate, earns) {
  const usual = queenRoom(pop, gate);
  const room = (lastBroodOn(game) ? lastRoom(pop, gate) : usual) - queensReady(game) - queensGrowing(game);
  const n = Math.min(Math.floor(count), room);
  if (!(n > 0)) return 0;
  const a = state(game);
  for (let i = 0; i < n; i++) {
    const past = queensReady(game) + queensGrowing(game) - usual;
    a.growing.push(past < 0 ? { p: 0, need: nextQueenProtein(game) }
      : { p: 0, need: Math.max(1, lastMeal(past) * (earns || 0)), food: true });
  }
  // the places are rolled now and kept, so no reload draws better ones
  landingOffers(game);
  return n;
}

// Where the nth queen goes. Read from the lands themselves and not from the
// shared dice, so a reload cannot send her somewhere else.
function choosePlace(game) {
  const offers = landingOffers(game);
  const ready = game.alates.ready;
  const open = ready.length === 1 ? offers.filter(o => o.habitat !== ready[0]) : offers;
  const from = open.length ? open : offers;
  const rng = landRng(offers.map(o => o.land).join("|") + "|queen|" + ready.length);
  return from[Math.min(from.length - 1, Math.floor(rng() * from.length))].habitat;
}

// `rate` is how fast brood develops here. Queens eat before the workers' brood
// does. In the last brood what protein is short of is paid in food, at `price`
// food for one protein, and `spare` is what those past the ordinary room may eat of
// the store. Returns the places of any that got their wings, newest last.
export function alatesTick(game, dt, rate, price, spare) {
  const a = game.alates;
  const out = [];
  const last = lastBroodOn(game);
  if (last && dt > 0) a.last += dt;
  if (!a || !a.growing.length || !(dt > 0) || !(rate > 0)) return out;
  rate *= 1 + trait(game, "anydaughter");
  for (const q of a.growing) {
    // never billed past the end, or a long step while away would eat for hours
    const step = Math.min(rate * dt, QUEENS.time - q.p);
    if (q.food) {
      const ate = Math.max(0, Math.min(spare || 0, game.food || 0, q.need * step / QUEENS.time));
      game.food -= ate;
      spare -= ate;
      q.p += Math.max(QUEENS.time * ate / q.need, Math.min(step, QUEENS.time * dt / QUEENS.slowest));
      continue;
    }
    const want = q.need * step / QUEENS.time;
    const ate = Math.min(game.protein || 0, want);
    if (ate > 0) game.protein -= ate;
    let fed = want > 0 ? ate / want : 1;
    if (last && fed < 1 && price > 0) {
      const paid = Math.min(game.food || 0, (want - ate) * price);
      if (paid > 0) { game.food -= paid; fed += paid / price / want; }
    }
    q.p += rate * dt * (QUEENS.unfed + (1 - QUEENS.unfed) * fed);
  }
  a.growing = a.growing.filter(q => {
    if (q.p < QUEENS.time - 1e-6) return true;
    const place = choosePlace(game);
    a.ready.push(place);
    out.push(place);
    return false;
  });
  return out;
}

// ------------------------------------------------------------ the last brood

export function beginLast(game) {
  const a = state(game);
  if (!(a.last > 0)) a.last = 1e-3;
}

// Takes `n` queens away, one with wings first and otherwise the one furthest on.
// Returns how many of each went.
export function loseQueens(game, n) {
  const a = game.alates, out = { ready: 0, growing: 0 };
  while (a && n-- > 0) {
    if (a.ready.length) { a.ready.pop(); out.ready++; }
    else if (a.growing.length) {
      a.growing.sort((x, y) => x.p - y.p).pop();
      out.growing++;
    }
  }
  return out;
}

// Called off: the nest goes back to its ordinary room, and those it has none for
// are gone, the ones still growing first. Returns how many.
export function endLast(game, pop, gate) {
  if (!lastBroodOn(game)) return 0;
  const a = game.alates, room = Math.max(queenRoom(pop, gate), 0);
  const gone = Math.max(0, a.ready.length + a.growing.length - room);
  a.last = 0;
  a.growing.sort((x, y) => y.p - x.p);
  a.growing.length = Math.max(0, a.growing.length - gone);
  a.ready.length = Math.min(a.ready.length, room);
  return gone;
}

// She comes down, with every sister who picked the same place.
export function foundTogether(game, queens) {
  game.alates = blank();
  game.alates.founders = Math.max(1, Math.floor(queens) || 1);
}

// Called once the founding generation is grown. Returns how many there were if
// that was more than one, so the caller can write it down.
export function settleFounders(game) {
  const n = foundingQueens(game);
  if (n > 1) game.alates.founders = 1;
  return n > 1 ? n : 0;
}

// what a save holds, made safe; anything unreadable is a nest with no queens
export function cleanAlates(data) {
  const out = blank();
  if (!data || typeof data !== "object") return out;
  if (Array.isArray(data.ready)) out.ready = data.ready.filter(id => typeof id === "string").slice(0, 64);
  if (Array.isArray(data.growing)) {
    out.growing = data.growing.filter(q => q && Number.isFinite(q.p) && q.p >= 0 && Number.isFinite(q.need) && q.need >= 0)
      .slice(0, 64).map(q => (q.food ? { p: q.p, need: q.need, food: true } : { p: q.p, need: q.need }));
  }
  if (Number.isFinite(data.last) && data.last > 0) out.last = data.last;
  if (Number.isFinite(data.founders) && data.founders >= 1) out.founders = Math.min(64, Math.floor(data.founders));
  return out;
}
