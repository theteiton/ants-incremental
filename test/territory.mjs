import { A, R, S, game, seed, reset, grantAllLineage, play } from "./harness.mjs";
const G = await import("../js/game.js");
const W = await import("../js/worldmap.js");
const T = await import("../js/territory.js");

// The Territory: specialists trained from soldiers, pushes that resolve on
// their own and only when they win, neighbours who push back against the
// Patrollers, and a payoff in protein rather than food.
const bad = [];
console.log("=== THE TERRITORY ===\n");

reset(); seed(31); grantAllLineage();
play(40 * 60, { hand: true });
if (!game.hunt.open) bad.push("the Hunt never opened, so nothing below can run");

// --- specialists open with combat, the Territory with the whole Doorstep -------
game.hunt.world = {};
game.protein = 1e6;
game.ants.soldier = Math.max(game.ants.soldier, 200);
game.hunt.open = false;
if (G.specialistTrainable("raider") !== 0) bad.push("a specialist could be trained before combat opened");
game.hunt.open = true;
game.hunt.won = false;
W.openLevels(game, 1e6);
if (T.territoryOpen(game)) bad.push("the Territory opened before all of the Doorstep was held");
game.hunt.won = true;
W.openLevels(game, 0);
if (!T.territoryOpen(game)) bad.push("the Territory did not open once the Doorstep was held");

const soldiersBefore = A.soldierCount(game);
const plainBefore = game.ants.soldier;
const proteinBefore = game.protein;
const trained = G.trainSpecialists("raider", 50);
console.log("  trained " + (trained && trained.trained) + " Raiders for " + (trained && trained.spent) + " protein");
if (!trained || trained.trained !== 50) bad.push("could not train 50 Raiders");
if (game.ants.soldier !== plainBefore - 50) bad.push("Raiders were not taken from the plain soldiers");
if (A.soldierCount(game) !== soldiersBefore) bad.push("training a specialist changed the soldier count");
if (proteinBefore - game.protein !== 50 * A.specialistOf("raider").cost) bad.push("Raiders cost the wrong protein");

// --- what they are worth at the gate -------------------------------------------
const per = R.combatPerSoldier(game);
if (Math.abs(R.combatPerCaste(game, "sprayer") - per * 2) > 1e-6) bad.push("a Sprayer is not worth 2 soldiers at the gate");
if (Math.abs(R.combatPerCaste(game, "raider") - per * 0.5) > 1e-6) bad.push("a Raider is not worth half a soldier at the gate");

// --- ground and reach ----------------------------------------------------------
const t = T.territory(game);
for (const c of t.cells) { c.held = false; c.rival = null; delete c.taken; }
const c1 = t.cells[0], c2 = t.cells[W.WORLD_SECTORS], c5 = t.cells[4 * W.WORLD_SECTORS];
const p1 = T.sectorPower(game, c1), p2 = T.sectorPower(game, c2);
console.log("  ring 1 needs " + Math.round(p1) + ", ring 2 " + Math.round(p2) +
  " (a raid is " + Math.round(R.monsterPower(game)) + ")");
if (!(p2 > p1) || !(T.sectorPower(game, c5) > p2)) bad.push("outer rings are not harder");
c2.rival = "Fire ant";
if (Math.abs(T.sectorPower(game, c2) - p2 * T.RIVAL_MULT) > 1e-6) bad.push("a rival nest does not multiply a sector");
c2.rival = null;
if (!T.reachable(game, 0)) bad.push("ring 1 is not reachable from the Doorstep");
if (T.reachable(game, W.WORLD_SECTORS)) bad.push("ring 2 was reachable with nothing held");

// --- a push only marches at a fight it wins ------------------------------------
for (const id of A.SPECIALIST_IDS) game.ants[id] = 0;
for (const id of A.RANK_IDS) game.ants[id] = 0;
game.ants.soldier = 4;
const weak = T.sortie(game, 0);
if (weak !== null || c1.held) bad.push("a column too weak to win still took ground");
game.ants.raider = 5000;
const won = T.sortie(game, 0);
console.log("  a strong push takes ring 1: " + !!(won && c1.held) + ", lost " +
  JSON.stringify(won && won.dead));
if (!won || !c1.held) bad.push("a strong push did not take ground");
if (!T.reachable(game, W.WORLD_SECTORS)) bad.push("holding ring 1 did not open the sector behind it");

// --- Sprayers soften the target, up to a ceiling --------------------------------
// bodies are moved between jobs rather than added, because the attacker
// follows the size of the nest and an added ant would move it
const before = T.targetPower(game, c2);
game.ants.raider -= 100; game.ants.sprayer = 100;
const some = T.targetPower(game, c2);
game.ants.sprayer = 5000; game.ants.raider = 0;
const most = T.targetPower(game, c2);
console.log("  Sprayers cut ring 2 from " + Math.round(before) + " to " + Math.round(some) +
  ", and at most to " + Math.round(most));
