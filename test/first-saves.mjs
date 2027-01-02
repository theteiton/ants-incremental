// Adds the test saves of the first colony's order (js/firsthour.js) to dev/saves,
// beside the others, which it leaves alone. Only by name: node test/first-saves.mjs
import { readFileSync, writeFileSync } from "node:fs";
import * as H from "./harness.mjs";
import { lookAround } from "../js/reveal.js";
const { G, A, S, game } = H, dir = new URL("../dev/saves/", import.meta.url);
const index = JSON.parse(readFileSync(new URL("index.json", dir), "utf8")).filter(x => !/^12\d-first-/.test(x.file));
const until = n => { let t = 0; while (A.population(game) < n && t++ < 7200) H.play(1, { hand: true, step: 1 }); };
const drop = caste => { game.eggs = game.eggs.filter(e => e.caste !== caste); };
function save(file, name, about) {
  lookAround(game); game.seen.fresh = [];
  G.claimSave(); G.save();
  writeFileSync(new URL(file, dir), localStorage.getItem(S.SAVE_KEY) + "\n");
  index.push({ file, name, about });
  console.log(file, A.population(game), "ants");
}
H.reset(); H.seed(6);
until(16); drop("digger"); game.ants.digger = 0; game.food += 2000;
save("120-first-digger.json", "120. First colony, 16 ants", "Diggers can just be laid. The Dig tab opens when the first of them hatches.");
until(70);
save("121-first-buildings.json", "121. First colony, 70 ants", "Two or three buildings, and Excavators once three different ones stand. Every building has room for the ants who work there.");
until(226); drop("soldier"); game.ants.soldier = 0; game.run.peakCastes.soldier = 0;
save("122-first-soldiers.json", "122. First colony, before the first attack", "Soldiers can just be laid. The little ant says how many are missing and lays them.");
until(440);
save("123-first-440.json", "123. First colony, 440 ants", "Most buildings are open now, and the first attack is over.");
writeFileSync(new URL("index.json", dir), JSON.stringify(index, null, readFileSync(new URL("index.json", dir), "utf8").includes("\n  ") ? 1 : 0) + "\n");
process.exit(0);
