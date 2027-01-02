// Everything opens by progress (js/reveal.js): a new game shows little, what is
// reached stays in sight for good, old saves lose nothing, and the little ant
// tells the truth about what opens next.
import { elementFor, missingLookups } from "./dom.mjs";
import { readFileSync } from "node:fs";
await import("../js/ui.js");
const page = { document: globalThis.document, window: globalThis.window, localStorage: globalThis.localStorage };
const H = await import("./harness.mjs");
Object.assign(globalThis, page); // the harness brings an empty page of its own
const V = await import("../js/reveal.js");
const W = await import("../js/words.js");
const T = await import("../js/tree.js");
const Life = await import("../js/lives.js");
const D = await import("../js/dig.js");
const I = await import("../js/instincts.js");
const M = await import("../js/matriline.js");
const Q = await import("../js/research.js");
const AC = await import("../js/achievements.js");
const { fmt } = await import("../js/panels.js");
const { G, A, P, S, game } = H;

const bad = [];
const ok = (what, yes, more = "") => { if (!yes) { bad.push(what + (more ? ": " + more : "")); } };
const say = text => console.log("\n=== " + text + " ===");
const click = id => elementFor(id).fire("click");
const shows = id => !elementFor(id).hidden;
const names = ["upgrades", "achievements", "dig", "plans", "combat", "prestige", "matriline", "challenges"];

say("A NEW GAME SHOWS LITTLE, AND THE SETTING SHOWS THE REST");
H.reset(); H.seed(3);
click("tabButton-settings"); click("tabButton-ants");
ok("hiding is on in a new game", V.hiding(game));
ok("no tab beyond ants and settings at the start", !names.some(n => shows("tabButton-" + n)), names.filter(n => shows("tabButton-" + n)).join());
ok("the egg menu starts with the forager and the next ants", A.layableCastes(game).filter(V.casteShown(game)).join() === "forager,digger", A.layableCastes(game).filter(V.casteShown(game)).join());
game.settings.hideAhead = false;
click("tabButton-ants");
ok("off: every ant is listed", A.layableCastes(game).every(V.casteShown(game)));
ok("off: Upgrades and Achievements are there", shows("tabButton-upgrades") && shows("tabButton-achievements"));
ok("off: every instinct, lineage trait and study", I.INSTINCTS.every(V.instinctShown(game)) && P.PRESTIGE_UPGRADES.every(V.lineageShown(game)) && Q.STUDIES.every(V.studyShown(game)));
game.settings.hideAhead = true;
click("tabButton-ants");
ok("on again: they go", !shows("tabButton-upgrades"));

say("A FIRST COLONY: WHAT IS MET STAYS, AND WHAT WAS PROMISED OPENS");
H.reset(); H.seed(5);
const order = [];
let was = new Set(), promised = null;
for (let t = 0; t < 34 * 60; t += 5) {
  H.play(5, { hand: true, step: 1 });
  V.lookAround(game);
  for (const id of was) if (!game.seen.met[id]) bad.push("forgotten: " + id);
  was = new Set(Object.keys(game.seen.met));
  for (const id of game.seen.fresh.splice(0)) order.push(id);
  const size = A.runPeakCount(game, "population"), next = V.ahead(game)[0];
  if (promised && size >= promised.at && next && next.at === promised.at) bad.push("still promised at " + size + " ants: " + promised.name);
  promised = next;
  ok("the next thing is ahead", !next || next.at > size);
  // what a colony has is never hidden from it
  for (const id of A.layableCastes(game)) if (A.casteCount(game, id) > 0 || A.isUnlocked(game, id)) ok("shown: " + id, V.casteShown(game)(id));
}
console.log("  " + order.join(" "));
const before = (a, b) => order.indexOf(a) >= 0 && order.indexOf(a) < order.indexOf(b);
ok("nurse before soldier", before("ant.nurse", "ant.soldier"));
ok("the Dig tab before Combat", before("tab.dig", "tab.combat"));
ok("each is said once", new Set(order).size === order.length);

say("A FLIGHT HIDES NOTHING AGAIN");
{
  const had = Object.keys(game.seen.met);
  game.winged = true; H.giveQueen(3);
  game.peakPopulation = Math.max(game.peakPopulation, 1500);
  G.doFlight();
  ok("she flew", game.stats.flightsEver === 1, String(game.stats.flightsEver));
  V.lookAround(game);
  ok("all of it is still met", had.every(id => game.seen.met[id]));
  ok("no news of the old", !game.seen.fresh.some(id => had.includes(id)), game.seen.fresh.join());
  const copy = JSON.parse(JSON.stringify(G.game));
  ok("it is in the save", had.every(id => copy.seen.met[id]));
}

