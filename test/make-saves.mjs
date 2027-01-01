// Builds the test saves in dev/saves/ that dev mode (?dev=1) loads. Not a
// suite: run it by hand when the save shape or the gates move.
//
//   node test/make-saves.mjs
//
// Every save is played by the harness player through the game's own tick, so
// the state is one the game can reach. Where a run would take hours of clicks
// a save is CRAFTED (lineage granted, jelly added, a species marked finished);
// its "about" line says so.

import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const MU = await import("../js/mutants.js");
import { A, C, G, P, S, game, seed, reset, giveQueen, grantAutomation, grantAllLineage, play } from "./harness.mjs";
import { lineAs } from "./line.mjs";
const W = await import("../js/worldmap.js");
const M = await import("../js/matriline.js");
const H = await import("../js/hunt.js");
const SP = await import("../js/species.js");
const SC = await import("../js/supercolony.js");
const KI = await import("../js/kin.js");
const D = await import("../js/dig.js");

const OUT = fileURLToPath(new URL("../dev/saves/", import.meta.url));
mkdirSync(OUT, { recursive: true });
const index = [];
const pop = () => A.population(game);

// what must still be true once a save is loaded back
const checks = {};
function snap(file, name, about, check) {
  checks[file] = { pop: pop(), check };
  const data = JSON.parse(JSON.stringify(game));
  // a date ahead of now reads as no time away (load() floors the gap at zero),
  // so a save pasted through Settings > Import does not run eight hours first
  data.lastSave = 4102444800000;
  writeFileSync(OUT + file, JSON.stringify(data));
  index.push({ file, name, about });
  console.log("  " + file.padEnd(28) + Math.round(pop()).toString().padStart(9) + " ants  " +
    (game.runTime / 60).toFixed(0).padStart(5) + " min  " + name);
}

function until(label, test, limit, opts = {}) {
  const r = play(limit, Object.assign({ hand: true, stop: () => test() }, opts));
  if (!test()) throw new Error(label + ": not reached in " + limit + " s (pop " + Math.round(pop()) + ")");
  if (r.problems.length) throw new Error(label + ": " + r.problems[0]);
}

const reach = () => A.runPeakCount(game, "population");
const levelIs = id => W.levelOpen(game, W.LEVELS.findIndex(l => l.id === id), reach());

console.log("=== making test saves ===");

// ---- run 1: a first colony, played by hand, nothing bought from the lineage
reset();
seed(2026);
G.shedWings();
snap("01-founding.json", "1. Founding: wings just shed", "Queen landed, wings shed, 100 reserves, nothing hatched.");
until("nanitics", () => game.ants.nanitic >= 4, 600);
snap("02-nanitics.json", "2. First four nanitics out", "Founding generation hatched; nanitic upgrades open.");
until("16", () => pop() >= 16, 3600);
snap("03-excavators-16.json", "3. 16 ants: Excavators open", "Gate: Excavators.", () => A.isUnlocked(game, "excavator"));
until("64", () => pop() >= 64, 3600);
snap("04-nurses-64.json", "4. 64 ants: Nurses open", "Gate: Nurses.", () => A.isUnlocked(game, "nurse"));
until("256", () => pop() >= 256 && H.huntUnlocked(game), 4 * 3600);
snap("05-soldiers-256.json", "5. 256 ants: Soldiers, raids, Hunt board", "Gate: Soldiers, raids and the Hunt board open.", () => A.isUnlocked(game, "soldier") && H.huntUnlocked(game));
until("500", () => G.queenSpace() > 0, 6 * 3600);
G.raiseQueens(3);
until("1000", () => G.flightReady(), 6 * 3600);
snap("06-flight-ready.json", "6. 1,000 ants: Nuptial flight ready", "Gate: the first flight. Not taken.", () => G.flightReady());
G.doFlight();
snap("07-first-flight.json", "7. Just flown once", "First flight taken, jelly unspent, new founding queen.", () => game.prestige.flightsTaken === 1);

