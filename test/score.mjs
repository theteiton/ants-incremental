// The colony score: what it is counted from, what it pays, the last brood, what
// a lost attack takes, and that no reset and no old save loses or doubles any of it.
import { A, G, P, R, S, game, seed, reset, giveQueen, grantAllLineage, play } from "./harness.mjs";
import { lineAs } from "./line.mjs";
const Q = await import("../js/alates.js");
const SC = await import("../js/score.js");
const T = await import("../js/royaltable.js");
const D = await import("../js/dig.js");
const N = await import("../js/supercolony.js");
const L = await import("../js/library.js");
const bad = [];
const note = (ok, text) => { if (!ok) bad.push(text); };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));
const ants = n => { game.ants.forager += n - A.population(game); };
// a colony past its founding, `n` ants, nothing in the store
function colony(n, full) {
  reset(); seed(11); if (full) grantAllLineage();
  game.stats.flightsEver = game.prestige.flightsTaken = 1;
  G.shedWings();
  Object.assign(game, { emerged: 50, eggs: [], wings: 0, food: 0 });
  ants(n);
  game.tally = SC.blankTally();
}
// an attack on the nest that is won or lost for sure
function attack(win) {
  const kept = Object.assign({}, game.ants);
  if (win) game.ants.soldier = 1e4; else { game.ants.soldier = 0; game.upgrades = {}; }
  const fight = G.resolveRaid();
  note(fight.won === win, "the attack was not " + (win ? "won" : "lost"));
  Object.assign(game.ants, kept);
  return fight;
}

console.log("=== THE SHEET ===");
{
  colony(8000);
  Object.assign(game.tally, { beaten: 1e6, rate: 100 });
  game.food = 100 * 60 * 5;
  giveQueen(4);
  const s = SC.sheet(game), c = SC.SCORE;
  console.log("  8,000 ants: " + [s.size, s.strength, s.stores].map(x => x.toFixed(1)).join(" + ") + ", 4 queens, score " + s.score.toFixed(1) + ", " + s.jelly + " jelly");
  note(near(s.size, c.size * Math.pow(8, c.sizePower)) && near(s.strength, c.strength * Math.pow(100, c.strengthPower)) &&
    near(s.stores, c.stores * Math.sqrt(8) * Math.pow(5, c.storesPower)) && near(s.minutes, 5), "the results are not the formula");
  note(near(s.queenMult, 1 + 3 * c.queen) && near(s.score, (s.size + s.strength + s.stores) * s.queenMult * s.danger), "the score is not the sum times queens and Danger");
  note(near(s.jelly, Math.round(s.score * s.line / c.points * 10) / 10, 1e-9) && s.kinds === null, "it pays " + s.jelly);
  note(G.flightReward() === s.jelly, "the flight pays something else than the sheet shows");
  const flown = game.stats.flightsEver;
  note(G.doFlight() === s.jelly && near(game.prestige.royalJelly, s.jelly) && game.stats.flightsEver === flown + 1, "the flight paid something else");
  const f = game.flights[0];
  note(game.flights.length === 1 && f.queens === 4 && f.jelly === s.jelly && near(f.score, s.score, 1e-3) && game.best.score === f.score && f.danger === 0 && f.way === null && f.auto === false, "the record reads " + JSON.stringify(f));
  note(JSON.stringify(game.tally) === JSON.stringify(SC.blankTally()), "the next colony starts with a tally: " + JSON.stringify(game.tally));
  colony(200); giveQueen();
  note(G.flightReward() === 0, "a colony too small to fly is worth jelly");
  for (let i = 0; i < 14; i++) { ants(1000); giveQueen(); G.doFlight(); G.shedWings(); game.emerged = 50; }
  note(game.flights.length === SC.FLIGHTS_KEPT, "the list keeps " + game.flights.length);
}

