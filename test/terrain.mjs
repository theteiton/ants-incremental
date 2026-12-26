import { A, R, game, seed, reset, grantAllLineage, play } from "./harness.mjs";
const G = await import("../js/game.js");
const H = await import("../js/hunt.js");
const T = await import("../js/terrain.js");

// The ground from WGS Engine: a seeded heightfield under the Hunt board, the
// ground kinds placed where they belong on it, and high ground taking a side in
// a fight. The things that must hold are that the land is reproducible, that it
// moves where ground sits but not what a board is worth, and that the height
// edge favours no one across a circle.
const bad = [];
console.log("=== THE LIE OF THE LAND ===\n");

// --- the same seed is the same ground -----------------------------------------
const a = H.newBoard(() => 0.5, "seed-a", 0).map(c => c.elev + ":" + c.wet);
const b = H.newBoard(() => 0.5, "seed-a", 0).map(c => c.elev + ":" + c.wet);
const c2 = H.newBoard(() => 0.5, "seed-a", 1).map(c => c.elev + ":" + c.wet);
const d = H.newBoard(() => 0.5, "seed-b", 0).map(c => c.elev + ":" + c.wet);
console.log("  same seed same ground " + (a.join() === b.join()) +
  ", next circle differs " + (a.join() !== c2.join()) + ", other seed differs " + (a.join() !== d.join()));
if (a.join() !== b.join()) bad.push("one seed gave two different grounds");
if (a.join() === c2.join()) bad.push("the next circle out is the same ground again");
if (a.join() === d.join()) bad.push("two seeds gave the same ground");

// --- heights are ranks: every circle spans 0..1 and averages one half ---------
seed(31);
const N = 1500;
let edgeUp = 0, edgeDown = 0, cells = 0, spanBad = 0;
const old = { food: 0, kinds: {} };
const neu = { food: 0, kinds: {} };
function tally(into, board) {
  for (const cell of board) {
    const area = H.areaById(cell.area);
    into.kinds[cell.area] = (into.kinds[cell.area] || 0) + 1;
    if (area.kind === "food") into.food += area.yield * cell.ring;
  }
}
for (let i = 0; i < N; i++) {
  tally(old, H.newBoard());
  const board = H.newBoard(null, T.newLandSeed(), i % 5);
  tally(neu, board);
  const elevs = board.map(x => x.elev);
  if (Math.min(...elevs) !== 0 || Math.max(...elevs) !== 1) spanBad++;
  for (const cell of board) { edgeUp += T.heightEdge(cell, true); edgeDown += T.heightEdge(cell, false); cells++; }
}
const up = edgeUp / cells, down = edgeDown / cells;
console.log("  height edge across " + N + " circles: march x" + up.toFixed(4) + ", defence x" + down.toFixed(4));
if (spanBad) bad.push(spanBad + " circles did not span the full height range");
if (Math.abs(up - 1) > 0.002 || Math.abs(down - 1) > 0.002) bad.push("the height edge is not mean-neutral");

// --- placement moves ground, not its worth ------------------------------------
const foodOld = old.food / N, foodNew = neu.food / N;
console.log("  food yield of a full board: independent roll " + foodOld.toFixed(4) +
  ", placed on the land " + foodNew.toFixed(4));
if (Math.abs(foodNew / foodOld - 1) > 0.03) bad.push("placing ground on the land changed what a board is worth");
for (const id of Object.keys(old.kinds)) {
  const o = old.kinds[id] / N, n = (neu.kinds[id] || 0) / N;
  if (Math.abs(n - o) > 0.25) bad.push(id + ": " + o.toFixed(2) + " a board before, " + n.toFixed(2) + " now");
}
// ...and the kinds do sit where they belong
let ridge = 0, ridgeN = 0, seep = 0, seepN = 0;
for (let i = 0; i < 300; i++) {
  for (const cell of H.newBoard(null, T.newLandSeed(), 0)) {
    if (cell.area === "ridge") { ridge += cell.elev; ridgeN++; }
    if (cell.area === "seep") { seep += cell.elev; seepN++; }
  }
}
console.log("  mean height: stony ridges " + (ridge / ridgeN).toFixed(2) + ", warm seeps " + (seep / seepN).toFixed(2));
if (ridge / ridgeN < 0.7) bad.push("stony ridges are not on the high ground");
if (seep / seepN > 0.35) bad.push("warm seeps are not in the low ground");

