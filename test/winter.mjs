// Winter (js/winter.js): the year turns, the quiet is quiet, the store is fair,
// nobody dies of being away, and each land has its own cold.
import { elementFor } from "./dom.mjs";
// the harness brings its own bare stub of a page; keep the one built from index.html
const page = { document: globalThis.document, window: globalThis.window, localStorage: globalThis.localStorage };
const { A, G, S, game, seed, reset, giveQueen, grantAllLineage, grantAutomation, play, checkState } = await import("./harness.mjs");
Object.assign(globalThis, page);
await import("../js/ui.js");
const W = await import("../js/winter.js");
const L = await import("../js/landing.js");
const D = await import("../js/dig.js");
const H = await import("../js/hunt.js");
const T = await import("../js/territory.js");
const HG = await import("../js/homeground.js");
const V = await import("../js/rival.js");
const E = await import("../js/events.js");

const fails = [];
const note = (ok, m) => { if (!ok) fails.push(m); console.log("  " + (ok ? "ok  " : "BAD ") + m); };
const near = (a, b, by) => Math.abs(a - b) <= Math.abs(b) * by + 1e-6;
const Y = W.WINTER;

// `still`: the army keeps to the nest, so whatever moves out there moved by itself
function colony(minutes, land, first, still) {
  const s = 11;
  reset(); seed(s); grantAllLineage();
  game.prestige.flightsTaken = game.stats.flightsEver = 1;
  // the line has seen a winter, or its first would be the short one
  game.stats.winters = first ? 0 : 1;
  game.settings.ratios = { forager: 0, excavator: 0, digger: 15, nurse: 5, soldier: 8 };
  if (land) L.landAt(game, G.landingOffers().find(o => o.habitat === land), true);
  play(minutes * 60, { step: 2, stop: () => { if (still && game.hunt && game.hunt.open) game.hunt.auto = false; } });
}
const go = (seconds, step = 1) => { for (let t = 0; t < seconds; t += step) G.tick(Math.min(step, seconds - t)); };
const until = phase => { let n = 0; while (game.winter.phase !== phase && n++ < 9000) G.tick(1); };
const probs = where => { const p = []; checkState(where, p); note(!p.length, where + ": state is sound" + (p[0] ? " (" + p[0] + ")" : "")); };

console.log("=== THE YEAR ===");
reset(); seed(3); grantAutomation();
play(400);
note(game.winter.phase === "before", "a colony without soldiers has no season");
colony(8, null, true);
note(game.winter.phase === "mild" && game.winter.clock <= Y.first, "the year turns from " + Y.pop + " ants on");
{
  const seen = [];
  let t = 0, last = game.winter.phase, at = 0;
  while (seen.length < 5 && t < 9000) { G.tick(1); t++; if (game.winter.phase !== last) { seen.push(game.winter.phase + ":" + (t - at)); last = game.winter.phase; at = t; } }
  note(seen.slice(1).join(" ") === ["winter:" + Y.autumn, "mild:" + Y.short, "autumn:" + Y.mild, "winter:" + Y.autumn].join(" "), "seasons keep their length: " + seen.join(" "));
}
probs("after a year");

console.log("\n=== AUTUMN ===");
colony(8); until("autumn");
{
  const goal = game.winter.goal;
  note(goal > 0 && game.winter.store === 0, "an empty store with a goal of " + Math.round(goal));
  go(Y.autumn - 1);
  const share = game.winter.store / goal;
  note(share > 0.55 && share < 0.95, "the harvest alone fills " + Math.round(share * 100) + "%");
  G.tick(2);
  note(W.isWinter(game), "then it is winter");
}
colony(8); until("autumn"); G.setEntrance(false);
W.setSaving(game, true); go(Y.autumn - 1);
note(near(game.winter.store, game.winter.goal, 0.15), "with half of all food put by it is " + Math.round(100 * game.winter.store / game.winter.goal) + "%");
colony(8); until("autumn"); game.dig.research = true; G.setEntrance(true); go(60);
note(game.winter.store < 1e-6 * game.winter.goal, "nothing is gathered through a closed entrance");