// ---- run 2: automation bought (crafted), played up to the Territory
grantAutomation();
until("256 again", () => pop() >= 256, 4 * 3600);
snap("08-automation.json", "8. Second run with automation", "CRAFTED: the automation adaptations granted. 256 ants.");
until("territory", () => pop() >= 2500, 6 * 3600);
snap("09-territory-2500.json", "9. 2,500 ants, own ground being taken", "The army takes the regions round the nest by itself; the Territory opens once all thirty are held.", () => H.huntUnlocked(game));

// ---- every adaptation owned (crafted): trials, then the bigger map levels
grantAllLineage();
snap("10-trials-open.json", "10. Full lineage: Trials open", "CRAFTED: every lineage adaptation granted (Trials included). Same colony as 9.", () => C.challengesUnlocked(game));
until("25,000", () => reach() >= 25000, 10 * 3600);
snap("11-meadow-25k.json", "11. 25,000 ants", "CRAFTED lineage, then played to 25,000 ants.", () => reach() >= 25000);
// Past 25,000 ants a run needs the matriline's bonuses, so the next two saves
// are CRAFTED by raising the peak this run has reached. The ant count stays.
function raisePeak(to) {
  game.run.peakPopulation = Math.max(game.run.peakPopulation || 0, to);
  G.tick(1);
}
raisePeak(250000);
snap("12-valley-peak.json", "12. Peak raised to 250,000", "CRAFTED: save 11 with this run's peak set to 250,000. Ant count unchanged.", () => reach() >= 250000);
raisePeak(2.5e6);
snap("13-coast-peak.json", "13. Peak raised to 2.5M", "CRAFTED: save 11 with this run's peak set to 2.5 million. Ant count unchanged.", () => reach() >= 2.5e6);

// ---- the matriline: jelly banked to the gate (crafted)
const need = M.matrilineJellyNeeded(game);
game.prestige.royalJellyTotal = Math.max(game.prestige.royalJellyTotal || 0, need);
game.prestige.royalJelly = Math.max(game.prestige.royalJelly || 0, need);
if (!M.matrilineReady(game)) throw new Error("matriline not ready after crafting");
snap("14-matriline-ready.json", "14. Matriline ready", "CRAFTED: full lineage and " + need + " jelly banked. Layer 2 can be taken.", () => M.matrilineReady(game));
const first = SP.SPECIES[0].id;
lineAs(first);
snap("15-first-matriline.json", "15. After the first matriline", "Layer 2 taken, playing " + SP.SPECIES[0].name + ". Haplotype to spend.", () => M.matrilineCount(game) === 1);

// ---- the network: two species marked finished (crafted), with a Hunt board to bud on
reset();
seed(4242);
grantAllLineage();
until("supercolony board", () => H.huntUnlocked(game) && pop() >= 2500, 6 * 3600);
game.matriline.finished = SP.SPECIES.slice(0, 2).map(s => s.id);
if (!G.superReady()) throw new Error("supercolony not ready after crafting");
snap("16-supercolony-ready.json", "16. Supercolony ready", "CRAFTED: full lineage, two species marked finished, 2,500 ants with a Hunt board.", () => G.superReady());

