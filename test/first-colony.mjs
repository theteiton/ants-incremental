// The order of the first colony (js/firsthour.js), the ants who live where they
// work and the young gallery's price (js/buildings.js), and the one line before
// the first attack.
const H = await import("./harness.mjs");
const F = await import("../js/firsthour.js");
const B = await import("../js/buildings.js");
const D = await import("../js/dig.js");
const V = await import("../js/reveal.js");
const P = await import("../js/plans.js");
const I = await import("../js/instincts.js");
const M = await import("../js/matriline.js");
const { G, A, R, S, game } = H;

const bad = [];
const ok = (what, yes, more = "") => { if (!yes) bad.push(what + (more !== "" ? ": " + more : "")); };
const say = text => console.log("\n=== " + text + " ===");
const isOpen = id => id === "tab.dig" ? D.digUnlocked(game) : id === "tab.achievements" ? V.met(game, id) : id === "instincts" ? F.instinctsOpen(game)
  : id.startsWith("ant.") ? A.isUnlocked(game, id.slice(4)) : D.roomOpen(game, id.slice(5));
// a colony of this many foragers that never was larger
function size(n) { game.ants.forager = n; game.run.peakPopulation = game.peakPopulation = n; game.seen.met = {}; }
const fresh = () => { H.reset(); H.seed(4); game.wingsShed = true; game.emerged = 4; };
const old = () => { fresh(); delete game.run.first; };
const reload = () => { G.claimSave(); G.save(); G.load(); };

say("THE ORDER, AND NOTHING BEFORE ITS SIZE");
fresh();
ok("a new game is a first colony", F.first(game));
for (const id in F.FIRST) {
  size(F.FIRST[id] - 1); ok(id + " is shut below its size", !isOpen(id));
  size(F.FIRST[id]); ok(id + " is open at its size", isOpen(id));
}
const order = Object.keys(F.FIRST).sort((a, b) => F.FIRST[a] - F.FIRST[b]);
console.log("  " + order.map(id => id + " " + F.FIRST[id]).join(", "));
ok("the Dig tab opens before the bare nest is full", F.FIRST["tab.dig"] < A.populationCap(Object.assign({}, game, { dig: null, ants: {} })));
size(16);
ok("Diggers first", A.isUnlocked(game, "digger") && !D.digUnlocked(game) && !A.isUnlocked(game, "excavator"));
game.ants.digger = 1;
ok("the first Digger opens the Dig tab and the gallery", D.digUnlocked(game) && D.roomOpen(game, "gallery") && !D.roomOpen(game, "workings"));
ok("and no Excavator yet", !A.isUnlocked(game, "excavator"));
game.dig.gallery = 4; game.dig.workings = 1;
ok("nor with two buildings, however high", !A.isUnlocked(game, "excavator"));
game.dig.brood = 1;
ok("three different buildings bring her", A.isUnlocked(game, "excavator"));
game.ants.digger = 0;
for (const [n, at] of [[255, false], [256, true]]) { size(n); ok("attacks at " + n, R.raidsUnlocked(game) === at); }
game.stats.deepestDig = 110; ok("the Plans tab is not there at 1.1 m", !P.plansOpen(game));
game.stats.deepestDig = 120; ok("and is at 1.2 m", P.plansOpen(game));
fresh(); size(100); game.achievementPoints = 50;
ok("no instinct is learned before its size", !G.buyInstinct(I.INSTINCTS[0].id));
size(130); ok("and one is at it", G.buyInstinct(I.INSTINCTS[0].id));

say("EVERYBODY ELSE GOES BY THE USUAL GATES");
const usual = () => { size(16); const a = A.isUnlocked(game, "excavator") && A.isUnlocked(game, "digger") && D.digUnlocked(game) && D.roomOpen(game, "brood");
  size(224); const b = !A.isUnlocked(game, "soldier"); size(256); return a && b && A.isUnlocked(game, "soldier") && A.isUnlocked(game, "scout") && D.roomOpen(game, "larder"); };
old(); ok("a colony that began before this order", usual());
fresh(); game.stats.flightsEver = game.prestige.flightsTaken = 1; ok("a line that has flown", usual());
fresh(); H.grantAllLineage(); game.stats.flightsEver = 1; G.becomeAnt("eciton"); ok("another ant", !F.first(game));
fresh(); game.challenge = "drought"; ok("a trial", !F.first(game)); game.challenge = null;

