// Layer 3 -- the Supercolony.
//
// Layers 1 and 2 are the same machine twice: reset the colony, earn a scalar
// currency proportional to how far you got, spend it on a tree of permanent
// multipliers, own the tree outright, move on. This one breaks all four of
// those on purpose.
//
//   it adds       a nest is ADDED to the line and they all keep running; no reset
//                 of a layer below ends one that is not being played
//   its own end   only the crossing ends the nests, with both layers below, and
//                 pays in kin scent (kin.js)
//   no tree       a daughter inherits three of her raiser's traits and no more
//   no completion the set can never be filled, because taking one leaves another
//
// Real, as usual: Linepithema humile holds a supercolony along roughly 6,000km
// of Mediterranean coast, thousands of nests with no aggression between them,
// and they BUD rather than fly -- a daughter walks out with workers and brood
// instead of mating in the air.
//
// This file imports nothing. `ants.js` and `matriline.js` both need to read what
// a nest's traits are worth, and neither can import a module that imports them
// back -- the same rule `species.js` and `instincts.js` follow.

// Ground is what a nest is founded on, so the supercolony cannot outgrow the
// map: a daughter needs a held cell, and held cells need Guards to keep them.
// That is the cap, and it is one the player earns rather than a constant.
export const SUPER_SPECIES_NEEDED = 2;

// Three, and it is the load-bearing rule of the whole layer. If a daughter
// inherited everything, generation N would be at least as strong as N-1 by
// construction and the line would run away -- which is exactly what happened to
// Polyergus at CAPTURE_DIGGER_CAP 4 and to veterancy before it was capped at
// Major. A fixed three means a line DRIFTS rather than accumulates.
export const INHERIT_WIDTH = 3;

// What a nest can earn by being played, and what holding it is worth. Every one
// is scoped: none of them multiplies all food, which is the hardest rule in
// this game and the one a combination system will try hardest to break.
//
// `count` is read for this nest alone (see the seat, below), so a daughter holds
// what she was sent with and what she has done herself, never what the line did.
export const TRAITS = [
  { id: "tr_forage", name: "Worn Trails", kind: "food", mult: 1.25,
    desc: "The routes out of this nest are trodden into the ground. Foragers here work a quarter harder.",
    earn: "raise 2,000 ants in this nest", count: peak, need: 2000 },

  { id: "tr_deep", name: "Deep Galleries", kind: "cap", mult: 1.35,
    desc: "Chambers cut further down than the diggers here have any right to reach. Room for a third more.",
    earn: "raise 400 ants in this nest", count: peak, need: 400 },

  { id: "tr_warm", name: "Warm Chambers", kind: "brood", add: 3,
    desc: "The nursery here never cools. Three more eggs develop at once.",
    earn: "hatch 3,000 eggs in this nest", count: g => deed(g, "eggsHatched"), need: 3000 },

  { id: "tr_hard", name: "Hardened Gate", kind: "combat", mult: 1.4,
    desc: "This nest has been broken into before and does not intend to be again. Everything here fights harder.",
    earn: "win 40 raids from this nest", count: g => deed(g, "raidsWonTotal"), need: 40 },

  { id: "tr_thrift", name: "Thrifty Brood", kind: "egg", mult: 0.85,
    desc: "The nurses here waste nothing. An egg costs less to lay.",
    earn: "destroy no eggs and raise 1,000 ants", count: peak, need: 1000,
    clean: g => deed(g, "eggsCancelled") === 0 },

  { id: "tr_ground", name: "Broad Holding", kind: "food", mult: 1.2,
    desc: "This nest has taken and kept more ground than it needs. The trails run further out.",
    earn: "hold 15 regions at once", count: g => heldPeak(g), need: 15 },

  { id: "tr_veteran", name: "Standing Army", kind: "combat", mult: 1.3,
    desc: "A garrison that has never been relieved. Soldiers raised here are worth more.",
    earn: "train 200 soldiers into a higher grade", count: g => deed(g, "trained"), need: 200 },

  { id: "tr_patient", name: "Unhurried Line", kind: "brood", add: 2,
    desc: "Nothing here was ever rushed. Two more eggs develop at once.",
    earn: "exile no ants and hatch 1,000 eggs", count: g => deed(g, "eggsHatched"), need: 1000,
    clean: g => deed(g, "exiled") === 0 }
];

