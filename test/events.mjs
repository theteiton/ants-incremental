import "./dom.mjs";
import { elementFor } from "./dom.mjs";
await import("../js/ui.js");
const G = await import("../js/game.js");
const E = await import("../js/events.js");
const D = await import("../js/dig.js");
const A = await import("../js/ants.js");
const S = await import("../js/save.js");
const { fmt, fmtTime } = await import("../js/panels.js");
const game = G.game;

const bad = [];
const ok = (c, m) => { if (!c) bad.push(m); };

function colony(n) {
  G.hardReset(); G.shedWings();
  game.emerged = 10; game.wings = 0;
  Object.assign(game.ants, { forager: n, nurse: Math.ceil(n * 0.06), excavator: Math.ceil(n * 0.15),
    digger: Math.ceil(n * 0.1), soldier: Math.ceil(n * 0.08) });
  Object.assign(game.dig, { gallery: 16, brood: 9, royal: 9, workings: 9 });
  for (let i = 0; i < 12; i++) game.eggs.push({ caste: "forager", progress: 0, fed: false, free: false, paid: 0 });
  A.touchBrood();
  G.tick(1);
}
const waiting = () => E.waitingEvents(game).length;

console.log("=== NOTHING COMES TO A SMALL COLONY, AND NEVER MORE THAN " + E.MAX_WAITING + " WAIT ===");
G.hardReset(); G.shedWings();
for (let t = 0; t < 7200; t += 10) E.eventTick(game, 10);
ok(waiting() === 0, "an event came to a colony of none");
colony(400);
let first = null;
for (let t = 0; t < 6 * 3600; t += 10) { E.eventTick(game, 10); if (first === null && waiting()) first = t; }
ok(waiting() === E.MAX_WAITING, waiting() + " wait after six hours");
const held = JSON.stringify(game.events.waiting);
for (let t = 0; t < 24 * 3600; t += 60) E.eventTick(game, 60);
ok(JSON.stringify(game.events.waiting) === held, "waiting events changed on their own");
console.log("  first after", first, "s; then", E.waitingEvents(game).map(w => w.id).join(", "));

console.log("\n=== EVERY ANSWER OF EVERY EVENT: SAYS SOMETHING, BREAKS NOTHING ===");
for (const size of [80, 400, 5000]) for (const shut of size === 400 ? [false, true] : [false]) for (const e of E.EVENTS) for (const key of ["a", "b"]) {
  colony(size);
  if (shut) { game.dig.research = true; game.dig.closed = true; }
  const where = `${e.id}:${key} at ${size}${shut ? " closed" : ""}`;
  game.events.waiting = [{ id: e.id, n: 12 }];
  const d = E.describeEvent(game, E.waitingEvents(game)[0], fmt, fmtTime);
  for (const text of [d.title, d.story, d.fact, d.a.label, d.a.says, d.b.label, d.b.says]) {
    ok(text && !/NaN|undefined|Infinity|null/.test(text), `${where}: text "${text}"`);
  }
  const before = JSON.stringify([game.food, game.protein, game.ants]);
  const done = G.answerEvent(e.id, key);
  if (e.place === "door" && shut) {
    ok(!done && waiting() === 1 && JSON.stringify([game.food, game.protein, game.ants]) === before,
      where + ": answered from outside a closed entrance");
    continue;
  }
  ok(done && waiting() === 0, where + ": could not be answered");
  ok(!G.answerEvent(e.id, key), where + ": answered twice");
  ok(G.chronicleText(game.chronicle[0]) === e[key].told, where + ": not in the chronicle");
  for (const v of [game.food, game.protein, game.raidTimer]) ok(isFinite(v) && v >= 0, where + ": left " + v);
  for (const id in game.ants) ok(Number.isInteger(game.ants[id]) && game.ants[id] >= 0, `${where}: ants.${id} ${game.ants[id]}`);
  G.tick(60);
  for (let t = 0; t < 30; t++) E.eventTick(game, 60);
  ok(E.eventEffects(game).length === 0, where + ": something still runs after half an hour");
  ok(E.eventFoodMult(game) === 1 && E.eventLayMult(game) === 1 && E.eventAttackMult(game) === 1, where + ": a factor stayed");
}
console.log("  " + E.EVENTS.length + " events, both answers, three sizes, open and closed");

