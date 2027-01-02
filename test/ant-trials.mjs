// The trials made for one kind of ant, the great trial, and the trial that plays
// itself: who gets which, what a great trial takes and leaves, and that a colony
// played aside is the same colony a player would have had.
import { readFileSync } from "node:fs";
import { A, C, G, game, seed, reset, play } from "./harness.mjs";
const X = await import("../js/autotrial.js");
const M = await import("../js/matriline.js");
const T = await import("../js/tree.js");
const { fmt } = await import("../js/panels.js");
const W = await import("../js/trialcards.js");

let fails = 0, checks = 0;
const ok = (name, yes, why) => { checks++; if (!yes) { fails++; console.log("  FAIL  " + name + (why === undefined ? "" : "  -- " + why)); } };
let stash = null;
globalThis.localStorage.getItem = k => /lock/i.test(k) ? null : stash;
const dev = name => JSON.parse(readFileSync(new URL("../dev/saves/" + name, import.meta.url), "utf8"));
const open = (name, change) => { reset(); seed(7); const d = dev(name); d.lastSave = Date.now(); if (change) change(d); stash = JSON.stringify(d); G.load(); };
const mine = () => game.challenges[game.matriline.species] || {};
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);

// ---------------------------------------------------- who gets which
const list = T.ANTS.filter(a => a.tier >= 2 && a.tier <= T.LAST_TIER).map(a => a.id);
for (const id of list) {
  reset(); game.matriline.resets = 1; G.becomeAnt(id);
  const hers = C.CHALLENGES.filter(c => (c.group === "ant" || c.species) && C.challengeAvailable(game, c));
  ok(id + " has a trial of her own", hers.length >= 1, hers.map(c => c.id).join());
  for (const c of hers) {
    const levels = C.openTrialLevels(game, c);
    ok(id + " " + c.id + " opens by tier", levels >= 1 && levels <= C.challengeTop(c), levels);
  }
}
reset(); ok("no trial by ant before the first ant", !C.CHALLENGES.some(c => c.group && C.challengeAvailable(game, c)));
for (const [ant, not] of [["eciton", "k_pack"], ["atta", "k_trail"], ["polyergus", "k_herd"]]) {
  reset(); game.matriline.resets = 1; G.becomeAnt(ant);
  ok(ant + " is not asked for what her rules forbid", !C.challengeAvailable(game, C.challengeById(not)), not);
}

// ------------------------------------------------------ the great trial
open("44-before-the-great-trial.json");
{
  const before = { record: JSON.stringify(game.stats.bestTrial), ach: game.achievementLevel, kept: game.prestige.upgrades.length,
    ever: game.stats.challengeLevels, levels: sum(mine()), food: C.challengeReward(game), mastery: C.masteryFood(game) };
  ok("the line has levels to lose", before.levels > 10, before.levels);
  const said = W.trialDetail(C.challengeById("great4"));
  ok("the card says what goes", said.includes("sets back the " + before.levels + " levels"));
  ok("the button says it too", W.trialButtonText(false, false, true, C.challengeById("great4")).includes(before.levels + " trial levels"));
  ok("an ordinary trial's button does not", !W.trialButtonText(false, false, true, C.challengeById("drought")).includes("trial level"));
  ok("entered", G.enterChallenge("great4"));
  ok("levels are gone", sum(mine()) === 0, JSON.stringify(mine()));
  ok("and their food", C.challengeReward(game) === 1);
  ok("the record stays", JSON.stringify(game.stats.bestTrial) === before.record);
  ok("what trials taught stays", C.masteryFood(game) === before.mastery);
  ok("achievements and the count of levels stay", game.achievementLevel === before.ach && game.stats.challengeLevels === before.ever);
  ok("automation stays", game.prestige.upgrades.length === before.kept);
  const asks = C.challengeTargetAmount(game, C.challengeById("great4"));
  ok("the first test asks what the card said", said.includes("Drought: raise " + fmt(asks) + " ants"), asks);
  G.abandonChallenge();
  ok("abandoning does not give them back", sum(mine()) === 0);
}
open("46-third-test.json");
{
  ok("a save in the third test opens there", game.challenge === "great4" && game.trial.stage === 2, JSON.stringify(game.trial));
  game.food = C.challengeTargetAmount(game, C.challengeById("great4")) * 50;
  G.tick(1);
  const met = G.challengeMet();
  ok("food nobody can hold does not pass it", !met || A.population(game) * C.repleteHolds(game) >= C.challengeTargetAmount(game, C.challengeById("great4")) * 0.99);
}
// ----------------------------------------------------- played by itself
open("10-trials-open.json");
ok("closed before the first matriline", !X.autoOpen(game) && X.autoCan(game).length === 0 && !X.startAuto(["drought"]));
open("42-known-levels.json");
{
  ok("five minutes, and one for every step of the achievement", X.autoMinutes(game) >= 5 && X.autoMinutes(game) <= 16, X.autoMinutes(game));
  const held = { ants: JSON.stringify(game.ants), food: game.food, map: JSON.stringify(game.hunt), run: game.runTime, by: game.stats.challengeLevels,
    record: JSON.stringify(game.stats.bestTrial), points: JSON.stringify(game.matriline.finished || {}) };
  ok("starts", X.startAuto(["drought", "sealed"]));
  ok("nothing is entered on the page", !game.challenge);
  let slices = 0; while (X.workAuto(20, 0.05) && slices < 50000) slices++;
  const s = X.autoState();
  ok("it ends", s.over && slices > 5, slices);
  ok("most of it is cleared", s.done.length >= 4, JSON.stringify(s));
  ok("the colony on the page has not moved", JSON.stringify(game.ants) === held.ants && game.food === held.food && game.runTime === held.run && JSON.stringify(game.hunt) === held.map);
  ok("levels are the line's", sum(mine()) === s.done.length, sum(mine()));
  ok("the record is not raised", JSON.stringify(game.stats.bestTrial) === held.record);
  ok("nor the count by hand", game.stats.challengeLevels === held.by);
  ok("it counts as played by itself", M.matrilineAutoLevels(game) === s.done.length);
  ok("and never past the record", !C.CHALLENGES.some(c => C.challengeLevel(game, c.id) > C.bestTrialLevel(game, c.id)));
  ok("a saved game keeps it", (() => { const d = JSON.parse(JSON.stringify(game)); d.lastSave = Date.now(); const n = sum(mine()); stash = JSON.stringify(d); G.load(); return sum(mine()) === n && M.matrilineAutoLevels(game) === n; })());
  ok("starts again", X.startAuto(C.CHALLENGES.map(c => c.id)));
  X.workAuto(5, 0.05);
  const mid = sum(mine());
  G.enterChallenge("siege");
  ok("a trial by hand ends it", !X.workAuto(20, 0.05) && !X.autoRunning());
  ok("and takes nothing", sum(mine()) === mid && game.challenge === "siege");
  ok("nothing plays beside a trial by hand", !X.startAuto(["blight"]));
}