console.log("=== WHAT COUNTS AS BEATEN, AND WHAT AS PUT BY ===");
{
  colony(3000);
  const won = attack(true);
  note(won.won && near(game.tally.beaten, won.power) && near(game.tally.spoils, won.food), "a won attack counts " + game.tally.beaten + " of " + won.power);
  note(SC.storeMinutes(game) === 0 || SC.sheet(game).stores < 1e-3, "what the enemy left counts as Stores");
  attack(true);
  const had = game.tally.beaten, lost = attack(false);
  note(!lost.won && near(game.tally.beaten, Math.max(0, had - lost.power)), "a lost attack does not take its strength off");
  for (let i = 0; i < 6; i++) attack(false);
  note(game.tally.beaten === 0 && Number.isFinite(SC.sheet(game).strength), "beaten went under nothing: " + game.tally.beaten + " " + SC.sheet(game).strength);
  // food for protein, and back
  colony(3000); game.tally.rate = 1000; game.food = 60000; game.protein = 1e6; game.raidsWon = 3; game.runTime = 900;
  const before = SC.sheet(game).stores;
  note(G.sellProtein(1e6) > 0 && near(SC.sheet(game).stores, before), "selling protein raises Stores");
  G.buyProtein(G.affordableProtein());
  note(SC.sheet(game).stores <= before + 1e-9, "buying it back raises Stores");
  // a rate that cannot be put on for a moment, or be hidden
  colony(3000);
  for (let i = 0; i < 5; i++) G.tick(1);
  const rate = game.tally.rate;
  game.rallyTime = 30; game.wingStrip = 10; G.tick(1);
  note(rate > 0 && near(game.tally.rate, rate, 0.02), "a rally or a wing moves the rate: " + rate + " to " + game.tally.rate);
  game.rallyTime = game.wingStrip = 0;
  game.ants.forager = 10; G.tick(1);
  note(game.tally.rate >= rate, "sending ants away lowers the rate the store is measured by");
  // what a plan has saved is in the store too
  colony(3000); game.tally.rate = 100; game.plan.saved = 6000;
  note(near(SC.storeMinutes(game), 1), "what the plan has saved does not count");
}

console.log("=== THREE KINDS OF JELLY ===");
{
  colony(8000, true);
  Object.assign(game.tally, { beaten: 1e6, rate: 100 }); game.food = 60000; giveQueen(3);
  const s = SC.sheet(game);
  note(s.kinds && near(s.kinds.brood + s.kinds.battle + s.kinds.store, s.jelly, 1e-3), "the kinds are not the whole pay");
  note(near(s.kinds.brood / s.kinds.battle, s.size / s.strength, 0.02) && near(s.kinds.store / s.kinds.battle, s.stores / s.strength, 0.02), "a kind is not its result");
  G.doFlight();
  note(game.prestige.royalJelly === 0 && near(T.jellyInHand(game), s.jelly, 1e-3) && near(game.prestige.royalJellyTotal, s.jelly, 1e-3) && near(game.stats.jellyEver, s.jelly, 1e-3) && near(game.best.jelly, s.jelly, 1e-3), "the totals do not count the kinds");
  // prices: one ladder for each kind; the own kind goes first, plain jelly after it
  Object.assign(game.prestige, { royalJelly: 5, table: {}, kinds: { brood: 6, battle: 0, store: 100 } });
  const K = T.TABLE.kinds;
  note(T.tableCost(game, "egg") === K.brood.base && T.tableCost(game, "fight") === K.battle.base && T.tableCost(game, "dig") === K.store.base, "first prices");
  note(!G.feedTable("fight") && game.prestige.kinds.store === 100, "Store Jelly was taken for Heavy Heads");
  note(G.feedTable("egg") && game.prestige.kinds.brood === 0 && near(game.prestige.royalJelly, 11 - K.brood.base), "plain jelly was not taken after its own kind: " + game.prestige.royalJelly);
  note(T.tableCost(game, "room") === Math.round(K.brood.base * K.brood.growth) && T.tableCost(game, "fight") === K.battle.base, "one ladder moves another");
  const price = D.roomCost(game, "gallery");
  note(G.feedTable("dig") && G.feedTable("dig") && near(D.roomCost(game, "gallery") * T.tableMultAt("dig", 2), price), "Broad Shoulders does not make a building cheaper");
  note(near(game.prestige.kinds.store, 100 - K.store.base - Math.round(K.store.base * K.store.growth)), "store jelly left " + game.prestige.kinds.store);
  note(near(T.tableHaplotype(game), 1 + 3 * T.TABLE.haplotype), "the Haplotype do not count every level");
}

