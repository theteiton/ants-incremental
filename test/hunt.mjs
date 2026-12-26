import { A, R, game, seed, reset, giveQueen, grantAllLineage, play } from "./harness.mjs";
const G = await import("../js/game.js");
const H = await import("../js/hunt.js");
const T = await import("../js/trophies.js");
const B = await import("../js/bestiary.js");

const bad = [];
console.log("=== THE HUNT ===\n");

// --- the board opens with the soldiers and opens MOSTLY EMPTY ---------------
reset(); seed(77); grantAllLineage();
play(60 * 60, { hand: true, rally: false });
const opened = H.huntUnlocked(game);
const there = H.occupied(game).length;
console.log("  after an hour: board open " + opened + ", " + there + " of " + H.CELLS + " occupied");
if (!opened) bad.push("the board never opened");
if (there >= H.CELLS * 0.7) bad.push("the board filled up: " + there + " of " + H.CELLS);

// --- territory is bounded ---------------------------------------------------
const empty = A.huntTerritory(game);
for (const c of game.hunt.cells) { c.monster = null; c.mod = null; c.held = true; }
const full = A.huntTerritory(game);
game.hunt.tier = 25;
const deep = A.huntTerritory(game);
console.log("  territory: empty x" + empty.toFixed(3) + ", full board x" + full.toFixed(3) +
  ", plus 25 merged circles x" + deep.toFixed(2));
if (full > 2.0) bad.push("a full board is worth x" + full.toFixed(2) + " -- meant to be about x1.72");
if (deep > 4.85) bad.push("25 tiers reaches x" + deep.toFixed(2) + ", past the x4.85 Amdahl ceiling");

// --- a full board counts for good, stays held and opens the way on -----------
game.hunt.tier = 0;
for (const c of game.hunt.cells) { c.monster = null; c.mod = null; c.held = true; }
game.hunt.won = game.hunt.whole = false;
game.hunt.cells[29].held = false;
if (H.circleWhole(game) || H.groundWon(game)) bad.push("29 of 30 regions opened the way on");
game.hunt.cells[29].held = true;
const whole = H.circleWhole(game);
console.log("  a whole circle: " + whole + " -> " + H.circlesTaken(game) + " taken, still " +
  H.heldCells(game).length + " held, the way on open " + H.groundWon(game));
if (!whole || H.circlesTaken(game) !== 1) bad.push("a whole circle did not count");
if (H.circleWhole(game)) bad.push("one circle counted twice");
if (H.heldCells(game).length !== H.CELLS) bad.push("the circle did not stay held");
game.hunt.cells[3].held = false;
if (!H.groundWon(game)) bad.push("losing a region closed the way on again");
game.hunt.cells[3].held = true;
const over = H.huntTick(game, H.SPAWN_SECONDS, R.monsterPower(game), Math.random, 1).breached;
console.log("  with every region held an arrival walks in over the edge: " + over.map(c => "ring " + c.ring).join());
if (!over.length || over[0].ring !== H.RINGS) bad.push("nothing walked in over the edge of a held circle");

// --- soldiers in the field cannot defend ------------------------------------
reset(); seed(9); grantAllLineage();
play(45 * 60, { hand: true });
game.hunt.open = true;
H.initHunt(game);
H.recallMarch(game); game.hunt.marches = [];   // the colony's own column stays home
const cell = game.hunt.cells[H.CELLS - 1];
cell.monster = "aardvark"; cell.mod = "plain";
const home = R.combatPower(game);
H.sendMarch(game, H.CELLS - 1, 0.75);
console.log("  march sent: " + Math.round(H.marchShare(game) * 100) + "% away, " +
  "defence at home falls from " + home.toFixed(0) + " to " +
  (home * (1 - H.marchShare(game))).toFixed(0));
if (H.marchShare(game) !== 0.75) bad.push("marchShare wrong");
if (H.marchReady(game)) bad.push("a second march was allowed while one was out");

// it arrives, fights, and comes home
let fought = 0;
for (let i = 0; i < 400 && H.marchesOut(game).length; i++) {
  H.marchTick(game, 1, c => { fought++; c.monster = null; c.mod = null; c.held = true; return {}; });
}
console.log("  it arrived, fought " + fought + " time(s), and came home: march is " +
  (H.marchesOut(game).length ? "still out" : "back"));
