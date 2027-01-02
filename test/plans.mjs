// The orders a player leaves (js/plans.js) and what the colony learns
// (js/research.js): that a plan does what it says and nothing else, that the
// door shuts and opens, and that all of it survives what it should.
import { G, A, R, game, reset, seed, grantAllLineage, giveQueen, play } from "./harness.mjs";
import { lineAs } from "./line.mjs";
const P = await import("../js/plans.js"), S = await import("../js/research.js");
const D = await import("../js/dig.js"), F = await import("../js/forks.js"), L = await import("../js/landing.js"), V = await import("../js/save.js");
let bad = 0;
const ok = (what, pass, more) => { if (!pass) { bad++; console.log("FAIL " + what + (more === undefined ? "" : "  " + JSON.stringify(more))); } else console.log("ok   " + what); };
const learn = o => Object.assign(game.research.level, o);
const loses = () => { game.ants.soldier = 1; game.ants.major = 0; game.run.peakPopulation = 200000; game.raidTimer = 0.5; };

function colony(minutes = 40, land) {
  reset(); seed(4242); grantAllLineage();
  game.prestige.flightsTaken = game.stats.flightsEver = 1;
  game.settings.ratios = { forager: 0, excavator: 0, digger: 20, nurse: 5, soldier: 8, scout: 0 };
  if (land) { L.landingOffers(game); L.landAt(game, game.landing.offers.find(x => x.habitat === land), true); }
  play(minutes * 60, { step: 2 });
}

// ------------------------------------------------------------------ studies
colony();
ok("the tab opens once the shaft has reached 1 m", P.plansOpen(game), game.stats.deepestDig);
ok("nothing is planned before Trail marks", !G.addPlanStep({ k: "room", r: "garden", to: 9 }) && !G.addPlanWay("wet"));
game.food = 0;
ok("a study without its price is saved for", G.beginStudy("trails") && game.plan.next === "trails" && !S.currentStudy(game));
G.beginStudy("trails");
ok("or not, asked again", game.plan.next === null);
G.beginStudy("trails");
play(600, { step: 2 });
ok("the store pays for it, before there is any plan", S.studied(game, "trails") === 1 && game.plan.next === null && game.plan.saved === 0);
game.research.level = {};
game.food = 1e12;
const price = P.costOfStudy(game, S.studyById("trails"));
ok("and takes it", G.beginStudy("trails") && Math.abs(1e12 - game.food - price) < 1, price);
ok("one at a time, the next one waits", G.beginStudy("brood") && S.currentStudy(game).id === "trails" && game.plan.next === "brood");
G.beginStudy("brood");
for (let i = 0; i < 299; i++) G.tick(1);
ok("not a second early", S.studied(game, "trails") === 0);
for (let i = 0; i < 2; i++) G.tick(1);
ok("known after its five minutes", S.studied(game, "trails") === 1 && !S.currentStudy(game));
ok("a locked study says why and cannot be begun", P.studyLocked(game, S.studyById("rain")) && !G.beginStudy("rain"));
game.dig.research = true;
const open = P.costOfStudy(game, S.studyById("brood"));
G.setEntrance(true);
ok("a closed entrance makes no study cheaper", Math.abs(P.costOfStudy(game, S.studyById("brood")) / open - 1) < 1e-9);
G.setEntrance(false);

// -------------------------------------------------------------------- lines
const gardens = game.dig.garden;
G.addPlanStep({ k: "room", r: "garden", to: gardens + 2 });
G.addPlanStep({ k: "study", id: "brood", to: 1 });
ok("three lines at the first level", G.addPlanStep({ k: "room", r: "guard", to: 1 }) && !G.addPlanStep({ k: "room", r: "guard", to: 2 }));
G.setSetting("autoLay", false); G.setSetting("autoBuy", false);
// a garden too dear to be paid for in one second
game.dig.garden = 20; G.changePlanStep(0, 22);
const before = game.food, rate = A.foodPerSecond(game);
G.tick(1);
ok("a quarter of what is gathered is set aside", Math.abs(game.plan.saved / (rate * 0.25) - 1) < 0.01 && game.food < before + rate, game.plan.saved / rate);
G.setPlan("on", false);
ok("switching it off gives the store back", game.plan.saved === 0);
game.dig.garden = gardens; G.changePlanStep(0, gardens + 2);
G.setPlan("on", true);
G.setSetting("autoLay", true); G.setSetting("autoBuy", true); G.setSetting("autoBuild", false);
play(1800, { step: 2 });
ok("the lines are carried out", game.dig.garden === gardens + 2 && S.studied(game, "brood") === 1 && game.plan.did.rooms >= 2, [game.dig.garden, game.research, game.plan.did]);
const settled = game.dig.garden;
play(600, { step: 2 });
ok("a plan that is through builds nothing more", game.dig.garden === settled && game.plan.saved === 0);
learn({ trails: 2, rounds: 1 });
play(600, { step: 2 });
ok("until the colony knows Going round", game.dig.garden + game.dig.guard > settled + 1, [game.dig.garden, game.dig.guard]);

