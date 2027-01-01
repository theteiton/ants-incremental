// Danger: level 0 is the ordinary game, every enemy is multiplied and nothing it
// leaves behind is, the rules that change, what clears a level and what it pays,
// that nobody is paid for a level they only sat through, resets, old saves, the screen.
import { elementFor, descendants } from "./dom.mjs";
const { lineAs } = await import("./line.mjs");
await import("../js/ui.js");
// not the harness: it stands on a page without elements
const G = await import("../js/game.js"), A = await import("../js/ants.js"), R = await import("../js/raids.js"), S = await import("../js/save.js");
const P = await import("../js/prestige.js");
const game = G.game, reset = () => G.hardReset();
const giveQueen = (n = 1) => { for (let i = 0; i < n; i++) game.alates.ready.push(["river", "hills", "farmland"][i % 3]); };
const grantAllLineage = () => { game.prestige.upgrades = P.PRESTIGE_UPGRADES.map(u => u.id); };
function seed(n) { let s = n; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function play(seconds, { step, problems }) {
  for (let t = 0; t < seconds; t += step) G.tick(step);
  for (const x of [game.food, game.protein, A.foodPerSecond(game), R.monsterPower(game), R.combatPower(game), SC.sheet(game).score]) if (!(Number.isFinite(x) && x >= 0)) problems.push("a figure is " + x);
}
const X = await import("../js/danger.js");
const SC = await import("../js/score.js");
const H = await import("../js/hunt.js");
const T = await import("../js/territory.js");
const V = await import("../js/rival.js");
const D = await import("../js/dig.js");
const W = await import("../js/winter.js");
const N = await import("../js/supercolony.js");
const C = await import("../js/challenges.js");
const L = await import("../js/library.js");
const { DANGER } = X;
const bad = [];
const note = (ok, text) => { if (!ok) bad.push(text); };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));
const ants = n => { game.ants.forager += n - A.population(game); };
function colony(n = 6000, level = 0) {
  reset(); seed(5); grantAllLineage();
  game.stats.flightsEver = game.prestige.flightsTaken = 1;
  G.shedWings();
  Object.assign(game, { emerged: 50, eggs: [], wings: 0, food: 0 });
  ants(n); game.ants.soldier = 400; game.tally = SC.blankTally();
  game.raidsWon = 5;
  game.stats.dangerTop = Math.max(level, 3); game.danger.level = level;
}
// an attack on the nest that the army holds `by` times over, or that breaks in
function attack(by) {
  const kept = JSON.stringify(game.ants);
  game.ants.soldier = 1; let guard = 0;
  R.currentMonster(game);
  if (by > 0) while (R.homeDefence(game) < R.attackerPower(game) * H.holdPressure(game) * by && guard++ < 400) game.ants.soldier = Math.ceil(game.ants.soldier * 1.06);
  else { game.ants.soldier = 0; game.ants.forager = 100; game.upgrades = {}; }
  const fight = G.resolveRaid();
  note(fight.won === by > 0, "the attack was not " + (by > 0 ? "won" : "lost"));
  game.ants = JSON.parse(kept);
  return fight;
}
const rule = id => X.DANGER_RULES.find(r => r.id === id);

console.log("=== THE TABLE ===");
{
  note(X.DANGER_RULES.every((r, i, a) => r.name && X.ruleText(r).length > 20 && r.level > (i ? a[i - 1].level : 0)), "a rule without words, or out of order");
  for (const l of [0, 1, 4, 10, 20]) console.log("  Danger " + l + ": enemies x" + X.foeAt(l).toFixed(2) + ", score x" + X.payAt(l).toFixed(2) + ", rules " + X.rulesAt(l).map(r => r.id).join(" "));
  note(X.foeAt(0) === 1 && X.payAt(0) === 1 && X.rulesAt(0).length === 0, "level 0 is not the ordinary game");
}

