// Resets go by tier: a higher one ends everything below it and a lower one never
// touches what is above. Flight, trial, matriline, crossing, and what each pays.
import { G, A, C, P, S, game, seed, reset, giveQueen, grantAllLineage, play } from "./harness.mjs";
import { lineAs } from "./line.mjs";
const M = await import("../js/matriline.js");
const T = await import("../js/royaltable.js");
const K = await import("../js/kin.js");
const H = await import("../js/hunt.js");
const SC = await import("../js/supercolony.js");
const SP = await import("../js/species.js");
const SCM = await import("../js/score.js");
const bad = [];
const note = (ok, m) => { if (!ok) bad.push(m); };
const near = (a, b, e = 0.06) => Math.abs(a - b) <= e;

// a full lineage, two species finished, and `n` daughters on different ground
function supercolony(n) {
  reset(); seed(5); grantAllLineage();
  game.prestige.flightsTaken = 3;
  game.matriline.finished = SP.SPECIES.slice(0, 2).map(s => s.id);
  game.kin.before = true;
  play(25 * 60, { hand: true });
  const used = new Set();
  for (let i = 0; i < n; i++) {
    const at = game.hunt.cells.findIndex(c => c.ring === 3 && !used.has(c.area) && !c.nest);
    const cell = game.hunt.cells[at];
    used.add(cell.area);
    Object.assign(cell, { held: true, monster: null, boss: false });
    note(G.budNest(at, SC.nestTraits(game).slice(0, 3)), "could not bud");
  }
  play(20 * 60, { hand: true });
}

let homes = [];

// what belongs to the supercolony, which nothing but the crossing may move
const above = () => JSON.stringify([SC.nests(game).map(n => [Object.assign({}, n.seat, { kind: 0, sends: 0 }), n.ants, n.traits, n.run.peakPopulation]),
  game.kin.scent, game.kin.levels, game.kin.homes, game.traits, game.seat && [game.seat.no, game.seat.area, game.seat.ring]]);

console.log("=== A FLIGHT ENDS ONE COLONY AND NOTHING ABOVE IT ===");
supercolony(2);
giveQueen();
{
  const was = above(), scent = K.scentEarned(game), traits = SC.nestTraits(game).join();
  const reward = G.flightReward(), had = T.jellyInHand(game);
  note(reward > 0, "a colony that can fly is worth nothing");
  G.doFlight();
  note(near(T.jellyInHand(game) - had, reward), "jelly paid differs from the figure shown");
  note(A.population(game) === 0, "the colony outlived its flight");
  note(above() === was, "the flight touched the supercolony");
  note(SC.nestTraits(game).join() === traits, "the nest lost traits it had earned: " + SC.nestTraits(game));
  note(near(K.scentEarned(game), scent) && game.kin.crossings === 0, "a flight moved the scent");
  note(!G.flightReady() && G.flightReward() === 0, "a second flight is paid for the nests that stand");

  // a daughter flies for herself: her ground, her traits and her sisters stay
  G.focusNest(0);
  const seat = JSON.stringify([game.seat.no, game.seat.area, game.seat.ring]), born = JSON.stringify(game.traits);
  const raised = SC.raisedHere(game), hers = SC.nestTraits(game).join(), sister = JSON.stringify(SC.nests(game).map(n => n.ants));
  const left = K.scentEarned(game);
  giveQueen();
  const pays = G.flightReward(), jelly = T.jellyInHand(game);
  note(G.doFlight() > 0 && near(T.jellyInHand(game) - jelly, pays), "a daughter could not fly");
  note(JSON.stringify([game.seat.no, game.seat.area, game.seat.ring]) === seat && JSON.stringify(game.traits) === born, "a daughter lost her place");
  note(SC.raisedHere(game) === raised && SC.nestTraits(game).join() === hers && near(K.scentEarned(game), left), "a daughter lost what she had raised");
  note(JSON.stringify(SC.nests(game).map(n => n.ants)) === sister, "a daughter's flight touched a sister");
  play(300, { hand: true });
  note(SC.raisedHere(game) === raised, "a small colony counts on top of the last one");
  G.focusNest(SC.nests(game).findIndex(n => n.seat.no === 1));
}