// -------------------------------------------------------------------- forks
colony(60);
ok("a fork waits without a plan", !!F.currentFork(game), game.dig.depth);
learn({ trails: 1 });
G.addPlanWay("wet");
let stuck = 0;
for (let i = 0; i < 40; i++) {
  game.dig.deep.fork = { ways: [{ way: "old", place: "faces" }, { way: "dark", place: "cavern" }] };
  G.tick(1);
  if (F.currentFork(game)) stuck++;
}
ok("one kind only: a fork without it waits", stuck === 40);
G.addPlanWay("old");
ok("two ways at the first level", !G.addPlanWay("dark"));
G.tick(1);
ok("the missing way falls to the next on the list", F.currentLeg(game) && F.currentLeg(game).way === "old" && game.plan.way === 1, F.currentLeg(game));
game.dig.deep.leg = null;
game.dig.deep.fork = { ways: [{ way: "dark", place: "cavern" }, { way: "wet", place: "roots" }] };
G.tick(1);
ok("and the list is used up", F.currentLeg(game).way === "wet" && game.plan.way === 2);
game.dig.deep.leg = null;
game.dig.deep.fork = { ways: [{ way: "dark", place: "cavern" }, { way: "wet", place: "roots" }] };
G.tick(1);
ok("after which a fork waits again", !!F.currentFork(game));
learn({ rounds: 1 });
G.tick(1);
ok("or, going round, does not", F.currentLeg(game) && game.plan.way === 1);

// ------------------------------------------------------------- places below
const deep = game.dig.deep;
deep.places.push({ kind: "nest", way: "old", side: 0, depth: 230, size: 20, of: "weaver ants" });
deep.places.push({ kind: "termites", way: "dark", side: 1, depth: 260, size: 20 });
const last = deep.places.length - 1;
G.setPlan("nest", "in"); G.setPlan("war", "war");
G.tick(1);
ok("orders for places need their study", !deep.places[last - 1].state && !deep.places[last].state);
learn({ settlers: 1, below: 1 });
G.tick(1);
ok("then the nest is settled and the war begun", deep.places[last - 1].state === "in" && deep.places[last].state === "war");
G.setWar(last, false);
G.tick(1);
ok("a war the player ends stays ended", !deep.places[last].state);
deep.places.push({ kind: "cavern", way: "dark", side: 1, depth: 290, size: 20, beast: "mole", power: R.homeDefence(game) / 1.2 });
G.setPlan("cavern", 1.5);
G.tick(1);
ok("a cavern waits for the strength asked", deep.places[last + 1].state !== "won");
deep.places[last + 1].power = R.homeDefence(game) / 3;
G.tick(1);
ok("and is taken with it", deep.places[last + 1].state === "won");