// ---------------------------------------------------------------- the seat
//
// The lifetime counters (eggs hatched, raids won and the rest) belong to the
// line, so reading them for one nest gave every daughter all of her mother's
// traits the moment she was founded, and what was sent with her changed nothing.
// A nest in a supercolony carries a seat instead: her number, the ground she
// lives on, and her own share of those counters.
//
//   own    what this nest had done when it last left focus
//   since  the line's counters when it came back into focus
//
// so while she is in play her figure is own + (line now - since). A colony with
// no daughters has no seat and reads the line's counters exactly as before.
const COUNTED = ["eggsHatched", "raidsWonTotal", "eggsCancelled", "trained", "exiled"];

function lineTotals(g) {
  const totals = {};
  for (const key of COUNTED) totals[key] = (g.stats && g.stats[key]) || 0;
  return totals;
}

function deed(g, key) {
  const line = (g.stats && g.stats[key]) || 0;
  if (!g.seat) return line;
  // a nest out of focus is a snapshot and carries no stats of its own
  return (g.seat.own[key] || 0) + (g.stats ? line - (g.seat.since[key] || 0) : 0);
}

function peak(g) {
  // a daughter counts what she has raised, not the ants she walked out with
  return Math.max((g.seat ? g.seat.pop : g.peakPopulation) || 0,
    ((g.run && g.run.peakPopulation) || 0) - ((g.seat && g.seat.sent) || 0));
}

// A nest that stands through a new matriline keeps every ant, but the old line
// raised them, so the new one is paid only for those raised in it since.
// game.js starts the count and adds to it; a colony founded in the line that
// flies it has none, and all its ants count.
export function lineAnts(g, pop) {
  return g.since ? Math.min(pop, g.since.ants) : pop;
}

export function raisedHere(g) {
  return peak(g);
}

function heldNow(g) {
  let n = 0;
  if (g.hunt && g.hunt.cells) for (const c of g.hunt.cells) if (c.held && !c.monster) n++;
  return n;
}

function heldPeak(g) {
  return g.seat ? Math.max(g.seat.held || 0, heldNow(g)) : (g.stats && g.stats.peakHeld) || 0;
}

// The first nest's seat keeps everything the line did before it had daughters.
export function firstSeat(g) {
  return { no: 1, area: null, ring: 0, pop: peak(g), held: heldPeak(g),
    own: lineTotals(g), since: lineTotals(g) };
}

export function daughterSeat(no, area, ring, sent) {
  return { no, area: area || null, ring: ring || 0, sent: sent || 0, pop: 0, held: 0, own: {}, since: {} };
}

export function nextSeatNumber(game) {
  let top = 1;
  for (const n of [game].concat(nests(game))) top = Math.max(top, (n.seat && n.seat.no) || 1);
  return top + 1;
}

// Called as a nest leaves focus, and again as one comes back into it.
export function settleSeat(g) {
  const seat = g.seat;
  if (!seat) return;
  for (const key of COUNTED) seat.own[key] = deed(g, key);
  seat.since = lineTotals(g);
  seat.held = heldPeak(g);
}

// The colony in this nest ends and another is founded in it. The nest is the
// supercolony's, so what she has raised, held and done stays hers.
export function restSeat(g) {
  if (!g.seat) return;
  const raised = peak(g);
  settleSeat(g);
  g.seat.pop = raised;
  g.seat.sent = 0;
}

export function openSeat(g) {
  if (g.seat) g.seat.since = lineTotals(g);
}

// A supercolony saved before seats. The nest sent with no traits is taken for
// the first one, and each daughter gets the ground her marker still stands on.
export function seatOldNests(game) {
  const list = nests(game);
  const all = [game].concat(list);
  if (!list.length || all.every(n => n.seat)) return;
  const first = all.find(n => !(n.traits && n.traits.length)) || game;
  const ground = new Map();
  list.forEach((nest, i) => {
    for (const n of all) {
      const cell = n.hunt && n.hunt.cells && n.hunt.cells[nest.cell];
      if (cell && cell.nest === i + 1) ground.set(nest === first ? game : nest, cell);
    }
  });
  let no = 2;
  for (const n of all) {
    if (n === first) {
      n.seat = firstSeat(game);
    } else {
      const cell = ground.get(n) || {};
      n.seat = daughterSeat(no++, cell.area, cell.ring);
      n.seat.own.raidsWonTotal = n.raidsWon || 0;
      if (cell.nest) cell.nest = n.seat.no;
    }
  }
  openSeat(game);
}