console.log("=== THE LAST BROOD ===");
{
  colony(4000);
  game.stats.flightsEver = 0; note(!G.lastBroodOpen(), "a first colony has it"); game.stats.flightsEver = 1;
  colony(900); note(!G.lastBroodOpen() && !G.startLastBrood(), "open before the colony can fly");
  colony(4000, true); game.food = 1e9; game.protein = 1e6;
  for (let i = 0; i < 20; i++) G.tick(1);
  const eggs = game.eggs.length, room = G.queenSpace();
  note(eggs > 0 && room === 5 && G.startLastBrood() && Q.lastBroodOn(game) && G.queenSpace() === 10, "room for " + room + " and then " + G.queenSpace());
  note(!G.canLay("forager") && !G.layEgg("forager") && G.layEggs(5, "forager") === 0 && G.affordableEggs("forager") === 0, "a player can still lay");
  const was = A.population(game), gallery = game.dig.gallery, stored = game.food;
  for (let i = 0; i < 400; i++) G.tick(0.5);
  note(game.eggs.length === 0 && A.population(game) >= was + eggs * 0.9, "the brood did not hatch: " + game.eggs.length + " left");
  note(game.dig.gallery === gallery && game.food > stored, "something was bought in the last brood");
  // the first five eat protein, the sixth 40 seconds of food, the next twice that
  game.food = 0; game.protein = 1e6; game.tally.rate = 1000; game.tally.aside = 0;
  note(G.raiseQueens(7) === 7 && game.alates.growing.filter(q => q.food).map(q => q.need).join() === [1, 2].map(k => k * Q.QUEENS.meal * 1000).join(), "needs " + JSON.stringify(game.alates.growing));
  Q.alatesTick(game, 1000, 1, 0, 0);
  note(Q.queensReady(game) >= 5, "the ordinary ones wait for food");
  game.alates.growing = [{ p: 0, need: 40000, food: true }, { p: 0, need: 80000, food: true }]; game.alates.ready = Array(5).fill("hills");
  game.food = 100000; game.tally.aside = 30000;
  Q.alatesTick(game, 60, 4, 0, game.food - game.tally.aside);
  note(Q.queensReady(game) === 6 && near(game.food, 30000) && near(game.alates.growing[0].p / Q.QUEENS.time, 30000 / 80000, 1e-3), "they ate " + (100000 - game.food) + ", and the food got for protein is not theirs");
  // on nothing at all it still comes to an end
  game.food = 0; let t = 0;
  while (game.alates.growing.length && t < 2000) { Q.alatesTick(game, 1, 4, 0, 0); t++; }
  note(t <= Q.QUEENS.slowest, "without food she takes " + t + " s");
  // species points only for the ordinary room
  game.alates.ready = Array(9).fill("hills");
  note(Q.extraQueens(game, 5) === 2, "the last brood brings species points: " + Q.extraQueens(game, 5));
  // called off, and begun again: nothing is gained
  const code = G.exportSave();
  note(G.endLastBrood() === 4 && Q.queensReady(game) === 5 && !Q.lastBroodOn(game) && G.queenSpace() === 0, "called off it kept " + Q.queensReady(game));
  note(G.endLastBrood() === 0 && G.canLay("forager") === (game.food > 0 && G.canLay("forager")), "called off twice");
  for (let i = 0; i < 20; i++) { G.startLastBrood(); G.endLastBrood(); }
  note(Q.queensReady(game) === 5, "starting and stopping made queens");
  G.importSave(code);
  note(Q.lastBroodOn(game) && Q.queensReady(game) === 9, "a reload ended the last brood");
  G.doFlight();
  note(game.flights[0].queens === 9 && !Q.lastBroodOn(game), "the flight did not end it");
  // not in a trial
  colony(4000, true); note(G.enterChallenge("drought"), "no trial"); G.shedWings(); game.emerged = 50; ants(4000);
  note(!G.lastBroodOpen() && !G.startLastBrood(), "a last brood in a trial");
}

