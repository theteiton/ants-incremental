// Trials as a list, eggs of a colony that lives from its jars, what a nest that is a
// plant, resin or the ants grows, and the new pages of the Library.
import { elementFor, missingLookups } from "./dom.mjs";
// the page of the tests reads no innerHTML, so a part asked for once is kept to be asked again
const plain = document.createElement;
document.createElement = tag => {
  const node = plain.call(document, tag), parts = node.parts = {}, find = node.querySelector;
  node.querySelector = sel => parts[sel] || (parts[sel] = find.call(node, sel));
  return node;
};
await import("../js/ui.js");
const page = { document: globalThis.document, window: globalThis.window, localStorage: globalThis.localStorage };
const H = await import("./harness.mjs");
Object.assign(globalThis, page); // the harness brings an empty page of its own
const [TC, LV, L, RA, AT, MA] = await Promise.all(["trialcards", "lives", "library", "raids", "autotrial", "matriline"].map(n => import("../js/" + n + ".js")));
const { G, A, C, S, game } = H;

const bad = [];
const ok = (what, yes, more = "") => { if (!yes) bad.push(what + (more === "" ? "" : ": " + more)); };
const click = id => elementFor(id).fire("click");
function colony(ant) {
  H.reset(); H.seed(77); H.grantAllLineage();
  game.prestige.flightsTaken = game.stats.flightsEver = 2;
  game.stats.jellyEver = game.prestige.royalJellyTotal = 1000;
  if (ant) G.becomeAnt(ant);
}

console.log("=== A LINE FOR EVERY TRIAL ===");
colony("f_light");
for (const c of C.CHALLENGES) for (let level = 0; level < C.challengeTop(c); level++) {
  game.challenges = { f_light: { [c.id]: level } };
  const gist = TC.trialGist(c), short = TC.trialShort(c, level), goal = TC.trialGoalShort(c), pays = TC.trialPaysShort(c), all = [gist, short, goal, pays, TC.trialRaisedShort(c)].join(" | ");
  ok(c.id + " says nonsense", !/undefined|NaN|null|Infinity/.test(all), all);
  ok(c.id + ": the closed row is long", gist.length <= 26 && goal.length <= 26, gist + " / " + goal);
  ok(c.id + ": the rule is long", short.length <= 140, short);
  ok(c.id + ": the pay is long", pays.length <= 190, pays);
  if (C.challengeFailKind(c)) ok(c.id + " does not say that it can be lost", /lost|over/.test(short), short);
}
// one that nobody has written a line for still has a row
const made = { id: "nobody", debuff: "The nest floods. Then it dries.", target: { kind: "population" } };
ok("a new trial has no gist", TC.trialGist(made) === "the nest floods", TC.trialGist(made));
ok("a new trial has no rule", TC.trialShort(made, 0) === "The nest floods.", TC.trialShort(made, 0));

console.log("=== ONE OPEN AT A TIME ===");
colony("f_light"); game.challenges = {};
click("tabButton-challenges");
const cards = () => elementFor("challengeList").children.filter(n => n.className === "challenge" && !n.hidden);
const openOnes = () => cards().filter(n => !n.querySelector(".challenge-open").hidden);
const named = text => cards().find(n => n.querySelector("b").textContent === text);
ok("none or several are open at first", openOnes().length === 1, openOnes().length);
named("Endless Siege").querySelector(".challenge-row").fire("click");
ok("a press opens that one alone", openOnes().length === 1 && openOnes()[0] === named("Endless Siege"));
named("Endless Siege").querySelector(".challenge-row").fire("click");
ok("a second press shuts it", openOnes().length === 0, openOnes().length);
click("tabButton-ants"); click("tabButton-challenges");
ok("and it stays shut", openOnes().length === 0, openOnes().length);
ok("a trial can be entered", G.enterChallenge("blight"));
click("tabButton-challenges");
ok("the one being played is open", openOnes().length === 1 && openOnes()[0] === named("The Blight"));