// ----------------------------------------------------------------- the door
colony(40);
learn({ doors: 1 });
G.tick(1);
ok("door ants know how to close it", game.dig.research);
G.setPlan("door", "off"); loses(); G.tick(1);
ok("told not to, they leave it open", game.lastRaid.won === false && !D.entranceClosed(game));
G.setPlan("door", "nest"); loses(); G.tick(1);
ok("a lost attack shuts the entrance", game.lastRaid.won === false && D.entranceClosed(game) && game.plan.shut.why === "fight");
game.lossStreak = 1;
for (const c of game.hunt.cells) c.held = c.lost = false;      // ground outside is fought over all the same
for (let i = 0; i < 590; i++) { game.lossStreak = 1; G.tick(1); }
ok("nothing attacks meanwhile and it stays shut", D.entranceClosed(game) && game.fights.filter(f => f.k === "gate" && !f.won).length === 2, [game.plan.shut, game.fights.map(f => f.k)]);
for (let i = 0; i < 15; i++) { game.lossStreak = 1; G.tick(1); }
ok("and opens after ten minutes at the latest", !D.entranceClosed(game));
G.setPlan("reopen", 0); loses(); G.tick(1);
const mild = () => Object.assign(game.winter, { phase: "mild", clock: 900 });
for (let i = 0; i < 1200; i++) { game.lossStreak = 1; mild(); G.tick(1); }
ok("or waits until the nest would win", D.entranceClosed(game));
Object.assign(game.winter, { phase: "winter", clock: 300, store: 1, goal: 1 }); G.tick(1);
ok("or until winter, when nothing comes to the door", !D.entranceClosed(game));
mild();
game.ants.soldier = 1e6; G.tick(1);
ok("and then opens", !D.entranceClosed(game));
loses(); G.tick(1); game.lossStreak = 3;
for (let i = 0; i < 62; i++) G.tick(1);
ok("a nest gone to ground opens after a minute", !D.entranceClosed(game) && game.hiding);
game.lossStreak = 0; loses(); G.tick(1);
G.setEntrance(false); G.setEntrance(true);
game.ants.soldier = 1e6;
for (let i = 0; i < 700; i++) G.tick(1);
ok("a door closed by hand stays closed", D.entranceClosed(game));
G.setEntrance(false);
// lost ground: what is next to the nest shuts the door, what is further out does
// not, and the door and the retaking never keep each other waiting
colony(40);
learn({ doors: 1 });
G.setSetting("autoBuild", false);
G.tick(1);
const near = game.hunt.cells.find(c => c.ring === 1 && c.held), far = game.hunt.cells.find(c => c.ring === 3 && c.held);
ok("the colony holds ground on both", !!near && !!far);
const overrun = c => { c.monster = "beetle"; c.base = c.boss = false; c.mod = null; c.held = true; game.plan.shut = null;
  P.afterFight(game, { won: false }, c); c.held = false; c.lost = true; c.monster = null; };
overrun(far);
ok("lost ground further out leaves it open", !D.entranceClosed(game));
overrun(near);
ok("lost ground next to the nest shuts it", D.entranceClosed(game) && game.plan.shut.why === "fight");
let shutFor = 0, regained = -1;
for (let i = 0; i < 1800; i++) { G.tick(1); if (D.entranceClosed(game)) shutFor++; if (regained < 0 && near.held && far.held) regained = i; }
ok("it opens within ten minutes and both are taken back", regained > 0 && regained < 1500 && shutFor < 900, [regained, shutFor]);

G.setPlan("door", "nest");
P.afterFight(game, { won: false }, { ring: 1 });
ok("lost ground is another matter", !D.entranceClosed(game));
G.setPlan("door", "ground");
P.afterFight(game, { won: false }, { ring: 2 });
ok("ground further out too", !D.entranceClosed(game));
P.afterFight(game, { won: false }, { ring: 1 });
ok("ground next to the nest shuts it when asked", D.entranceClosed(game));

// ---------------------------------------------------------------- the river
for (const step of [1, 48]) {
  colony(30, "river");
  learn({ rain: 1 });
  while (game.landing.phase !== "calm") G.tick(1);
  const floods = game.landing.times, eggs = [];
  let soaked = 0;
  for (let t = 0; t < 3600; t += step) { G.tick(step); if (game.landing.phase === "flood" && game.landing.soaked) soaked++; if (game.landing.wet > 0) eggs.push(t); }
  ok("steps of " + step + " s: an hour on the river bank stays dry", game.landing.times >= floods + 4 && !soaked && !eggs.length, [game.landing.times - floods, soaked, eggs.length]);
  while (game.landing.phase !== "calm") G.tick(1);
  ok("steps of " + step + " s: and the entrance is open again", !D.entranceClosed(game));
}

// --------------------------------------------------- what a plan never does
colony(30);
learn({ trails: 3, rounds: 1, settlers: 1, below: 1, doors: 1 });
G.addPlanStep({ k: "room", r: "garden", to: 3 });
giveQueen(2);
const flights = game.prestige.flightsTaken;
G.setSetting("autoLay", false); G.setSetting("autoBuy", false);
game.eggs.length = 0; A.touchBrood();
const levels = JSON.stringify(game.upgrades), hatched = game.stats.eggsHatched;
for (let i = 0; i < 600; i++) G.tick(2);
ok("it lays no egg, buys no adaptation and never flies", game.stats.eggsHatched === hatched && !game.eggs.length &&
  JSON.stringify(game.upgrades) === levels && game.prestige.flightsTaken === flights);