say("EVERY TEST SAVE, AS ONE FROM BEFORE: NOTHING IT HAS IS HIDDEN, NO FLOOD OF NEWS");
const dir = new URL("../dev/saves/", import.meta.url);
const index = JSON.parse(readFileSync(new URL("index.json", dir), "utf8"));
for (const { file } of index) {
  const data = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
  if (data.seen) { delete data.seen.met; delete data.seen.fresh; }
  if (data.settings) delete data.settings.hideAhead;
  H.reset(); S.stashSave(data); G.load();
  W.liveAs(game.life);
  game.seen.met = null;
  V.lookAround(game);
  const hid = (what, list) => { if (list.length) bad.push(file + " hides " + what + ": " + list.join()); };
  ok(file + " has hiding on", V.hiding(game));
  ok(file + " says no news", !game.seen.fresh.length, game.seen.fresh.join());
  hid("ants", A.layableCastes(game).filter(id => (A.casteCount(game, id) > 0 || A.isUnlocked(game, id)) && !V.casteShown(game)(id)));
  hid("upgrades", A.UPGRADES.filter(u => (A.upgradeLevel(game, u) > 0 || A.upgradeUnlocked(game, u)) && !V.upgradeShown(game)(u)).map(u => u.id));
  hid("instincts", I.INSTINCTS.filter(i => (I.instinctOwned(game, i.id) || game.achievementPoints >= i.cost) && !V.instinctShown(game)(i)).map(i => i.id));
  hid("lineage", P.PRESTIGE_UPGRADES.filter(u => P.prestigeUpgradeOwned(game, u) && !V.lineageShown(game)(u)).map(u => u.id));
  hid("line adaptations", M.MATRILINE_UPGRADES.filter(u => M.matrilineUpgradeOwned(game, u.id) && !V.matrilineShown(game)(u)).map(u => u.id));
  hid("studies", Q.STUDIES.filter(s => Q.studied(game, s.id) > 0 && !V.studyShown(game)(s)).map(s => s.id));
  hid("buildings", D.digBarred(game) ? [] : D.ROOM_KINDS.filter(k => D.roomOpen(game, k) && D.digUnlocked(game) && !V.met(game, "room." + k)));
  // what the little ant says of this colony is hers
  for (const x of V.ahead(game)) for (const id of Object.keys(A.CASTES)) {
    if (A.neverLaid(game, id) && x.name === W.plural(A.CASTES[id].name)) bad.push(file + " promises " + x.name);
  }
  const words = V.nextText(game, fmt) + V.nextBelow(game) + V.nextRoom(game, fmt);
  ok(file + " speaks whole words", !/undefined|NaN|null|Infinity/.test(words), words);
  // and every page of it can be drawn, hidden or not
  for (const on of [true, false]) {
    game.settings.hideAhead = on;
    for (const tab of ["ants", "dig", "plans", "upgrades", "combat", "achievements", "prestige", "matriline", "challenges", "library", "settings"]) {
      try { click("tabButton-" + tab); } catch (err) { bad.push(file + " " + tab + " " + err.message); }
    }
  }
}
console.log("  " + index.length + " saves");

say("EVERY WAY OF LIFE, FROM ITS FIRST EGG");
const ways = new Set();
for (const naming of ["everyday", "legacy"]) for (const { id } of T.ANTS) {
  H.reset();
  game.settings.names = naming; W.pickNames(naming);
  game.prestige.flightsTaken = game.stats.flightsEver = 1;
  G.becomeAnt(id);
  W.liveAs(game.life);
  if (game.life) ways.add(game.life.e || game.life.g);
  // through the sizes at which something opens, so each line is read once
  for (const size of [1, 16, 64, 100, 150, 200, 256, 400, 500]) {
    game.run.peakPopulation = game.peakPopulation = size;
    for (const x of V.ahead(game)) {
      if (x.at <= size) bad.push(id + " is told of what is past: " + x.name);
      for (const c of Object.keys(A.CASTES)) if (A.neverLaid(game, c) && x.name === W.plural(A.CASTES[c].name)) bad.push(id + " promises " + x.name);
      for (const k of D.ROOM_KINDS) if (Life.shutRoom(game, k) && x.name === D.ROOMS[k].name) bad.push(id + " promises " + x.name);
    }
    const words = V.nextText(game, fmt) + V.nextBelow(game) + V.nextRoom(game, fmt);
    if (/undefined|NaN|null|Infinity/.test(words)) bad.push(id + ": " + words);
  }
}
console.log("  " + T.ANTS.length + " ants, " + ways.size + " ways of life: " + [...ways].join(" "));

say("THE LITTLE ANT SAYS IT ONCE, AND IS THEN QUIET");
H.reset(); H.seed(5); G.shedWings();
game.seen.met = Object.assign({}, game.seen.met); click("tabButton-ants"); game.seen.fresh = [];
H.play(1); game.seen.met["ant.nurse"] = 0; game.peakPopulation = game.run.peakPopulation = 70;
click("tabButton-ants");
ok("she speaks of the nurse", /^New: .*Nurse/.test(elementFor("tutorialText").textContent), elementFor("tutorialText").textContent);
ok("Next stands over it", /^Next at /.test(elementFor("tutorialNext").textContent), elementFor("tutorialNext").textContent);
click("tutorialSkip");
ok("and is done with it", !(game.seen.fresh || []).length);
game.settings.tutorial = false;
click("tabButton-ants");
ok("the guide off: no box", elementFor("tutorialBox").hidden);
ok("the guide off: the page says what is next", /^Next at /.test(elementFor("queenMilestone").textContent), elementFor("queenMilestone").textContent);

ok("no id is looked up that is not on the page", !missingLookups.size, [...missingLookups].join());
console.log(bad.length ? "\nFAILED\n  " + [...new Set(bad)].slice(0, 60).join("\n  ") : "\nall of it holds");
process.exit(bad.length ? 1 : 0);
