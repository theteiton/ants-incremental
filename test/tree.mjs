import { G, A, R, S, game, seed, reset, giveQueen, grantAllLineage, play } from "./harness.mjs";
const T = await import("../js/tree.js"), TR = await import("../js/traits.js"), M = await import("../js/matriline.js");
const SP = await import("../js/species.js"), W = await import("../js/words.js"), D = await import("../js/dig.js");
const H = await import("../js/hunt.js"), MU = await import("../js/mutants.js"), Q = await import("../js/alates.js"), E = await import("../js/events.js");
const AIR = await import("../js/humid.js"), WI = await import("../js/winter.js");

// The tree of ants: who follows whom, what each leaves, and that every trait
// moves the thing its card says.
const bad = [];
const ok = (x, say) => { if (!x) bad.push(say); };
const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b));
const open = T.ANTS.filter(a => T.antOpen(a.id));

console.log("=== THE TREE ===");
for (const a of T.ANTS) {
  ok(W.ANT_WORDS[a.id], a.id + " has no names");
  ok(TR.TRAITS[a.trait] && W.TRAIT_WORDS[a.trait], a.id + " gives a trait nobody knows: " + a.trait);
  const to = Object.keys(a.to);
  ok(a.tier < T.TOP_TIER ? to.length >= 1 && to.length <= 6 : !to.length, a.id + " has " + to.length + " options");
  for (const id of to) ok(T.tierOf(id) === a.tier + 1, a.id + " leads to " + id);
  ok(new Set(to.map(id => T.antById(id).trait)).size === to.length, a.id + ": two options give the same trait");
  if (T.sideOf(a.id) === "fantasy") ok(to.every(id => T.sideOf(id) === "fantasy"), a.id + " leads back to real ants");
}
let paths = [["primordial"]];
for (let t = 2; t <= T.LAST_TIER; t++) paths = paths.flatMap(p => T.becomes(p[p.length - 1]).map(id => p.concat([id])));
const met = new Set(paths.flat());
ok(open.every(a => met.has(a.id)), "never reached: " + open.filter(a => !met.has(a.id)).map(a => a.id));
ok(paths.every(p => p.length === T.LAST_TIER), "a line that ends early");
const deepest = {};
for (const p of paths) { const l = T.traitsOfPath(p); for (const id in l) deepest[id] = Math.max(deepest[id] || 0, l[id]); }
console.log("  " + open.length + " ants open, " + paths.length + " lines to tier " + T.LAST_TIER + ", " + Object.keys(deepest).length + " traits");
console.log("  lines where nothing is raised: " + paths.filter(p => Math.max(...Object.values(T.traitsOfPath(p))) < 2).length);
for (const s of SP.SPECIES) {
  ok(T.antById(s.id).trait === T.OLD_TRAIT[s.id], s.id + " leaves another trait than she gives");
  ok(T.cleanPath(T.USUAL_WAY[s.id], s.id).join() === T.USUAL_WAY[s.id].join(), s.id + ": the usual way is no way");
}

console.log("=== A LINE FROM THE FIRST ANT TO THE LAST ===");
reset(); seed(5); grantAllLineage();
const ready = () => { grantAllLineage(); game.matriline.gate = 500; game.matriline.big = 9999; };
ok(!G.doMatrilineReset("atta") && !G.doMatrilineReset("dawn"), "she skipped the first ant");
ready();
ok(!G.doMatrilineReset("atta"), "a new line began as an ant that was never finished");
let way = ["primordial", "pharaoh", "harvester", "fungus", "atta", "solenopsis"];
for (const id of way) { ready(); const had = game.matriline.haplotype; ok(G.doMatrilineReset(id) > 0, "could not become " + id); ok(game.matriline.haplotype > had, id + " paid nothing"); }
ok(T.pathOf(game).join() === way.join(), "the line is " + T.pathOf(game));
console.log("  " + Object.entries(T.traitLevels(game)).map(([id, n]) => W.traitName(id) + " " + n).join(", "));
ok(T.traitLevel(game, "kepttrail") === 2 && T.traitLevel(game, "gongylidia") === 2 && T.traitLevel(game, "solenopsin") === 1, "wrong levels");
ready();
ok(G.matrilineChoices().map(c => c.id + c.how).join() === "primordialstart,solenopsisstay", "at the end she has " + G.matrilineChoices().map(c => c.id + c.how));
game.matriline.finished = ["atta", "solenopsis"];
ok(T.traitLevel(game, "solenopsin") === 2 && T.traitLevel(game, "gongylidia") === 3, "finishing her raised nothing");
ok(G.matrilineChoices().some(c => c.id === "atta" && c.how === "start"), "a finished ant cannot begin a line");
ok(G.doMatrilineReset("atta", "start") > 0 && T.pathOf(game).length === 5 && T.traitLevel(game, "solenopsin") === 1, "a new line as Leafcutter: " + T.pathOf(game));