// the same colony by hand and aside clears at the same time, give or take luck
for (const id of ["drought", "sterile"]) {
  const aside = [], hand = [];
  for (const sd of [1, 2, 3]) {
    open("42-known-levels.json"); seed(sd * 101);
    X.startAuto([id]); while (X.workAuto(1000, 1) && !X.autoState().done.length) { /* the first level only */ }
    const first = X.autoState().done[0]; aside.push(first ? first.seconds : 9999); X.stopAuto();
    open("42-known-levels.json"); seed(sd * 101);
    G.enterChallenge(id); X.autoBegin(id);
    let t = 0; while (t < 3600 && !G.challengeMet()) { X.autoPlay(); G.tick(1); t++; }
    hand.push(t);
  }
  const a = aside.sort((x, y) => x - y)[1], h = hand.sort((x, y) => x - y)[1];
  ok(id + ": by itself as long as by hand", Math.abs(a - h) <= 0.25 * h, a + "s aside, " + h + "s by hand");
  console.log("  " + id + " level 1: " + a + " s played aside, " + h + " s on the page");
}

// a level played again never asks for more than it did the first time
open("42-known-levels.json");
for (const c of C.CHALLENGES.filter(x => !x.group && !x.species)) {
  const again = C.challengeTargetAmount(game, c), record = game.stats.bestTrial;
  game.stats.bestTrial = { generic: {} };
  const first = C.challengeTargetAmount(game, c);
  game.stats.bestTrial = record;
  game.stats.trialAsk = Object.assign({}, game.stats.trialAsk, { [c.id]: { 0: { g: 1, f: 1 } } });
  const cheap = C.challengeTargetAmount(game, c);
  ok(c.id + " asks no more than it did", again > 0 && cheap <= again && (c.id === "siege" || cheap <= first), cheap + " " + again + " " + first);
}

// however much else the line has learned, no level asks less than the one before it
for (const held of [0, 1, 2, 3, 4, 5]) for (const id of ["repletes", "callow"]) {
  reset(); game.matriline.resets = 1; G.becomeAnt("dawn");
  const others = Object.fromEntries(C.CHALLENGES.filter(c => !c.group && !c.species && c.id !== id).map(c => [c.id, held]));
  const asks = [0, 1, 2, 3, 4].map(lv => {
    game.challenges = { dawn: Object.assign({ [id]: lv }, others) };
    game.stats.bestTrial = { dawn: Object.assign({ [id]: lv }, others) };
    return C.challengeTargetAmount(game, C.challengeById(id));
  });
  ok(id + " rises with " + held + " levels of everything else", asks.every((n, i) => !i || n >= asks[i - 1]), asks.join(" "));
}

// the last test asks a pack for three times what its ants could hold, others for five
for (const [ant, times] of [["marauder", 3], ["trapjaw", 5]]) {
  open("46-third-test.json"); G.becomeAnt(ant);
  game.trial.held = 1e12;
  ok(ant + " is asked for " + times + " times her hold", Math.abs(C.challengeTargetAmount(game, C.challengeById("great4")) / 1e12 - times) < 0.01);
}

// a pack that plays the great trial itself closes its ranks for the siege, and only for it
open("46-third-test.json"); game.life = { g: "pack", e: "", x: 0, o: 1, n: 0 };
X.autoPlay(); const spread = game.life.o;
game.trial.stage = 1; X.autoPlay();
ok("a pack closes its ranks for the siege of the great trial", spread === 1 && game.life.o === 2, spread + " " + game.life.o);

// every test save of a trial in the middle goes on
for (const file of ["40", "41", "43", "45"]) {
  const index = JSON.parse(readFileSync(new URL("../dev/saves/index.json", import.meta.url), "utf8"));
  const all = index.saves || index, entry = all.find(s => String(s.file).startsWith(file));
  ok("save " + file + " is listed", !!entry); if (!entry) continue;
  open(entry.file);
  const id = game.challenge, problems = [];
  play(120, { hand: true, problems, label: entry.file });
  ok(entry.file + " goes on", !!id && !problems.length, problems[0]);
}

console.log("  " + (checks - fails) + " of " + checks + " checks hold");
process.exit(fails ? 1 : 0);
