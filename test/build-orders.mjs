// Building by itself: every building is reached under every order, no order can
// stand still, what is put by is never lost, and the order outlives the resets.
import "./dom.mjs";
const H = await import("./harness.mjs");
const m = n => import("../js/" + n + ".js");
const [D, HA, B, BUI, L, HM, F, CU, BO] = await Promise.all(["dig", "halls", "builders", "buildui", "landing", "humid", "fights", "combatui", "boosts"].map(m));
const { G, A, S, game } = H;
const bad = [], ok = (yes, what) => { if (!yes) bad.push(what); };
const TRIALS = ["drought", "blight", "dulosis", "repletes", "sealed", "barren", "siege", "sterile", "callow"];

function colony(seed, order, land) {
  H.reset(); H.seed(seed); H.grantAllLineage();
  game.prestige.flightsTaken = 1; game.stats.flightsEver = 1;
  game.stats.bestTrial = { generic: Object.fromEntries(TRIALS.map(t => [t, 1])) };
  if (land) { let x; do { game.landing.offers = null; x = L.landingOffers(game).find(y => y.habitat === land); } while (!x); L.landAt(game, x, true); }
  game.settings.ratios = { forager: 0, excavator: 3, digger: 12, nurse: 5, soldier: 10, herder: 3, gardener: 2, scout: 1 };
  G.setBuildOrder(order);
}

console.log("=== EVERY BUILDING, UNDER EVERY ORDER ===");
const table = {};
for (const order of B.ORDER_IDS) {
  colony(11, order);
  H.play(20 * 60, { step: 1 });
  for (const k of D.ROOM_KINDS) (table[k] = table[k] || []).push(game.dig[k] || 0);
  for (const id of HA.HALL_IDS) (table[id] = table[id] || []).push(HA.hallBuilt(game, id) ? Object.values(game.dig.halls[id]).join("+") || "0" : "-");
  for (const k of D.ROOM_KINDS) ok(!D.roomOpen(game, k) || game.dig[k] > 0, order + ": never began the " + k);
  for (const id of HA.HALL_IDS) ok(HA.hallBuilt(game, id), order + ": never put up " + id);
  ok(A.population(game) > 1500, order + ": the colony stood still at " + A.population(game));
}
console.log("  level after 20 minutes: " + B.ORDER_IDS.join(" / "));
for (const k in table) console.log("  " + k.padEnd(10) + table[k].join(" / "));

console.log("=== A SECOND COLONY WITH ONLY A FEW INSTINCTS ===");
for (const order of B.ORDER_IDS) {
  H.reset(); H.seed(77); game.prestige.flightsTaken = 1; game.stats.flightsEver = 1;
  game.prestige.upgrades.push("prestige_9", "prestige_14", "prestige_10");
  G.setBuildOrder(order);
  H.play(20 * 60, { step: 1 });
  console.log("  " + order + ": royal " + game.dig.royal + ", brood " + game.dig.brood + ", faces " + game.dig.workings + ", gallery " + game.dig.gallery);
  ok(game.dig.royal > 0 && game.dig.brood > 0 && game.dig.workings > 0, order + ": a room of next to no price was left out");
}

console.log("=== THE HILLS ===");
for (const order of ["cheap", "fresh"]) {
  colony(5, order, "hills");
  H.play(15 * 60, { step: 1 });
  console.log("  " + order + ": " + A.population(game) + " ants, " + L.spacesFree(game) + " spaces free, gallery " + game.dig.gallery);
  ok(game.dig.gallery >= 6 && A.population(game) > 150, order + ": the rock went to everything but the galleries");
}

console.log("=== WHAT IS PUT BY ===");
colony(3, "cheap"); H.play(300, { step: 1 });
game.dig.put = 500; let food = game.food; G.setBuildOrder("fresh");
ok(Math.abs(game.food - food - 500) < 1e-6 && !game.dig.put, "changing the order lost what was put by");
game.dig.put = 700; for (const k of ["autoLay", "autoBuy", "autoBuild"]) G.setSetting(k, false); food = game.food; G.tick(0.01);
ok(!game.dig.put && game.food >= food + 700 - 1, "switching it off lost what was put by");
for (const k of ["autoLay", "autoBuy", "autoBuild"]) G.setSetting(k, true); game.dig.put = 300;
const kept = G.exportSave(); H.reset(); G.importSave(kept);
ok(game.dig.put >= 300 && game.settings.buildOrder === "fresh", "a save loses the store or the order");
ok(!G.setBuildOrder("even") && B.buildOrder({ settings: { buildOrder: "x" } }) === "need", "an order nobody knows is taken");
ok(B.buildOrder({ settings: {} }) === "need", "a save from before the orders does not build as it did");
H.giveQueen(1); game.ants.forager = 2000; game.run.peakPopulation = game.peakPopulation = 2000;
ok(G.doFlight(null) > 0 && game.settings.buildOrder === "fresh" && !game.dig.put, "a flight loses the order or keeps the store");

console.log("=== THE GROUND PAYS ONCE ===");
H.reset(); H.seed(5); game.ants.forager = 500; game.emerged = 5; game.dig.garden = 6; HM.settleRooms(game);
{
  const g = HM.airFood(game), with6 = A.foodPerSecond(game); game.dig.garden = 0; game.dig.rooms = [];
  const ratio = with6 / A.foodPerSecond(game);
  console.log("  the garden says +" + Math.round(g * 100) + "%, food rises " + Math.round((ratio - 1) * 100) + "%");
  ok(Math.abs(ratio - 1 - g) < 0.005, "the garden pays " + ratio + " and says " + (1 + g));
}

console.log("=== WHY A FIGHT WENT AS IT DID ===");
{
  const lost = { k: "gate", won: false, p: 100, d: 60, dead: 12, got: 3, away: 0.5, m: null, t: 0 };
  const line = CU.fightWhy(lost); console.log("  " + CU.fightHead(lost) + ". " + line);
  ok(/40% too weak/.test(line) && /would have held/.test(line), "a lost fight does not say why: " + line);
  ok(!/would have held/.test(CU.fightWhy(Object.assign({}, lost, { away: 0.1 }))), "it blames a column that would not have helped");
  colony(9, "need"); H.play(15 * 60, { step: 1 });
  ok(game.fights.length > 0 && game.fights.length <= F.FIGHTS_KEPT, "fights leave no line, or too many: " + game.fights.length);
  const text = G.exportSave(), n = game.fights.length; H.reset(); G.importSave(text);
  ok(game.fights.length >= n, "a save forgets the fights");
  ok(F.cleanFights([{ k: "x" }, null, 5]).length === 0 && F.cleanFights("no").length === 0, "a broken list gets in");
}

console.log("\n--- failures ---");
console.log(bad.length ? bad.join("\n") : "none");
process.exit(bad.length ? 1 : 0);