console.log("=== EGGS PAID OUT OF JARS ===");
colony("myrmecocystus");
for (const u of MA.MATRILINE_UPGRADES) if (u.species === "myrmecocystus") game.matriline.upgrades.push(u.id);
for (const n of [1000, 4000, 9000, 20000, 60000, 300000]) {
  game.ants.forager = n;
  const holds = A.foodCap(game), egg = A.eggPrice("forager", n, game), by = A.crowdMult(game);
  ok("an egg at " + n + " costs more than the jars can hold", egg <= holds, (egg / holds).toFixed(2));
  ok("a nest of " + n + " pays more than anybody else would", by <= Math.max(1, A.population(game) / A.CROWD.from) + 1e-9, by);
  if (n === 9000) ok("a middling nest does not pay what others pay", by > 4, by);
}
colony("f_light"); game.ants.forager = 40000;
ok("nobody else's price has changed", Math.abs(A.crowdMult(game) - A.population(game) / 2000) < 1e-9);

console.log("=== WHAT THE NEST GROWS ===");
for (const ant of ["f_thorn", "f_amber", "f_chain"]) {
  colony(ant); game.ants.forager = 800; game.ants.digger = 200; game.ants.soldier = 60;
  const g = game.life.g, gives = LV.LIFE[g].gives, at = {};
  ok(g + " does not begin with food", game.life.o === 0);
  for (const o of [0, 1, 2]) { G.giveLifeOrder(o); at[o] = { food: A.foodPerSecond(game), hatch: A.hatchRate(game), home: RA.homeDefence(game) }; }
  const near = (x, y) => Math.abs(x / y - 1) < 0.02;
  ok(g + ": food", near(at[0].food / at[2].food, 1 + gives[0]), at[0].food / at[2].food);
  ok(g + ": brood", near(at[1].hatch / at[0].hatch, 1 + gives[1]), at[1].hatch / at[0].hatch);
  ok(g + ": defence", near(at[2].home / at[0].home, 1 + gives[2]), at[2].home / at[0].home);
  // there is always room for more ants, and never for a hundred times as many
  for (const o of [0, 1, 2]) {
    colony(ant); G.giveLifeOrder(o);
    for (let m = 0; m < 12; m++) {
      H.play(60);
      if (m < 2) continue;
      const all = A.population(game) + game.eggs.length, wide = A.populationCap(game) / all;
      ok(g + " under order " + o + " is held back by room", wide > 1.02, wide.toFixed(2));
      ok(g + " under order " + o + " has room for an army of others", wide < LV.LIFE[g].wide[o] * 1.7 + 1 || A.populationCap(game) <= 400, wide.toFixed(2));
    }
    const life = JSON.stringify(game.life), back = S.decodeSave(S.encodeSave(game));
    ok(g + ": a save loses the order", JSON.stringify(LV.cleanLife(back.life)) === life);
  }
  colony(ant); AT.autoBegin("siege");
  ok(g + " does not close up for a siege", game.life.o === 2);
}

console.log("=== NEW PAGES OF THE LIBRARY ===");
H.reset(); H.seed(4); G.shedWings(); game.seen.updates = L.latestVersion(); H.play(120, { hand: true }); game.achievementPoints = 1;
const tab = id => elementFor("libraryTabs").children.find(b => b.dataset.tab === id);
const rows = elementFor("libraryList").children.flatMap(section => section.children).filter(n => n.className === "library-entry");
const marks = () => rows.filter(n => !n.hidden && !n.parts[".library-new"].hidden).length;
click("tabButton-library");
ok("everything is marked new on the first visit", marks() === 0 && tab("new").hidden, marks());
click("tabButton-ants");
H.play(1800, { hand: true }); click("tabButton-ants");
const unread = L.libraryUnread(game);
ok("nothing new was met", unread > 0);
ok("the mark does not count the new pages alone", elementFor("badge-library").textContent === String(unread), elementFor("badge-library").textContent);
ok("the list and the count disagree", L.libraryNew(game).length === unread, L.libraryNew(game).length + " " + unread);
click("tabButton-library");
ok("the new pages do not come first", !tab("new").hidden && tab("new").classList.contains("active"));
ok("not every new page is marked", marks() === unread, marks() + " of " + unread);
ok("the count stays after a look", L.libraryUnread(game) === 0);
click("tabButton-ants"); click("tabButton-library");
ok("they are still new the next time", tab("new").hidden && marks() === 0, marks());

ok("no id is looked up that is not on the page", !missingLookups.size, [...missingLookups].join());
console.log(bad.length ? "\nFAILED\n  " + [...new Set(bad)].slice(0, 40).join("\n  ") : "\nall of it holds");
process.exit(bad.length ? 1 : 0);