const INDEX = {};
for (const t of TRAITS) INDEX[t.id] = t;

export function traitById(id) {
  return INDEX[id] || null;
}

// Which traits this nest has actually earned by being played. Derived from the
// colony rather than stored, so nothing can go stale and no migration is needed.
export function traitEarned(game, trait) {
  return trait.count(game) >= trait.need && (!trait.clean || trait.clean(game));
}

export function earnedTraits(game) {
  return TRAITS.filter(t => traitEarned(game, t)).map(t => t.id);
}

// ...and which it holds: what it was founded with plus what it has since earned.
// A nest keeps what it earns; only what it PASSES ON is limited.
export function nestTraits(game) {
  const born = Array.isArray(game.traits) ? game.traits : [];
  const earned = earnedTraits(game);
  const all = born.slice();
  for (const id of earned) if (all.indexOf(id) < 0) all.push(id);
  return all;
}

export function hasTrait(game, id) {
  return nestTraits(game).indexOf(id) >= 0;
}

// What the traits a nest holds are worth, by kind. Scoped, and read by the same
// functions every other modifier goes through.
export function traitMult(game, kind) {
  let total = 1;
  for (const id of nestTraits(game)) {
    const t = INDEX[id];
    if (t && t.kind === kind && t.mult !== undefined) total *= t.mult;
  }
  return total;
}

export function traitAdd(game, kind) {
  let total = 0;
  for (const id of nestTraits(game)) {
    const t = INDEX[id];
    if (t && t.kind === kind && t.add !== undefined) total += t.add;
  }
  return total;
}

export function traitFood(game) { return traitMult(game, "food"); }
export function traitCap(game) { return traitMult(game, "cap"); }
// Only inside a supercolony: a lone colony earns these too, and paying it for
// them would change every fight in the game before the layer is even open.
export function traitCombat(game) { return game.seat ? traitMult(game, "combat") : 1; }
export function traitEgg(game) { return traitMult(game, "egg"); }
export function traitBrood(game) { return traitAdd(game, "brood"); }

// ------------------------------------------------------------------ the network
//
// A nest that is not focused is a plain colony snapshot. It is ticked through
// the REAL tick(), never an approximation: the away-report rule applies here
// too -- anything that runs in the background must run the same path the player
// would have seen, or switching to it lands somewhere the live path never
// would.
export function nests(game) {
  return Array.isArray(game.nests) ? game.nests : [];
}

export function nestCount(game) {
  return 1 + nests(game).length;
}

// What the whole network is worth, which is the figure the layer is read on.
// Nest-hours: the summed running time of every nest, so BREADTH is what
// accumulates. It buys nothing -- there is no third tree -- it is simply the
// measure of how much colony this line has had running.
export function networkAge(game) {
  let total = (game.runTime || 0);
  for (const nest of nests(game)) total += (nest.runTime || 0);
  return total;
}

export function networkPopulation(game, populationOf) {
  let total = populationOf(game);
  for (const nest of nests(game)) total += populationOf(nest);
  return total;
}

// A nest is founded on ground the colony holds, so the map is the cap. Guards
// keep ground held, so the size of the network is set by an army you build.
export function buddableCells(game) {
  const h = game.hunt;
  if (!h || !h.open || !h.cells) return [];
  return h.cells
    .map((c, i) => ({ cell: c, index: i }))
    .filter(x => x.cell.held && !x.cell.monster && !x.cell.nest);
}

// Once the line has crossed it owns the layer: daughters can walk out from the
// first hour of the next supercolony, without finishing two species again.
export function superUnlocked(game, finishedCount) {
  return finishedCount >= SUPER_SPECIES_NEEDED || !!(game.kin && game.kin.crossings > 0);
}