if (fought !== 1) bad.push("the march fought " + fought + " times, expected 1");
if (H.marchesOut(game).length) bad.push("the march never came home");

// --- trophies ---------------------------------------------------------------
console.log("");
const g = {};
const unlucky = () => 0.99;
let first = T.awardTrophy(g, "aardvark", 3, unlucky);
console.log("  first kill always gives one: grade " + first.to + ", first=" + first.first);
if (!first || first.to !== 1) bad.push("the first kill did not give a trophy");
for (let i = 0; i < 600; i++) T.awardTrophy(g, "aardvark", 3, unlucky);
const unluckyGrade = T.trophyGrade(g, "aardvark");
console.log("  600 unlucky kills reach grade " + unluckyGrade + " (band top " +
  B.topGradeFor(B.monsterById("aardvark")) + ") -- luck can slow it, never block it");
if (unluckyGrade < 4) bad.push("the kill floor did not carry an unlucky player to grade 4");

const g2 = {};
T.awardTrophy(g2, "dragon", 5, () => 0.01);
if (T.trophyGrade(g2, "dragon") !== 5) bad.push("a lucky Ancient kill did not give grade 5");
const g3 = {};
for (let i = 0; i < 200; i++) T.awardTrophy(g3, "phorid", 5, () => 0.01);
console.log("  a Phorid Fly is capped at grade " + T.trophyGrade(g3, "phorid") +
  " however lucky or persistent you are");
if (T.trophyGrade(g3, "phorid") !== 2) bad.push("the band cap did not hold");

// bonuses must be 1 with nothing held, and must rise
const none = { };
if (T.trophyStrength(none) !== 1 || T.trophyTerritory(none) !== 1) {
  bad.push("trophy bonuses are not 1 for a colony holding none");
}
const full2 = { trophies: {} };
for (const m of B.MONSTERS) full2.trophies[m.id] = B.topGradeFor(m);
// Every kind a trophy can pay into must actually be reachable, and every one of
// them must be worth something with the whole wall held. The myth band is no
// longer a special case -- its creatures carry their own kinds like the rest.
const KINDS = Object.keys(T.TROPHY_KINDS);
console.log("  every trophy at its top grade:");
for (const kind of KINDS) {
  const v = kind === "egg" ? 1 / T.trophyEgg(full2) : T.trophyBonus(full2, kind);
  console.log("    " + T.kindName(kind).padEnd(24) + "x" + v.toFixed(3));
  if (!(v > 1)) bad.push(kind + " pays nothing even with every trophy held");
}
// and no kind may be authored that nothing actually grants
for (const kind of KINDS) {
  const granted = B.MONSTERS.some(m => m.trophy && m.trophy.kinds.indexOf(kind) >= 0);
  if (!granted) bad.push("no creature anywhere grants " + kind);
}

// --- a flight keeps the trophies and the tiers ------------------------------
reset(); seed(3); grantAllLineage();
game.trophies = { aardvark: 3 };
game.trophyKills = { aardvark: 40 };
game.hunt = { cells: H.newBoard(), tier: 4, open: true, marches: [], spawnTimer: 1, advanceTimer: 1 };
game.hunt.cells[0].held = true;
while (A.population(game) < 1000) play(60, { hand: true });
giveQueen();
G.doFlight();
console.log("");
console.log("  after a flight: trophies kept " + (T.trophyGrade(game, "aardvark") === 3) +
  ", tiers kept " + game.hunt.tier + ", board reset to " + H.heldCells(game).length + " held");
if (T.trophyGrade(game, "aardvark") !== 3) bad.push("a flight took a trophy back");
if (game.hunt.tier !== 4) bad.push("a flight lost the banked tiers");
if (H.heldCells(game).length !== 0) bad.push("a flight kept the standing board");


// ---------------------------------------------------------- War Parties
// One column was the whole decision the board offered, and on a mastered colony
// it became the wall: x643-x3,907 power against the weakest cell, marching
// 97.8% of the time, and no circle merged in four hours.
console.log("=== SEVERAL COLUMNS AT ONCE ===");
G.hardReset();
G.game.ants.soldier = 4000;
G.game.run.peakPopulation = 4000; G.game.peakPopulation = 4000;
G.openHunt();
const board = G.game.hunt.cells;
for (let i = 0; i < 6; i++) { board[i].monster = "phorid"; board[i].mod = "plain"; board[i].held = false; }