console.log("=== EVERY ENEMY, AND NOTHING IT LEAVES ===");
{
  colony();
  G.openHunt(); G.tick(0.1); game.monster = null; R.currentMonster(game);
  game.run.peakPopulation = 6000;
  const cell = game.hunt.cells.find(c => c.monster), boss = game.hunt.cells.find(c => c.boss);
  const sector = { ring: 3, rival: "x" };
  const look = () => ({ door: R.attackerPower(game), field: H.cellPower(game, cell, R.monsterPower(game)), boss: H.cellPower(game, boss, R.monsterPower(game)),
    sector: T.sectorPower(game, sector), plain: R.monsterPower(game, true), arms: A.population(game) });
  const base = look();
  note(R.hardness(game) === 1 && R.monsterPower(game) === R.monsterPower(game, true) && near(SC.dangerPay ? 1 : X.dangerPay(game), 1), "level 0 is harder than itself");
  const spoils = R.raidRewards(game, R.monsterPower(game));
  game.danger.level = 2;
  const two = look(), by = X.foeAt(2);
  for (const k of ["door", "field", "boss", "sector"]) note(near(two[k], base[k] * by), k + " is x" + (two[k] / base[k]).toFixed(3) + " at Danger 2");
  const loot = R.raidRewards(game, R.monsterPower(game));
  note(near(loot.food, spoils.food * DANGER.often) && near(loot.protein, spoils.protein * DANGER.often, 0.01), "a harder enemy leaves more: " + JSON.stringify(loot) + " for " + JSON.stringify(spoils));
  note(near(DANGER.often, R.raidInterval(game) / 360) && near(R.raidRewards(game, R.monsterPower(game), true).food, spoils.food), "an hour of attacks brings more, or the map less");
  // also while the first attackers are small at level 0
  colony(); game.raidsWon = 0; game.run.peakPopulation = 6000;
  const small = R.raidRewards(game, R.monsterPower(game)).food; game.danger.level = 1;
  note(near(R.monsterPower(game), 4 * DANGER.foe * R.monsterPower(game, true)) && near(R.raidRewards(game, R.monsterPower(game)).food, small * DANGER.often), "the full first attacker pays more");
  // what is beaten counts with its real strength
  colony(6000, 2); const f = attack(1.5);
  note(near(game.tally.beaten, f.power) && f.power > R.monsterPower(game, true), "the tally does not count the strength it had");
  // the named neighbour
  colony(6000, 0); game.hunt.land = game.hunt.land || "x";
  const t = { cells: [{ ring: 1, sector: 0, held: true, adj: [1] }, { ring: 4, sector: 0, foe: true, seat: true, adj: [0] }], foe: { state: "here", species: "atta", temper: "wary", ants: 5000, arms: 1, spent: 0, mass: 0, serial: 0 } };
  G.openHunt(); game.hunt.world = game.hunt.world || {};
  const strength = l => { game.danger.level = l; return V.foeStrength(game); };
  const kept = T.territory(game); if (kept) { Object.assign(kept, t); note(near(strength(3), strength(0) * X.foeAt(3)), "she is x" + strength(3) / strength(0)); }
}

console.log("=== THE RULES ===");
{
  const at = (id, off) => { colony(6000, rule(id).level - (off ? 1 : 0)); };
  at("first", true); game.raidsWon = 0; note(R.monsterRamp(game) === 0.25, "ramp at 0"); at("first"); game.raidsWon = 0; note(R.monsterRamp(game) === 1 && R.monsterRamp(game, true) === 0.25, "the ramp stays at 1");
  at("bare", true); note(R.raidRewards(game, 1e5).food > 0, "food at 2"); at("bare"); { const r = R.raidRewards(game, 1e5); note(r.food === 0 && r.protein > 0, "beaten enemies still feed: " + JSON.stringify(r)); }
  at("toll", true); game.ants.soldier = 10000; const few = R.winToll(game, 100, 90); at("toll"); game.ants.soldier = 10000; const more = R.winToll(game, 100, 90);
  note(Math.abs(more / few - DANGER.toll) < 0.02 && R.winToll(game, 1000, 90) <= 3, "a won fight costs " + few + " and " + more);
  for (const off of [true, false]) {
    at("poor", off); G.openHunt(); G.tick(0.1);
    for (const c of game.hunt.cells) { c.monster = null; c.boss = false; c.held = true; }
    const x = H.territoryYield(game) - 1; note(off ? x > 0.1 : x === 0, "held ground pays " + x + " at Danger " + game.danger.level);
  }
  at("first", true); const slow = R.raidInterval(game); at("first"); note(near(R.raidInterval(game), slow * DANGER.often) && R.raidInterval(game) === 240, "the wait is " + R.raidInterval(game));
  for (const off of [true, false]) { at("frost", off); game.winter = W.blankWinter(); G.tick(0.1); note(near(game.winter.clock, off ? W.WINTER.first : DANGER.frost, 0.01), "the first autumn in " + game.winter.clock); }
  // a sealed entrance is safe at any level, and hiding has no limit
  colony(6000, 20); game.settings.autoLay = false; game.ants.soldier = 0; for (let i = 0; i < 3000; i++) { game.ants.soldier = 0; G.tick(5); }
  note(game.hiding && game.raidsLost === 0 && game.danger.best === 0 && X.dangerPay(game) === 1, "hiding for four hours: lost " + game.raidsLost + ", paid x" + X.dangerPay(game));
  colony(6000, 20); game.dig.research = true; G.setEntrance(true); for (let i = 0; i < 3000; i++) G.tick(5);
  note(D.entranceClosed(game) && game.raidsLost + game.raidsWon === 5 && X.dangerPay(game) === 1 && game.danger.opens === 0, "a closed entrance was attacked or paid");
}