// ---- the Hunt under way. The harness player never marches, so this one does:
//      every few seconds it sends half the army at the nearest beatable creature,
//      or onto empty ground it may hold. Lineage CRAFTED so the army can win.
reset();
seed(99);
grantAllLineage();
const R = await import("../js/raids.js");
let nextMarch = 0;
function marchPolicy(t) {
  if (t < nextMarch || !H.huntUnlocked(game)) return false;
  nextMarch = t + 5;
  if (!H.marchReady(game, A.maxMarches(game))) return false;
  const army = R.combatPower(game);
  const base = R.monsterPower(game);
  const cells = game.hunt.cells.map((c, i) => ({ c, i }))
    .filter(({ c }) => !c.held && !c.nest &&
      (c.monster ? H.dangerOf(H.cellPower(game, c, base), army).id === "easy" : H.canOccupyCell(game, c)))
    .sort((a, b) => a.c.ring - b.c.ring);
  if (cells.length) H.sendMarch(game, cells[0].i, 0.5, A.maxMarches(game));
  return false;
}
const tier = () => game.hunt.tier || 0;
const huntUntil = (label, test, limit) => {
  const r = play(limit, { hand: true, stop: t => marchPolicy(t) || test() });
  if (!test()) throw new Error(label + ": not reached (tier " + tier() + ", held " + H.heldCells(game).length + ")");
  if (r.problems.length) throw new Error(label + ": " + r.problems[0]);
};
huntUntil("held ground", () => H.heldCells(game).length >= 3, 4 * 3600);
snap("17-hunt-ground-held.json", "17. Hunt under way: ground held", "CRAFTED lineage, then played with marches. A few Doorstep cells held, the circle's boss still standing.", () => H.heldCells(game).length >= 3);
// A line takes one circle a nest, so ground on its third is two flights away.
// It is CRAFTED: two circles are banked and the board is dropped, and the game
// rolls the new one, residents and bosses too.
Object.assign(game.hunt, { tier: 2, cells: null, marches: [], baseLeft: 0, baseCount: 0, world: {}, won: false, whole: false });
H.initHunt(game);
play(5, { hand: true });
huntUntil("circle 3 settled", () => true, 1);
snap("18-hunt-circle-3.json", "18. Hunt circle 3: two bosses", "CRAFTED: save 17 with two circles banked and new ground rolled by the game; it has two bosses.", () => tier() >= 2 && H.bossesLeft(game) >= 2);

// ---- a supercolony with ground to choose from: save 16 with sixteen regions
//      marked held, one daughter already out and ten minutes played since
reset();
seed(16);
S.stashSave(JSON.parse(readFileSync(OUT + "16-supercolony-ready.json", "utf8")));
G.load();
game.hunt.cells.slice(0, 16).forEach(c => { c.held = true; c.monster = null; c.boss = false; });
game.stats.raidsWonTotal = Math.max(40, game.stats.raidsWonTotal || 0);
const home = SC.buddableCells(game).find(x => x.cell.ring >= 2);
G.budNest(home.index, SC.nestTraits(game).slice(0, 3));
play(600, { hand: true });
snap("19-supercolony-two-nests.json", "19. Supercolony: two nests, ground to choose", "CRAFTED: save 16 with sixteen regions marked held and one daughter founded, then ten minutes played.",
  () => game.nests.length === 1 && SC.buddableCells(game).length >= 5);

// ---- the named neighbour (rival.js). Lineage CRAFTED, then played with a
//      fifth of the soldiers as Patrollers and a tenth as Raiders, until her
//      column is gathering against ground the colony holds.
const T = await import("../js/territory.js");
const V = await import("../js/rival.js");
reset();
seed(77);
grantAllLineage();
const train = () => {
  if (!H.huntUnlocked(game)) return;
  const n = A.soldierCount(game);
  for (const [id, share] of [["patroller", 0.12], ["raider", 0.1]]) {
    const miss = Math.floor(n * share - (game.ants[id] || 0));
    if (miss > 0) G.trainSpecialists(id, miss);
  }
};
{
  const met = () => V.foeMet(game) && !!V.foe(game).plan && T.heldCount(game) >= 4;
  const r = play(4 * 3600, { hand: true, stop: () => { train(); return met(); } });
  if (!met()) throw new Error("the neighbour never gathered a column");
  if (r.problems.length) throw new Error("neighbour: " + r.problems[0]);
}
snap("20-neighbour-column.json", "20. The neighbour's column gathers", "CRAFTED lineage, then played. The named rival colony is about to march on ground the colony holds.", () => V.foeStands(game) && !!V.foe(game).plan);