if (!H.marchReady(G.game, 1)) bad.push("no column could be sent at all");
H.sendMarch(G.game, 0, 0.2, 1);
if (H.marchReady(G.game, 1)) bad.push("a second column was allowed at max 1");
if (!H.marchReady(G.game, 3)) bad.push("a second column was refused at max 3");
H.sendMarch(G.game, 1, 0.2, 3);
H.sendMarch(G.game, 2, 0.2, 3);
if (H.marchesOut(G.game).length !== 3) bad.push("three columns did not go out");
if (H.sendMarch(G.game, 3, 0.2, 3)) bad.push("a fourth column went out at max 3");
console.log("  columns out: " + H.marchesOut(G.game).length +
  ", committed " + Math.round(H.marchShare(G.game) * 100) + "%, " +
  Math.round((1 - H.marchShare(G.game)) * 100) + "% left at the gate");
if (Math.abs(H.marchShare(G.game) - 0.6) > 1e-9) bad.push("shares do not add up across columns");
if (H.sendMarch(G.game, 0, 0.1, 9)) bad.push("two columns were sent to one cell");

G.game.hunt.marches = [];
H.sendMarch(G.game, 0, 0.9, 9);
H.sendMarch(G.game, 1, 0.9, 9);
console.log("  after asking for 90% twice, committed " +
  Math.round(H.marchShare(G.game) * 100) + "%");
if (H.marchShare(G.game) > 1.0000001) bad.push("more than the whole army was committed");

let hits = 0;
for (let i = 0; i < 400 && H.marchesOut(G.game).length; i++) {
  H.marchTick(G.game, 1, c => { hits++; c.monster = null; c.held = true; return {}; });
}
console.log("  " + hits + " separate fights resolved, all columns home");
if (hits !== 2) bad.push("expected 2 fights from 2 columns, got " + hits);

G.game.hunt = { cells: H.newBoard(), tier: 0, open: true,
  march: { cell: 3, share: 0.5, out: 5, home: 0 }, spawnTimer: 1, advanceTimer: 1 };
H.initHunt(G.game);
console.log("  a v9 save's single march migrated to a list of " +
  H.marchesOut(G.game).length + ", old field gone: " + !("march" in G.game.hunt));
if (H.marchesOut(G.game).length !== 1) bad.push("the old single march did not migrate");
if ("march" in G.game.hunt) bad.push("the old march field survived the migration");