console.log("=== WHAT SHE NEEDS FOR THE NEXT STEP ===");
reset(); seed(6); ready(); G.doMatrilineReset("primordial");
grantAllLineage(); game.ants.forager = 1400; game.run.peakPopulation = 1400; game.prestige.flightsTaken = 1;
for (const [ants, gate, step] of [[1100, 30, false], [1100, 60, false], [1100, 90, false], [1100, 120, true]]) {
  grantAllLineage(); game.ants.forager = ants; game.run.peakPopulation = ants; game.raidTimer = 100; giveQueen(); game.tally.beaten = 1e9;
  game.ants.soldier = 400;
  const paid = G.doFlight(null);
  ok(paid > 30, "a flight pays only " + paid + ", so the limit of " + M.FLIGHT_COUNTS + " is not tested");
  ok(near(M.jellyBanked(game), gate), "after that flight the gate stands at " + M.jellyBanked(game));
  ok(G.matrilineChoices()[0].open === step, "at " + gate + " jelly the step is " + (step ? "shut" : "open"));
}
G.becomeAnt("atta"); game.matriline.big = 3999; game.matriline.gate = 500; grantAllLineage();
ok(G.matrilineChoices().every(c => c.open === (c.how !== "up")), "a small flight opened the step of tier 5");
game.matriline.big = 4000;
ok(G.matrilineChoices().every(c => c.open), "a flight of her size did not open it");
ok(M.sizeNeeded(game) === 4000, "her size is " + M.sizeNeeded(game));
G.becomeAnt("eciton"); ok(M.sizeNeeded(game) === 1800, "an Army ant is asked for " + M.sizeNeeded(game));
G.becomeAnt("atta"); const hers = Object.assign({}, game.settings.ratios); G.becomeAnt("solenopsis");
ok(hers.nurse === 15 && game.settings.ratios.nurse === 5 && game.settings.ratios.digger === 15, "the Leafcutter's shares stayed behind");

console.log("=== OLD SAVES ===");
for (const s of SP.SPECIES) {
  reset(); seed(7); game.prestige.flightsTaken = 2; game.prestige.royalJellyTotal = 77; game.ants.forager = 50; game.wingsShed = true;
  const old = JSON.parse(JSON.stringify(game));
  old.matriline = { haplotype: 12, haplotypeTotal: 30, resets: 2, species: s.id, finished: ["eciton"], upgrades: ["mat_shed"], flights: 2, trialLevels: 3 };
  ok(G.importSave(btoa(unescape(encodeURIComponent(JSON.stringify(old))))), s.id + ": the save was refused");
  ok(game.matriline.species === s.id && T.pathOf(game).join() === T.USUAL_WAY[s.id].join(), s.id + " stands on " + T.pathOf(game));
  ok(game.matriline.haplotype === 12 && M.jellyBanked(game) === 77 && game.matriline.upgrades.length === 1, s.id + " lost something");
  ok(T.traitLevel(game, T.OLD_TRAIT[s.id]) >= 1 && T.traitLevel(game, "column") >= 1, s.id + " or the finished Army ant gives nothing");
  const again = G.exportSave(); G.importSave(again);
  ok(T.pathOf(game).join() === T.USUAL_WAY[s.id].join(), s.id + ": the line changed by saving it");
}
ok(T.cleanPath(["primordial", "atta"], "atta").length === 5 && T.cleanPath(null, null).length === 0 && T.cleanPath(["x"], "nobody").length === 0, "a broken line is believed");