// ---- the river bank, a fork, visitors and the neighbour at once. Lineage
//      CRAFTED and the landing picked, then played with nobody answering.
const LA = await import("../js/landing.js");
const FO = await import("../js/forks.js");
const EV = await import("../js/events.js");
reset();
seed(24);
grantAllLineage();
game.prestige.flightsTaken = 1;
game.stats.flightsEver = 1;
game.settings.ratios = { forager: 0, excavator: 0, digger: 15, nurse: 5, soldier: 8 };
LA.landAt(game, G.landingOffers().find(o => o.habitat === "river"), true);
{
  const ready = () => V.foeMet(game) && FO.currentFork(game) && EV.waitingEvents(game).length >= 2 &&
    game.landing.phase === "calm" && game.landing.wet === 0 && game.landing.clock < 200 && game.landing.clock > 120;
  const r = play(4 * 3600, { hand: true, stop: () => {
    train();
    const l = game.landing;
    if (l.phase === "rising" && l.clock < 20) G.setEntrance(true);
    if (l.phase === "silt") G.setEntrance(false);
    return ready();
  } });
  if (!ready()) throw new Error("the five ideas never stood together");
  if (r.problems.length) throw new Error("five ideas: " + r.problems[0]);
}
snap("21-all-five-ideas.json", "21. River bank, a fork, visitors and the neighbour", "CRAFTED lineage and landing, then played. The river rises within a few minutes, the shaft waits at a fork, visitors wait at the entrance and the neighbour stands in the Territory.", () => LA.habitatOf(game) === "river" && !!FO.currentFork(game) && EV.waitingEvents(game).length >= 2);

// ---- a push away from the neighbour's region: she is still under fog, and the
//      sector the column takes within the minute stands next to hers
reset();
seed(77);
grantAllLineage();
{
  const near = () => {
    if (!V.foeStands(game) || V.foeMet(game)) return false;
    const t = T.territory(game), to = T.nextTarget(game);
    return to >= 0 && t.sortieTimer < 60 && t.sortieTimer > 40 && T.offence(game) > T.targetPower(game, t.cells[to]) * 1.1 &&
      T.neighbours(t.cells[to]).some(j => t.cells[j].foe);
  };
  const r = play(6 * 3600, { hand: true, stop: () => { train(); return near(); } });
  if (!near()) throw new Error("the neighbour's region was never one push away");
  if (r.problems.length) throw new Error("region: " + r.problems[0]);
}
snap("23-before-the-neighbour.json", "23. One push from the neighbour's region", "CRAFTED lineage, then played. The next push, within a minute, takes ground beside a region nobody has seen yet.", () => V.foeStands(game) && !V.foeMet(game));

// ---- a region round the nest has fallen, and the legions go for it within
//      the minute. A guarded colony seldom loses one, so the loss is CRAFTED.
const HG = await import("../js/homeground.js");
reset();
seed(12);
grantAllLineage();
until("ground", () => { train(); return H.huntUnlocked(game) && H.heldCells(game).length >= 20 && !H.marchesOut(game).length; }, 6 * 3600);
{
  const cell = game.hunt.cells.filter(c => c.held && !c.monster && c.ring === 2)[0];
  Object.assign(cell, { held: false, lost: true, monster: "aardvark", mod: "plain" });
  game.hunt.patrolTimer = 40;
}
snap("24-ground-to-retake.json", "24. A region has fallen, the army is coming", "CRAFTED lineage, then played; the fallen region is CRAFTED too. Something stands on ground the colony held. Half the army and the Patrollers go for it within the minute.", () => game.hunt.cells.some(c => c.lost && !c.held && c.monster));

// ---- twenty-nine of the thirty regions held, and the last column on its way:
//      the Territory opens within the minute
{
  const last = () => {
    const h = game.hunt;
    if (!h || !h.cells || H.groundWon(game) || H.heldCells(game).length !== H.CELLS - 1) return false;
    const open = h.cells.findIndex(c => !c.held);
    const m = H.marchesOut(game).find(x => x.cell === open);
    return !!m && m.out > 8 && !m.walk === !!h.cells[open].monster && Math.min(h.advanceTimer, h.spawnTimer) > m.out + 2 &&
      R.regionDefence(game, h.cells[open]) * 0.6 > H.plainPower(game, h.cells[open], R.monsterPower(game));
  };
  // not every colony takes the last region on its own like this, so a few are tried
  let r;
  for (let n = 5; n < 25; n++) {
    reset();
    seed(n);
    grantAllLineage();
    r = play(3 * 3600, { hand: true, stop: () => { train(); return last() || H.groundWon(game); } });
    if (last()) break;
  }
  if (!last()) throw new Error("the circle was never one column short");
  if (r.problems.length) throw new Error("circle: " + r.problems[0]);
}
snap("25-one-region-left.json", "25. One region left round the nest", "CRAFTED lineage, then played. 29 of 30 regions are held and a column is on its way to the last. The Territory opens within a minute.", () => H.heldCells(game).length === H.CELLS - 1 && !H.groundWon(game));

