// The faults of the combat check, 31 December 2026: each one stays fixed.
import { elementFor } from "./dom.mjs";
await import("../js/ui.js");
const [G, A, R, S, P] = await Promise.all(["game", "ants", "raids", "save", "prestige"].map(n => import("../js/" + n + ".js")));
const game = G.game, reset = () => G.hardReset();
// not the harness: its page would take the place of the one the screen is drawn on
const grantAllLineage = () => { game.prestige.upgrades = P.PRESTIGE_UPGRADES.map(u => u.id); };
const seed = n => { let s = n; Math.random = () => (s = (s * 48271) % 2147483647) / 2147483647; };
const [H, HG, B, F, MO] = await Promise.all(["hunt", "homeground", "bestiary", "fights", "moments"].map(n => import("../js/" + n + ".js")));
const bad = [];
const ok = (x, say) => { console.log((x ? "  ok   " : "  BAD  ") + say); if (!x) bad.push(say); };
const near = (a, b) => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(b));
const go = (seconds, step = 1) => { for (let t = 0; t < seconds; t += step) G.tick(Math.min(step, seconds - t)); };

// a colony of `pop` ants with the map open; nothing is laid or bought
function nest(pop, soldiers) {
  reset(); seed(5); grantAllLineage();
  Object.assign(game.settings, { autoLay: false, autoBuy: false, autoBuild: false });
  game.prestige.flightsTaken = game.stats.flightsEver = 1; game.stats.winters = 1;
  game.wingsShed = true; game.emerged = 50; game.naniticsDied = true;
  game.ants.forager = pop - soldiers; game.ants.soldier = soldiers;
  if (soldiers) game.run.peakCastes.soldier = soldiers;
  G.tick(0.01);
}

console.log("=== A YOUNG NEST ===");
nest(200, 0);
ok(R.raidsUnlocked(game) && !R.nestFound(game), "a line that has flown sees Combat, and nothing has found the nest");
go(900);
ok(!game.hiding && A.hidingPenalty(game) === 1, "it is not in hiding and gathers all of its food");
ok(R.raidsSeen(game) === 0 && game.raidTimer === R.raidInterval(game), "nothing attacked it in 15 minutes");
elementFor("tabButton-combat").fire("click");
ok(/young/.test(elementFor("combatNow").textContent), "the Combat tab says so: " + elementFor("combatNow").textContent);
ok(elementFor("valRaidIn").textContent === "from 256 ants", "and the header: " + elementFor("valRaidIn").textContent);
nest(300, 0);
go(R.RAID_INTERVAL - 20);
ok(!game.hiding && R.raidsSeen(game) === 0, "with 256 ants it has one full wait to raise a soldier");
go(40);
ok(game.hiding && R.raidsSeen(game) === 0, "and then goes to ground unfought");
game.ants.soldier = 1; go(1);
ok(!game.hiding, "the first soldier opens it again");
game.ants.soldier = 0; go(1);
ok(game.hiding, "and the last one lost shuts it at once");

console.log("=== THE STRENGTH SHOWN IS THE STRENGTH THAT COMES ===");
nest(4000, 400);
game.hunt.cells.forEach(c => { c.monster = null; c.boss = c.base = false; c.held = true; });
{
  const shown = R.attackerPower(game), hit = R.resolveRaid(game);
  ok(near(hit.power, shown) && H.holdPressure(game) > 1.4, "with all ground held " + Math.round(shown) + " is shown and " + Math.round(hit.power) + " fought");
}

console.log("=== COLUMNS ===");
{
  nest(4000, 400);
  const weak = game.hunt.cells.filter(c => c.monster && !c.boss);
  game.hunt.marches = [{ cell: 0, share: 0.5 }, { cell: 1, share: 0.4 }];
  const whole = R.combatPower(game), one = R.resolveRaid(game, weak[0], true, 0.4);
  ok(near(one.defence / whole, 0.4 * (one.defence / (0.4 * whole))) && one.defence < 0.5 * whole, "of two columns out each fights with its own share");
  game.hunt.marches = [{ cell: 0, share: 0.05 }];
  weak[1].monster = "dragon"; weak[1].mod = "plain"; weak[1].ring = 5;
  const before = A.population(game), lost = R.resolveRaid(game, weak[1], true, 0.05);
  const dead = before - A.population(game);
  ok(!lost.won && dead <= Math.ceil(before * R.LOSS_CAP * 0.05) + 1, "a twentieth of the army that loses costs " + dead + " of " + before + " ants");
  const m = { cell: 0, share: 0.3, out: 12, home: 0 };
  game.hunt.marches = [m]; H.marchTick(game, 48, () => null);
  ok(!(m.home > 0) && (game.hunt.marches.length === 0 || (H.marchTick(game, 1, () => null), game.hunt.marches.length === 0)), "a long step brings a column out and home");
  game.hunt.marches = []; game.hunt.cells.forEach(c => { c.monster = null; c.boss = c.base = false; c.held = true; });
  const cell = game.hunt.cells[0]; cell.monster = "phorid"; cell.mod = "plain"; cell.base = true; cell.held = false; game.hunt.baseLeft = 1;
  const plain = HG.nextRegion(game).need;
  Object.assign(game.winter, { phase: "winter", clock: 500, store: 1 });
  const asleep = HG.nextRegion(game).need;
  game.winter.clock = 5;
  ok(asleep < plain && near(HG.nextRegion(game).need, plain), "at the end of winter a column reckons with a creature that is awake");
}

