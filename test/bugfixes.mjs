import { A, C, game, seed, reset, grantAllLineage, grantAutomation, play } from "./harness.mjs";
const G = await import("../js/game.js");

// The defects the Dec 18 playtest found, each pinned so it cannot come back.
const bad = [];
console.log("=== PLAYTEST BUGS ===\n");

// --- the Honeypot freeze ------------------------------------------------------
// Under a food cap a dear egg (a nurse's then, a soldier's now) passed everything the colony could hold at 7,213
// ants, and Standing Orders kept choosing it: food sat at the cap and nothing
// was ever laid again.
reset(); seed(11); grantAllLineage(); grantAutomation();
game.wingsShed = true;
if (!G.enterChallenge("repletes")) bad.push("the Repletes could not be entered");
game.emerged = 5000;
// a gallery with room to spare
game.dig.gallery = 30; game.dig.royal = 20; game.dig.brood = 12;
game.ants.forager = 5313; game.ants.nurse = 100; game.ants.soldier = 900; game.ants.excavator = 1000;
game.run.peakPopulation = 7213;
game.settings.ratios = { forager: 40, soldier: 40, excavator: 20 };
game.settings.autoRatio = true;
const cap = A.foodCap(game);
const nurseEgg = A.eggCost(game, "soldier").amount;
const chosen = G.autoCaste();
const chosenEgg = A.eggCost(game, chosen).amount;
console.log("  " + A.population(game) + " ants, room for " + Math.round(A.populationCap(game)) +
  "; food cap " + Math.round(cap) + ", soldier egg " + Math.round(nurseEgg) +
  ", automation lays " + chosen + " at " + Math.round(chosenEgg));
if (cap <= 0) bad.push("the Repletes set no food cap, so this check proves nothing");
if (nurseEgg <= cap) bad.push("the soldier egg fits under the cap, so this check proves nothing");
if (chosenEgg > cap) bad.push("the automation still waits on an egg dearer than the cap");
game.food = cap;
const before = game.eggs.length;
play(30, {});
console.log("  eggs standing " + before + " -> " + game.eggs.length + " after 30s at the cap");
if (game.eggs.length <= before && A.population(game) <= 7213) bad.push("nothing was laid at the cap");

// --- Blight judged a colony of one --------------------------------------------
// The loss test read the sick share of a founding colony, where one sick ant in
// three is a third, and the trial ended thirteen seconds in.
reset(); seed(12); grantAllLineage();
if (!G.enterChallenge("blight")) bad.push("Blight could not be entered");
const early = [];
for (let s = 0; s < 120; s++) {
  play(1, { hand: true });
  if (C.challengeFailed(game)) { early.push(s); break; }
}
console.log("  Blight after two minutes of founding: " +
  (early.length ? "lost at " + early[0] + "s" : "still running") +
  ", " + A.population(game) + " ants");
if (early.length) bad.push("Blight was lost at " + early[0] + "s, before the colony had " +
  C.BLIGHT_JUDGED_FROM + " ants");
// --- the Repletes target reads as one verb -------------------------------------
const kind = C.TARGET_KINDS.banked;
const line = kind.verb + " 1.51M " + kind.noun;
console.log("  the Repletes ask: \"" + line + "\"");
if (/bank/i.test(kind.verb) || /bank/i.test(kind.gerund)) bad.push("the Repletes ask says banked twice");

console.log("\n--- " + (bad.length ? bad.join("\n") : "the freeze, the Blight loss and the doubled word all stay fixed") + " ---");
process.exit(bad.length ? 1 : 0);