console.log("\n=== THE QUIET ===");
colony(24, null, false, true); until("winter");
game.winter.store = game.winter.goal;
{
  const board = JSON.stringify(game.hunt.cells.map(c => [c.monster, c.held]));
  const fights = game.raidsWon + game.raidsLost, waiting = E.waitingEvents(game).filter(w => w.event.place !== "nest").length;
  const t = T.territory(game);
  t && t.cells.forEach(c => { if (c.ring === 1) c.held = true; });
  const held = t ? T.heldCount(game) : 0, hers = V.foeGround(game).length;
  G.tick(1);
  const fps = A.foodPerSecond(game), store = W.storeRate(game), f0 = game.food;
  game.settings.autoLay = game.settings.autoBuy = false; G.tick(1);
  note(near(game.food - f0, fps, 0.02), "the food rate shown is the rate paid, store and all");
  note(near(store, game.winter.goal / Y.store, 1e-6), "a full store pays an ordinary day's gathering");
  game.settings.autoLay = game.settings.autoBuy = true;
  go(Y.winter - 5);
  note(board === JSON.stringify(game.hunt.cells.map(c => [c.monster, c.held])), "nothing on the Doorstep moved, came or was lost");
  note(fights === game.raidsWon + game.raidsLost, "nothing attacked");
  note(!t || (T.heldCount(game) >= held && V.foeGround(game).length === hers), "no neighbour moved in the Territory");
  note(E.waitingEvents(game).filter(w => w.event.place !== "nest").length <= waiting, "nobody new came to the door");
  note(!W.colonySleeps(game) && game.winter.slept < 1, "a full store keeps the colony awake all winter");
}
probs("deep in winter");

console.log("\n=== TAKING GROUND ===");
colony(24, null, false, true); until("winter");
{
  game.winter.store = game.winter.goal;
  const cells = game.hunt.cells, i = cells.findIndex(c => !c.monster && !c.held && !H.guardOf(game, c));
  const foe = cells.findIndex(c => c.monster);
  note(game.hunt.baseLeft > 0 && H.canOccupyCell(game, cells[i]), "empty ground is open though residents still stand");
  const asleep = H.cellPower(game, cells[foe], 1000);
  const phase = game.winter.phase; game.winter.phase = "mild";
  note(near(asleep, H.cellPower(game, cells[foe], 1000) * Y.asleep, 1e-9), "a sleeping creature fights at " + Y.asleep);
  note(!H.canOccupyCell(game, cells[i]), "and in the mild season the same ground is shut");
  game.winter.phase = phase;
  note(!!H.sendMarch(game, i, 0.1, 1), "a column goes out"); go(150);
  note(cells[i].held && W.winterGround(game).includes(i), "and takes it");
  const j = cells.findIndex((c, k) => k !== i && !c.monster && !c.held && !H.guardOf(game, c));
  cells[j].held = true; cells[j].guard = 1; game.ants.guard = 1;
  const worth = G.winterPay(); note(worth > 0, "worth " + Math.round(worth) + " food at the thaw");
  const open = r => cells.findIndex((c, n) => n !== i && n !== j && c.ring === r && !c.monster && !c.held && !H.guardOf(game, c));
  const k = [1, 2, 3].map(open).find(x => x >= 0);
  cells[k].held = true;
  note(HG.couldHold(game, cells[k]) && !(cells[k].guard > 0), "one it could keep as the army stands");
  const lost = game.raidsLost, ants = A.population(game);
  game.settings.autoLay = game.settings.autoBuy = game.settings.autoBuild = false;
  go(game.winter.clock - 0.5); const before = game.food; G.tick(1);
  note(game.food - before > worth * 0.8, "paid");
  note(cells[k].held && cells[j].held, "the colony stays on what it can keep, and where a Guard stands");
  note(cells[i].held === HG.couldHold(game, cells[i]), "and walks home from what it could not keep");
  note(game.raidsLost === lost && A.population(game) >= ants, "and nobody died of it");
  {
    const g = { hunt: { tier: 0, whole: true, cells: [{ ring: 1, held: true }, { ring: 5, held: true }, { ring: 5, held: true, guard: 1 }] },
      stats: { foodEarned: 0, winters: 1 }, food: 0, dig: { depth: 0 }, winter: Object.assign(W.blankWinter(), { phase: "winter", clock: 1, from: { depth: 0, held: [], circles: 0 } }) };
    W.winterTick(g, 1, { turns: true, closed: false, rate: 0, outside: () => 0, steady: () => ({ out: 1, all: 1 }), keeps: c => c.ring === 1 });
    note(g.hunt.cells.map(c => +c.held).join("") === "101" && g.hunt.cells[1].lost && g.winter.last.circles === 1, "far ground is left at the thaw, to be taken back later: " + W.winterSum(g.winter.last));
  }
  note(game.hunt.advanceTimer >= Y.stir - 2, "what wakes does not stir at once");
  note(game.winter.last.took === 3, "the account says so: " + W.winterSum(game.winter.last));
}

