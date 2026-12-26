// What a nest held by the rules it was saved under, read once at load so that
// the levels it is given (dig.js grantRoomsForSave) hold at least as much.
//
// Before levels there were copies: excavators each held 12 ants and more, a
// quarter of a brood place came with every nurse, and the galleries and brood
// rooms doubled 300 and 12. The smaller of the two counted.

import { broodOf, foundersBrood, incubationTime, population, roomMults, upgradeById, upgradeLevel } from "./ants.js";
import { digCapAdd, digBarred } from "./dig.js";
import { prestigeRoom, prestigeBaseCap, prestigeBroodSlots } from "./prestige.js";
import { instinctBaseCap } from "./instincts.js";
import { speciesExcavatorCapMult } from "./matriline.js";
import { masteryUpgradeStrength } from "./challenges.js";

const HELD = [4, 6, 12, 24];
const TENDED = [0.05, 0.08, 0.12, 0.15];

// an upgrade line's old worth: its defined levels, then half the last for more
function added(game, id, steps) {
  const n = upgradeLevel(game, upgradeById(id));
  let sum = 0;
  for (let i = 0; i < n; i++) sum += i < steps.length ? steps[i] : steps[steps.length - 1] / 2;
  return sum * masteryUpgradeStrength(game);
}

const log2up = x => x > 1 ? Math.ceil(Math.log2(x) - 1e-9) : 0;

export function oldNest(game, was) {
  const each = (12 + added(game, "excavator", HELD) + (prestigeRoom(game) > 0 ? 3 : 0)) * speciesExcavatorCapMult(game);
  const rawCap = Math.floor((30 + prestigeBaseCap(game) + instinctBaseCap(game) +
    each * (game.ants.excavator || 0) + digCapAdd(game)) * roomMults(game));
  const rawBrood = Math.floor(broodOf(game, 3 + prestigeBroodSlots(game) + foundersBrood(game) +
    (0.25 + added(game, "nurse", TENDED)) * (game.ants.nurse || 0)));
  const counts = {
    gallery: typeof was.gallery === "number" ? was.gallery : log2up(rawCap / 300),
    brood: typeof was.brood === "number" ? was.brood : log2up(rawBrood / 12)
  };
  if (typeof was.royal !== "number") counts.royal = log2up(rawBrood / incubationTime(game) / 0.5);
  if (typeof was.workings !== "number") counts.workings = log2up((game.ants.digger || 0) / 10);
  if (digBarred(game)) return { counts, cap: 0, brood: 0 };
  return { counts,
    cap: Math.max(population(game) + game.eggs.length, Math.min(rawCap, 300 * Math.pow(2, counts.gallery) + digCapAdd(game))),
    brood: Math.min(rawBrood, 12 * Math.pow(2, counts.brood)) };
}
