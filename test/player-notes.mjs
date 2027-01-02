import fs from "fs";
import { elementFor } from "./dom.mjs";
await import("../js/ui.js");
const G = await import("../js/game.js"), D = await import("../js/dig.js"), H = await import("../js/humid.js");
const B = await import("../js/buildui.js"), M = await import("../js/matriline.js"), P = await import("../js/prestige.js");
const g = G.game, bad = [];
const ok = (x, say) => { if (!x) bad.push(say); };
const css = fs.readFileSync(new URL("../style.css", import.meta.url), "utf8");

console.log("=== NOTHING LIES OVER THE HEADER ===");
const z = sel => { const at = css.indexOf(sel), m = css.slice(at, css.indexOf("}", at)).match(/z-index: (\d+)/); return at < 0 || !m ? NaN : +m[1]; };
const header = z("\nheader {");
for (const sel of ["\n  .inspector {", "\n.nest-card.busy {", ".land-strip.alert {"]) {
  console.log("  " + sel.trim() + " " + z(sel) + ", header " + header);
  ok(z(sel) < header, sel.trim() + " is not under the header");
}
ok(/\nhtml \{[^}]*background: var\(--bg\)/.test(css), "the root has no colour of its own");

console.log("=== A BUILDING THAT CAN BE BEGUN, AND ONE IN A POOR SPOT ===");
G.hardReset();
g.wingsShed = true; g.emerged = 4; g.ants.forager = 30; g.run.peakPopulation = 30;
delete g.run.first; // every early building open at once (firsthour.js)
for (const id of ["excavator", "digger"]) g.ants[id] = 1;
g.settings.autoBuild = false;
const list = elementFor("roomList"), card = k => list.children[D.ROOM_KINDS.indexOf(k)];
const text = B.cardWords;
const cost = D.roomCost(g, "gallery");
const at = (food, want) => { g.food = food; B.renderBuildings(g);
  const is = card("gallery").classList.contains("ready");
  console.log("  gallery with " + Math.round(100 * food / cost) + "% of its price: " + text("gallery"));
  ok(is === want, "gallery at " + food / cost + " of its price is " + (is ? "" : "not ") + "marked"); };
at(cost * 0.9, false); at(cost * 1.1, true); at(cost * 0.6, true); at(cost * 0.4, false);
const free = H.freeSpots(g);
for (const kind of ["gallery", "brood"]) {
  for (const s of free) {
    g.dig[kind] = 1; g.dig.rooms = [{ k: kind, s }]; B.renderBuildings(g);
    const fit = H.suits(g, kind, s), poor = card(kind).classList.contains("poor");
    ok(poor === fit < H.FAIR, kind + " on spot " + s + ", fit " + fit.toFixed(2) + ": poor " + poor);
    ok(!poor || text(kind).includes("poor spot"), kind + ": the colour has no word");
  }
  g.dig.rooms = [{ k: kind, s: -1 }]; B.renderBuildings(g);
  ok(card(kind).classList.contains("poor") && text(kind).includes("no spot yet"), kind + " in the outer nest is not marked");
  g.dig[kind] = 0; g.dig.rooms = [];
}

console.log("=== TRIALS BEFORE A MATRILINE ===");
G.hardReset();
g.prestige.upgrades = P.PRESTIGE_UPGRADES.map(u => u.id); g.prestige.flightsTaken = 3; g.prestige.royalJellyTotal = 500;
const plain = M.haplotypeEarned(g);
g.matriline.trialLevels = 2;
const with2 = M.haplotypeEarned(g);
ok(Math.abs(with2 / plain - 1.25) < 0.01, "two levels add " + with2 / plain);
for (const [tab, id] of [["matriline", "matTrials"], ["challenges", "trialsBefore"]]) {
  for (const n of [0, 2]) {
    g.matriline.trialLevels = n;
    elementFor("tabButton-" + tab).fire("click");
    const said = elementFor(id).textContent;
    console.log("  " + tab + ": " + said.slice(said.indexOf("Trials before")));
    ok(said.includes("12.5%") && said.includes(n ? "+25% now" : "none yet"), tab + " with " + n + " levels says: " + said);
  }
}
console.log("\n--- failures ---");
console.log(bad.length ? [...new Set(bad)].join("\n") : "none");
process.exit(bad.length ? 1 : 0);