console.log("=== A TRIAL TOO, IN ONE NEST AT A TIME ===");
{
  play(25 * 60, { hand: true });
  game.alates.ready = [];
  const saved = JSON.stringify(game);
  const jelly = T.jellyInHand(game), flights = game.prestige.flightsTaken;
  note(!G.flightReady() && G.enterChallenge("drought"), "could not enter");
  note(T.jellyInHand(game) === jelly && game.prestige.flightsTaken === flights, "a colony that could not fly was paid");
  S.applySave(game, JSON.parse(saved), JSON.parse(saved)); A.touchBrood(); K.noteHomes(game);
  giveQueen();
  const was = above(), reward = G.flightReward();
  note(G.enterChallenge("drought"), "could not enter from a colony that can fly");
  note(near(T.jellyInHand(game) - jelly, reward) && game.prestige.flightsTaken === flights + 1, "entering did not count as the flight");
  note(above() === was, "the trial touched the supercolony");
  note(game.food === 0 && A.population(game) === 0, "the trial did not start empty");
  note(!K.crossingReady(game), "the line can cross out of a trial");
  const before = SC.nests(game).map(n => A.population(n));
  play(300, { hand: true });
  note(SC.nests(game).every((n, i) => !n.challenge && A.population(n) > before[i]), "the sisters do not run on beside a trial");
  G.focusNest(0);
  note(!game.challenge && G.trialElsewhere() && !G.enterChallenge("siege"), "two nests are in a trial at once");
  G.focusNest(SC.nests(game).findIndex(n => n.challenge));
  note(game.challenge === "drought", "the trial was lost by looking away");
  const code = G.exportSave();
  G.focusNest(0);
  const away = G.exportSave();
  note(G.importSave(away) && G.trialElsewhere(), "a save lost the trial of a nest nobody plays");
  G.importSave(code);
  const after = T.jellyInHand(game);
  G.abandonChallenge();
  note(T.jellyInHand(game) === after && SC.nests(game).length === 2, "giving up was paid, or ended a nest");
}

console.log("=== A NEW MATRILINE ENDS THE LINEAGE, NOT THE NESTS ===");
{
  play(30 * 60, { hand: true });
  giveQueen();
  game.prestige.royalJellyTotal = 200; game.matriline.gate = null;
  game.prestige.table = { egg: 1, room: 1, pace: 1 };
  const shown = M.haplotypeEarned(game, 1);
  const bare = M.haplotypeEarned(Object.assign({}, game, { prestige: Object.assign({}, game.prestige, { table: {} }) }), 1);
  note(near(shown / bare, 1 + 3 * T.TABLE.haplotype, 0.01), "three levels on the table add " + (shown / bare));
  SC.nests(game)[0].challenge = "drought";
  const was = above(), count = SC.nests(game).length;
  const earned = lineAs("atta");
  console.log("  " + earned + " haplotype");
  note(near(earned, shown, 1e-9), "the matriline paid " + earned + ", shown " + shown);
  note(above() === was && count === SC.nests(game).length, "the matriline touched the supercolony");
  note(!G.trialElsewhere(), "a trial of the old line runs on");
  note(T.tableLevels(game) === 0 && game.prestige.upgrades.length === 0, "the table or the lineage was not cleared");
  // the old line's ants are not paid for again, whichever nest flies
  note(!game.since && SC.nests(game).every(n => n.since.ants === 0 && !n.alates.ready.length), "the count did not start in the nests that stand, or it did in the new colony");
  G.focusNest(0);
  giveQueen();
  const stood = A.population(game);
  note(stood > 1000 && !G.flightReady() && G.flightReward() === 0 && G.queenSpace() === 0, "a nest of " + stood + " flies on the old line's ants");
  game.since.ants = 1200; game.raidsWon = game.since.won + 10;
  const paid = G.flightReward(), since = game.since;
  // Size on the new ants alone, no Strength for what was beaten in the old line
  // and no Stores for what was put by in it
  const s = SCM.sheet(game);
  note(s.ants === 1200 && s.beaten === 0 && s.minutes === 0 && near(s.size, SCM.SCORE.size * Math.pow(1.2, SCM.SCORE.sizePower)), "a nest that stands counts " + [s.ants, s.beaten, s.minutes]);
  game.since = null;
  const before = G.flightReward();
  game.since = since;
  note(G.flightReady() && paid < before * 0.3, "1,200 new ants pay " + paid + ", all " + stood + " would pay " + before);
  // a daughter takes her share of the count along, so neither is paid for twice
  const spot = game.hunt.cells.findIndex(c => c.ring === 3 && !c.nest);
  Object.assign(game.hunt.cells[spot], { held: true, monster: null, boss: false });
  const hers = G.budNest(spot, []);
  note(hers && hers.since.ants > 0 && hers.since.ants + game.since.ants === 1200 && hers.since.ants < 200, "a daughter took " + (hers && hers.since.ants) + " of the 1,200");
  // the count survives a save, and a save from before it counts every ant
  const code = G.exportSave();
  const kept = JSON.stringify([game.since, SC.nests(game).map(n => n.since)]);
  G.importSave(code);
  note(JSON.stringify([game.since, SC.nests(game).map(n => n.since)]) === kept, "a reload changed the count");
  const old = S.decodeSave(code);
  delete old.since; for (const n of old.nests) delete n.since;
  G.importSave(S.encodeSave(old));
  note(game.since === null && SC.nests(game).every(n => n.since === null) && G.flightAnts() === A.population(game), "an old save lost its ants");
  G.importSave(code);
  play(300, { hand: true, step: 0.5 });
  note(game.since.ants > 1200 - hers.since.ants, "ants raised since are not counted: " + game.since.ants);
  game.nests = game.nests.filter(n => n.seat.no !== hers.seat.no);
  G.focusNest(SC.nests(game).findIndex(n => !n.since));
  const problems = [];
  play(600, { hand: true, problems });
  note(!problems.length, "the nests that stand break under the new line: " + problems[0]);
}