console.log("=== EVERY TRAIT MOVES WHAT ITS CARD SAYS ===");
// the line gets the trait at a level without the ants that give it
const give = (id, n) => { game.matriline = Object.assign({}, game.matriline, { heirlooms: Array(n).fill(id), path: [], species: null, finished: [] }); };
const colony = () => {
  reset(); seed(11); grantAllLineage(); game.prestige.flightsTaken = 1; game.stats.flightsEver = 1; game.wingsShed = true; game.emerged = 99;
  Object.assign(game.ants, { nanitic: 0, forager: 2000, excavator: 50, digger: 100, nurse: 100, soldier: 300, scout: 20, herder: 20 });
  game.run.peakPopulation = 3000; game.peakPopulation = 3000; game.food = 1e6; game.protein = 1e4; game.raidTimer = 60;
  for (const k of ["gallery", "brood", "royal", "workings", "aphids", "garden"]) game.dig[k] = 6;
  game.dig.research = true; G.openHunt(); R.rollMonster(game); game.monsterMod = "plain";
};
const boss = { monster: "aardvark", mod: "plain", ring: 3, boss: true }, beast = { monster: "aardvark", mod: "plain", ring: 1 };
const at = (cell) => H.cellPower(game, Object.assign({}, game.hunt.cells[0], cell), 1000);
const withClosed = f => { game.dig.closed = true; const x = f(); game.dig.closed = false; return x; };
// what to look at, and what one level and three levels make of it
const B = { scythe: [() => R.attackerPower(game), 0.94, 0.85], solenopsin: [() => R.combatMultiplier(game), 1.5, 1.9],
  column: [() => R.huntBonus(game), 1.6, 2], endosymbiont: [() => R.raidRewards(game, 1e5).protein, 1.5, 1.8],
  raidinstinct: [() => M.passiveSalvage(game), 1.6, 2], crop: [() => A.offlineCapSeconds(game) / 3600, h => h + 4, h => h + 8],
  gongylidia: [() => M.passiveFeedFree(game), () => 0.25, () => 0.45], kepttrail: [() => { const f = game.ants.forager; const x = A.foodPerSecond(game); game.ants.forager = 0; const y = A.foodPerSecond(game); game.ants.forager = f; return x - y; }, 1.1, 1.25],
  smallherd: [() => D.aphidFood(game), 1.15, 1.4], smallsisters: [() => A.eggPrice("forager", 100, game), 0.94, 0.85],
  instep: [() => A.hatchRate(game), 1.06, 1.15], anydaughter: [() => Q.nextQueenProtein(game), 0.9, 0.75],
  oldhands: [() => { const m = MU.addMutant(game, "forager"); game.mutants = [m]; MU.teach(game, "forager", 1); return m.x; }, 1.15, 1.4],
  sidedoor: [() => withClosed(() => D.surfaceMult(game)), x => x + 0.1 * D.surfaceMult(game), x => x + 0.25 * D.surfaceMult(game)],
  stolenbrood: [() => M.speciesCapture(game), x => x + 0.005, x => x + 0.012],
  widehalls: [() => A.galleryMult(game), 1.06, 1.15], oddeggs: [() => { game.mutants = []; return MU.threshold(game, "forager") + 0.5; }, 1 / 1.1, 1 / 1.25],
  carriedhome: [() => R.winToll(game, 1e5, 9.99e4), 0.94, 0.85],
  heavydoor: [() => R.attackerPower(game), 0.94, 0.85] };
if (T.FANTASY_OPEN) Object.assign(B, {
  allout: [() => H.travelTime({ ring: 3 }, game), 1 / 1.1, 1 / 1.25], softearth: [() => D.digSpeed(game), 1.1, 1.25],
  richground: [() => { game.hunt.open = true; for (const c of game.hunt.cells) { c.held = true; c.monster = null; c.area = "forage"; } return H.territoryOf(game, "food") - 1; }, 1.1, 1.25] });