console.log("=== THREE IN A ROW ===");
{
  colony(6000, 3);
  const pays = [X.dangerPay(game)];
  for (let i = 0; i < 3; i++) { attack(1.1); pays.push(X.dangerPay(game)); }
  console.log("  Danger 3 is paid x" + pays.map(p => p.toFixed(2)).join(", "));
  note(near(pays[0], 1) && near(pays[1], 1.1) && near(pays[2], 1.2) && near(pays[3], 1.3), "the thirds are " + pays);
  note(game.danger.opens === 4 && near(SC.sheet(game).danger, 1.3), "three close wins open " + game.danger.opens);
  attack(0); note(game.danger.row.length === 0 && game.danger.best === 3 && game.danger.opens === 4 && near(X.dangerPay(game), 1.3), "a loss took what was won before");
  // a loss in between
  colony(6000, 3); attack(1.1); attack(1.1); attack(0); attack(1.1);
  note(game.danger.row.length === 1 && game.danger.best === 2 && !game.danger.opens && near(X.dangerPay(game), 1.2), "a broken row: " + JSON.stringify(game.danger));
  // far stronger than it had to be
  for (const [by, opens] of [[1.3, 1], [2, 2], [3, 3], [40, DANGER.opens]]) { colony(6000, 3); for (let i = 0; i < 3; i++) X.noteAttack(game, true, by); note(game.danger.opens === 3 + opens, "won by " + by + " opens " + (game.danger.opens - 3) + ", not " + opens + ": " + game.danger.row); }
  colony(6000, 3); attack(40); attack(40); attack(1.1); note(game.danger.opens === 4, "the closest of the three does not decide");
  // the small first attackers of level 0 count at their full strength
  colony(6000, 0); game.raidsWon = 0; attack(1.2); note(game.danger.row[0] < 1.4, "a quarter of an attacker counts as four times the margin");
  // what is not an attack on the nest
  colony(6000, 3); G.openHunt(); G.tick(0.1); { const c = game.hunt.cells.find(x => x.monster); game.ants.soldier = 1e6; R.resolveRaid(game, c, "retake"); note(!game.danger.row.length, "a fight on the map counts"); }
  colony(); G.enterChallenge("drought"); note(game.danger.level === 0, "a trial stands at " + game.danger.level); G.shedWings(); game.emerged = 50; ants(3000); attack(2); note(!game.danger.row.length, "a trial clears a level");
}