// --- near and far: beatable close in, strong out at the rim -----------------
{
  let s = 12345;
  const rng = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  const choices = B.monsterChoices(1e9);
  const byRing = {};
  for (let ring = 1; ring <= H.RINGS; ring++) {
    let rank = 0, grade = 0, top = 0;
    for (let i = 0; i < 2000; i++) {
      const pick = H.residentFor(choices, ring, rng);
      rank += choices.findIndex(m => m.id === pick.monster);
      const g = B.modifierById(pick.mod).grade;
      grade += g;
      top = Math.max(top, g);
    }
    byRing[ring] = { rank: rank / 2000, grade: grade / 2000, top };
  }
  console.log("  by ring, mean kind rank / mean grade / deepest grade: " +
    Object.entries(byRing).map(([r, v]) => r + ": " + v.rank.toFixed(2) + "/" + v.grade.toFixed(2) + "/" + v.top).join("  "));
  for (let ring = 2; ring <= H.RINGS; ring++) {
    if (byRing[ring].rank <= byRing[ring - 1].rank) bad.push("ring " + ring + " creatures are not stronger kinds than ring " + (ring - 1));
  }
  if (byRing[1].top > 2) bad.push("something heavier than plain stood in ring 1");
  if (byRing[H.RINGS].grade <= byRing[1].grade) bad.push("the rim carries no heavier modifiers than ring 1");
  if (byRing[H.RINGS].top < 5) bad.push("no Ancient ever turned up at the rim");

  // the residents: one always close in, the layout seeded, strength rising outward
  let near = 0, boards = 0;
  const power = {};
  for (let b = 0; b < 300; b++) {
    G.game.hunt = { cells: H.newBoard(rng), tier: 0, open: true, marches: [] };
    H.seedBoard(G.game, 1000, rng);
    boards++;
    if (G.game.hunt.cells.some(c => c.monster && c.ring <= H.NEAR_RINGS)) near++;
    for (const c of G.game.hunt.cells) {
      if (!c.monster) continue;
      const p = H.cellPower(G.game, c, 1000);
      power[c.ring] = power[c.ring] || [0, 0];
      power[c.ring][0] += p; power[c.ring][1]++;
    }
  }
  const mean = r => power[r] ? power[r][0] / power[r][1] : 0;
  console.log("  residents close in on " + near + " of " + boards + " boards; mean strength by ring " +
    [1, 2, 3, 4, 5].map(r => Math.round(mean(r))).join(" < "));
  if (near !== boards) bad.push("a circle opened with nothing near the nest");
  for (let r = 2; r <= H.RINGS; r++) if (mean(r) <= mean(r - 1)) bad.push("ring " + r + " residents are not stronger than ring " + (r - 1));
  const lay = k => { let t = k; const r2 = () => { t = (t * 48271) % 2147483647; return t / 2147483647; };
    G.game.hunt = { cells: H.newBoard(r2), tier: 0, open: true, marches: [] };
    H.seedBoard(G.game, 1000, r2);
    return JSON.stringify(G.game.hunt.cells.map(c => [c.monster, c.mod])); };
  if (lay(99) !== lay(99)) bad.push("the same roll laid out the residents differently");

  // the danger words follow the send choices
  const words = [[40, 100], [50, 100], [80, 100], [150, 100], [500, 100], [1, 0]].map(([p, a]) => H.dangerOf(p, a).id);
  console.log("  danger at 0.4 / 0.5 / 0.8 / 1.5 / 5 of the army, and with no army: " + words.join(", "));
  if (words.join() !== "easy,easy,fair,hard,deadly,deadly") bad.push("the danger bands are off: " + words.join());
}