// ------------------------------------------------------- what it outlives
G.addPlanWay("wet"); G.addPlanWay("old");
game.plan.way = 1; game.plan.saved = 5000;
const wrote = JSON.stringify([game.plan.steps, game.plan.ways]);
if (A.population(game) < 1000) game.ants.forager += 1000;
ok("a flight", G.doFlight(null) > 0);
ok("keeps the orders and what was learned", JSON.stringify([game.plan.steps, game.plan.ways]) === wrote && S.studied(game, "trails") === 3);
ok("and starts them from the top", game.plan.way === 0 && game.plan.saved === 0 && !P.stepDone(game, game.plan.steps[0]));
game.stats.bestTrial = {};
game.research.level.drill = 5;
const calm = S.studyCombat(game);
ok("a trial", G.enterChallenge("drought"));
ok("keeps the orders and quiets the strength", S.studied(game, "trails") === 3 && calm > 1.19 && S.studyCombat(game) === 1);
G.abandonChallenge();
const text = V.encodeSave(game), back = V.decodeSave(text);
V.applySave(game, JSON.parse(JSON.stringify(game)), back);
ok("a save keeps them", JSON.stringify([game.plan.steps, game.plan.ways]) === wrote && S.studied(game, "drill") === 5);
game.plan = P.cleanPlan({ steps: [{ k: "room", r: "nowhere", to: 2 }, { k: "study", id: "doors", to: 99 }, null, 7], ways: ["up", "wet"], share: 9, saved: -4, way: 60, door: "x", shut: 5 });
ok("a broken plan is made whole", game.plan.steps.length === 1 && game.plan.steps[0].to === 1 && game.plan.ways.join() === "wet" && game.plan.way === 1 &&
  game.plan.share === 0.25 && game.plan.saved === 0 && game.plan.shut === null);
ok("a room's place is kept for whoever reads it", P.cleanPlan({ steps: [{ k: "room", r: "garden", to: 1, at: 4 }] }).steps[0].at === 4);

// -------------------------------------------- the tiers: who ends the studies
const { readFileSync } = await import("node:fs");
const three = () => { reset(); V.stashSave(JSON.parse(readFileSync(new URL("../dev/saves/60-resets-by-tier.json", import.meta.url), "utf8"))); G.load();
  learn({ trails: 2, doors: 1 }); G.addPlanWay("wet"); game.nests[0].plan.ways = ["dark"]; };
three();
ok("a flight with sisters", G.doFlight(null) > 0 && S.studied(game, "trails") === 2 && game.nests[0].plan.ways.join() === "dark" && game.plan.ways.join() === "wet");
three();
lineAs("atta");
ok("a new matriline ends the studies and leaves every nest its orders", S.studied(game, "trails") === 0 && game.nests.length === 2 && game.nests[0].plan.ways.join() === "dark" && game.plan.ways.join() === "wet", [game.research, game.nests.length]);
three();
ok("a crossing", G.doCrossing() > 0);
ok("ends the studies and keeps the orders written", S.studied(game, "trails") === 0 && !game.nests.length && game.plan.ways.join() === "wet");

// ------------------------------------------------- a colony that pays in parts
colony(40);
learn({ trails: 1 });
G.setSetting("autoBuild", false); G.setSetting("autoBuy", false); G.setSetting("autoLay", false);
game.matriline.species = "myrmecocystus";
const jars = A.foodCap(game), hall = game.dig.gallery;
if (jars > 0) {
  game.food = jars * 0.5;
  G.addPlanStep({ k: "room", r: "gallery", to: hall + 1 });
  while (D.roomCost(game, "gallery") < jars * 1.5) { game.dig.gallery++; G.changePlanStep(0, game.dig.gallery + 1); }
  const at = game.dig.gallery;
  let least = Infinity;
  for (let i = 0; i < 7200 && game.dig.gallery === at; i++) { G.tick(1); least = Math.min(least, game.food / A.foodCap(game)); }
  ok("the plan raises what the jars cannot hold, in parts, and leaves the food alone", game.dig.gallery === at + 1 && least > 0.2, [game.dig.gallery - at, least]);
} else ok("the honeypot has jars", false, jars);

console.log(bad ? "\n" + bad + " failed" : "\nall passed");
process.exit(bad ? 1 : 0);