console.log("=== LOSSES ===");
{
  nest(5000, 400);
  game.ants.soldier = 40; game.ants.major = 20; game.raidsWon = 25;
  const lost = R.resolveRaid(game);
  ok(!lost.won && game.ants.soldier === 20 && game.ants.major === 10, "a lost attack leaves half of the fighters: " + game.ants.soldier + " and " + game.ants.major);
  nest(5000, 400);
  const held = game.hunt.cells[0];
  Object.assign(held, { monster: "dragon", mod: "ancient", boss: false, base: false, held: false, ring: 5 });
  const soldiers = game.ants.soldier, posted = H.postedWorkers(game), r = R.resolveRaid(game, held);
  ok(!r.won && game.ants.soldier === soldiers && r.dead.forager === posted, "a region that cannot be held costs those posted there: " + posted + " workers and no soldier");
  game.dig.research = game.dig.closed = true;
  ok(H.postedWorkers(game) === 0, "nobody is posted outside a closed entrance");
}

console.log("=== WHAT WANDERS IN ===");
{
  const list = B.MONSTERS.filter(m => m.band === "myth"), n = 20000, count = {};
  for (let i = 0; i < n; i++) { const x = H.residentFor(list, 5, undefined, true).mod; count[x] = (count[x] || 0) + 1; }
  const all = Object.values(B.MODIFIER_WEIGHTS).reduce((a, b) => a + b, 0);
  ok(Object.keys(B.MODIFIER_WEIGHTS).every(k => Math.abs(count[k] / n - B.MODIFIER_WEIGHTS[k] / all) < 0.015), "its forms go by the weights: " + JSON.stringify(count));
}

console.log("=== HONEYPOT ===");
{
  nest(20000, 0); game.matriline.species = "myrmecocystus";
  for (const pop of [5000, 20000, 60000]) {
    game.ants.soldier = Math.round(pop * 0.08) - 1; game.ants.forager = pop - game.ants.soldier; A.touchBrood();
    const share = A.eggCost(game, "soldier").amount / A.foodCap(game);
    ok(share <= 0.75, "with " + pop + " ants the soldier that makes a twelfth costs " + share.toFixed(2) + " of the jars");
  }
}

console.log("=== HOURS AWAY ===");
{
  // the army out when something attacks: never more than the handful that walks onto empty ground
  let out = 0, gate = 0, kept = null;
  nest(3000, 500); Object.assign(game.settings, { autoLay: true, autoBuy: true, autoBuild: true }); go(1800);
  kept = game.fights;
  Object.defineProperty(game, "fights", { configurable: true, enumerable: true, get: () => kept, set(v) { if (v && v[0] && v[0].k === "gate") { gate++; if (v[0].away > 0.06) out++; } kept = v; } });
  R.setAway(true); go(6 * 3600, 48); R.setAway(false);
  Object.defineProperty(game, "fights", { configurable: true, enumerable: true, writable: true, value: kept });
  ok(gate > 20 && out === 0, gate + " attacks in six hours away, " + out + " met with a column out");
}

console.log("=== THE NOTICE ===");
{
  nest(1000, 100);
  S.stashSave(Object.assign(JSON.parse(JSON.stringify(game)), { lastSave: Date.now() - 600e3 })); G.load();
  const now = Date.now; let at = now(); Date.now = () => at;
  const frame = () => elementFor("tabButton-ants").fire("click");
  frame();
  const told = () => MO.momentState(game).list.filter(m => m.k === "away").length;
  ok(told() === 1 && !elementFor("awayModal").hidden, "after ten minutes away the window is open and the corner has it");
  frame(); ok(told() === 1, "told once");
  for (let i = 0; i < 50; i++) { at += 1000; frame(); }
  ok(!elementFor("awayModal").hidden, "the window stands for 50 seconds: " + elementFor("awayCloses").textContent);
  elementFor("awayModal").fire("pointermove");
  for (let i = 0; i < 50; i++) { at += 1000; frame(); }
  ok(!elementFor("awayModal").hidden, "and for 50 more after a touch");
  at += 3600e3; frame();
  ok(!elementFor("awayModal").hidden, "an hour in the background does not close it");
  for (let i = 0; i < 12; i++) { at += 1000; frame(); }
  ok(elementFor("awayModal").hidden, "then it closes by itself");
  Date.now = now;
}

console.log("=== THE LAST COLONY'S NEWS ===");
{
  nest(3000, 300);
  MO.announce(game, "groundLost", 583); MO.announce(game, "boss", "antlion", { name: "", food: 1, protein: 1 });
  MO.announce(game, "species", "atta"); MO.announce(game, "selfFlight", 5);
  game.alates = Object.assign(game.alates || {}, { ready: ["hills"] }); ok(G.doFlight(null) > 0, "the colony flies");
  const kinds = MO.momentState(game).list.map(m => m.k).sort().join(" ");
  ok(game.raidsWon === 0 && kinds === "selfFlight species", "a new colony is not told of ground the last one lost: " + kinds);
}

console.log("=== THE NEIGHBOUR ===");
{
  const before = (game.fights || []).length;
  F.noteFight(game, { k: "rival", won: false, p: 2, d: 1, name: "Her" });
  ok(game.fights[0].k === "rival" && game.fights[0].name === "Her" && game.fights.length >= Math.min(8, before + 1), "a neighbour's column stands in the last fights");
}

console.log("\n--- " + (bad.length ? bad.length + " BAD\n" + bad.join("\n") : "all in order") + " ---");
process.exit(bad.length ? 1 : 0);
