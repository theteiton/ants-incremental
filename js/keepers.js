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
  { key: "autoBuy", id: "prestige_9", name: "Nest Memory", trial: "sterile" },
  { key: "autoBuild", id: "prestige_14", name: "Builders' Instinct", trial: "sealed" },
  { key: "autoLay", id: "prestige_10", name: "Brood Instinct", trial: "barren" },
  { key: "autoRatio", id: "prestige_11", name: "Standing Orders", trial: "siege" },
  { key: "foodReserve", id: "prestige_12", name: "Granary Instinct", trial: "drought" },
  { key: "wings", id: "prestige_15", name: "automatic flights", trial: "repletes" }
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
    : "One level of " + trial + " keeps it through a new matriline and a crossing.";
}