console.log("=== WHAT A LOST ATTACK TAKES ===");
{
  for (const [last, want] of [[false, 1], [true, 2]]) {
    colony(4000); giveQueen(3); if (last) G.startLastBrood();
    game.food = 8000;
    const fight = attack(false);
    note(fight.took && fight.took.ready === want && Q.queensReady(game) === 3 - want && fight.took.food === 2000 && near(game.food, 6000), "it took " + JSON.stringify(fight.took));
  }
  colony(4000); game.alates.growing = [{ p: 10, need: 20 }, { p: 90, need: 20 }];
  note(attack(false).took.growing === 1 && game.alates.growing[0].p === 10, "a growing queen is not taken when none is ready");
  // it is said out loud, once for all of them
  const M = await import("../js/moments.js");
  colony(4000); giveQueen(3); G.openHunt();
  for (let i = 0; i < 2; i++) { game.ants.soldier = 0; game.upgrades = {}; game.lossStreak = 0; game.hiding = false; game.ants.scout = 1; game.ants.soldier = 1; game.raidTimer = 0.01; G.tick(0.1); }
  const said = M.momentState(game).list.find(m => m.k === "queenTaken");
  note(said && said.a === 3 - Q.queensReady(game) && said.a > 0 && /winged queen/.test(M.momentKind("queenTaken").title(said)), "nobody said that a queen was taken: " + JSON.stringify(said));
  // held ground takes nothing, nor does a trial
  colony(4000); giveQueen(2); game.food = 8000; G.openHunt(); G.tick(0.1);
  const cell = game.hunt.cells.find(c => c.ring === 1);
  Object.assign(cell, { held: true, monster: "wolf_spider", mod: "plain", size: 1e9, power: 1e9 });
  const food = game.food; const f = R.resolveRaid(game, cell);
  if (!f.won) note(!f.took && Q.queensReady(game) === 2 && game.food === food, "lost ground took from the nest");
  colony(4000, true); G.enterChallenge("drought"); G.shedWings(); game.emerged = 50; ants(3000); game.food = 1000;
  note(attack(false).took === null && game.food === 1000, "a trial's colony is plundered");
  // away nothing is taken: the same hours, with and without a page
  colony(4000); giveQueen(3);
  R.setAway(true); game.food = 8000;
  const night = attack(false); R.setAway(false);
  note(night.took === null && Q.queensReady(game) === 3 && game.food === 8000, "a night took something");
  const save = S.decodeSave(G.exportSave());
  save.lastSave = Date.now() - 4 * 3600e3; save.ants.soldier = 1; save.upgrades = {}; save.hunt.open = false; save.settings.ratios = { forager: 100 };
  G.importSave(S.encodeSave(save));
  console.log("  four hours away: " + game.raidsLost + " lost, " + Q.queensReady(game) + " queens");
  note(game.raidsLost > 0 && Q.queensReady(game) === 3 && !R.isAway(), "the time away lost a queen, or the flag stayed on");
}

console.log("=== RESETS ===");
{
  colony(6000, true); play(400, { step: 0.5 });
  Object.assign(game.prestige, { royalJelly: 10, royalJellyTotal: 500, kinds: { brood: 20, battle: 8, store: 6 } });
  game.matriline.upgrades = ["mat_jelly"];
  // a second nest that stands through it
  const nest = JSON.parse(JSON.stringify(game));
  nest.seat = N.daughterSeat(2, "loam", 2, 0); nest.food = 5000; nest.tally.beaten = 777; nest.runTime = 4000;
  game.seat = N.firstSeat(game); game.nests = [nest]; game.alates.ready = [];
  game.flights = [{ size: 1, strength: 1, stores: 1, queens: 1, danger: 0, way: null, land: null, score: 3, jelly: 1, minutes: 9, auto: false }]; game.best.score = 321;
  note(lineAs("atta") > 0, "no matriline");
  note(game.prestige.royalJelly === 22 && T.jellyInHand(game) === 22, "half of 44 is " + game.prestige.royalJelly + ", kinds " + JSON.stringify(game.prestige.kinds));
  const n = game.nests[0];
  note(n.tally.beaten === 0 && n.tally.rate === 0 && n.tally.aside >= 5000 && n.tally.from === 4000 && n.alates.last === 0, "the nest that stands keeps " + JSON.stringify(n.tally));
  note(game.flights.length === 1 && game.best.score === 321, "the record went with the line");
  G.focusNest(0); G.tick(1);
  note(SC.sheet(game).stores < 1 && SC.colonyMinutes(game) < 1, "what it had put by is paid for in the new line");
  // Living Memory carries food over, and the next colony's score leaves it out
  colony(6000); game.instincts = ["inst_memory", "inst_crop"].concat(G.INSTINCTS.map(i => i.id)); game.food = 1e9; giveQueen(); G.doFlight();
  if (game.food > 0) note(near(game.tally.aside, game.food), "food carried over counts as put by");
  else note(false, "nothing was carried over to test");
}

