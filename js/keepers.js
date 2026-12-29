// The trials that keep an automation. One level of the trial, cleared once by any
// line, and what the lineage sold for Royal Jelly stays with every line after it:
// through a new matriline and through a crossing. Each trial keeps the one it
// makes a player do without, or lean on. The Matriline tree carries the same
// ones for Haplotype, which a crossing clears.
//
// `id` is the lineage's own (prestige.js); shedding has none, it opens with the
// first flight.
import { bestTrialLevel, challengeById } from "./challenges.js";

export const KEEPERS = [
  { key: "autoShed", id: "autoShed", name: "shedding and stripping her wings", trial: "callow" },
  { key: "autoBuy", id: "prestige_9", name: "Automatic Upgrades", trial: "sterile" },
  { key: "autoBuild", id: "prestige_14", name: "Automatic Building", trial: "sealed" },
  { key: "autoLay", id: "prestige_10", name: "Automatic Laying", trial: "barren" },
  { key: "autoRatio", id: "prestige_11", name: "Caste Balance", trial: "siege" },
  { key: "foodReserve", id: "prestige_12", name: "Food Saving", trial: "drought" }
];

const isKept = (game, k) => bestTrialLevel(game, k.trial) > 0;

export function keptByTrials(game) {
  return KEEPERS.filter(k => isKept(game, k));
}

export function keptIds(game) {
  return keptByTrials(game).map(k => k.id);
}

export function keeperOf(trialId) {
  return KEEPERS.find(k => k.trial === trialId) || null;
}

// one line for the switch of an automation
export function keepText(game, key) {
  const k = KEEPERS.find(x => x.key === key);
  if (!k) return "";
  const trial = challengeById(k.trial).name;
  return isKept(game, k) ? "Kept through every reset, thanks to " + trial + "."
    : "One level of " + trial + " keeps it through a new bloodline and a sea crossing.";
}
