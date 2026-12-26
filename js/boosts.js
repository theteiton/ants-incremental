// One place that adds up what the mutants, the ordinary buildings of the third
// stage and the unique ones give to the same thing, so a rule asks once.
//
//   boost(game, "mine") -> 1.24
//
// Each source is a sum of its own and the three multiply. Where nothing can be
// dug the buildings give nothing, as everywhere else.

import { mutantSum } from "./mutants.js";
import { hallSum } from "./halls.js";
import { airSum } from "./humid.js";
import { digBarred } from "./dig.js";

export function boost(game, pays) {
  const mutants = 1 + mutantSum(game, pays);
  return digBarred(game) ? mutants : mutants * (1 + hallSum(game, pays)) * (1 + airSum(game, pays));
}

// the same without the map's buildings, for the sum the map itself is read with
export function boostOffMap(game, pays) {
  return (1 + mutantSum(game, pays)) * (digBarred(game) ? 1 : 1 + hallSum(game, pays));
}

// for things that add rather than multiply: hours, a share of the colony
export function added(game, pays) {
  return mutantSum(game, pays) + (digBarred(game) ? 0 : hallSum(game, pays) + airSum(game, pays));
}
