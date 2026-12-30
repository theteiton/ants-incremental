// Ways of living: without one nothing changes, each has its own rule and every
// other source pays its share, what a line cannot live on, the shares of the
// castes, how long it lasts, saves, away, and what the screen says.
import { elementFor, descendants } from "./dom.mjs";
await import("../js/ui.js");
const G = await import("../js/game.js"), A = await import("../js/ants.js"), D = await import("../js/dig.js"), S = await import("../js/save.js");
const R = await import("../js/raids.js"), P = await import("../js/prestige.js"), X = await import("../js/ways.js"), U = await import("../js/waysui.js");
const SC = await import("../js/score.js"), M = await import("../js/matriline.js"), N = await import("../js/supercolony.js"), L = await import("../js/library.js");
const { WAY, WAYS } = X, game = G.game;
const bad = [];
const note = (ok, text) => { if (!ok) bad.push(text); };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));
function seed(n) { let s = n; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const says = id => { const n = elementFor(id); return [n].concat(descendants(n)).map(x => (x.textContent || "")).join(" "); };

// a colony past its founding that has all its adaptations
function colony(way = null) {
  G.hardReset(); seed(9);
  game.prestige.upgrades = P.PRESTIGE_UPGRADES.map(u => u.id);
  game.stats.flightsEver = game.prestige.flightsTaken = 1;
  G.shedWings();
  Object.assign(game, { emerged: 50, eggs: [], wings: 0, food: 0 });
  Object.assign(game.ants, { forager: 4000, digger: 900, soldier: 600, herder: 300, nurse: 200, nanitic: 0 });
  Object.assign(game.dig, { depth: 30, workings: 12, aphids: 9 });
  G.tick(0.01);
  for (const c of game.hunt.cells.slice(0, 6)) { c.held = true; c.monster = null; }
  game.way = way;
  return { out: game.ants.forager * A.casteFoodPerSecond(game, "forager"), mine: D.digMining(game), milk: D.aphidFood(game), all: A.foodPerSecond(game) };
}

console.log("=== WITHOUT A WAY ===");
{
  const c = colony();
  note(X.outsidePay(game) === 1 && X.minePay(game) === 1 && X.herdPay(game) === 1 && X.pasture(game, 1) === 1 && X.minePlacesMult(game) === 1 && X.preyPay(game, 100) === 0 &&
    X.soldierPrice(game) === 1 && X.herdsWatched(game, 0) === Infinity && X.moreColumns(game) === 0 && X.pushWait(game) === 1 && A.preyFood(game) === 0, "a colony without a way is not plain");
  note(X.casteShares(game) === game.settings.ratios, "a colony without a way has other shares");
  note(c.out > 0 && c.mine > 0 && c.milk > 0, "the test colony lacks a source");
  // a fresh line: closed until it has flown
  G.hardReset();
  note(!X.waysOpen(game) && !G.setNextWay("mine") && game.settings.next.way === null, "open before the first flight");
}

console.log("=== EACH RULE ===");
{
  const plain = colony(), region = X.regionsHeld(game);
  const g = colony("gather"), m = colony("mine"), hu = colony("hunt"), he = colony("herd");
  console.log("  regions held " + region + ". Food a second: plain " + [plain, g, m, hu, he].map(c => c.all.toFixed(0)).join(", "));
  note(region > 0, "no region held in the test");
  note(near(g.mine, plain.mine * WAY.other) && near(g.milk, plain.milk * WAY.other), "Gatherers: the mine or the barn does not pay its share");
  colony("gather");
  const paid = X.outsidePay(game); game.hunt.cells.forEach(c => { c.held = false; });
  note(paid > X.outsidePay(game) && X.outsidePay(game) >= WAY.gather.out, "Gatherers: a region held pays nothing");
  note(near(m.milk, plain.milk * WAY.other) && m.mine > plain.mine * 1.5, "Miners: " + JSON.stringify([m, plain]));
  colony("mine"); const deep = X.minePay(game); game.dig.depth = 5; note(X.minePay(game) < deep, "Miners: depth pays nothing");
  game.dig.depth = 1e4; note(near(X.minePay(game), WAY.mine.rate + WAY.mine.layer * WAY.mine.deep), "Miners: the depth pays without an end");
  colony("hunt"); game.kills = 0; const quiet = A.preyFood(game); game.kills = 50; const busy = A.preyFood(game);
  note(quiet > 0 && near(busy / quiet, (WAY.hunt.rest + WAY.hunt.kill * WAY.hunt.most) / WAY.hunt.rest), "Hunters: fights won pay " + busy / quiet);
  note(A.eggCurve(game, "soldier").base < 0.1 * (colony(), A.eggCurve(game, "soldier").base), "Hunters: a soldier is not cheap");
  colony("hunt"); game.kills = 4; X.waysTick(game, WAY.hunt.half); note(near(game.kills, 2), "fights won do not fade");
  colony("herd"); const watched = D.herdersAtWork(game); game.ants.soldier = 0;
  note(watched > D.herdersAtWork(game) && D.herdersAtWork(game) === WAY.herd.alone, "Herders: nobody has to watch: " + watched + ", " + D.herdersAtWork(game));
  game.ants.herder = 0; note(D.aphidFood(game) === 0, "Herders: a herd alone pays");
  note(he.milk > plain.milk, "Herders: the barn brings no more than elsewhere");
  // the entrance shut
  for (const w of WAYS) {
    colony(w.id); const open = A.foodPerSecond(game); game.dig.closed = game.dig.research = true;
    if (!D.entranceClosed(game)) { bad.push("the entrance does not close in the test"); break; }
    const shut = A.foodPerSecond(game);
    note(Number.isFinite(shut) && shut >= 0 && shut < open, w.id + ": closed " + shut + " of " + open);
    if (w.id === "gather" || w.id === "hunt") note(shut < open * 0.35, w.id + " hardly minds a closed entrance: " + (shut / open).toFixed(2));
    if (w.id === "mine") { const c = colony("mine").mine; game.dig.closed = game.dig.research = true; note(shut > c * 0.99, "Miners mine less behind a closed entrance: " + (shut / c).toFixed(2)); }
  }
}

console.log("=== THE CHOICE ===");
{
  colony();
  note(G.setNextWay("hunt") && game.settings.next.way === "hunt" && G.setNextWay("nonsense") && game.settings.next.way === null, "an unknown way is not no way");
  G.setNextWay("mine"); game.settings.next.danger = 0;
  game.alates.ready.push("river", "river"); Object.assign(game.ants, { forager: 9000 });
  const n = game.flights.length; G.doFlight();
  note(game.way === "mine" && game.flights.length === n + 1 && game.flights[0].way === null, "after a flight: " + game.way + " " + JSON.stringify(game.flights[0]));
  note(game.settings.next.way === "mine", "the choice is forgotten by the flight");
  // shares
  const own = JSON.stringify(game.settings.ratios);
  X.setCasteShares(game, { digger: 55 });
  note(JSON.stringify(game.settings.ratios) === own && X.casteShares(game).digger === 55, "shares of a way touch the player's own");
  game.way = null; note(X.casteShares(game) === game.settings.ratios, "his own shares do not come back");
  // herds from the first day
  colony(); G.setNextWay("herd"); game.alates.ready.push("river"); G.doFlight();
  note(game.way === "herd" && game.dig.aphids === 1, "Herders land without an aphid");
  // what a species cannot live on
  for (const [id, no] of [["eciton", ["mine", "herd"]], ["polyergus", ["mine", "herd"]], ["atta", ["mine", "hunt", "herd"]]]) {
    colony(); if (!M.SPECIES.some(s => s.id === id)) { bad.push("no species " + id + ": " + M.SPECIES.map(s => s.id)); continue; }
    game.matriline.species = id;
    for (const w of WAYS) note(!!X.wayBarred(game, w.id) === no.includes(w.id), id + " and " + w.id + ": " + X.wayBarred(game, w.id));
    game.settings.next.way = "mine"; X.beginWay(game, "mine"); note(game.way === null, id + " mines after all");
  }
}

console.log("=== HOW LONG IT LASTS ===");
{
  colony("mine"); game.challenge = null;
  if (G.enterChallenge("callow")) note(game.way === null, "a trial begins with a way"); else bad.push("no trial could be entered");
  colony("herd"); game.kills = 3;
  G.importSave(G.exportSave()); note(game.way === "herd" && near(game.kills, 3, 0.01), "the save does not hold the way: " + game.way + " " + game.kills);
  const o = JSON.parse(JSON.stringify(game));
  o.way = "wolves"; o.kills = -4; o.lastSave = Date.now(); o.settings.wayShares = { mine: { digger: 30 }, wolves: { a: 1 }, herd: 5 }; o.settings.next = { way: "x", danger: 2 };
  G.importSave(S.encodeSave(o));
  note(game.way === null && game.kills === 0 && game.settings.next.way === null && !game.settings.wayShares.wolves && !game.settings.wayShares.herd && game.settings.wayShares.mine.digger === 30,
    "a broken save: " + JSON.stringify([game.way, game.kills, game.settings.next, game.settings.wayShares]));
}

console.log("=== HOURS OF EACH, HERE AND AWAY ===");
for (const w of [null].concat(WAYS.map(x => x.id))) {
  colony(); G.setNextWay(w); game.alates.ready.push("river", "hills", "farmland"); G.doFlight(); seed(3);
  for (let t = 0; t < 1200; t += 0.5) G.tick(0.5);
  const here = A.population(game);
  const o = JSON.parse(JSON.stringify(game)); o.lastSave = Date.now() - 8 * 36e5; G.importSave(S.encodeSave(o)); G.applyOffline && G.applyOffline();
  const f = [game.food, A.foodPerSecond(game), A.population(game), SC.sheet(game).score, game.kills];
  note(f.every(x => Number.isFinite(x) && x >= 0), w + ": " + f);
  note(here > 150, w + ": only " + here + " ants after 20 minutes");
  console.log("  " + (w || "none").padEnd(7) + " " + Math.round(here) + " ants after 20 min, " + Math.round(A.population(game)) + " later");
}

console.log("=== THE SCREEN ===");
{
  for (const w of [null].concat(WAYS.map(x => x.id))) {
    colony(w); game.kills = 2; game.settings.next.way = w;
    U.renderWays(); U.renderWayNow(); U.sharesNote();
    const t = says("nextWay") + says("modalWay") + (w ? U.wayNow() + says("wayNow") + says("ratioWay") : "");
    note(!/NaN|undefined|null|Infinity|\[object/.test(t), (w || "none") + " says: " + (t.match(/.{60}(NaN|undefined|null|Infinity|\[object).{30}/) || [t.slice(0, 200)])[0]);
    note(t.length > 400, (w || "none") + " says little: " + t.slice(0, 200));
    if (w) note(U.wayNow().length > 40, w + ": " + U.wayNow());
    if (w) console.log("  " + U.wayNow());
  }
  const e = L.libraryEntry("ways");
  if (e) { colony(); note(e.known(game) && !/NaN|undefined/.test(e.short + e.full), "the Library entry"); } else bad.push("no Library entry");
}

if (bad.length) { console.log("\nFAILED:\n  " + bad.join("\n  ")); process.exit(1); }
console.log("\nall ways hold");
process.exit(0);