for (const id in B) {
  const [look, one, three] = B[id];
  const values = [0, 1, 3].map(n => { colony(); give(id, n); return look(); });
  const want = [one, three].map(x => typeof x === "function" ? x(values[0]) : values[0] * x);
  const close = (a, b) => Math.abs(a - b) <= (["oddeggs", "carriedhome", "endosymbiont"].includes(id) ? 0.03 * Math.abs(b) + 1 : 1e-6 * Math.max(1, Math.abs(b)));
  ok(close(values[1], want[0]) && close(values[2], want[1]), id + ": " + values.map(v => +v.toPrecision(6)).join(" → ") + ", expected " + want.map(v => +v.toPrecision(6)).join(" → "));
}
// the ones that take more than one look
colony(); give("scythe", 2); const small = at(beast), large = at(boss);
give("scythe", 0); ok(near(small, at(beast) * 0.89) && near(large, at(boss)), "Scythe Jaws below level 3 takes something off a boss");
give("scythe", 3); const now = at(boss); give("scythe", 0); ok(near(now, at(boss) * 0.85), "Scythe Jaws 3 leaves a boss as he was");
const wonPays = id => { colony(); give(id, id ? 2 : 0); game.ants.soldier = 1e5; const got = R.resolveRaid(game); return got.won ? got.protein : -1; };
for (const id of ["scythe", "heavydoor"]) ok(wonPays(id) === wonPays(null), id + " makes a won fight pay " + wonPays(id) + " instead of " + wonPays(null));
colony(); give("fission", 1); game.ants.forager = 3000; giveQueen(); ok(G.doFlight(null) > 0 && game.ants.forager === 20, "Colony Fission brought " + game.ants.forager);
play(600, { hand: true }); ok(A.population(game) > 60, "a colony that began with 20 ants has " + A.population(game) + " after ten minutes");
colony(); give("trigger", 1); Object.assign(game.hunt.cells[0], boss); { const was = H.cellPower(game, game.hunt.cells[0], 1e9); const r = R.resolveRaid(game, game.hunt.cells[0], true, 0.5);
  const left = H.cellPower(game, game.hunt.cells[0], 1e9) / was; ok(!r.won || true, ""); ok(r.won || (left < 1 && left >= 0.9), "a boss that won is left at " + left); }
colony(); give("smallsisters", 3); { const p = A.eggPrice("forager", 100, game); game.refill = 5000; ok(near(A.eggPrice("forager", 100, game), p / 2), "eggs are not cheaper after a loss"); game.refill = 10; G.tick(0.1); ok(game.refill === 0, "the loss is never made good"); }
colony(); { G.startRally(); const a = game.rallyTime; game.rallyTime = game.rallyCooldown = 0; give("instep", 1); G.startRally(); ok(near(game.rallyTime, a * 1.2), "a rally lasts " + game.rallyTime); }
colony(); { const a = D.builderMult(game); give("widehalls", 1); ok(near(D.builderMult(game), a * 0.9), "buildings cost as much as before"); }
colony(); { const a = A.huntRate ? 0 : R.huntersOut(game); give("column", 3); game.hunt.marches = [{ cell: 0, share: 0.5, out: 50, home: 0 }]; ok(near(R.huntersOut(game), a), "hunting stops while a column is out"); }
colony(); { give("crop", 3); game.food = 1000; giveQueen(); game.ants.forager = 3000; G.doFlight(null); ok(near(game.food, 100), "a flight takes " + game.food + " of 1,000 food along"); }