console.log("=== FLIGHTS ===");
{
  colony(6000, 3); for (let i = 0; i < 3; i++) attack(1.1);
  note(G.pickDanger(9) === 4 && G.pickDanger(-4) === 0 && G.pickDanger(2.7) === 2, "the pick is not held to what is open");
  note(G.pickDanger(4) === 4, "the level this flight opens cannot be picked"); giveQueen(); const s = SC.sheet(game);
  G.doFlight();
  note(game.stats.dangerTop === 4 && game.danger.level === 4 && !game.danger.row.length && game.flights[0].danger === 3 && near(game.flights[0].score, s.score, 1e-2), "after it: top " + game.stats.dangerTop + ", level " + game.danger.level + ", " + JSON.stringify(game.flights[0]));
  // never opened by a colony that was not attacked
  colony(6000, 3); giveQueen(); G.doFlight(); note(game.stats.dangerTop === 3, "opened for nothing");
  // down and never up, and what was won stays won
  colony(6000, 3); for (let i = 0; i < 3; i++) attack(1.1);
  note(G.stepDangerDown() && game.danger.level === 2 && near(X.dangerPay(game), 1.2) && !game.danger.row.length && game.danger.opens === 4, "stepped down: " + JSON.stringify(game.danger));
  note(G.stepDangerDown() && G.stepDangerDown() && !G.stepDangerDown() && game.danger.level === 0 && X.dangerPay(game) === 1, "below 0");
  // a trial entered from a flying colony, a new bloodline, the sea
  colony(6000, 3); for (let i = 0; i < 3; i++) attack(1.1); giveQueen(); game.settings.next.danger = 3;
  G.enterChallenge("drought"); note(game.stats.dangerTop === 4 && game.danger.level === 0 && game.settings.next.danger === 3, "into a trial");
  G.abandonChallenge(); note(game.danger.level === 0, "out of a trial");
  colony(6000, 3); game.prestige.royalJellyTotal = 1e6; game.settings.next.danger = 3;
  const nest = JSON.parse(JSON.stringify(game)); nest.seat = N.daughterSeat(2, "loam", 2, 0); nest.nests = []; game.seat = N.firstSeat(game); game.nests = [nest];
  note(lineAs("atta") > 0, "no bloodline");
  note(game.danger.level === 0 && game.settings.next.danger === 0 && X.dangerTop(game) === 3 && X.dangerOpen(game) && game.nests[0].danger.level === 0, "a bloodline: " + JSON.stringify([game.danger, game.settings.next, game.stats.dangerTop, game.nests[0].danger]));
  // a daughter
  colony(6000, 3); for (let i = 0; i < 3; i++) attack(1.1);
  const her = X.daughterDanger(game); note(her.level === 3 && !her.row.length && !her.opens, "a daughter stands at " + JSON.stringify(her));
}

console.log("=== NIGHTS ===");
{
  colony(6000, 25); giveQueen(3);
  const save = S.decodeSave(G.exportSave());
  save.lastSave = Date.now() - 8 * 3600e3; save.food = 1e6; save.settings.autoLay = false; save.settings.autoBuy = false; save.settings.autoBuild = false;
  G.importSave(S.encodeSave(save));
  console.log("  eight hours at Danger 25: " + game.raidsLost + " lost, " + game.alates.ready.length + " queens, " + Math.round(game.food) + " food");
  note(game.raidsLost > 0 && game.alates.ready.length === 3 && game.food >= 1e6, "the night took food or queens");
}

console.log("=== SAVES ===");
{
  colony(6000, 3); attack(1.5); attack(1.5); const was = JSON.stringify(game.danger);
  G.importSave(G.exportSave()); note(JSON.stringify(game.danger) === was && game.stats.dangerTop === 3, "a reload changed " + was + " to " + JSON.stringify(game.danger));
  for (const junk of [null, 7, "x", [], { level: -3, row: "a", best: NaN, opens: 1e99 }, { level: 1e9, row: [NaN, 0.2, 5, 6, 7, 8] }]) {
    const d = X.cleanDanger(junk);
    note(d.level >= 0 && d.level <= DANGER.most && d.row.length <= 3 && d.row.every(x => x >= 1) && d.best <= 3 && Number.isInteger(d.opens) && d.opens <= DANGER.most, "junk: " + JSON.stringify(d));
  }
  const old = (setting, siege, version = 9, more = {}) => {
    colony(3000); const o = JSON.parse(JSON.stringify(game)); o.version = version; delete o.danger; delete o.stats.dangerTop; delete o.stats.dangerOpen; delete o.settings.next;
    if (setting) o.settings.raidDifficulty = setting;
    o.stats.bestTrial = siege ? { generic: { siege: 1 } } : {}; o.challenges = {}; Object.assign(o, more); o.lastSave = Date.now();
    G.importSave(S.encodeSave(o));
    return X.dangerTop(game) + "/" + game.danger.level + "/" + game.settings.next.danger;
  };
  for (const v of [9, 10]) for (const [setting, siege, want] of [["sheltered", 1, 1], ["unchecked", 1, 2], ["hunted", 1, 4], ["relentless", 1, 6], ["relentless", 0, 0], [null, 1, 1]])
    note(old(setting, siege, v) === want + "/0/0", "a v" + v + " save on " + setting + (siege ? "" : " without the siege") + " reads " + X.dangerTop(game) + "/" + game.danger.level);
  // once read it is not read again
  old("relentless", 1); game.stats.dangerTop = 2; G.importSave(G.exportSave()); note(game.stats.dangerTop === 2, "the old setting was read twice");
  G.hardReset(); note(!X.dangerOpen(game) && X.dangerTop(game) === 0, "a new game has it");
}