// ---- winged queens: save 6 with three ready, two of them bound for one place
reset();
seed(6);
S.stashSave(JSON.parse(readFileSync(OUT + "06-flight-ready.json", "utf8")));
G.load();
G.landingOffers();
game.alates.ready = ["river", "hills", "river"];
snap("22-winged-queens.json", "22. Winged queens ready", "CRAFTED from save 6: three winged queens, two on a riverbank and one in the hills. Not flown.", () => G.flightReady() && G.flightLands().some(p => p.queens === 2));

// ---- a plan for the night. Lineage and most studies CRAFTED, then played; the
//      plan is written and the shaft is on a way of its own choosing.
const PL = await import("../js/plans.js");
reset();
seed(70);
grantAllLineage();
game.prestige.flightsTaken = 1;
game.stats.flightsEver = 1;
game.settings.ratios = { forager: 0, excavator: 0, digger: 20, nurse: 5, soldier: 8 };
play(60 * 60, { hand: true });
Object.assign(game.research.level, { trails: 3, rounds: 1, settlers: 1, below: 1, doors: 1 });
for (const s of [["garden", 4], ["guard", 3], ["workings", 1]]) PL.addStep(game, { k: "room", r: s[0], to: (game.dig[s[0]] || 0) + s[1] });
for (const s of [["tandem", 3], ["brood", 5], ["shifts", 3], ["stores", 2]]) PL.addStep(game, { k: "study", id: s[0], to: s[1] });
for (const w of ["wet", "old", "wet", "dark", "old"]) PL.addWay(game, w);
for (const [k, v] of [["nest", "in"], ["war", "war"], ["cavern", 1.5]]) PL.setPlan(game, k, v);
play(4 * 60, { hand: true });
snap("70-plan-for-the-night.json", "70. A plan for the night", "CRAFTED lineage and studies, then played. A plan with rooms, studies, five forks, places below and door ants: skip 8 h as time away and read the report.", () => PL.planWays(game).length === 5 && !!FO.currentLeg(game));
// ---- the resets by tier: save 19 with jelly and scent in hand, played until two
//      daughters have raised enough to leave some, and a winged queen ready
reset();
seed(60);
S.stashSave(JSON.parse(readFileSync(OUT + "19-supercolony-two-nests.json", "utf8")));
G.load();
G.budNest(SC.buddableCells(game).filter(x => x.cell.area !== game.nests[0].seat.area).sort((a, b) => b.cell.ring - a.cell.ring)[0].index,
  SC.nestTraits(game).slice(0, 3));
play(1500, { hand: true });
game.prestige.royalJelly = Math.max(game.prestige.royalJelly, 400);
game.prestige.royalJellyTotal = Math.max(game.prestige.royalJellyTotal, 400);
game.kin.scent = game.kin.total = 40;
G.landingOffers();
game.alates.ready = ["river", "hills", "river"];
game.moments.list = [];
snap("60-resets-by-tier.json", "60. Resets by tier: flight, matriline and crossing all ready", "CRAFTED from save 19: 400 Royal Jelly and 40 kin scent in hand, two grown daughter nests, three winged queens ready. Spend on the Nuptial and Supercolony tabs, then take any of the three.",
  () => G.flightReady() && G.matrilineReady(game) && KI.crossingReady(game) && game.nests.length === 2);

// ---- the same line with six trials cleared once, so every automation is kept
game.stats.bestTrial = { generic: { sealed: 1, sterile: 1, callow: 1, siege: 1, barren: 1, drought: 1 } };
game.challenges = { generic: { sealed: 1, sterile: 1, callow: 1, siege: 1, barren: 1, drought: 1 } };
snap("61-automation-kept.json", "61. Trials keep the automation: cross and watch", "CRAFTED: save 60 with six trials cleared once. After a new matriline or a crossing the next colony sheds, builds, buys and lays by itself.",
  () => KI.crossingReady(game));