console.log("=== A SAVE FROM BEFORE THE SCORE ===");
{
  colony(5000, true); play(200, { step: 0.5 });
  const old = JSON.parse(JSON.stringify(game));
  old.version = 9; old.raidsWon = 40; old.alates.ready = ["hills"];
  delete old.tally; delete old.flights; delete old.best.score; delete old.prestige.kinds; delete old.alates.last;
  old.prestige.royalJelly = 77; old.prestige.table = { egg: 3, dig: 2 };
  old.nests = [Object.assign(JSON.parse(JSON.stringify(old)), { seat: N.daughterSeat(2, "loam", 2, 0), nests: [], raidsWon: 10 })];
  old.lastSave = Date.now();
  const was = localStorage.getItem.bind(localStorage);
  for (const k of [S.SAVE_KEY].concat(S.LEGACY_SAVE_KEYS)) localStorage.removeItem(k);
  localStorage.setItem("ants_save_v9", JSON.stringify(old));
  G.load(); G.save();
  note(game.version === 10 && was("ants_save_v9") === JSON.stringify(old) && JSON.parse(was("ants_save_v10")).version === 10, "the v9 save was touched, or v10 was not written");
  note(game.prestige.royalJelly === 77 && T.tableLevels(game) === 5 && game.flights.length === 0 && game.best.score === 0 && game.prestige.kinds.brood === 0, "something of the old save was lost");
  const s = SC.sheet(game), before = 3 * Math.pow(s.ants / 1000, 0.8) * (1 + 40 / 20) * s.line;
  console.log("  a colony with 40 raids won: " + before.toFixed(1) + " before the update, " + s.jelly + " after");
  note(s.old && s.kinds === null && s.jelly >= before * 0.9, "an old colony is paid " + s.jelly + " for " + before);
  note(game.nests[0].tally.old && game.nests[0].tally.beaten > 0 && game.nests[0].tally.beaten < game.tally.beaten, "her sister has no tally of her own");
  G.doFlight();
  note(near(game.prestige.royalJelly, 77 + s.jelly, 1e-3) && game.best.score === 0 && game.flights.length === 1 && !game.tally.old, "its flight set a record, or paid in kinds");
  // the next load reads v10 and never the old one again
  const jelly = game.prestige.royalJelly; G.save(); G.load();
  note(game.prestige.royalJelly === jelly, "the old save was read twice");
  G.hardReset();
  note(was("ants_save_v9") === null && was("ants_save_v10") === null, "erasing left a save behind");
  for (const junk of [null, 5, "x", { beaten: NaN, rate: -4, spoils: "a" }]) {
    const t = SC.cleanTally(junk);
    note(Object.values(t).every(v => v === 0), "junk in a tally: " + JSON.stringify(t));
    note(Object.values(T.cleanKinds(junk)).every(v => v === 0) && SC.cleanFlights([junk, { size: "a" }]).every(f => Number.isFinite(f.score)), "junk in the kinds or the flights");
  }
}

console.log("=== IT HOLDS WHILE A COLONY IS PLAYED ===");
{
  colony(1500, true); const problems = []; let peak = 0;
  for (let i = 0; i < 40; i++) {
    play(30, { step: 0.5, problems });
    const s = SC.sheet(game);
    note([s.size, s.strength, s.stores, s.score, s.jelly].every(x => Number.isFinite(x) && x >= 0), "the sheet broke: " + JSON.stringify(s));
    peak = Math.max(peak, SC.scorePerHour(game, s));
  }
  note(!problems.length, problems[0]);
  note(game.tally.best > 0 && near(game.tally.best, peak, 0.25), "the best hour reads " + game.tally.best + ", seen " + peak);
  for (const id of ["score", "threejellies", "lastbrood"]) note(L.LIBRARY.some(e => e.id === id && L.entryState(game, e) >= 0), "no entry " + id);
}

console.log("\n--- failures ---");
console.log(bad.length ? bad.join("\n") : "none");
process.exit(bad.length ? 1 : 0);
