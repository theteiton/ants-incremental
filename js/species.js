// Layer 2 -- the Matriline.
//
// The first run is generic ants: layer 0 and layer 1 are played as no
// particular species, exactly as they always were. A matriline reset commits
// the line to one species and plays it out, which is what the layer is.
//
// These are the six ants with a rule of their own. That rule is the ACTIVE half
// and runs only while she is the one being played. What she leaves to the line is
// a trait like any other ant's (tree.js, traits.js): she gives it the day the line
// becomes her, and finished she leaves one level of it to every later line.
//
// Rule and trait apply inside trials as well. A trial suppresses what the lineage
// BOUGHT and keeps what the colony IS.
//
// This file imports nothing. It is data and pure functions on `game`, so
// challenges.js and ants.js can both read it without a cycle.

export const GENERIC = "generic";

// what the generic line is called wherever a species name is printed
export const GENERIC_NAME = "Common ants";

// What the caste shares should be for a species whose optimum is not the
// generic one. Applied when the matriline commits, because that is where the
// colony is refounded and everything else about it is set. A species with no
// entry keeps the generic defaults, which are already at ITS measured optimum.
export function speciesRatios(speciesId) {
  const species = SPECIES.find(s => s.id === speciesId);
  return species && species.ratios ? Object.assign({}, species.ratios) : null;
}

export const SPECIES = [
  {
    id: "atta",
    rule: "Foragers bring leaves. Only the fungus garden turns them into food, and nurses widen it.",
    name: "Leafcutter",
    latin: "Atta",
    flavour: "She does not eat what she carries. The colony farms a fungus, and the fungus feeds the colony.",
    activeText: "Foragers bring leaves rather than food, and only the fungus garden turns leaves into food. Gathering more than the garden can turn over wastes the rest, and nurses are what widen it — so food stops being the thing you are short of.",
    active: { garden: true },
    // Measured across an hour: 5% nurses reaches 1,433 ants, 15% reaches 3,551
    // and 20% reaches 3,647. 15% rather than her raw peak, because at 20% she
    // stops being garden-bound and her own branch -- which buys garden -- falls
    // to being worth x1.03. At 15% it is worth x1.66 and she still starts
    // competitive. A default that makes a species tree pointless is no better
    // than one that makes the species pointless.
    ratios: { forager: 0, excavator: 3, nurse: 15, soldier: 8 }
  },
  {
    id: "solenopsis",
    rule: "Several queens lay, so the nest holds half again as many ants. A lost fight costs far more of them.",
    name: "Fire ant",
    latin: "Solenopsis",
    flavour: "Many queens, one nest, and a sting that ends the argument.",
    activeText: "Polygyne: several queens lay at once, so the nest holds half again as many ants and the brood runs wider — but the colony fights at the front and a lost raid costs far more of it.",
    active: { capMult: 1.5, broodAdd: 2, lossMult: 1.7 }
  },
  {
    id: "camponotus",
    rule: "The brood needs half the protein and the galleries hold half again as many ants.",
    name: "Carpenter ant",
    latin: "Camponotus",
    flavour: "She carries a bacterium in her gut that makes protein out of waste, and she cuts her chambers from wood.",
    activeText: "Blochmannia recycles nitrogen, so feeding the brood costs half the protein it did. Chambers are cut rather than dug, so the galleries hold half again as many ants, and the founding generation burns twice as slowly.",
    active: { proteinCostMult: 0.5, excavatorCapMult: 1.5, naniticHalflifeMult: 2 }
  },
  {
    id: "eciton",
    rule: "She has no nest to build in. The column holds what it holds, is attacked far more often, and brings brood home from every fight it wins.",
    name: "Army ant",
    latin: "Eciton",
    flavour: "No nest at all. The colony is the nest, and it moves.",
    activeText: "Nomadic: nothing is built and the column holds what it holds. Something finds you two and a half times as often — but a raid you win is a raid you took something from, and the column comes home larger.",
    active: { nomadic: true, nomadCap: 1400, raidIntervalMult: 0.4, capture: 0.04, huntMult: 2 }
  },
  {
    id: "myrmecocystus",
    rule: "Food hangs in living ants, so every ant is room for food and there is no other store.",
    name: "Honeypot ant",
    latin: "Myrmecocystus",
    flavour: "The store is not a room. It is a row of living ants hanging from the ceiling, swollen with what the colony brought home.",
    activeText: "There is no granary. Food is held in the bodies of the colony, so what you can bank is set by how many ants you have — anything gathered beyond that is lost. Growing the nest is the only way to save.",
    // 800 per ant is measured: at 200 the colony cannot bank enough for an
    // upgrade at all and stalls at 419 ants; at 2,000 it is not binding. At 800
    // she reaches 2,869 where every other species reaches about 6,600, with the
    // store sitting exactly full the whole time -- a real pressure, and one her
    // own branch relieves.
    active: { foodCapPerAnt: 800 }
  },
  {
    id: "polyergus",
    rule: "The queen lays nothing but soldiers. Every worker is brood taken in a fight you won.",
    name: "Amazon ant",
    latin: "Polyergus",
    flavour: "Her mandibles are sabres. They are very good for fighting and no good at all for work, so the work is done by somebody else's daughters.",
    activeText: "Dulosis: the queen lays nothing but soldiers. Every worker in the nest is brood taken from a raid you won, so the only way this colony grows is by winning.",
    active: { dulosis: true, capture: 0.10 }
  }
];

const INDEX = {};
for (const s of SPECIES) INDEX[s.id] = s;

export function speciesById(id) {
  return INDEX[id] || null;
}

// Which species this colony is. The generic line is a real answer, not an
// absence -- the per-species trial records key on it, and every clear earned
// before layer 2 existed belongs to it.
export function currentSpecies(game) {
  const m = game.matriline;
  return (m && m.species) || GENERIC;
}

// The ant this nest is. A daughter can be another one than the line (sisters.js), and
// a trial is always the line's.
export function nestAnt(game) {
  return (!game.challenge && game.seat && game.seat.kind) || currentSpecies(game);
}

export function playingSpecies(game) {
  const id = currentSpecies(game);
  return id === GENERIC ? null : speciesById(id);
}

export function speciesFinished(game, id) {
  const m = game.matriline;
  return !!m && Array.isArray(m.finished) && m.finished.indexOf(id) >= 0;
}

export function finishedSpecies(game) {
  return SPECIES.filter(s => speciesFinished(game, s.id));
}

// One gate for every active. A species rewrites the game only while it is the
// one being played, so everything that reads an active goes through here and
// there is no second place for it to disagree.
export function activeValue(game, key, fallback) {
  const species = speciesById(nestAnt(game));
  if (!species || !species.active) return fallback;
  const value = species.active[key];
  return value === undefined ? fallback : value;
}

export function activeIs(game, key) {
  return !!activeValue(game, key, false);
}

export function speciesName(id) {
  if (id === GENERIC) return GENERIC_NAME;
  const s = speciesById(id);
  return s ? s.name : id;
}
