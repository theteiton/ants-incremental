// What the line's traits do, in figures and in one sentence each.
//
// An ant gives a trait to her line (tree.js) and it stays to the end of the line.
// Given again it grows a level, and from level 3 on it does one thing more. The
// rules ask `trait(game, id)` where the trait goes in, and get 0 for a line
// that has not got it.
//
// No trait multiplies all food: each counts for one source or one job.
//
//   v     what a level is worth, for levels 1 to 7
//   old   one of the six that were in the game as the passive of a finished
//         ant. The line's Expression lifts its first level and no other, or the
//         deep ones would run away
//   says  the sentence on the card. `deep` is true from level 3 on. Where a
//         trait has no second half yet, no line can take it that far today
//
// This file imports only the tree.

import { traitLevel, traitLevels } from "./tree.js";

const SMALL = [0.06, 0.11, 0.15, 0.18, 0.20, 0.22, 0.23];
const MIDDLE = [0.10, 0.18, 0.25, 0.31, 0.36, 0.40, 0.43];
const LARGE = [0.15, 0.28, 0.40, 0.50, 0.58, 0.64, 0.68];
export const DEEP = 3;

const pct = x => Math.round(x * 1000) / 10 + "%";

export const TRAIL_FROM = 600, TRAIL_DEEP = 300;
export const EGG_GARDEN = 0.08;       // what eggs cost less where the line knows a fungus garden
export const REFILL = 0.5;            // the price of an egg while a loss is made good
export const CROP_KEPT = 0.1;         // of the food, to the next colony

export const TRAITS = {
  scythe: { v: MIDDLE, says: (n, deep) => "Every creature you fight is " + pct(n) + " weaker, " + (deep ? "bosses too." : "but not a boss.") },
  solenopsin: { v: [0.5, 0.6, 0.7, 0.78, 0.86, 0.92, 0.98], old: true,
    says: (n, deep) => "Every ant fights " + pct(n) + " harder" + (deep ? ", and workers twice as hard as that." : ".") },
  column: { v: [0.6, 0.8, 1, 1.15, 1.3, 1.4, 1.5], old: true,
    says: (n, deep) => "Soldiers hunt " + pct(n) + " more protein" + (deep ? ", also while a column is out." : ".") },
  endosymbiont: { v: [0.5, 0.65, 0.8, 0.92, 1.04, 1.12, 1.2], old: true, says: n => "Every fight won brings " + pct(n) + " more protein." },
  raidinstinct: { v: [0.6, 0.8, 1, 1.15, 1.3, 1.4, 1.5], old: true, says: n => "A lost fight still brings home " + pct(n) + " more." },
  crop: { v: [4, 6, 8, 9, 10, 11, 12], old: true,
    says: (n, deep) => "The colony works " + Math.round(n * 10) / 10 + " hours longer while you are away" + (deep ? ", and a flight takes a tenth of the food along." : ".") },
  gongylidia: { v: [0.25, 0.35, 0.45, 0.53, 0.6, 0.66, 0.7], old: true,
    says: (n, deep) => pct(Math.min(1, n)) + " of the eggs need no protein, and all cost " + pct(EGG_GARDEN * (deep ? 2 : 1)) + " less food." },
  kepttrail: { v: MIDDLE, says: (n, deep) => "From " + (deep ? TRAIL_DEEP : TRAIL_FROM) + " foragers on, each brings " + pct(n) + " more." },
  smallherd: { v: LARGE, says: n => "Aphids give " + pct(n) + " more food." },
  smallsisters: { v: SMALL, says: (n, deep) => "Eggs cost " + pct(n) + " less food" + (deep ? ", and half while a lost fight is made good." : ".") },
  instep: { v: SMALL, says: (n, deep, level) => "Eggs develop " + pct(n) + " faster, and a rally lasts " + pct(rallyLonger(level)) + " longer." },
  anydaughter: { v: MIDDLE, says: n => "Winged queens need " + pct(n) + " less protein and grow " + pct(n) + " faster." },
  oldhands: { v: LARGE, says: n => "Mutants and heroes learn " + pct(n) + " faster." },
  sidedoor: { v: MIDDLE, says: n => "In winter and behind a closed entrance " + pct(n) + " of the outside food keeps coming." },
  fission: { v: [20, 35, 50, 60, 70, 75, 80], says: n => "After a flight the new colony starts with " + n + " foragers." },
  trigger: { v: MIDDLE, says: n => "A boss that beats you stays up to " + pct(n) + " weaker for the next fight." },
  allout: { v: MIDDLE, says: (n, deep) => "Columns walk " + pct(n) + " faster" + (deep ? ", and one more may be out." : ".") },
  carriedhome: { v: SMALL, says: n => pct(n) + " fewer ants die in a fight." },
  stolenbrood: { v: [0.005, 0.009, 0.012, 0.015, 0.017, 0.019, 0.02], says: n => "Every fight won brings home workers, " + pct(n) + " of the colony's size." },
  softearth: { v: MIDDLE, says: n => "The shaft is dug " + pct(n) + " faster." },
  widehalls: { v: SMALL, says: (n, deep, level) => "Galleries hold " + pct(n) + " more ants, and every building costs " + pct(MIDDLE[level - 1]) + " less." },
  dryfeet: { v: LARGE, says: (n, deep) => "A building in the wrong damp loses " + pct(n) + " less" + (deep ? ", and never more than half." : ".") },
  heavydoor: { v: MIDDLE, says: (n, deep) => "Whatever attacks the nest is " + pct(n) + " weaker" + (deep ? ", and carries off no food and no queen." : ".") },
  richground: { v: MIDDLE, says: (n, deep) => "Held ground gives " + pct(n) + " more " + (deep ? "of everything it gives." : "food.") },
  longwatch: { v: [5, 8, 11, 14, 16, 18, 20], says: (n, deep) => "A region that is lost stays yours for " + n + " minutes. Then the enemy has to win once more" + (deep ? ", at half its strength." : ".") },
  oddeggs: { v: MIDDLE, says: n => "Mutants hatch " + pct(n) + " more often." },
  ownlight: { v: LARGE, says: (n, deep) => "Seeing further out takes " + pct(n) + " fewer scouts" + (deep ? ", and a boss is always seen." : ".") },
  opentable: { v: MIDDLE, says: n => "Visitors come " + pct(n) + " more often." },
  fences: { v: LARGE, says: n => "The neighbour gets angry " + pct(n) + " more slowly and raids that much less often." }
};

