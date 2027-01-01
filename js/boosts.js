// One place that adds up what the mutants, the ordinary buildings of the third
// stage and the unique ones give to the same thing, so a rule asks once.
//
//   boost(game, "mine") -> 1.24
//
// Each source is a sum of its own and the three multiply. Where nothing can be
// dug the buildings give nothing, as everywhere else.
//
// What the map gives to food and to the brood is NOT in here: dig.js pays it, in
// digFoodMult and digHatchMult. It used to be in both, so a garden that said
// +25% food paid 56%.

import { mutantSum } from "./mutants.js";
import { hallSum } from "./halls.js";
import { airSum } from "./humid.js";
import { digBarred } from "./dig.js";
import { trialBoost } from "./challenges.js";
import { elementGives } from "./lives.js";

const PAID_BY_DIG = new Set(["food", "hatch"]);
const fromMap = (game, pays) => PAID_BY_DIG.has(pays) ? 0 : airSum(game, pays);

export function boost(game, pays) {
  const mutants = (1 + mutantSum(game, pays)) * trialBoost(game, pays) * (pays === "food" ? 1 : 1 + elementGives(game, pays));
  return digBarred(game) ? mutants : mutants * (1 + hallSum(game, pays)) * (1 + fromMap(game, pays));
}

// the same without the map's buildings, for the sum the map itself is read with
export function boostOffMap(game, pays) {
  return (1 + mutantSum(game, pays)) * trialBoost(game, pays) * (digBarred(game) ? 1 : 1 + hallSum(game, pays));
}

// for things that add rather than multiply: hours, a share of the colony
export function added(game, pays) {
  return mutantSum(game, pays) + (digBarred(game) ? 0 : hallSum(game, pays) + fromMap(game, pays));
}