console.log("\n=== A CLOSED ENTRANCE: NOBODY COMES TO THE DOOR, NOBODY LEAVES IT ===");
colony(400);
game.events.waiting = [{ id: "aphid" }];
game.dig.research = true; game.dig.closed = true;
const came = new Set();
for (let i = 0; i < 400; i++) {
  E.eventTick(game, 800);
  for (const w of game.events.waiting) if (w.id !== "aphid") came.add(w.id);
  game.events.waiting = [{ id: "aphid" }];
}
for (const id of came) ok(E.eventById(id).place !== "door", id + " came to a closed door");
ok(came.has("knock"), "nothing scratched at the closed entrance");
ok(game.events.waiting[0].id === "aphid", "the one outside left");
console.log("  came while closed:", [...came].join(", "));
colony(400);
const seen = new Set();
for (let i = 0; i < 400; i++) { E.eventTick(game, 800); for (const w of game.events.waiting) seen.add(w.id); game.events.waiting = []; }
ok(!seen.has("knock"), "something scratched at an open entrance");
// `wounded` needs a fight that cost soldiers
ok(seen.size === E.EVENTS.length - 2, "came while open: " + [...seen].join(", "));

console.log("\n=== NONE INSIDE A TRIAL; A NEW COLONY STARTS WITH NONE; OLD SAVES LOAD ===");
colony(400);
game.challenge = "drought";
for (let t = 0; t < 7200; t += 10) E.eventTick(game, 10);
ok(waiting() === 0, "an event came inside a trial");
game.challenge = null;
game.events.waiting = [{ id: "aphid" }, { id: "no-such-event" }];
ok(waiting() === 1, "an unknown event was offered");
const code = S.encodeSave(game);
G.hardReset();
S.stashSave(S.migrate(S.decodeSave(code)));
G.load();
ok(E.waitingEvents(game).some(w => w.id === "aphid"), "a waiting event was lost on load");
for (const broken of [undefined, null, 7, { waiting: 3, effects: "x" }, { clock: "soon", waiting: [null], effects: [null] }]) {
  const data = S.decodeSave(code);
  if (broken === undefined) { delete data.events; delete data.stats.events; } else { data.events = broken; data.stats.events = broken; }
  data.nests = [Object.assign({}, S.decodeSave(code), { nests: [] })];
  delete data.nests[0].events;
  data.lastSave = Date.now() - 600e3;
  S.stashSave(S.migrate(data));
  try { G.load(); G.tick(1); } catch (err) { bad.push("save with events " + JSON.stringify(broken) + ": " + err.message); }
  ok(isFinite(A.foodPerSecond(game)), "food rate broken by events " + JSON.stringify(broken));
}

console.log("\n=== THE STRIP AND THE CARD ===");
colony(400);
const click = id => elementFor(id).fire("click");
const frame = () => elementFor("tabButton-ants").fire("click");
frame();
ok(elementFor("eventStrip").hidden, "the strip shows before anything came");
game.events.waiting = [{ id: "seeds" }, { id: "aphid" }];
frame();
ok(!elementFor("eventStrip").hidden && /seeds/.test(elementFor("eventLine").textContent), "the strip does not name it");
ok(!elementFor("badge-ants").hidden && elementFor("badge-ants").textContent === "2", "no count on the Ants tab");
click("eventLook");
ok(!elementFor("eventModal").hidden, "Look opened nothing");
const food = game.food;
click("eventA");
ok(game.food > food && waiting() === 1, "the answer did nothing");
ok(!elementFor("eventOutcome").hidden && !elementFor("eventNext").hidden, "no outcome, or no way to the next");
click("eventA");
ok(waiting() === 1, "a second press answered the next one");
click("eventNext");
click("eventB"); click("eventClose");
ok(elementFor("eventModal").hidden && waiting() === 0, "the card did not close");
frame();
ok(!elementFor("eventStrip").hidden, "the strip went away after the first answer");


// an answer that brings a fight: it comes in the next tick, and the card says how it went
colony(400);
G.tick(1);
game.events.waiting = [{ id: "scout" }];
frame(); click("eventLook"); click("eventA");
ok(elementFor("eventFight").hidden, "the fight is told before it happened");
const raids = game.raidsWon + game.raidsLost;
G.tick(0.1); frame();
ok(game.raidsWon + game.raidsLost === raids + 1, "nothing followed the colony home");
ok(!elementFor("eventFight").hidden && /against/.test(elementFor("eventFight").textContent), "the card does not tell the fight");
G.tick(0.1);
ok(game.raidsWon + game.raidsLost === raids + 1, "it followed twice");
ok(E.eventAttackMult(game) === 1, "the next attacker is still the one that followed");

console.log("\n--- failures ---");
console.log(bad.length ? bad.slice(0, 20).join("\n") : "none");
process.exit(bad.length ? 1 : 0);