console.log("=== THE CROSSING ENDS EVERYTHING BELOW IT AND PAYS SCENT ===");
{
  grantAllLineage();
  play(1200, { hand: true });
  Object.assign(game.matriline, { haplotype: 9, haplotypeTotal: 30, resets: 3, upgrades: ["mat_lay"], finished: SP.SPECIES.slice(0, 1).map(s => s.id) });
  game.challenges = { atta: { drought: 5 }, generic: { siege: 2 } };
  game.stats.bestTrial = { atta: { drought: 5 }, generic: { siege: 2 } };
  game.stats.speciesFlights = { atta: 40 }; game.stats.speciesQueens = { atta: 3 };
  game.hunt.tier = 4;
  note(!K.crossingReady(game) && G.doCrossing() === 0, "crossed with one species finished");
  game.matriline.finished = SP.SPECIES.slice(0, 2).map(s => s.id);
  game.kin.before = true;
  const two = K.scentEarned(game);
  game.matriline.finished = SP.SPECIES.slice(0, 4).map(s => s.id);
  note(near(K.scentEarned(game) / two, 1.5, 0.05), "two species more add " + K.scentEarned(game) / two);
  game.kin.scent = 100; game.kin.levels = {};
  note(G.buyKin("back") && G.buyKin("back") && G.buyKin("ways"), "could not buy scent");
  note(near(game.kin.scent, 100 - 4 - 8 - 4), "scent spent wrongly: " + game.kin.scent);
  homes = SC.nests(game).map(n => ({ area: n.seat.area, ring: n.seat.ring, traits: n.traits.slice() }));
  const scent = K.scentEarned(game), held = [game.achievementXp, JSON.stringify(game.trophies), game.stats.flightsEver].join();
  const mastery = C.masteryFood(game), levels = JSON.stringify(game.kin.levels);
  note(K.crossingReady(game) && near(G.doCrossing(), scent), "the crossing paid something else than it showed");
  console.log("  " + scent + " scent");
  note(near(game.kin.scent, 84 + scent) && JSON.stringify(game.kin.levels) === levels && game.kin.crossings === 1, "scent was paid wrongly");
  note(!SC.nests(game).length && !game.seat && !game.traits.length && A.population(game) === 0 && !game.hunt.tier, "something of the old coast survived");
  note(game.prestige.royalJelly === 0 && game.prestige.royalJellyTotal === 0 && !game.prestige.flightsTaken && !T.tableLevels(game), "the first tier survived");
  note(game.prestige.upgrades.join() === P.PRESTIGE_UPGRADES.slice(0, 3).map(u => u.id).concat(["prestige_11", "prestige_12"]).join(), "Old Ways and two trials gave " + game.prestige.upgrades);
  const m = game.matriline;
  note(!m.haplotype && !m.haplotypeTotal && !m.resets && !m.species && !m.upgrades.length && !m.finished.length, "the second tier survived");
  play(5);
  note(!m.finished.length && SP.SPECIES.every(s => M.speciesPoints(game, s.id) === 0) && !C.challengeLevelsTotal(game), "a species is still counted");
  note(C.masteryFood(game) === mastery && C.bestTrialLevel(game, "siege") === 2, "a trial mastery was taken back");
  note([game.achievementXp, JSON.stringify(game.trophies), game.stats.flightsEver].join() === held, "an achievement or a trophy was taken back");
  note(G.superReady() && !K.crossingReady(game), "the line does not own what it crossed for");
  note(game.kin.coming.length === 2 && !game.kin.homes.length, "the two daughters are not on their way");
}

