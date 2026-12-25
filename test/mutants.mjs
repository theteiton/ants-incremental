// Mutants: births, the trait pool, levels and ranks, heroes, old Big Foragers.
// the harness first: it lays down a bare page that dom.mjs then replaces
const H = await import("./harness.mjs");
const { elementFor } = await import("./dom.mjs");
await import("../js/ui.js");
const M = await import("../js/mutants.js");
const R = await import("../js/raids.js");
const D = await import("../js/dig.js");
const { G, A, S, game } = H;
const bad = [];
const ok = (yes, what) => { if (!yes) bad.push(what); };
const count = () => ok(game.ants.mutant === game.mutants.length, "the count " + game.ants.mutant + " is not the list " + game.mutants.length);

console.log("=== BIRTHS ===");
H.reset(); H.seed(5);
let born = 0;
for (let i = 0; i < 20000; i++) if (M.hatchMutant(game, "forager")) born++;
console.log("  " + born + " forager mutants in 20,000 hatches");
ok(born >= 6 && born <= 16, "forager births off: " + born);
ok(game.mutants.every(m => m.t.length === 1 && m.t[0] === "big"), "a locked trait was handed out");
count();
game.stats.proteinEarned = 5; game.stats.raidsWonTotal = 20; game.stats.deepestDig = 300; game.peakPopulation = 400;
for (const kind of M.KIND_IDS) for (let i = 0; i < 6; i++) {
  const m = M.addMutant(game, kind);
  ok(m.t.length === 1 && M.TRAITS[m.t[0]].kind === kind, kind + " got a foreign trait");
  ok(M.traitOpen(game, m.t[0]), kind + " got a locked trait");
}
const meat = game.mutants.filter(m => m.t[0] === "meat").length;
ok(meat >= 2, "the trait few of them carry should come up more often: " + meat);
ok(new Set(game.mutants.map(m => M.mutantName(game, m))).size === game.mutants.length, "two mutants share a name");

console.log("=== LEVELS AND RANKS ===");
H.reset(); H.seed(6);
const w = M.addMutant(game, "forager");
const f0 = M.mutantSum(game, "food");
M.mutantTick(game, 61); ok(w.l === 2, "a minute should be the first level, she is at " + w.l);
ok(M.mutantSum(game, "food") > f0, "a level gave nothing");
for (let i = 0; i < 3000; i++) M.mutantTick(game, 1);
ok(w.l === M.TOP_LEVEL && M.rankWaits(w) === "", "fifty minutes should reach level ten: " + w.l);
const before = M.worthOf(w);
game.protein = 499; ok(!M.rankUp(game, w), "raised without the protein");
game.stats.proteinEarned = 1; game.protein = 500; ok(M.rankUp(game, w), "could not be raised");
ok(w.r === 1 && w.l === 1 && M.worthOf(w) > before, "a rank took something away");
ok(w.t.length === 2 && w.t[0] !== w.t[1], "a rank should teach one more trait: " + w.t);
ok(game.protein === 0, "the rank was not paid for");

console.log("=== A HERO ===");
H.reset(); H.seed(7);
Object.assign(game.ants, { forager: 300, soldier: 60 }); game.dig.gallery = 12; game.wingsShed = true; game.emerged = 300;
game.run.peakPopulation = 400; game.peakPopulation = 400;
const plain = R.combatPower(game);
const h = M.addMutant(game, "soldier");
ok(h.r === M.HERO_RANK && M.isHero(h), "a hero should start at Unique");
const led = R.combatPower(game);
ok(led > plain * 1.05, "a hero adds nothing");
console.log("  strength " + Math.round(plain) + " -> " + Math.round(led));
const x0 = h.x + h.l * 1000;
const won = R.resolveRaid(game);
ok(won.won && won.heroes.length === 1 && won.heroes[0].exp > 0 && h.x + h.l * 1000 > x0 && h.won === 1, "a won raid taught her nothing");
console.log("  " + won.heroes[0].name + ": part " + (100 * won.heroes[0].part).toFixed(0) + "%, exp " + won.heroes[0].exp.toFixed(0));
M.mutantTick(game, 5000); ok(h.l < 4, "a hero must not learn by waiting");
game.raidsWon = 60; game.run.peakPopulation = 9000;
const lost = R.resolveRaid(game);
ok(!lost.won && M.wounded(game, h) && game.mutants.includes(h), "a lost raid should wound her");
ok(M.heroBodies(game) === 0, "a wounded hero still fights");
game.stats.playtime += 301; M.mutantTick(game, 1); ok(!M.wounded(game, h) && M.heroBodies(game) > 0, "she did not get up again");
count();

console.log("=== WHO FALLS ===");
for (let i = 0; i < 4; i++) M.addMutant(game, "forager");
const old = game.mutants.find(m => m.k === "forager"); M.gainExp(game, old, 900);
ok(M.loseMutants(game, 3) === 3 && game.mutants.includes(old) && game.mutants.includes(h), "the wrong ones fell"); count();

console.log("=== A SAVE WITH BIG FORAGERS ===");
H.reset(); H.seed(8); H.play(300, { hand: true }); G.save();
const data = S.readSave();
data.stats.playtime = 5000; data.bigForagers = [10, 2000, 4900]; data.foragersSinceBig = 7; delete data.mutants; delete data.mutantWait;
delete data.ants.mutant; data.ants.bigforager = 3; data.peakCastes = { bigforager: 3 }; data.lastSave = Date.now();
H.reset(); S.stashSave(data); G.load();
ok(game.mutants.length === 3 && game.ants.mutant === 3 && game.ants.bigforager === undefined, "old Big Foragers lost");
ok(game.mutants[0].l === 10 && game.mutants[2].l === 2, "their years did not become levels: " + game.mutants.map(m => m.l));
ok(game.peakCastes.mutant === 3 && game.mutantWait.forager === 7, "the old counts were lost");

console.log("=== TRIALS AND THE WINDOW ===");
M.addMutant(game, "excavator"); M.addMutant(game, "nurse");
const cheap = D.builderMult(game);
game.challenge = "sealed"; ok(M.mutantSum(game, "build") === 0, "Sealed Nest should silence excavator mutants");
game.challenge = "callow"; ok(M.hatchMutant(game, "forager") === null, "no mutants in the Nanitic Line");
game.challenge = null; ok(D.builderMult(game) === cheap, "the trait did not come back");
elementFor("tabButton-ants").fire("click");
ok(!elementFor("mutantBox").hidden, "the window is not shown");
ok(/Mutants|trait/.test(elementFor("mutantIntro").textContent), "the window says nothing");

console.log("\n--- failures ---");
console.log(bad.length ? bad.join("\n") : "none");
process.exit(bad.length ? 1 : 0);