// --- each run's land: its roster, its names, its bosses, its wanderers -------
{
  const N = await import("../js/names.js");
  const HAB = ["woodland", "steppe", "farmland", "hills", "scrub", "river"];
  const BY = B.MONSTERS.slice().sort((a, b) => a.from - b.from);
  const seen = {};
  let kinds = 0, holes = 0, noFirst = 0;
  for (let i = 0; i < 600; i++) {
    const r = B.runRoster("land" + i, HAB[i % 6]);
    kinds += r.kinds.size;
    if (!r.kinds.has(BY[0].id)) noFirst++;
    for (let j = 0; j + B.ROSTER_WINDOW <= BY.length; j++) {
      if (!BY.slice(j, j + B.ROSTER_WINDOW).some(m => r.kinds.has(m.id))) holes++;
    }
    for (const p of r.pools) seen[p] = (seen[p] || 0) + 1;
    for (const id of r.kinds) if (!r.pools.has(B.poolOf(id))) holes++;
  }
  const share = Object.fromEntries(B.POOLS.map(p => [p.id, (seen[p.id] || 0) / 600]));
  const rarest = Math.min(...Object.values(share));
  console.log("\n  rosters over 600 lands: " + (kinds / 600).toFixed(1) + " of " + B.MONSTERS.length +
    " kinds a run; rarest pool in " + Math.round(rarest * 100) + "% of runs, commonest in " +
    Math.round(Math.max(...Object.values(share)) * 100) + "%");
  if (B.POOLS.flatMap(p => p.members).length !== B.MONSTERS.length) bad.push("not every creature is in exactly one pool");
  if (B.MONSTERS.some(m => !B.poolOf(m.id))) bad.push("a creature has no pool");
  if (noFirst) bad.push(noFirst + " rosters had no Phorid Fly");
  if (holes) bad.push(holes + " roster gaps (four in a row missing, or a kind outside its pools)");
  if (rarest < 0.3) bad.push("a pool turns up in only " + Math.round(rarest * 100) + "% of runs");
  if (rarest > 0.85) bad.push("even the rarest pool is in " + Math.round(rarest * 100) + "% of runs: nothing is rare");
  const a = B.runRoster("same", "hills"), b2 = B.runRoster("same", "hills");
  if ([...a.kinds].join() !== [...b2.kinds].join()) bad.push("the same land rolled two rosters");
  const offered = B.monsterChoices(1e12, a);
  if (offered.some(m => !a.kinds.has(m.id))) bad.push("monsterChoices offered a creature outside the roster");
  if (B.monsterChoices(0, a).length < 1) bad.push("a roster offered nothing to a new colony");

  // names: the same every time, and a run's names differ from each other
  const names = [];
  for (let i = 0; i < 200; i++) names.push(N.creatureName("tongue7", i, "hills", false));
  const again = N.creatureName("tongue7", 5, "hills", false);
  const distinct = new Set(names).size;
  const odd = names.filter(n => !/^[A-ZÀ-ÿ][A-Za-zÀ-ÿıöüşçþāâûğ' -]{2,20}$/.test(n));
  console.log("  names: " + names.slice(0, 6).join(", ") + " ... " + distinct + " of 200 distinct; boss: " +
    N.creatureName("tongue7", 0, "hills", true));
  if (again !== names[5]) bad.push("the same name number gave two names");
  if (distinct < 150) bad.push("names repeat too much: " + distinct + " of 200");
  if (odd.length) bad.push("odd names: " + odd.slice(0, 5).join(", "));

  // bosses: placed out on the hard ground, guard what is round them, never move
  const rng = (() => { let t = 31; return () => { t = (t * 48271) % 2147483647; return t / 2147483647; }; })();
  G.game.hunt = { cells: H.newBoard(rng, "bossland", 0), land: "bossland", tier: 0, open: true, marches: [] };
  H.seedBoard(G.game, 1000, rng);
  const h = G.game.hunt;
  const bosses = h.cells.filter(c => c.boss);
  const named = h.cells.filter(c => c.monster && c.name).length;
  console.log("  boss board: " + bosses.length + " boss (" + bosses.map(c => H.cellName(c) + ", ring " + c.ring).join("; ") +
    "), " + named + " named creatures");
  if (bosses.length !== H.bossCount(0)) bad.push("wrong number of bosses: " + bosses.length);
  if (bosses.some(c => c.ring < H.BOSS_RING || c.base || !c.name)) bad.push("a boss is too close, counted as a resident, or nameless");
  const boss = bosses[0];
  if (boss) {
    const bi = h.cells.indexOf(boss);
    const near = H.neighboursOf(h, bi).map(j => h.cells[j]);
    const free = near.find(c => !c.monster);
    if (free) {
      h.baseLeft = 0;
      if (H.canOccupyCell(G.game, free)) bad.push("ground next to a living boss could be walked onto");
      free.monster = "spider"; free.mod = "plain";
      const guarded = H.cellPower(G.game, free, 1000);
      const saved = boss.monster; boss.monster = null;
      const open = H.cellPower(G.game, free, 1000);
      if (Math.abs(guarded / open - (1 + H.BOSS_GUARD)) > 1e-9) bad.push("a guarded creature is x" + (guarded / open).toFixed(2) + ", not x" + (1 + H.BOSS_GUARD));
      free.monster = null; free.mod = null;
      if (!H.canOccupyCell(G.game, free)) bad.push("ground stayed shut after its boss was gone");
      boss.monster = saved;
    } else bad.push("the boss had no free ground round it to test");
  }

  // wanderers: any direction, never a boss, and a resident stays a resident
  h.baseLeft = h.cells.filter(c => c.base).length;
  h.advanceTimer = 0;
  h.spawnTimer = 1e12;
  let outward = 0, inward = 0, bossMoved = 0, baseDrift = 0;
  for (let t = 0; t < 400; t++) {
    const before = h.cells.map(c => c.monster ? c.ring : 0);
    const bossAt = h.cells.map(c => !!(c.boss && c.monster));
    H.huntTick(G.game, H.ADVANCE_SECONDS, 1000, rng, 1);
    const after = h.cells.map(c => c.monster ? c.ring : 0);
    const sumB = before.reduce((n, r) => n + r, 0), sumA = after.reduce((n, r) => n + r, 0);
    if (sumA > sumB) outward++; else if (sumA < sumB) inward++;
    h.cells.forEach((c, i) => { if (bossAt[i] && !(c.boss && c.monster)) bossMoved++; });
    const bases = h.cells.filter(c => c.base).length;
    if (h.cells.some(c => c.base && !c.monster)) baseDrift++;
    if (bases !== h.baseLeft) baseDrift++;
    for (const c of h.cells) if (c.held) c.held = false;
  }
  console.log("  400 roaming steps: the board's weight moved out " + outward + " times and in " + inward +
    "; bosses moved " + bossMoved + " times");
  if (outward < 20) bad.push("creatures hardly ever wander away from the nest (" + outward + " of 400)");
  if (bossMoved) bad.push("a boss left its ground");
  if (baseDrift) bad.push("a resident's mark was left behind on empty ground " + baseDrift + " times");

  // a new creature's trophy works like any other, and old ids still resolve
  const tg = { trophies: { aardvark: 2 }, trophyKills: {} };
  const got = T.awardTrophy(tg, "goblin", 3, () => 0);
  if (!got || T.trophyGrade(tg, "goblin") !== 3 || T.trophyGrade(tg, "aardvark") !== 2) bad.push("a new creature's trophy did not award");
  if (B.monsterById("titan").id !== "titan") bad.push("an old creature id no longer resolves");
}

// --- pools as achievements: split pools never whole in one land, kills persist
{
  const habitats = [null, "farmland", "steppe", "river", "hills", "woodland", "scrub"];
  let wholeSplit = 0, splitSeen = {}, lands = 0;
  for (let i = 0; i < 600; i++) {
    const r = B.runRoster("pool-test-" + i, habitats[i % habitats.length]);
    lands++;
    for (const pool of B.POOLS) {
      if (!pool.split) continue;
      const have = pool.members.filter(id => r.kinds.has(id)).length;
      if (have === pool.members.length) wholeSplit++;
      if (have > 0) splitSeen[pool.id] = (splitSeen[pool.id] || 0) + 1;
    }
  }
  const splitIds = B.POOLS.filter(p => p.split).map(p => p.id);
  console.log("  split pools (" + splitIds.join(", ") + "): whole in " + wholeSplit + " of " + lands +
    " lands; present in " + splitIds.map(id => (100 * (splitSeen[id] || 0) / lands).toFixed(0) + "%").join(", "));
  if (!splitIds.length) bad.push("no pool is split across runs");
  if (wholeSplit) bad.push("a split pool lived whole in one land " + wholeSplit + " times");

  const pg = { trophies: {}, trophyKills: {} };
  for (const id of ["basilisk", "wyvern", "basilisk"]) T.awardTrophy(pg, id, 1, () => 1);
  if (T.poolFound(pg, "dragons") !== 2) bad.push("pool found count is " + T.poolFound(pg, "dragons") + ", not 2");
  if (T.poolKills(pg, "dragons") !== 3) bad.push("pool kill count is " + T.poolKills(pg, "dragons") + ", not 3");
  if (T.poolComplete(pg, "dragons")) bad.push("a half-found pool reads complete");
  T.awardTrophy(pg, "dragon", 1, () => 1); T.awardTrophy(pg, "wyrm", 1, () => 1);
  if (!T.poolComplete(pg, "dragons") || T.poolsComplete(pg) !== 1) bad.push("a fully found pool is not complete");

}

// --- a held region that falls is not a defeat of the nest -------------------
{
  reset(); seed(12); grantAllLineage();
  play(60 * 60, { hand: true, rally: false });
  const cell = game.hunt && game.hunt.cells ? game.hunt.cells.find(c => !c.monster) : null;
  if (!cell) bad.push("no free cell to test a region loss on");
  else {
    cell.held = true; cell.guard = 0;
    cell.monster = "antlion"; cell.mod = "plain";
    // nobody at home to send: with an army the defence legion would hold it
    for (const id of A.FIGHTER_IDS) game.ants[id] = 0;
    game.lossStreak = 2;
    const lost0 = game.raidsLost;
    const r = R.resolveRaid(game, cell, false);
    console.log("  region fight: won " + r.won + ", loss streak 2 -> " + game.lossStreak +
      ", raids lost +" + (game.raidsLost - lost0));
    if (r.won) bad.push("the posted workers alone beat a creature they should not");
    else if (game.lossStreak !== 2) bad.push("a lost region changed the loss streak to " + game.lossStreak);
  }
}

console.log("\n--- " + (bad.length ? bad.join("\n") : "the map, the march, the merge and the trophies all hold") + " ---");
process.exit(bad.length ? 1 : 0);