// ---- one flight taken: the automations for sale, building among them
reset();
seed(62);
play(60 * 60, { hand: true, stop: () => pop() >= 1000 });
giveQueen();
G.doFlight();
game.prestige.royalJelly = game.prestige.royalJellyTotal = 20;
game.moments.list = [];
play(6 * 60, { hand: true });
snap("62-builders-for-sale.json", "62. Automatic building for sale", "CRAFTED: the second colony after a first flight, 20 Royal Jelly in hand and nothing bought. Builders' Instinct is on the Nuptial tab.",
  () => game.prestige.royalJelly >= 20 && !G.automationOn("autoBuild"));

// ---- rooms to place: a second colony whose ants chose every spot themselves,
//      with the shaft at 1.2 m and food in hand for the player to do better
const HD = await import("../js/humid.js");
reset();
seed(30);
grantAutomation();
game.settings.ratios = { forager: 0, excavator: 0, digger: 20, nurse: 5, soldier: 8 };
until("1.2 m", () => game.dig.depth >= 12 && game.dig.garden >= 2, 3 * 3600, { stop: () => {
  if (game.dig.depth >= 6 && game.dig.garden < 2) G.buildRoom("garden");
  if (H.huntUnlocked(game) && !game.dig.guard) G.buildRoom("guard");
  return game.dig.depth >= 12 && game.dig.garden >= 2;
} });
game.settings.autoLay = false;
game.food = Math.max(game.food, 5e6);
snap("30-rooms-to-place.json", "30. Rooms to place", "CRAFTED: automation granted, 5M food banked, laying switched off. The ants chose every spot; most rooms have a better one.",
  () => HD.rooms(game).length >= 4 && HD.freeSpots(game).length >= 8);

// ---- two trials under way. The lines are CRAFTED: save 10 as a Leafcutter
//      two points short of finished with the Fire ant behind her, and as she is.
const atTrial = (id, line) => {
  reset();
  seed(40);
  S.stashSave(JSON.parse(readFileSync(OUT + "10-trials-open.json", "utf8")));
  G.load();
  line();
  if (!G.enterChallenge(id)) throw new Error(id + " could not be entered");
};
atTrial("sp_atta", () => {
  Object.assign(game.matriline, { species: "atta", resets: 2, finished: ["solenopsis"] });
  Object.assign(game.settings.ratios, SP.speciesRatios("atta"));
  game.stats.speciesFlights = { atta: 18 };
});
until("the garden nearly met", () => G.challengeCount() >= C.challengeTargetAmount(game, C.activeChallenge(game)) - 15, 3 * 3600);
game.moments.list = [];
snap("40-trial-nearly-met.json", "40. A trial about to be met", "CRAFTED line, then played. A Leafcutter in the Blighted Garden, 15 ants short. Claiming it finishes her, which opens the Supercolony.",
  () => game.challenge === "sp_atta" && !G.challengeMet());
atTrial("blight", () => { game.challenges = { generic: { blight: 1 } }; game.stats.bestTrial = { generic: { blight: 1 } }; });
until("a sick colony", () => C.blightShare(game) >= 0.3 && pop() >= 120, 3600, { hand: true });
game.moments.list = [];
snap("41-the-blight.json", "41. The Blight, a third of the colony sick", "CRAFTED line, then played with nobody carried out.", () => C.blightShare(game) >= 0.29);

// ---- one of each building, all there to be raised
reset();
seed(50);
game.settings.ratios = { forager: 0, excavator: 3, digger: 15, nurse: 5, soldier: 8 };
play(16 * 60, { hand: true });
game.food = Math.max(game.food, 2e6);
game.moments.list = [];
snap("50-buildings.json", "50. Buildings to raise", "A first colony after 16 minutes, by hand, with 2M food banked (CRAFTED).",
  () => game.dig.gallery >= 6 && game.dig.garden > 0);

