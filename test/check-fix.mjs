// What the check of 30 December 2026 found on the screen: the closed entrance
// after winter, castes that wait for a building, specialists who gather nothing,
// a wing already being stripped, a colony with nothing to report, one notice at
// a time, and plurals of one.
import { elementFor, descendants } from "./dom.mjs";
await import("../js/ui.js");
const G = await import("../js/game.js"), A = await import("../js/ants.js"), M = await import("../js/moments.js");
const MU = await import("../js/momentsui.js"), P = await import("../js/panels.js"), W = await import("../js/winterui.js");
const game = G.game, bad = [];
const note = (ok, text) => { if (!ok) bad.push(text); };
const says = id => [elementFor(id), ...descendants(elementFor(id))].filter(n => !n.hidden).map(n => n.textContent).join(" | ");
const run = s => { for (let t = 0; t < s; t += 0.5) G.tick(0.5); };

console.log("=== A WING BEING STRIPPED ===");
G.hardReset(); G.shedWings(); G.stripWing();
note(!/Strip a wing/.test(((G.tutorialStep && G.tutorialStep()) || {}).label || ""), "the assistant offers the wing that is being stripped");

console.log("=== THE ENTRANCE AFTER WINTER ===");
G.hardReset(); G.shedWings();
Object.assign(game, { emerged: 50, eggs: [], wings: 0, food: 1e6 }); Object.assign(game.ants, { forager: 600, digger: 60, nurse: 30, soldier: 40, nanitic: 0 });
run(5); game.dig.depth = 20; game.dig.research = true; G.setEntrance(true);
game.winter = Object.assign(game.winter || {}, { phase: "mild", clock: 500, store: 0, goal: 1, span: 600, times: 1 });
W.renderWinter();
note(/entrance is closed/.test(elementFor("seasonText").textContent) && !elementFor("seasonDo").hidden, "mild season says nothing of the closed entrance: " + elementFor("seasonText").textContent);
elementFor("seasonDo").onclick(); W.renderWinter();
note(!game.dig.closed && elementFor("seasonDo").hidden, "the button does not open it, or stays");

console.log("=== CASTES AND SPECIALISTS ===");
game.ants.patroller = 5; P.renderAnts();
let notes = "";
for (const row of elementFor("casteList").children) { row.fire("mouseenter"); P.renderInspector(); notes += elementFor("inspectTitle").textContent + ": " + P.currentNote() + "\n"; }
note(/Patroller: .*fighting strength/.test(notes) && !/0\/s total/.test(notes), "a specialist is given a food rate of nothing: " + notes);

console.log("=== ONE NOTICE AT A TIME ===");
game.moments = { list: [], next: 0, seen: null };
M.announce(game, "supercolony"); M.announce(game, "mapAgain", "territory"); M.announce(game, "territoryFull", 90);
MU.renderMoments();
note(elementFor("moments").children.length === 1, elementFor("moments").children.length + " notices stand at once");

console.log("=== A SAVE FROM ANOTHER GAME ===");
{
  G.hardReset(); G.shedWings();
  const code = o => btoa(JSON.stringify(o));
  note(!G.importSave(code({ coins: "5e13", worlds: {}, ants: { producers: {}, upgrades: [1, 2], crumbs: "1" } })) && game.wingsShed, "the save of another game takes the colony's place");
  note(!G.importSave(code({ ants: {} })), "a save with no ants in it loads");
  note(G.importSave(G.exportSave()) && game.wingsShed, "its own save does not load");
}

console.log("=== WHAT THE LINEAGE COSTS ===");
const PR = await import("../js/prestige.js");
const cost = id => PR.PRESTIGE_UPGRADES.find(u => u.id === id).cost;
note(cost("prestige_11") <= cost("prestige_10") + 1, "Standing Orders cost much more than Brood Instinct, and a line that owns one of them lays one caste only");

if (bad.length) { console.log("\n" + bad.join("\n")); process.exit(1); }
console.log("\nwhat the check found stays fixed");
process.exit(0);