say("SAVES");
fresh(); size(20); game.ants.excavator = 2; reload();
ok("the mark is kept", F.first(game) && !A.isUnlocked(game, "excavator"));
F.metFirst(game); reload(); ok("and that the first attack has come", F.first(game) && !F.waitsFirst(game));
old(); size(20); game.ants.excavator = 2; game.dig.gallery = 1; reload();
ok("an older colony gets no mark and loses nothing", !F.first(game) && A.isUnlocked(game, "excavator") && D.digUnlocked(game));

say("WHO WORKS IN A BUILDING LIVES THERE");
old(); size(20);
for (const kind of D.ROOM_KINDS) {
  game.dig[kind] = 0; const none = A.populationCap(game);
  game.dig[kind] = 3; const three = A.populationCap(game);
  if (kind !== "gallery") ok(kind + " has room for its own", three - none === 3 * B.HOUSES[kind], three - none);
  ok(kind + " is in the table", B.HOUSES[kind] !== undefined);
  game.dig[kind] = 0;
}
for (const kind of D.ROOM_KINDS) game.dig[kind] = 5;
game.challenge = "sealed"; game.challenges = {}; ok("none where nothing can be dug", D.workRooms(game) === 0); game.challenge = null;
let last = 0;
for (let n = 0; n < 40; n++) {
  const e = B.galleryEase(n), cost = e * 2 ** n;
  ok("gallery level " + n + " costs more than the one before", cost > last * 1.5); last = cost;
  ok("never dearer than the plain price, and plain from level 13 on", e <= 1 && (n < 13 || e === 1), n + " " + e);
}

say("WHAT SHE SAYS");
fresh(); size(10); ok("before the Digger", /At 16 ants.*Diggers/.test(G.tutorialStep().text), G.tutorialStep().text);
size(17); game.food = 1e5; game.dig.queen = 10;
ok("lay a Digger", G.tutorialStep().id === "digger", G.tutorialStep().id);
ok("and the button does", G.doAssistantStep("digger") && game.eggs.some(e => e.caste === "digger"));
ok("once", !G.doAssistantStep("digger") && /in the brood/.test(G.tutorialStep().text));
ok("the line over it", /^Next: the Dig tab, .*once a Digger has hatched/.test(V.nextText(game, String)), V.nextText(game, String));
game.eggs.length = 0; game.ants.digger = 1; ok("then the gallery", G.tutorialStep().id === "gallery");
size(230); game.ants.soldier = 0; game.food = 1e7; game.dig.gallery = 12; game.dig.brood = 9; game.dig.queen = 60;
const army = G.tutorialStep();
ok("before the first attack", army.id === "army" && /256 ants/.test(army.text), army.text);
console.log("  " + army.text);
ok("her button lays them", G.doAssistantStep("army"));
ok("as many as she said, and she is quiet", game.eggs.filter(e => e.caste === "soldier").length === +/(\d+) more/.exec(army.text)[1] && G.tutorialStep()?.id !== "army");
game.eggs.length = 0; F.metFirst(game); ok("and after it she does not say it again", G.tutorialStep()?.id !== "army");
old(); size(300); ok("nor to an older colony", G.tutorialStep()?.id !== "army");

say("PLAYED BY HAND ON THREE MAPS");
for (const seed of [1, 2, 3]) {
  H.reset(); H.seed(seed * 7919 + 1);
  let full = 0, met = null;
  for (let t = 0; t < 26 * 60; t += 5) {
    H.play(5, { hand: true, step: 1 });
    if (!D.digUnlocked(game) && A.population(game) + game.eggs.length >= A.populationCap(game)) full++;
    const f = (game.fights || []).filter(x => x.k === "gate").pop();
    if (f && !met) met = f;
  }
  const p = []; H.checkState("seed " + seed, p); ok("state is sound", !p.length, p[0]);
  ok("with the eggs the nest was full for a moment at most before the Dig tab", full <= 2, full * 5 + " s");
  ok("the first attack came and was held", met && met.won && !F.waitsFirst(game));
  console.log("  map " + seed + ": " + A.population(game) + " ants, first attack at " + Math.round(met.t / 60) + " min, " + (met.d / met.p).toFixed(1) + " times as strong");
}

console.log(bad.length ? "\nFAILED\n  " + [...new Set(bad)].join("\n  ") : "\nok");
process.exit(bad.length ? 1 : 0);
