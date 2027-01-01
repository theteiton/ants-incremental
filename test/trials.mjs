import { A, C, G, S, game, seed, reset, grantAllLineage, play } from "./harness.mjs";
const M = await import("../js/matriline.js");
const MO = await import("../js/moments.js");
const R = await import("../js/raids.js");
const D = await import("../js/dig.js");
const T = await import("../js/trials.js");

// Every trial has the handicap its card names, only its own species is offered
// a species trial, a goal once met stays met, and the big moments are told once.
const bad = [];
const must = (ok, what) => { if (!ok) bad.push(what); };

function line(species) {
  reset(); seed(7); grantAllLineage();
  game.prestige.flightsTaken = 1;
  game.matriline.species = species;
}

console.log("=== THE SPECIES TRIALS TAKE SOMETHING ===");
const reads = {
  sp_atta: ["atta", () => M.gardenMultiplier(game)],
  sp_solenopsis: ["solenopsis", () => M.speciesCapMult(game)],
  sp_camponotus: ["camponotus", () => 1 / M.speciesProteinCostMult(game)],
  sp_eciton: ["eciton", () => M.nomadCap(game)],
  sp_myrmecocystus: ["myrmecocystus", () => M.speciesFoodCapPerAnt(game)],
  sp_polyergus: ["polyergus", () => M.speciesCapture(game)]
};
for (const id in reads) {
  const [species, read] = reads[id];
  line(species);
  const before = read();
  must(G.enterChallenge(id), id + " could not be entered by its own species");
  const after = read();
  must(after < before, id + " takes nothing: " + before + " -> " + after);
  line(species === "atta" ? "eciton" : "atta");
  must(!G.enterChallenge(id), id + " can be entered by another species");
  line(null);
  must(!G.enterChallenge(id), id + " can be entered by common ants");
  console.log("  " + id.padEnd(18) + before.toPrecision(3) + " -> " + after.toPrecision(3));
}
line("solenopsis");
D.digState(game).royal = 3;
G.enterChallenge("sp_solenopsis");
must(!D.roomOpen(game, "royal"), "the Single Queen can still build royal chambers");
line("eciton");
const calm = R.monsterPower(game);
G.enterChallenge("sp_eciton");
must(R.monsterPower(game) > calm, "nothing stronger comes for the Halted Column");

console.log("=== GOALS ===");
for (const ch of C.CHALLENGES) {
  for (const species of ch.species ? [ch.species] : [null, "atta", "eciton", "polyergus"]) {
    line(species);
    const key = species || "generic";
    const goals = [];
    for (let level = 0; level < 5; level++) {
      game.challenges = { [key]: { [ch.id]: level } };
      const fresh = C.challengeTargetAmount(game, ch);
      goals.push(fresh);
      must(Number.isFinite(fresh) && fresh > 0, ch.id + " asks for " + fresh);
      game.stats.bestTrial = { generic: {} };
      for (const other of C.CHALLENGES) if (other !== ch) game.stats.bestTrial.generic[other.id] = 5;
      must(C.challengeTargetAmount(game, ch) >= fresh, ch.id + " asks a mastered line for less");
      game.stats.bestTrial = {};
    }
    if (!species || ch.species) console.log("  " + ch.id.padEnd(18) + goals.join(", "));
  }
}

console.log("=== A GOAL ONCE MET STAYS MET ===");
line("myrmecocystus");
G.enterChallenge("sp_myrmecocystus");
game.wingsShed = true; game.emerged = 5000; game.ants.forager = 5000; game.ants.nurse = 200;
game.settings.autoLay = false; game.settings.autoBuy = game.settings.autoBuild = false;
G.tick(0.1);
const asked = C.challengeTargetAmount(game, C.activeChallenge(game)) + 1;
// more than the ants can hold is not held: a won fight used to clear it at once
game.food = asked * 50;
G.tick(0.1);
must(!G.challengeMet(), "food nobody can hold counted");
game.ants.forager = Math.ceil(asked / A.foodCap(game) * (A.population(game) + 1)) * 2;
game.food = asked;
G.tick(0.1);
must(G.challengeMet(), "the Broken Jars were not met");
game.food = 0;
G.tick(0.1);
must(G.challengeMet(), "the Broken Jars came undone when the food was spent");
const saved = JSON.parse(JSON.stringify(game));
S.stashSave(Object.assign(saved, { lastSave: Date.now() })); G.load();
must(G.challengeMet(), "a met goal was lost by a reload");
must(MO.momentState(game).list.filter(m => m.k === "trialMet").length === 1, "a met trial was not told exactly once");
must(G.completeChallenge(), "a met trial could not be claimed");
G.tick(1);
must(!MO.momentState(game).list.some(m => m.k === "trialMet"), "the met message outlived the claim");
must(C.challengeLevel(game, "sp_myrmecocystus") === 1, "the claim banked no level");
must(!G.challengeMet(), "the next colony counts as met");

console.log("=== THE BLIGHT ===");
line(null);
G.enterChallenge("blight");
play(60 * 60, { hand: true, stop: () => C.challengeFailed(game) });
must(C.challengeFailed(game), "a colony that cures nobody outgrows the Blight");
console.log("  left alone it falls after " + (game.runTime / 60).toFixed(1) + " minutes, " + A.population(game) + " ants");
must(MO.momentState(game).list.some(m => m.k === "trialLost"), "a lost trial was not told");
G.abandonChallenge();
G.enterChallenge("blight");
play(20 * 60, { hand: true, stop: () => C.blightShare(game) > 0.2 });
const share = C.blightShare(game), pop = A.population(game), out = G.carryOutSick();
must(out > 0 && A.population(game) === pop - out, "carrying out the sick removed " + out + " of " + pop);
must(C.blightShare(game) < share / 3, "the cure left " + C.blightShare(game));
const sick = C.blightShare(game);
S.stashSave(Object.assign(JSON.parse(JSON.stringify(game)), { lastSave: Date.now() })); G.load();
must(Math.abs(C.blightShare(game) - sick) < 0.01, "a reload changed the sickness");

console.log("=== MOMENTS ===");
line("atta");
game.matriline.finished = ["eciton", "solenopsis"];
G.tick(1);
must(!MO.momentState(game).list.length, "an old save was told news it already had");
game.stats.speciesFlights = { atta: 20 };
G.tick(1);
must(MO.momentState(game).list.map(m => m.k).join() === "species", "a finished species was not told");
G.tick(1);
must(MO.momentState(game).list.length === 1, "a moment was told twice");
MO.announce(game, "groundLost", 3); MO.announce(game, "groundLost", 4);
const lost = MO.momentState(game).list.find(m => m.k === "groundLost");
must(lost.n === 2 && lost.a === 7, "lost ground was not added up");
for (let i = 0; i < 40; i++) MO.announce(game, "mapAgain", "meadow");
must(MO.momentState(game).list.length <= MO.MOMENTS_MAX && MO.momentState(game).list.some(m => m.k === "species"),
  "the small moments pushed out a big one");
MO.closeMomentsFor(game, "matriline");
must(!MO.momentState(game).list.some(m => m.k === "species"), "opening the tab did not close its moment");
must(Object.keys(T.TRIAL_FIGURES).length === C.CHALLENGES.length, "a trial has no figures");

console.log("\n--- " + (bad.length ? bad.join("\n") : "every trial means what it says") + " ---");
process.exit(bad.length ? 1 : 0);
