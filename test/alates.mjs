// The winged queens: what they cost, where they go, what sisters bring, and
// that a save keeps all of it.
import { A, G, S, game, seed, reset, grantAllLineage, play, checkState } from "./harness.mjs";
const Q = await import("../js/alates.js");
const L = await import("../js/landing.js");
const bad = [];
const note = (ok, text) => { if (!ok) bad.push(text); };
const ants = n => { game.ants.forager += n - A.population(game); };
function colony(n) {
  reset(); seed(7); G.shedWings();
  game.emerged = 50; game.eggs = []; game.wings = 0; ants(n); game.food = 1e9;
}

console.log("=== WHEN AND HOW MANY ===");
for (const [n, room] of [[499, 0], [500, 3], [999, 3], [1999, 3], [2000, 4], [4000, 5], [43000, 8]]) {
  colony(n);
  note(G.queenSpace() === room, n + " ants have room for " + G.queenSpace() + ", expected " + room);
}
colony(4000);
note(G.raiseQueens(99) === 5 && G.raiseQueens(1) === 0, "raised past the room");
note(game.alates.growing.map(q => q.need).join() === "20,20,20,40,80", "needs " + game.alates.growing.map(q => q.need));
note(Math.abs(Q.queenBroodMult(game) - Math.pow(0.9, 5)) < 1e-9, "brood share");

console.log("=== FED, UNFED, AND A LONG STEP AWAY ===");
for (const step of [1, 48]) for (const fed of [true, false]) {
  colony(1000); game.protein = fed ? 500 : 0; G.raiseQueens(3);
  let t = 0;
  while (Q.queensReady(game) < 3 && t < 5000) { Q.alatesTick(game, step, 1); t += step; }
  console.log("  step " + step + "s, " + (fed ? "fed:  " : "unfed:") + " " + t + "s, ate " + (fed ? (500 - game.protein).toFixed(1) : 0));
  note(Math.abs(t - (fed ? 240 : 960)) <= step, "raising took " + t + "s");
  if (fed) note(Math.abs(500 - game.protein - 60) < 1e-6, "three queens ate " + (500 - game.protein));
}

console.log("=== THE FIRST TWO DIFFER, AND NO RELOAD MOVES ONE ===");
const seen = { 1: 0, 2: 0, 3: 0 }; let company = 0;
for (let s = 1; s <= 60; s++) {
  colony(1000); seed(s * 31); game.protein = 1e4; G.raiseQueens(3);
  const code = G.exportSave();
  Q.alatesTick(game, 240, 1);
  const a = game.alates.ready.slice();
  G.importSave(code); Q.alatesTick(game, 240, 1);
  note(a.join() === game.alates.ready.join(), "a reload moved a queen");
  note(a[0] !== a[1], "the first two picked the same place");
  seen[G.flightLands().length]++;
  if (G.flightLands().some(p => p.queens > 1)) company++;
}
console.log("  three queens: three places " + seen[3] + "x, two places with sisters " + company + "x of 60");
note(seen[3] > 8 && company > 25 && seen[1] === 0, "the third queen is not a fair draw");

console.log("=== THE FLIGHT ===");
colony(1000);
note(!G.flightReady() && G.doFlight() === 0, "flew without a queen");
for (const n of [1, 2, 4]) {
  colony(1000); G.landingOffers();
  const offer = game.landing.offers.find(o => o.habitat === "hills");
  game.alates.ready = Array(n).fill("hills");
  const flights = game.prestige.flightsTaken;
  note(G.doFlight(offer) > 0 && game.prestige.flightsTaken === flights + 1, "did not fly");
  note(L.habitatOf(game) === "hills" && Q.queensReady(game) === 0 && Q.foundingQueens(game) === n, "landing with " + n);
  G.shedWings();
  note(game.reserves === 100 * n && game.wings === 4 * n, n + " queens brought " + game.reserves + " and " + game.wings + " wings");
  const problems = [];
  play(600, { hand: true, problems, stop: () => game.emerged >= 4 * n + 1 });
  note(problems.length === 0, "founding: " + problems[0]);
  note(game.ants.nanitic === 4 * n, n + " queens raised " + game.ants.nanitic + " founders");
  note(Q.foundingQueens(game) === 1, "the spare queens stayed");
  note(game.chronicle.some(e => e.k === "queens" && e.a === n) === n > 1, "chronicle with " + n);
}

console.log("=== SAVES ===");
colony(1000); game.protein = 10; G.raiseQueens(2); Q.alatesTick(game, 100, 1);
const before = JSON.stringify(game.alates);
// the clock stands still, or a load a millisecond later plays that millisecond
const clock = Date.now, stopped = clock();
Date.now = () => stopped;
G.importSave(G.exportSave());
Date.now = clock;
note(JSON.stringify(game.alates) === before, "alates did not round-trip");
for (const junk of [undefined, null, 5, "x", { ready: 3, growing: [{ p: NaN, need: 1 }, null], founders: -2 }]) {
  const c = Q.cleanAlates(junk);
  note(c.ready.length === 0 && c.growing.length === 0 && c.founders === 1, "junk got through");
}
const old = S.decodeSave(G.exportSave()); delete old.alates; old.nests = [{ ants: {}, eggs: [] }];
S.applySave(game, JSON.parse(JSON.stringify(game)), old);
note(Q.queensReady(game) === 0 && game.nests[0].alates.founders === 1, "an old save has no queens of its own");

console.log("=== NOT IN A TRIAL, AND NOT LEFT OVER AFTER ONE ===");
colony(1000); grantAllLineage(); game.alates.ready = ["river"];
note(G.enterChallenge("drought"), "could not enter a trial");
note(Q.queensReady(game) === 0, "queens followed into a trial");
G.shedWings(); game.emerged = 50; ants(1000);
note(G.queenSpace() === 0 && G.raiseQueens(1) === 0, "raised in a trial");
const problems = []; checkState("end", problems); note(!problems.length, problems[0]);

console.log("\n--- failures ---");
console.log(bad.length ? bad.join("\n") : "none");
process.exit(bad.length ? 1 : 0);