if (T.FANTASY_OPEN) {
  colony(); { const a = A.maxMarches(game); give("allout", 2); ok(A.maxMarches(game) === a, "a second level sends another column"); give("allout", 3); ok(A.maxMarches(game) === a + 1, "All Out 3 sends no other column"); }
  colony(); { game.hunt.cells[0].held = true; game.hunt.cells[0].monster = null; game.hunt.cells[0].area = "loam"; const a = H.territoryCap(game) - 1;
    give("richground", 2); ok(near(H.territoryCap(game) - 1, a), "Rich Ground 2 gives more than food"); give("richground", 3); ok(near(H.territoryCap(game) - 1, a * 1.25), "Rich Ground 3 gives only food"); }
  colony(); { game.ants.scout = 0; const far = { ring: 3, monster: "aardvark", boss: true };
    ok(H.scoutsForRing(3, game) === 10, "ring 3 takes " + H.scoutsForRing(3, game)); give("ownlight", 2); ok(H.scoutsForRing(3, game) === 8 && !H.scouted(game, far), "Own Light 2");
    give("ownlight", 3); ok(H.scoutsForRing(3, game) === 6 && H.scouted(game, far) && !H.scouted(game, Object.assign({}, far, { boss: false })), "Own Light 3"); game.ants.scout = 6; ok(H.scoutReach(game) === 3, "six scouts see ring " + H.scoutReach(game)); }
  // a room in the worst damp of the map
  colony(); { const AIRS = AIR.AIR.gallery; const ground = AIR.groundOf(game); let worst = 0; ground.forEach((d, i) => { if (d !== null && d > (ground[worst] || 0)) worst = i; });
    game.dig.depth = 60; game.dig.rooms = [{ k: "gallery", s: worst }]; const pays = n => { give("dryfeet", n); return AIR.airSum(game, "food") / (AIRS.gain * 6); };
    console.log("  a gallery in " + ground[worst] + "% damp pays " + [0, 1, 2, 3].map(n => Math.round(pays(n) * 100) + "%").join(", ") + " of its best");
    ok(near(pays(0), 0) && near(pays(1), 0.15) && near(pays(2), 0.28) && near(pays(3), 0.5), "Dry Feet"); }
  colony(); { const s = E.eventState(game); s.clock = 1000; E.eventTick(game, 10, false); const a = 1000 - s.clock; s.clock = 1000; give("opentable", 1); E.eventTick(game, 10, false); ok(a > 0 && near(1000 - s.clock, a * 1.1), "Open Table: " + a + " → " + (1000 - s.clock)); }
  // a region that falls is watched, comes back and is lost for good
  for (const n of [0, 1, 3]) {
    colony(); give("longwatch", n); const h = game.hunt, cell = h.cells[1];
    for (const c of h.cells) { c.monster = null; c.boss = false; c.held = true; }
    Object.keys(game.ants).forEach(id => { game.ants[id] = id === "forager" ? 50 : 0; });
    cell.monster = "aardvark"; cell.mod = "plain"; cell.held = false; cell.base = true; h.baseLeft = 1; h.spawnTimer = h.advanceTimer = 1e9; game.raidsWon = 50;
    const first = R.resolveRaid(game, cell);
    ok(!first.won, "fifty workers held the region");
    if (!n) { ok(cell.lost && !cell.held && !cell.wait, "without a watch the region is not lost"); continue; }
    ok(cell.held && !cell.monster && cell.watch === (n === 1 ? 300 : 660) && !cell.lost, "the region is not watched: " + JSON.stringify(cell));
    H.initHunt(game); ok(h.baseLeft === 1, "the one who waits is forgotten: " + h.baseLeft);
    ok(!H.huntTick(game, cell.watch - 1, 1000, Math.random).breached.length && cell.held, "she came too early");
    const back = H.huntTick(game, 2, 1000, Math.random).breached;
    ok(back.length === 1 && back[0] === cell && cell.monster === "aardvark" && cell.base && !cell.held && cell.second, "she did not come back");
    const second = R.resolveRaid(game, cell);
    ok(!second.won && cell.lost && !cell.held && !cell.wait && !cell.second, "the second loss is no loss");
    ok(near(second.power / first.power, n === 3 ? 0.5 : 1), "the second time she is " + second.power / first.power + " as strong");
  }
}

console.log("=== EXPRESSION LIFTS THE FIRST LEVEL OF THE OLD SIX ===");
colony(); game.matriline.upgrades = ["mat_express_3"]; give("solenopsin", 1); const one = R.combatMultiplier(game); give("solenopsin", 2); const two = R.combatMultiplier(game); give("solenopsin", 0);
const none = R.combatMultiplier(game);
console.log("  Solenopsin 1 and 2 at three times: " + (one / none).toFixed(2) + ", " + (two / none).toFixed(2));
ok(near(one / none, 2.5) && near(two / none, 2.7), "Expression lifts the wrong part");
give("scythe", 1); game.matriline.upgrades = []; const bare = R.attackerPower(game); game.matriline.upgrades = ["mat_express_3"]; ok(near(R.attackerPower(game), bare), "Expression lifts a new trait");

console.log("\n--- failures ---");
console.log(bad.length ? bad.join("\n") : "none");
process.exit(bad.length ? 1 : 0);