console.log("=== THEY FIND THE NEXT NEST ===");
{
  // nobody lays for a nest nobody plays, so the daughters wait for Brood Instinct
  play(90 * 60, { hand: true, stop: () => A.population(game) > 600 });
  note(!SC.nests(game).length, "a daughter came before the colony could lay by itself");
  grantAllLineage();
  note(G.enterChallenge("drought"), "no trial on the far shore");
  play(40 * 60, { hand: true });
  note(!SC.nests(game).length, "a daughter came into the trial");
  G.abandonChallenge();
  play(3600, { hand: true, stop: () => SC.nests(game).length > 0 });
  note(A.population(game) >= K.KIN.backAt, "a daughter came back at " + A.population(game) + " ants");
  play(3600, { hand: true, stop: () => SC.nests(game).length > 1 });
  const back = SC.nests(game);
  note(back.length === 2 && !game.kin.coming.length, back.length + " daughters came back");
  for (const n of back) {
    const was = homes.find(h => h.area === n.seat.area);
    note(was && was.ring === n.seat.ring && JSON.stringify(was.traits) === JSON.stringify(n.traits), "a daughter came back changed");
  }
  play(600, { hand: true });
  note(back.every(n => A.population(n) > K.KIN.party), "a returned daughter does not grow");
}

console.log("=== KIN IN THE AIR PAYS BOTH LOWER TIERS ===");
{
  game.kin.scent = 100; game.kin.total = 200;
  play(600, { hand: true, stop: () => A.population(game) > 1200 });
  const jelly = G.flightReward();
  game.prestige.royalJellyTotal = 500;
  const haplo = M.haplotypeEarned(game);
  note(jelly > 0 && G.buyKin("air"), "could not buy the air");
  note(near(G.flightReward() / jelly, 1.2, 0.02) && near(M.haplotypeEarned(game) / haplo, 1.2, 0.03), "it adds " + G.flightReward() / jelly + " and " + M.haplotypeEarned(game) / haplo);
}

console.log("=== NESTS SHARE THEIR GROUND, NEVER WITH THEMSELVES ===");
{
  const kindOf = a => H.areaById(a).kind;
  const mine = SC.nests(game).map(n => n.seat);
  const share = K.homeShare(game);
  let want = 0;
  for (const s of mine) if (kindOf(s.area) === kindOf(mine[0].area)) want += H.homeGround(s, kindOf(s.area)) * share;
  note(near(H.kinGround(game, kindOf(mine[0].area)), want, 1e-9), "the first nest's share is wrong");
  G.focusNest(0);
  const own = game.seat;
  note(K.sisterHomes(game).every(h => h.no !== own.no), "a nest shares her own ground with herself");
  note(H.kinGround(game, kindOf(own.area)) < want + 1e-9, "a daughter is paid for her own ground twice");
  G.focusNest(0);
  // the same home twice pays once
  const twin = Object.assign({}, game.kin.homes[0], { no: 99, ring: 1 });
  const before = K.sisterHomes(game).length;
  game.kin.homes.push(twin);
  note(K.sisterHomes(game).length === before, "two sisters on one kind of ground both paid");
  game.kin.homes.pop();
}

