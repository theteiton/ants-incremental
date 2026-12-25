// The unique buildings and the later ordinary ones: opened by the right thing,
// each raising what it says, and nothing where nothing can be dug.
const H = await import("./harness.mjs");
const { elementFor } = await import("./dom.mjs");
await import("../js/ui.js");
const L = await import("../js/halls.js");
const B = await import("../js/boosts.js");
const D = await import("../js/dig.js");
const HD = await import("../js/humid.js");
const R = await import("../js/raids.js");
const M = await import("../js/mutants.js");
const { G, A, S, C, game } = H;
const bad = [];
const ok = (yes, what) => { if (!yes) bad.push(what); };
const nest = () => { H.reset(); H.seed(9); game.wingsShed = true; game.emerged = 900; game.naniticsDied = true;
  Object.assign(game.ants, { forager: 600, digger: 100, nurse: 50, excavator: 30, soldier: 80, herder: 0, gardener: 0 });
  Object.assign(game.dig, { depth: 24, gallery: 16, brood: 10, royal: 6, workings: 10, garden: 6, guard: 5 });
  game.run.peakPopulation = game.peakPopulation = 1000; game.raidsWon = 6; game.stats.flightsEver = 1; HD.settleRooms(game); game.food = 1e12; };

// what each sum should be seen to move
const READS = {
  food: () => A.foodPerSecond(game), mine: () => D.digMining(game), shield: () => -R.winToll(game, 100, 100), heal: () => B.boost(game, "heal"),
  captives: () => B.added(game, "captives"), spoils: () => R.raidRewards(game, 1000).food, offline: () => A.offlineCapSeconds(game), rally: () => { game.rallyTime = 9; const x = A.foodPerSecond(game); game.rallyTime = 0; return x; },
  gallery: () => A.populationCap(game), build: () => -D.roomCost(game, "gallery"), hatch: () => A.hatchRate(game), brood: () => A.broodCapacity(game),
  gate: () => R.homeDefence(game), field: () => B.boost(game, "field"), learn: () => B.boost(game, "learn"), upgrades: () => -A.nextLevelCost(game, A.UPGRADES[0]).food,
  dig: () => D.digSpeed(game), birth: () => -M.threshold(game, "soldier"), protein: () => R.raidRewards(game, 1000).protein, aphid: () => D.aphidFood(game), shape: () => HD.airFood(game)
};

console.log("=== UNIQUE BUILDINGS ===");
for (const id of L.HALL_IDS) {
  nest();
  ok(!L.hallOpen(game, id) && !G.raiseUnique(id, "x"), id + " stands open without its trial");
  game.stats.bestTrial = { generic: { [L.HALLS[id].trial]: 1 } };
  ok(C.CHALLENGES.some(c => c.id === L.HALLS[id].trial), id + " names a trial that is not there");
  ok(L.hallOpen(game, id), id + " did not open with its trial");
  for (const part in L.HALLS[id].parts) {
    const pays = L.HALLS[id].parts[part].pays;
    if (!L.hallBuilt(game, id)) ok(G.raiseUnique(id), id + " could not be built");
    const before = READS[pays](), one = D.hallPrice(game, id, part);
    ok(G.raiseUnique(id, part), id + "." + part + " could not be raised");
    if (pays !== "build") ok(Math.abs(D.hallPrice(game, id, part) / one - 2) < 1e-9, id + "." + part + ": the next level is not twice the price");
    G.raiseUnique(id, part); G.raiseUnique(id, part);
    ok(READS[pays]() > before, id + "." + part + " changed nothing in " + pays);
    ok(!G.raiseUnique(id, part), id + "." + part + " went past what one clear allows");
  }
}
console.log("  " + L.HALL_IDS.length + " of them, each part moves what it names");

console.log("=== THE LATER ORDINARY ONES ===");
for (const kind of ["scent", "aphids", "larder", "granary", "midden", "yard", "masons"]) {
  nest();
  ok(D.roomOpen(game, kind), kind + " is not open to a colony of 1,000");
  const pays = HD.AIR[kind].pays, before = READS[pays]();
  for (let i = 0; i < 3; i++) ok(G.buildRoom(kind), kind + " could not be raised");
  ok(READS[pays]() > before, kind + " changed nothing in " + pays);
  ok(HD.rooms(game).some(r => r.k === kind && r.s >= 0), kind + " has no spot");
}

console.log("=== HERDERS AND GARDENERS ===");
nest();
ok(!A.isUnlocked(game, "herder"), "herders before there is a barn");
G.buildRoom("aphids"); ok(A.isUnlocked(game, "herder"), "no herders with a barn");
const plain = D.aphidFood(game); game.ants.herder = D.aphidPlaces(game); const worked = D.aphidFood(game);
game.ants.herder *= 3; ok(Math.abs(worked / plain - 4) < 1e-6 && D.aphidFood(game) === worked, "herders past the places should add nothing");
const bare = HD.airFood(game); game.ants.gardener = HD.gardenBeds(game);
ok(HD.airFood(game) > bare, "gardeners add nothing"); const full = HD.airFood(game); game.ants.gardener *= 3; ok(HD.airFood(game) === full, "gardeners past the beds should add nothing");

console.log("=== SAVED, AND WHERE NOTHING CAN BE DUG ===");
nest(); game.stats.bestTrial = { generic: { drought: 2 } }; G.raiseUnique("cistern"); G.raiseUnique("cistern", "well"); G.save();
const data = S.readSave(); data.lastSave = Date.now(); H.reset(); S.stashSave(data); G.load();
ok(L.partLevel(game, "cistern", "well") === 1, "the unique building was not saved");
game.challenge = "sealed"; ok(B.boost(game, "food") === 1, "a sealed nest still has its cistern"); game.challenge = null;
elementFor("tabButton-dig").fire("click");
ok(!elementFor("hallBox").hidden, "the unique buildings are not shown");

// a higher garden must never pay less with the gardeners there are
H.reset(); H.seed(4); game.ants.forager = 3000; game.ants.gardener = 130;
let paid = 0;
for (let n = 1; n <= 30; n++) {
  game.dig.garden = n;
  const now = HD.roomPays(game, { k: "garden", s: 0 }) * (1 + HD.TENDED_GAIN * HD.tended(game));
  if (now <= paid) bad.push("the garden pays less at level " + n + " than at " + (n - 1));
  paid = now;
}

console.log("\n--- failures ---");
console.log(bad.length ? bad.join("\n") : "none");
process.exit(bad.length ? 1 : 0);