// --- a save from before the land keeps its ground and gains a relief ----------
reset(); seed(5);
const legacy = H.newBoard();
const kinds = legacy.map(x => x.area).join();
game.hunt = { cells: legacy, tier: 2, open: true, marches: [], spawnTimer: 1, advanceTimer: 1 };
H.initHunt(game);
console.log("  an old board: kept its ground " + (game.hunt.cells.map(x => x.area).join() === kinds) +
  ", surveyed " + game.hunt.cells.every(x => typeof x.elev === "number") + ", land " + !!game.hunt.land);
if (game.hunt.cells.map(x => x.area).join() !== kinds) bad.push("loading an old save moved its ground");
if (!game.hunt.cells.every(x => typeof x.elev === "number")) bad.push("an old board was not surveyed");

// --- a merge keeps the country and moves the slice ----------------------------
const land = game.hunt.land;
for (const cell of game.hunt.cells) { cell.monster = null; cell.mod = null; cell.held = true; }
game.hunt.tier = 1;
game.hunt.cells = H.newBoard(undefined, game.hunt.land, 1);
console.log("  after a merge: same land " + (game.hunt.land === land) + ", tier " + game.hunt.tier);
if (game.hunt.land !== land) bad.push("a merge rolled a new country");

// --- the fight reads the height ------------------------------------------------
reset(); seed(9); grantAllLineage();
play(45 * 60, { hand: true });
game.hunt.open = true;
H.initHunt(game);
// no boss on the board: one next to either cell would add its guard to one side only
for (const c of game.hunt.cells) if (c.boss) { c.boss = false; c.monster = null; c.mod = null; }
const high = game.hunt.cells.find(x => x.elev === 1);
const low = game.hunt.cells.find(x => x.elev === 0);
for (const cell of [high, low]) { cell.monster = "aardvark"; cell.mod = "plain"; }
const fightAt = cell => {
  const snap = JSON.stringify(game);
  const r = R.resolveRaid(game, cell, true);
  const power = r.power;
  Object.assign(game, JSON.parse(snap));
  return power;
};
// each against what the same creature would be on level ground at that ring
const hiBase = H.cellPower(game, high, R.monsterPower(game));
const loBase = H.cellPower(game, low, R.monsterPower(game));
const pHigh = fightAt(high) / hiBase, pLow = fightAt(low) / loBase;
console.log("  the same creature uphill x" + pHigh.toFixed(2) + ", downhill x" + pLow.toFixed(2));
if (Math.abs(pHigh - (1 + T.HEIGHT_EDGE / 2)) > 1e-6) bad.push("a march uphill is not harder by the height edge");
if (Math.abs(pLow - (1 - T.HEIGHT_EDGE / 2)) > 1e-6) bad.push("a march downhill is not easier by the height edge");

// --- and the picture paints ---------------------------------------------------
const colours = { forage: [1, 2, 3] };
const px = T.paintLand("seed-a", 0, H.newBoard(null, "seed-a", 0), 64, colours, H.RINGS, H.SECTORS);
let painted = 0;
for (let i = 3; i < px.length; i += 4) if (px[i]) painted++;
console.log("  relief map 64x64: " + painted + " pixels of ground painted");
if (painted < 64 * 64 * 0.5) bad.push("the relief map painted too little of the board");

console.log("\n--- " + (bad.length ? bad.join("\n") : "the land is seeded, fair in a fight, and worth what the ground was before") + " ---");
process.exit(bad.length ? 1 : 0);