console.log("=== THE ROYAL TABLE ===");
{
  game.prestige.royalJelly = 100;
  const cap = A.populationCap(game), egg = A.eggPrice("forager", 100, game), hatch = A.hatchRate(game);
  note(T.tableCost(game, "egg") === 8 && G.feedTable("egg"), "could not feed the table");
  note(T.tableCost(game, "egg") === 10 && T.tableCost(game, "room") === 10 && T.tableCost(game, "fight") === 10, "the price did not rise: " + T.tableCost(game, "egg"));
  note(near(A.eggPrice("forager", 100, game) * 1.08, egg, egg * 1e-6), "an egg did not get cheaper");
  G.feedTable("room"); G.feedTable("pace");
  note(near(A.hatchRate(game) / hatch, 1.06, 1e-6), "the brood is not faster");
  note(A.populationCap(game) > cap, "the nest has no more room");
  note(near(game.prestige.royalJelly, 100 - 8 - 10 - 12), "jelly left: " + game.prestige.royalJelly);
  game.prestige.royalJelly = 1;
  note(!G.feedTable("egg") && T.tableLevels(game) === 3, "fed without the jelly");
  game.prestige.royalJelly = 100;
  const last = game.prestige.upgrades.pop();
  note(!G.feedTable("egg"), "fed before the lineage was complete");
  game.prestige.upgrades.push(last);
}

console.log("=== SAVES ===");
{
  game.prestige.table = { egg: 2 };
  const code = G.exportSave();
  const was = JSON.stringify([game.prestige.table, game.kin]);
  G.hardReset();
  note(game.kin.scent === 0 && !Object.keys(game.prestige.table).length, "erasing the colony kept something");
  note(G.importSave(code) && JSON.stringify([game.prestige.table, game.kin]) === was, "a save lost the table or the scent");
  for (const junk of [undefined, null, 5, "x", { scent: -3, total: NaN, levels: { back: 99, home: "a", nope: 4 }, coming: [null, { area: 3 }, { area: "loam", ring: 2 }], homes: 7 }]) {
    const old = JSON.parse(JSON.stringify(game));
    if (junk === undefined) { delete old.kin; delete old.prestige.table; } else { old.kin = junk; old.prestige.table = junk; }
    note(G.importSave(btoa(unescape(encodeURIComponent(JSON.stringify(old))))), "an old save did not load");
    const problems = [];
    play(30, { hand: true, problems });
    note(!problems.length && Number.isFinite(game.kin.scent) && T.tableLevels(game) === 0, "a broken save plays wrong: " + problems[0]);
    note(K.kinLevel(game, "back") <= 5, "more levels than there are");
  }
}

console.log("=== A NEST IN THE BACKGROUND DOES NOT DISTURB THE ONE BEING PLAYED ===");
{
  // the brood room and the queen's are raised on what the tick before ran into,
  // and one note for every nest let the sisters wipe it
  supercolony(2);
  for (const n of SC.nests(game)) note(Array.isArray(n.dig.rooms), "a daughter raised rooms that are on no map");
  giveQueen(); G.doFlight();
  play(12 * 60, { hand: true });
  console.log("  after 12 minutes: brood room " + game.dig.brood + ", royal chamber " + game.dig.royal + ", " + A.population(game) + " ants");
  note(game.dig.brood > 3 && game.dig.royal > 3, "the nest being played does not build while others stand: " + game.dig.brood + ", " + game.dig.royal);
}