// ---- the same colony an hour on: mutants of every kind, a hero, some ready
//      to be raised a rank, and a raid close enough to teach her something
play(74 * 60, { hand: true });
until("a second hero", () => MU.kindMutants(game, "soldier").length >= 2, 3600);
{
  const hero = MU.kindMutants(game, "soldier")[0];
  hero.won = Math.max(hero.won, 25);
  hero.l = MU.TOP_LEVEL;
  MU.touchMutants(game);
}
game.protein = Math.max(game.protein, 25000);
game.raidTimer = 45;
game.moments.list = [];
snap("51-mutants.json", "51. Mutants and a hero", "CRAFTED: save 50 played on for more than an hour, 25K protein, the eldest hero ready for the next rank, a raid in 45 seconds.",
  () => MU.kindMutants(game, "soldier").length >= 2 && MU.mutantsOf(game).some(m => !MU.rankWaits(m)));

// ---- the unique buildings: a finished lineage whose line has cleared some
//      trials, half an hour in, with two put up and the food to go on
reset();
seed(52);
grantAllLineage();
Object.assign(game.prestige, { flightsTaken: 4 });
game.stats.flightsEver = 4;
game.stats.bestTrial = { generic: { drought: 2, siege: 1, barren: 1, sealed: 1, callow: 1 } };
game.challenges = { generic: { drought: 2, siege: 1, barren: 1, sealed: 1, callow: 1 } };
game.settings.ratios = { forager: 0, excavator: 3, digger: 15, nurse: 5, soldier: 8, herder: 3, gardener: 2 };
until("half an hour", () => pop() >= 6000, 2 * 3600);
// the automatic buying has put up all it could; this save is for doing it by hand
game.dig.halls = {};
game.food = Math.max(game.food, 5e9);
for (const id of ["cistern", "bastion"]) G.raiseUnique(id);
G.raiseUnique("cistern", "well");
game.settings.autoBuy = game.settings.autoBuild = false;
game.food = Math.max(game.food, 2e8);
game.moments.list = [];
snap("52-unique-buildings.json", "52. Unique buildings", "CRAFTED: finished lineage, five trials cleared, played to 6,000 ants. Two unique buildings stand, three wait, four are locked. Automatic buying is off.",
  () => game.dig.halls.cistern && game.dig.halls.cistern.well >= 1 && !!game.dig.halls.bastion);
// ---- the end of an autumn: lineage CRAFTED, then played on neutral land
const WI = await import("../js/winter.js");
reset();
seed(29);
grantAllLineage();
game.prestige.flightsTaken = 1;
game.stats.flightsEver = 1;
game.settings.ratios = { forager: 0, excavator: 0, digger: 15, nurse: 5, soldier: 12 };
{
  const ready = () => WI.isAutumn(game) && game.winter.times === 1 && game.winter.clock <= 120;
  play(3 * 3600, { stop: () => { if (D.closeResearchReady(game)) { game.food += D.closeResearchCost(game); G.researchClose(); } return ready(); } });
  if (!ready()) throw new Error("the second autumn never came");
}
snap("80-winter-coming.json", "80. Winter in two minutes", "CRAFTED lineage, then played. Autumn is nearly over, the winter store is filling, the entrance can be closed and the Hunt is open. Ten minutes of winter follow.", () => WI.isAutumn(game) && game.dig.research);

// saves made elsewhere (save 90) keep their place on the list
const made = new Set(index.map(s => s.file));
for (const old of JSON.parse(readFileSync(OUT + "index.json", "utf8"))) if (!made.has(old.file)) index.push(old);
index.sort((a, b) => parseInt(a.file) - parseInt(b.file));
writeFileSync(OUT + "index.json", JSON.stringify(index, null, 1));

// read each one back through the game's own load path
let bad = 0;
for (const entry of index) {
  reset();
  const data = JSON.parse(readFileSync(OUT + entry.file, "utf8"));
  data.lastSave = Date.now();
  if (!S.stashSave(data)) { console.log("  could not stash " + entry.file); bad++; continue; }
  G.load();
  const want = checks[entry.file];
  if (Math.abs(pop() - want.pop) > 0.5 || (want.check && !want.check())) {
    console.log("  bad load " + entry.file + " (pop " + pop() + ", saved " + want.pop + ")");
    bad++;
  }
}
console.log("\n" + index.length + " saves written to dev/saves/, " + bad + " failed to load back");
if (bad) process.exitCode = 1;
