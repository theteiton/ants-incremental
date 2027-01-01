import fs from "fs";
import { elementFor } from "./dom.mjs";
let clock = 1.8e12;
Date.now = () => clock;
await import("../js/ui.js");
const G = await import("../js/game.js"), S = await import("../js/save.js"), C = await import("../js/challenges.js");
const M = await import("../js/moments.js"), MU = await import("../js/momentsui.js"), D = await import("../js/dig.js");
const T = await import("../js/trialcards.js"), TF = await import("../js/trials.js");
const g = G.game, bad = [];
const ok = (x, say) => { if (!x) bad.push(say); };
const trial = id => {
  S.stashSave(JSON.parse(fs.readFileSync(new URL("../dev/saves/10-trials-open.json", import.meta.url), "utf8")));
  G.load();
  if (id) G.enterChallenge(id);
};
let s = 11;
Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const by = dt => { if (!g.wingsShed) G.shedWings(); if (G.stripReady()) G.stripWing(); if (G.rallyReady()) G.startRally(); G.tick(dt); clock += dt * 1000; };
const draw = () => elementFor("tabButton-ants").fire("click");

console.log("=== NOTHING COMES AND GOES WITH THE EGGS ===");
for (const id of ["callow", "sterile", "siege"]) {
  trial(id);
  for (let i = 0; i < 150; i++) by(1);
  draw();
  const flips = {}, was = {};
  for (let i = 0; i < 90 * 20; i++) {
    by(0.05); draw();
    for (const box of ["tutorialBox", "feedBroodRow", "autoLayRow", "slotOverflow", "layLimit"]) {
      const now = elementFor(box).hidden;
      if (was[box] !== undefined && was[box] !== now) flips[box] = (flips[box] || 0) + 1;
      was[box] = now;
    }
  }
  console.log("  " + id + ", 90 s: " + JSON.stringify(flips));
  for (const box in flips) ok(flips[box] <= 1, id + ": " + box + " came and went " + flips[box] + " times");
}

console.log("=== THE BUTTON DOES WHAT IT SAYS ===");
ok(G.doAssistantStep("flight") === false, "a step without an act was done");
ok(G.ASSISTANT_STEPS.find(x => x.id === "lay_on").when() === false, "laying is offered while it is automatic");

console.log("=== NEWS STANDS LONG ENOUGH ===");
trial();
g.moments = { list: [], next: 0, seen: null };
const box = elementFor("moments"), says = () => box.children[0] ? box.children[0].children[0].textContent : "";
box.children.length = 0;
const until = (test, most) => { let t = 0; while (t < most && !test()) { clock += 100; t += 0.1; MU.renderMoments(); } return t; };
until(() => false, 1);
M.announce(g, "groundLost", 5);
until(() => says(), 1);
const first = says();
M.announce(g, "chamber", 40);
M.announce(g, "queenTaken", 1);
const a = until(() => says() !== first, 60), second = says(), b = until(() => says() !== second, 60), third = says(), c = until(() => !says(), 90);
console.log("  " + [first + " " + a.toFixed(0) + " s", second + " " + b.toFixed(0) + " s", third + " " + c.toFixed(0) + " s"].join(", "));
ok(a >= 9 && b >= 7, "one that others wait behind goes after " + a + " and " + b);
ok(c >= 19.5, "the last goes after " + c);
ok(new Set([first, second, third]).size === 3 && second.includes("chamber"), "they are not told in turn");
ok(g.moments.past.length === 3, "the News page keeps " + g.moments.past.length + " of 3");
M.announce(g, "map", "territory");
until(() => says(), 2);
M.announce(g, "chamber", 40);
const big = says();
until(() => says() !== big, 30);
ok(says().includes("chamber"), "a big one keeps the small ones out");
until(() => says() === big, 60);
ok(says() === big, "the big one does not come back");
until(() => false, 30);
ok(box.children[0].classList.contains("folded"), "the big one never folds");
elementFor("moments");
for (let i = 0; i < 60; i++) M.announce(g, "relic", "x");
ok(g.moments.past.length === M.PAST_MAX, "the News page keeps " + g.moments.past.length);
MU.renderNews();
ok(elementFor("newsList").children.length === M.PAST_MAX, "the News page draws " + elementFor("newsList").children.length);

console.log("=== WHAT RAISED A GOAL ===");
for (const best of [{}, { drought: 5 }, { drought: 5, callow: 2 }, { drought: 3, sealed: 2, barren: 4 }]) {
  trial();
  g.stats.bestTrial = { generic: best };
  g.challenges = {};
  for (const ch of C.CHALLENGES) {
    const up = C.goalRaisedBy(g, ch), goal = C.challengeTargetAmount(g, ch), base = TF.trialGoalAt(ch.id, 0);
    if (up) ok(TF.tidyGoal(up.base * up.by) === goal, ch.id + " " + JSON.stringify(best) + ": says " + up.base + " x " + up.by + ", asks " + goal);
    // the three tests are goals of other trials, and the card names those
    else if (!ch.stages) ok(Math.abs(goal / base - 1) < 0.02, ch.id + " " + JSON.stringify(best) + ": asks " + goal + " for " + base + " and does not say why");
  }
}
trial();
g.stats.bestTrial = { generic: { drought: 5, callow: 4 } };
g.challenges = { generic: { drought: 5, callow: 4 } };
console.log("  Nanitic Line, attempt 5: " + T.trialGoalText(C.challengeById("callow")) + " = " + T.trialGoalRaised(C.challengeById("callow")));
ok(/for your 5 Drought levels and × [\d.]+ for the food of this line's 5 cleared levels$/.test(T.trialGoalRaised(C.challengeById("callow"))), "callow says " + T.trialGoalRaised(C.challengeById("callow")));

console.log("=== THE TRIAL'S BAR ===");
trial("drought");
let width = "";
elementFor("trialFill").style = { get width() { return width; }, set width(v) { width = v; } };
for (let i = 0; i < 240; i++) by(1);
draw();
const share = 100 * G.challengeCount() / C.challengeTargetAmount(g, C.activeChallenge(g));
console.log("  " + share.toFixed(1) + "% of the way, bar at " + width);
ok(Math.abs(parseFloat(width) - share) < 0.2 && share > 2, "the bar stands at " + width + " of " + share);

console.log("=== AUTOMATIC LAYING KEEPS UP WITH THE QUEEN ===");
trial("callow");
for (let i = 0; i < 40; i++) by(0.5);
let laid = 0, may = 0, queen = 0, n = 0;
for (let i = 0; i < 30 * 20; i++) {
  const before = g.eggs.length + g.stats.eggsHatched;
  may += D.layRate(g) / 20;
  by(0.05);
  laid += g.eggs.length + g.stats.eggsHatched - before;
  n++; if (G.layLimit() === "queen") queen++;
}
draw();
console.log("  laid " + laid + ", she can " + may.toFixed(1) + ", queen named " + Math.round(100 * queen / n) + "% of the time: " + elementFor("layLimit").textContent);
ok(laid >= may - 2, "laid " + laid + " of " + may);
ok(queen > n * 0.8, "the queen is not named");

console.log("\n--- failures ---");
console.log(bad.length ? [...new Set(bad)].join("\n") : "none");
process.exit(bad.length ? 1 : 0);