console.log("=== JELLY SELLS THE BUILDING, TRIALS KEEP THE AUTOMATIONS ===");
{
  const KP = await import("../js/keepers.js");
  const automations = P.PRESTIGE_UPGRADES.filter(u => u.effect.type === "automation").map(u => u.id);
  note(automations.every(id => KP.KEEPERS.some(k => k.id === id)), "an automation no trial keeps");
  note(KP.KEEPERS.every(k => C.challengeById(k.trial) && C.challengeById(k.trial).open), "a keeper names no open trial");
  const fresh = trials => { reset(); seed(9); grantAllLineage(); game.prestige.flightsTaken = 2; game.stats.bestTrial = { generic: trials }; game.matriline.finished = SP.SPECIES.slice(0, 2).map(s => s.id); };
  // building is its own switch now
  fresh({});
  game.settings.autoBuild = false;
  play(1200);
  const none = game.dig.gallery || 0;
  game.settings.autoBuild = true; game.settings.autoBuy = false;
  play(300);
  note(!none && game.dig.gallery > 0, "the switch does not decide the building: " + none + " then " + game.dig.gallery);
  game.prestige.upgrades = game.prestige.upgrades.filter(id => id !== "prestige_14");
  note(!G.automationOn("autoBuild") && G.automationUnlocked(game, "autoBuy"), "building comes without being bought");
  // none cleared, one cleared, all cleared: through a matriline and a crossing
  for (const [trials, want] of [[{}, []], [{ barren: 1 }, ["prestige_10"]],
    [Object.fromEntries(KP.KEEPERS.map(k => [k.trial, 1])), automations.concat(["prestige_15"])]]) {
    fresh(trials);
    game.prestige.royalJellyTotal = 500;
    note(lineAs("atta") > 0, "no matriline");
    note(game.prestige.upgrades.slice().sort().join() === want.slice().sort().join(), "a matriline left " + game.prestige.upgrades);
    note(G.automationOn("autoShed") === (want.length > 1), "shedding is " + G.automationOn("autoShed"));
    if (want.length > 1) { play(1500); note(A.population(game) > 60 && game.dig.gallery > 0, "a kept line does not run by itself: " + A.population(game)); }
    game.nests = [Object.assign(JSON.parse(JSON.stringify({ ants: game.ants, eggs: [], traits: [], run: { peakPopulation: 5000 } })), { seat: SC.daughterSeat(2, "loam", 2, 0) })];
    game.matriline.finished = SP.SPECIES.slice(0, 2).map(s => s.id);
    note(G.doCrossing() > 0, "no crossing");
    note(game.prestige.upgrades.slice().sort().join() === want.slice().sort().join(), "a crossing left " + game.prestige.upgrades);
    note(G.automationOn("autoShed") === (want.length > 1), "shedding after the crossing is " + G.automationOn("autoShed"));
  }
  // a save from when Nest Memory built as well
  fresh({});
  const old = JSON.parse(JSON.stringify(game));
  delete old.settings.autoBuild; old.settings.autoBuy = false; old.prestige.upgrades = ["prestige_9"];
  note(G.importSave(btoa(unescape(encodeURIComponent(JSON.stringify(old))))) && game.prestige.upgrades.join() === "prestige_9,prestige_14" && !game.settings.autoBuild, "an old Nest Memory lost its building");
  G.setSetting("autoBuild", true); game.prestige.upgrades = ["prestige_9"];
  G.importSave(G.exportSave());
  note(game.prestige.upgrades.join() === "prestige_9", "a new save is given the building");
}

console.log("=== A PRESS IN ONE NEST IS NEVER THE ANSWER IN ANOTHER ===");
{
  const TC = await import("../js/trialcards.js");
  const now = Date.now; let clock = 1e9; Date.now = () => clock;
  const button = { dataset: {} };
  game.seat = { no: 1 };
  note(!TC.trialConfirmed(button, () => {}) && TC.trialAsking(button), "the first press does not ask");
  clock += 1000; game.seat = { no: 2 };
  note(!TC.trialAsking(button) && !TC.trialConfirmed(button, () => {}), "a question asked in one nest is answered in another");
  clock += 100;
  note(!TC.trialConfirmed(button, () => {}), "a double click confirms");
  clock += 900;
  note(TC.trialConfirmed(button, () => {}), "the second press does not confirm");
  Date.now = now;
}

console.log("\n--- " + (bad.length ? bad.join("\n") : "a lower reset never touches a higher tier") + " ---");
process.exit(bad.length ? 1 : 0);