console.log("\n=== AN EMPTY STORE ===");
colony(20); until("winter"); game.winter.store = 0;
{
  const ants = Object.assign({}, game.ants), pop = A.population(game);
  go(60); const eggs = game.stats.eggsHatched; go(Y.winter - 80);
  note(W.colonySleeps(game) && game.stats.eggsHatched === eggs, "a colony without a store sleeps and nothing hatches");
  // a column that was out when winter fell can still win, and soldiers come home as majors
  note(A.population(game) >= pop && Object.keys(ants).every(k => k === "soldier" || game.ants[k] >= ants[k]), "and no ant dies");
  note(H.sendMarch(game, 0, 0.2, 1) === null, "nobody goes out");
  for (const id of ["ants", "dig", "upgrades", "combat", "achievements", "library", "settings"]) elementFor("tabButton-" + id).fire("click");
  note(!/Infinity|NaN|undefined/.test(elementFor("eggSummary").textContent + elementFor("seasonText").textContent), "the page says so: " + elementFor("seasonText").textContent);
  until("mild"); const p = A.population(game); go(300);
  note(A.population(game) > p, "and the thaw wakes it");
}

console.log("\n=== DIGGING IN ===");
colony(20); until("winter"); game.dig.research = true;
{
  game.winter.store = game.winter.goal;
  const open = D.digSpeed(game), mine = D.digMining(game), rate = W.storeRate(game);
  G.setEntrance(true);
  note(D.digSpeed(game) >= open * Y.dig, "closed, the shaft goes " + Y.dig + " times as fast");
  note(D.digMining(game) >= mine * Y.mine, "mining doubles");
  note(near(W.storeRate(game), rate * Y.shut, 1e-9), "the store goes half as fast");
  note(D.closeResearchCost(game) > 0 && near(D.closeResearchCost(game), A.foodPerSecond(L.steadyLand(game)) * 120, 1e-6), "and prices are those of an ordinary day");
}

console.log("\n=== EACH LAND ===");
colony(8, "river"); until("winter");
{
  while (game.landing.phase !== "calm") G.tick(1);
  const c = game.landing.clock; go(200);
  note(game.landing.clock === c && game.landing.phase === "calm", "the river stands still in winter");
  until("mild"); note(game.landing.clock <= Y.melt, "and rises within " + Y.melt + " s of the thaw");
}
colony(8, "farmland"); until("winter");
{
  const c = game.landing.clock; go(100); note(game.landing.clock === c, "no plough passes in winter");
  game.winter.store = game.winter.goal;
  const i = game.hunt.cells.findIndex(x => !x.monster && !x.held && !H.guardOf(game, x)); game.hunt.cells[i].held = true;
  until("mild"); note(game.hunt.cells[i].held, "and the colony stays on what it took");
}
colony(8, "hills"); until("winter");
note(near(game.winter.clock, Y.winter * Y.hills, 0.01) && W.winterDigSpeed(game) === Y.frost, "in the hills it is longer, and the rock splits");

console.log("\n=== TRIALS, FLIGHTS, NESTS ===");
colony(30); until("winter");
{
  const d = W.daughterWinter(game);
  note(d.phase === "winter" && d.store === 0, "a daughter walks out into her mother's winter");
  note(G.enterChallenge("drought") ? (go(1200, 2), game.winter.phase === "before") : true, "a trial has no seasons");
}
colony(35); until("winter");
{
  giveQueen();
  if (G.flightReady()) { G.doFlight(null); note(game.winter.phase === "before" && game.winter.store === 0, "a flight leaves the winter behind"); }
}

console.log("\n=== SAVES AND A NIGHT AWAY ===");
colony(30); until("winter"); go(100);
{
  const w = JSON.stringify(game.winter), code = S.encodeSave(game);
  const data = S.decodeSave(code); data.lastSave = Date.now(); S.stashSave(data); G.load();
  note(near(JSON.parse(w).store, game.winter.store, 0.02) && game.winter.phase === "winter", "a winter survives a reload");
  for (const bad of [undefined, null, 5, "x", { phase: "summer", clock: NaN, store: -5, goal: "a" }]) {
    const d = S.decodeSave(code); d.winter = bad; if (bad === undefined) delete d.winter; d.lastSave = Date.now(); S.stashSave(d); G.load(); G.tick(1);
    note(["before", "mild"].includes(game.winter.phase) && Number.isFinite(game.food), "a save with winter = " + JSON.stringify(bad) + " starts its first year");
  }
  const d = S.decodeSave(code), pop = A.population(game); d.lastSave = Date.now() - 8 * 3600e3; S.stashSave(d); G.load();
  note(game.winter.times >= 10 && A.population(game) > pop, "a night away: " + game.winter.times + " winters, " + pop + " to " + A.population(game) + " ants");
  note(G.lastAway.winters >= 10 && G.lastAway.slept > 0, "and the report knows");
  probs("after the night");
}

console.log(fails.length ? "\n--- " + fails.length + " FAILED ---\n  " + fails.join("\n  ") : "\n--- winter holds ---");
process.exit(fails.length ? 1 : 0);
