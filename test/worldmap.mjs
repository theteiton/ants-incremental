import { A, S, game, seed, reset, grantAllLineage, play } from "./harness.mjs";
const G = await import("../js/game.js");
const H = await import("../js/hunt.js");
const T = await import("../js/terrain.js");
const W = await import("../js/worldmap.js");

// The world map: four levels beyond the Hunt board, drawn from the same land
// seed, opened by the size of the nest, and kept in the save once opened so a
// sector's ground and its rivals never change under the player.
const bad = [];
console.log("=== THE WORLD MAP ===\n");

// --- a level is the same from the same seed --------------------------------
for (let i = 1; i < W.LEVELS.length; i++) {
  const a = JSON.stringify(W.generateLevel("seed-a", i));
  const b = JSON.stringify(W.generateLevel("seed-a", i));
  const c = JSON.stringify(W.generateLevel("seed-b", i));
  if (a !== b) bad.push(W.LEVELS[i].id + ": one seed gave two maps");
  if (a === c) bad.push(W.LEVELS[i].id + ": two seeds gave one map");
  const cells = JSON.parse(a);
  if (cells.length !== W.WORLD_RINGS * W.WORLD_SECTORS) bad.push(W.LEVELS[i].id + ": wrong sector count");
  if (cells.some(x => typeof x.elev !== "number" || !W.kindOf(i, x.kind))) bad.push(W.LEVELS[i].id + ": a sector has no ground or height");
  if (cells.some(x => x.rival && x.ring === 1)) bad.push(W.LEVELS[i].id + ": a rival stands in the colony's own ring");
}
console.log("  every level is reproducible from its seed");

// --- the zoom agrees with itself ----------------------------------------------
// two views that share octaves agree on them: a point read at the Territory's
// detail and at the Meadow's differ only by the octaves one of them leaves out
const field = T.worldField("seed-a");
const near = field.sampler(0.5, 30), far = field.sampler(25, 1000);
let corr;
const xs = [], ys = [];
for (let i = 0; i < 400; i++) {
  const x = (i % 20 - 10) * 3, y = (Math.floor(i / 20) - 10) * 3;
  xs.push(near.height(x, y)); ys.push(far.height(x, y));
}
const mean = v => v.reduce((s, n) => s + n, 0) / v.length;
const mx = mean(xs), my = mean(ys);
let sxy = 0, sxx = 0, syy = 0;
for (let i = 0; i < xs.length; i++) { sxy += (xs[i] - mx) * (ys[i] - my); sxx += (xs[i] - mx) ** 2; syy += (ys[i] - my) ** 2; }
corr = sxy / Math.sqrt(sxx * syy);
console.log("  the 30 m hillside read at two zooms correlates " + corr.toFixed(2));
if (corr < 0.3) bad.push("the Territory and the Meadow disagree about the same ground (" + corr.toFixed(2) + ")");

// --- levels open with the nest, and only then are kept ------------------------
reset(); seed(21); grantAllLineage();
G.openHunt();
const h = game.hunt;
W.openLevels(game, 1000);
if (h.world && h.world.territory) bad.push("the Territory opened before the ground round the nest was held");
h.won = true;
W.openLevels(game, 1000);
const at1k = Object.keys(h.world || {});
W.openLevels(game, 30000);
const at30k = Object.keys(h.world);
console.log("  kept at 1,000 ants: [" + at1k + "], at 30,000: [" + at30k + "]");
if (at1k.join() !== "territory") bad.push("at 1,000 ants the kept levels are [" + at1k + "], not the Territory alone");
if (at30k.join() !== "territory") bad.push("30,000 ants should open the Territory and nothing closed, got " + at30k);
W.openLevels(game, 1e7);
if (Object.keys(h.world).join() !== "territory") bad.push("a closed level opened: " + Object.keys(h.world));

// --- once kept, a level never moves -------------------------------------------
// the Meadow is closed for now, and a save that opened it before keeps its ground
h.world.meadow = { cells: W.generateLevel(h.land, 2), geometry: W.GEOMETRY };
h.world.meadow.cells[0].kind = "stream";          // as if the generator had changed since
const marker = JSON.stringify(h.world.meadow.cells);
W.openLevels(game, 30000);
const data = S.decodeSave(S.encodeSave(game));
console.log("  a kept level survives another open and a save round trip: " +
  (JSON.stringify(data.hunt.world.meadow.cells) === marker));
if (JSON.stringify(h.world.meadow.cells) !== marker) bad.push("an opened level was regenerated");
if (JSON.stringify(data.hunt.world.meadow.cells) !== marker) bad.push("the save lost or changed a kept level");

// --- the tick opens them in play ------------------------------------------------
reset(); seed(22); grantAllLineage();
play(45 * 60, { hand: true });
game.run.peakPopulation = Math.max(game.run.peakPopulation || 0, 3000);
for (const c of game.hunt.cells) { c.held = true; c.monster = null; c.boss = c.base = false; }
G.tick(1);
const opened = Object.keys(game.hunt.world || {});
console.log("  in play at " + A.runPeakCount(game, "population") + " ants: [" + opened + "]");
if (game.hunt.open && opened.indexOf("territory") < 0) bad.push("the tick did not open the Territory");

// --- and the wider levels paint --------------------------------------------------
const cells = W.generateLevel("seed-a", 3);
const px = T.paintWorld("seed-a", W.LEVELS[3].radius, cells, 64, {}, W.WORLD_RINGS, W.WORLD_SECTORS);
let painted = 0;
for (let i = 3; i < px.length; i += 4) if (px[i]) painted++;
console.log("  valley painted at 64x64: " + painted + " pixels");
if (painted < 64 * 64 * 0.5) bad.push("the valley map painted too little");

// --- the start region: named from whatever land the seed rolled -------------------
{
  const seen = {};
  for (let i = 0; i < 300; i++) {
    const land = "start-" + i;
    const a = W.startRegion(land);
    if (!a || !W.kindOf(3, a.id)) { bad.push("no start region for " + land); break; }
    if (JSON.stringify(a) !== JSON.stringify(W.startRegion(land))) bad.push("the start region moved for " + land);
    seen[a.id] = (seen[a.id] || 0) + 1;
  }
  console.log("  start regions over 300 seeds: " + Object.entries(seen).map(([k, n]) => k + " " + n).join(", "));
  const kinds = W.LEVELS[3].kinds.map(k => k.id);
  const missing = kinds.filter(k => !seen[k]);
  if (missing.length) bad.push("these habitats never start a run: " + missing.join(", "));
  if (W.startRegion(null) !== null) bad.push("a game with no land had a start region");
}

console.log("\n--- " + (bad.length ? bad.join("\n") : "the world map is seeded, opens with the nest and stays as it was drawn") + " ---");
process.exit(bad.length ? 1 : 0);
