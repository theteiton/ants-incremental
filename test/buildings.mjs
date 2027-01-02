// One of each building, raised in levels: the price doubles, places double in
// three, percentages add, and a save from before levels keeps what it held.
import { readFileSync, readdirSync } from "node:fs";
import { elementFor } from "./dom.mjs";
await import("../js/ui.js");
const H = await import("./harness.mjs");
const D = await import("../js/dig.js");
const HD = await import("../js/humid.js");
const { G, A, S, game } = H;
const bad = [];
const ok = (yes, what) => { if (!yes) bad.push(what); };

H.reset(); H.seed(1); game.ants.forager = 20; game.dig.depth = 20;
for (const kind of D.ROOM_KINDS) {
  game.dig[kind] = 1; const one = D.roomCost(game, kind);
  game.dig[kind] = 2; ok(Math.abs(D.roomCost(game, kind) / one - (kind === "gallery" ? 1.8 : 2)) < 1e-9, kind + ": the next level is not twice the price, or 1.8 for a young gallery");
}
for (const [kind, read] of [["gallery", D.roomPopCap], ["brood", D.roomBroodCap], ["guard", D.guardPosts]]) {
  game.dig[kind] = 10; const a = read(game); game.dig[kind] = 13;
  ok(Math.abs(read(game) / a - 2) < 0.06, kind + ": three levels should double it, " + a + " to " + read(game));
}
game.dig.garden = 1; const plot = { k: "garden", s: 0 }; const pays = () => HD.roomPays(game, plot);
const g1 = pays(); game.dig.garden = 2; const g2 = pays(); game.dig.garden = 3;
ok(Math.abs((pays() - g2) - (g2 - g1)) < 1e-9, "garden levels should add the same each time");

console.log("=== RAISING ONE ===");
H.reset(); H.seed(2); game.ants.forager = 60; game.dig.depth = 9; game.food = 1e7;
const before = game.dig.gallery || 0, cap = A.populationCap(game), price = D.roomCost(game, "gallery");
ok(G.buildRoom("gallery"), "could not raise the gallery");
ok(game.dig.gallery === before + 1 && A.populationCap(game) > cap, "raising the gallery made no room");
ok(Math.abs(1e7 - game.food - price) < 1, "raising it did not cost its price");
console.log("  gallery " + before + " -> " + game.dig.gallery + ", room " + cap + " -> " + A.populationCap(game));

// Whatever the length of a tick, a colony left to itself has to notice that the
// queen is what holds it back: once, in ticks of a second, it never did.
console.log("=== LEFT TO ITSELF ===");
for (const step of [0.1, 1]) {
  H.reset(); H.seed(52); H.grantAllLineage();
  game.challenges = { generic: { drought: 2, siege: 1, barren: 1, sealed: 1, callow: 1 } };
  game.stats.bestTrial = { generic: { ...game.challenges.generic } };
  game.settings.ratios = { forager: 0, excavator: 3, digger: 15, nurse: 5, soldier: 8, herder: 3, gardener: 2 };
  H.play(420, { hand: true, step });
  ok(game.dig.royal > 5, "in ticks of " + step + " s the royal chamber stayed at level " + game.dig.royal);
}
H.reset(); game.ants.forager = 4000; const dear = A.crowdMult(game); game.ants.forager = 100;
ok(dear > 1.9 && A.crowdMult(game) === 1, "eggs should cost more only in a large nest");
game.ants.forager = 40000; ok(A.crowdMult(game) > 19, "and go on costing more in a larger one"); game.ants.forager = 100;

console.log("=== A SAVE FROM BEFORE LEVELS ===");
const dir = new URL("../dev/saves/", import.meta.url);
for (const f of readdirSync(dir).filter(f => /^\d+-/.test(f))) {
  const data = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
  const pop = Object.values(data.ants || {}).reduce((a, b) => a + (typeof b === "number" ? b : 0), 0);
  data.lastSave = Date.now();
  H.reset(); S.stashSave(data); G.load();
  ok(A.population(game) >= pop - 1, f + ": ants lost on load");
  ok(A.populationCap(game) >= Math.floor(A.population(game)) || D.digBarred(game), f + ": more ants than room, " + A.population(game) + " in " + A.populationCap(game));
}
console.log("  every test save read back with its ants and the room for them");

console.log("\n--- failures ---");
console.log(bad.length ? bad.join("\n") : "none");
process.exit(bad.length ? 1 : 0);