console.log("=== THE SCREEN ===");
{
  const text = id => [elementFor(id), ...descendants(elementFor(id))].filter(n => !n.hidden).map(n => n.textContent).join(" | ");
  const open = () => { elementFor("tabButton-ants").fire("click"); elementFor("tabButton-prestige").fire("click"); };
  G.hardReset(); G.shedWings(); game.prestige.flightsTaken = game.stats.flightsEver = 1; open();
  note(elementFor("nextDanger").hidden && elementFor("modalDanger").hidden, "shown before it opens");
  colony(6000, 3); attack(1.1); attack(1.1); game.settings.next.danger = 3; open();
  const said = text("nextDanger"); console.log("  " + said.slice(0, 700));
  note(!elementFor("nextBox").hidden && !elementFor("nextDanger").hidden && !elementFor("modalDanger").hidden, "the box is hidden");
  note(/Danger 3/.test(said) && /2\.74 times as strong/.test(said) && /× 1\.30/.test(said) && /Danger 3 is the highest open\. Clear it to open 4/.test(said), "the figures of level 3 are not there");
  note(/2 of 3 attacks on the nest in a row won/.test(said) && /× 1\.20 so far/.test(said) && said.includes(rule("toll").name) && said.includes(rule("bare").name), "the state of this colony, a rule in force or the next one is missing");
  const buttons = descendants(elementFor("nextDanger")).filter(n => n.tagName === "BUTTON");
  note(buttons.length === 3 && buttons[1].disabled && !buttons[0].disabled, "plus is open at the top");
  buttons[0].fire("click"); note(game.settings.next.danger === 2, "minus did nothing");
  buttons[1].fire("click"); note(game.settings.next.danger === 3, "plus did nothing");
  attack(1.1); open(); note(/the flight of this colony opens 4/.test(text("nextDanger")) && !buttons[1].disabled, "what the flight opens is not said"); game.danger.row.pop(); game.danger.opens = 0; game.danger.best = 2; game.settings.next.danger = 3; open();
  buttons[2].fire("click"); note(game.danger.level === 2, "the step down did nothing");
  const sheet = text("scoreSheet"); note(/Danger 2, 2 of 3/.test(sheet), "the sheet says " + sheet);
  elementFor("tabButton-combat").fire("click");
  for (const b of elementFor("combatTabs").children) if (b.dataset.tab === "overview" || /Overview/.test(b.textContent)) b.fire("click");
  note(!elementFor("raidDanger").hidden && /1\.96/.test(elementFor("raidDanger").textContent), "the Combat tab says " + elementFor("raidDanger").textContent);
  game.danger.level = 0; elementFor("tabButton-combat").fire("click"); note(elementFor("raidDanger").hidden, "it speaks of Danger 0");
  G.tick(0.1); note(L.entryState(game, L.LIBRARY.find(e => e.id === "danger")) >= 1, "no Library entry");
}

console.log("=== IT HOLDS WHILE A COLONY IS PLAYED ===");
{
  for (const level of [1, 5, 11, 20]) {
    colony(1500, level); const problems = [];
    play(1500, { step: 0.5, problems }); note(!problems.length && game.danger.level === level, "Danger " + level + ": " + problems[0]);
    console.log("  Danger " + level + ": " + A.population(game) + " ants after 25 min, row " + game.danger.row.length + ", best " + game.danger.best + ", opens " + game.danger.opens);
  }
}

console.log("\n--- failures ---");
console.log(bad.length ? bad.join("\n") : "none");
process.exit(bad.length ? 1 : 0);