if (!(some < before)) bad.push("Sprayers did not soften the target");
if (Math.abs(most - T.sectorPower(game, c2) * (1 - T.SPRAY_CUT)) > 1e-6) bad.push("the spray cut is not capped");
game.ants.sprayer = 0; game.ants.raider = 1000;

// --- a rival nest taken pays brood, as far as there is room ---------------------
c2.rival = "Carpenter ant";
// the Raiders put the nest over its cap; clear room for 300 under it
game.ants.forager = Math.max(0, game.ants.forager -
  Math.ceil(A.population(game) - A.populationCap(game)) - 300);
const pop = A.population(game);
const room = Math.max(0, Math.floor(A.populationCap(game) - pop));
const nest = T.sortie(game, W.WORLD_SECTORS);
console.log("  took a Carpenter ant nest: captured " + (nest && nest.captured) + " with room for " + room);
if (!nest || c2.rival || c2.taken !== "Carpenter ant") bad.push("a rival nest was not taken");
if (nest && nest.captured > room) bad.push("captured brood went past the population cap");
if (nest && room > 0 && !(nest.captured > 0)) bad.push("Raiders brought nothing home from a nest with room for it");

// --- the payoff is protein ------------------------------------------------------
const mult = T.territoryHuntMult(game);
const want = 1 + 2 * T.SECTOR_HUNT + 1 * T.NEST_HUNT;
console.log("  2 sectors and a nest make hunting x" + mult.toFixed(2));
if (Math.abs(mult - want) > 1e-9) bad.push("hunting multiplier is " + mult + ", wanted " + want);

// --- neighbours push back, against the Patrollers -------------------------------
c5.rival = "Army ant";
game.ants.raider = 0;
game.ants.patroller = 100000;
const foragers = game.ants.forager;
const held = T.rivalRaid(game, 0);
if (!held || !held.won || !c2.held) bad.push("a large patrol did not hold the ground");
game.ants.patroller = 0;
for (const id of A.RANK_IDS) game.ants[id] = 0;
game.ants.soldier = 0;
const lost = T.rivalRaid(game, 0);
console.log("  a strong patrol holds: " + !!(held && held.won) + "; none at all loses " +
  (lost && !lost.won ? "the sector nearest the rival" : "nothing"));
if (!lost || lost.won) bad.push("a colony with no patrol still held");
if (game.ants.forager !== foragers) bad.push("a fight in the Territory killed workers");

// --- the clock -------------------------------------------------------------------
for (const c of t.cells) { c.held = false; c.rival = null; delete c.taken; }
game.ants.raider = 5000;
game.hunt.won = false;
for (const c of game.hunt.cells) c.held = c.once = false;
t.sortieTimer = 1;
T.territoryTick(game, 2);
if (T.heldCount(game) !== 0) bad.push("the colony pushed out before its own ground was won");
game.hunt.won = true;
T.setTerritoryAuto(game, false);
t.sortieTimer = 1;
T.territoryTick(game, 2);
if (T.heldCount(game) !== 0) bad.push("the colony pushed with pushing turned off");
T.setTerritoryAuto(game, true);
T.setTerritoryPick(game, 3);
t.sortieTimer = 1;
const events = T.territoryTick(game, 2);
console.log("  the clock pushes to the chosen sector: " + !!t.cells[3].held);
if (!t.cells[3].held || T.heldCount(game) !== 1) bad.push("the timed push did not go where it was sent");
if (!events.some(e => e.kind === "sortie")) bad.push("the tick reported no push");

// --- it is kept in the save -------------------------------------------------------
T.setTerritoryPick(game, 4);
const data = S.decodeSave(S.encodeSave(game));
const kept = data.hunt.world.territory;
if (!kept.cells[3].held || kept.pick !== 4 || kept.auto !== true) bad.push("the save lost the Territory's state");
if (data.ants.raider !== game.ants.raider) bad.push("the save lost the Raiders");

// --- and it runs in play ------------------------------------------------------------
reset(); seed(32); grantAllLineage();
play(30 * 60, { hand: true });
game.run.peakPopulation = Math.max(game.run.peakPopulation || 0, 3000);
G.tick(1);
game.protein += 1e5;
game.hunt.won = true;
G.trainSpecialists("raider", Math.floor(game.ants.soldier * 0.6));
// with no Patrollers the neighbours take a sector back now and then, so what
// counts is that one was ever taken
let most20 = 0;
for (let i = 0; i < 20; i++) { play(60, { hand: true }); most20 = Math.max(most20, T.heldCount(game)); }
console.log("  in play: " + most20 + " sectors held at most within 20 minutes with Raiders");
if (!(most20 > 0)) bad.push("a colony with Raiders took nothing in 20 minutes of play");

console.log("\n--- " + (bad.length ? bad.join("\n") : "the Territory is fought on its own clock, held by Patrollers and paid in protein") + " ---");
process.exit(bad.length ? 1 : 0);