// What a level is worth. `scale` is what Expression makes of the first level of
// the six old ones.
export function traitWorth(id, level, scale) {
  const t = TRAITS[id];
  if (!t || !(level > 0)) return 0;
  const first = t.v[0], at = t.v[Math.min(level, t.v.length) - 1];
  return at + (t.old && scale > 1 ? first * (scale - 1) : 0);
}

export function trait(game, id, scale) { return traitWorth(id, traitLevel(game, id), scale); }
export function traitDeep(game, id) { return traitLevel(game, id) >= DEEP; }

export function traitSays(id, level, scale) {
  const t = TRAITS[id];
  return t && level > 0 ? t.says(traitWorth(id, level, scale), level >= DEEP, level) : "";
}

// the figure alone, for "Now 15%"
const UNITS = { crop: n => Math.round(n * 10) / 10 + " hours", fission: n => n + " foragers", longwatch: n => n + " minutes" };
export function traitFigure(id, level, scale) { return (UNITS[id] || pct)(traitWorth(id, level, scale)); }

// ------------------------------------------------- the ones with two halves

function rallyLonger(level) { return level > 0 ? 2 * MIDDLE[Math.min(level, 7) - 1] : 0; }
export function rallyStretch(game) { return 1 + rallyLonger(traitLevel(game, "instep")); }
export function hallPriceMult(game) { const n = traitLevel(game, "widehalls"); return n ? 1 - MIDDLE[n - 1] : 1; }

// What is left of an enemy's strength: of whatever stands on the map or comes to
// the nest, and at the nest's door also by her walls.
export function foeLeft(game, boss) { return boss && !traitDeep(game, "scythe") ? 1 : 1 - trait(game, "scythe"); }
export function gateLeft(game) { return foeLeft(game) * (1 - trait(game, "heavydoor")); }

export function trailMult(game) {
  const n = traitLevel(game, "kepttrail");
  return n && ((game.ants && game.ants.forager) || 0) >= (n >= DEEP ? TRAIL_DEEP : TRAIL_FROM) ? 1 + traitWorth("kepttrail", n) : 1;
}

// every trait the line has, the strongest first
export function traitList(game) {
  const levels = traitLevels(game);
  return Object.keys(levels).filter(id => TRAITS[id]).sort((a, b) => levels[b] - levels[a])
    .map(id => ({ id, level: levels[id] }));
}
