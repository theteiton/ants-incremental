// How a colony lives, by the ant who founded it (lives.js): who lives how, that no
// colony is asked for a worker or a building it cannot have, that each of them grows,
// survives a closed entrance and an absence, that an old save goes on as it was, the
// names, and what the screen says.
import { elementFor, descendants } from "./dom.mjs";
import fs from "node:fs";
const UI = await import("../js/ui.js");
const page = globalThis.document;
const H = await import("./harness.mjs");
globalThis.document = page;   // the harness brings an empty one
const [LV, W, T, D, WAYS, B, MO] = await Promise.all(["lives", "words", "tree", "dig", "ways", "builders", "moments"].map(n => import("../js/" + n + ".js")));
const { G, A, C, R, S, game } = H;
const bad = [];
// node test/lives.mjs screen : one part alone
const part = name => !process.argv[2] || process.argv[2] === name;
const note = (ok, text) => { if (!ok) bad.push(text); };
const ANTS = { root: "primordial", lone: "dawn", pack: "clonal", trail: "pharaoh", keeper: "meadow", light: "f_light", fire: "f_scorch", wind: "f_breeze",
  water: "f_marsh", stone: "f_pebble", rooted: "f_thorn", amber: "f_amber", joined: "f_chain", unburied: "f_vigil" };
function colony(ant, all = true) {
  H.reset(); H.seed(77);
  if (all) H.grantAllLineage();
  game.prestige.flightsTaken = game.stats.flightsEver = game.stats.winters = 1;
  G.becomeAnt(ant);
}

console.log("=== WHO LIVES HOW ===");
for (const a of T.ANTS.filter(a => a.tier <= 6)) {
  const life = LV.lifeFor(a.id), own = ["atta", "solenopsis", "camponotus", "eciton", "myrmecocystus", "polyergus"].includes(a.id);
  note(own ? life === null : life && life.g === a.branch, a.id + " lives as " + JSON.stringify(life));
  if (life && a.branch === "elem") note(!!life.e, a.id + " has no element");
  note(own || W.lifeSays(life).length > 20 && W.lifeSays(life).length < 170, a.id + ": its line is " + W.lifeSays(life).length + " long");
}
note(LV.lifeFor("generic") === null, "Common ants have a life of their own");
colony("eciton");
note(!A.layableCastes(game).includes("digger") && !A.layableCastes(game).includes("excavator"), "an Army ant still lays diggers");

console.log("=== EACH OF THEM PLAYS ===");
if (part("plays")) for (const key in ANTS) {
  const ant = ANTS[key];
  colony(ant);
  const life = game.life, main = LV.mainCaste(game), had = {};
  note(!!life, key + ": no life");
  const problems = [];
  for (let m = 0; m < 20; m++) {
    H.play(60, { problems, label: key });
    for (const id in A.CASTES) if (LV.lacksCaste(game, id) && game.eggs.some(e => e.caste === id)) had[id] = true;
  }
  note(!problems.length, key + ": " + problems[0]);
  note(!Object.keys(had).length, key + " lays " + Object.keys(had));
  note(A.population(game) > 700, key + ": only " + A.population(game) + " ants after 20 minutes");
  for (const kind of D.ROOM_KINDS) if (LV.shutRoom(game, kind) && !(kind === "gallery" && LV.plantGrows(game))) note(!(game.dig[kind] > 0), key + " built " + kind);
  note(LV.lifeDigs(game) ? game.dig.depth > 0 : game.dig.depth === 0, key + ": depth " + game.dig.depth);
  note(D.closeResearchReady(game) || game.dig.research, key + " never learns to close the entrance");
  // every adaptation can be reached by somebody she has
  for (const line of A.UPGRADES) for (const l of line.levels) {
    const caste = LV.standIn(game, l.req.caste);
    note(l.req.caste === "population" || l.req.caste === "nanitic" || !LV.lacksCaste(game, caste), key + ": " + l.name + " asks for " + caste);
  }
  // a shut door does not starve her for good
  game.dig.research = true; game.dig.closed = true;
  const before = A.population(game);
  H.play(300, { problems, label: key + " shut" });
  note(A.population(game) >= before * 0.8 && !problems.length, key + ": behind a closed entrance " + before + " became " + A.population(game));
  game.dig.closed = false;
  H.play(300, { problems, label: key + " open again" });
  note(A.foodPerSecond(game) > 0, key + ": no food after the entrance opened");
  // her orders
  const can = LV.ORDERED.includes(life.g);
  note(G.giveLifeOrder(2) === can && !G.giveLifeOrder(5), key + ": orders are wrong");
  H.play(120, { problems, label: key + " ordered" });
  note(!problems.length, key + ": " + problems[0]);
  // and she takes her life along, and a daughter of hers has it too
  const text = S.encodeSave(game), back = S.decodeSave(text);
  note(JSON.stringify(LV.cleanLife(back.life)) === JSON.stringify(game.life), key + ": the save changes her life");
  note(main === (key === "pack" ? "soldier" : "forager") && A.plainCaste(game) === main, key + ": the surplus goes to " + A.plainCaste(game));
}

console.log("=== TRIALS ===");
if (part("trials")) for (const key in ANTS) for (const id of ["drought", "blight", "dulosis", "repletes", "sealed", "barren", "siege", "sterile", "callow"]) {
  colony(ANTS[key]);
  game.stats.flightsEver = game.prestige.flightsTaken = 2;
  game.stats.jellyEver = game.prestige.royalJellyTotal = 1000;
  if (!G.enterChallenge(id)) { note(false, key + " cannot enter " + id); continue; }
  note(game.life && game.life.g === LV.lifeFor(ANTS[key]).g, key + ": another life in " + id);
  const problems = [];
  H.play(240, { problems, label: key + " " + id, hand: true });
  note(!problems.length, key + " in " + id + ": " + problems[0]);
  note(A.population(game) >= (id === "sealed" ? 8 : id === "callow" ? 15 : 25) || C.challengeFailed(game), key + " stands still in " + id + " with " + A.population(game));
}

console.log("=== OLD SAVES ===");
if (part("saves")) {
  let stash = null;
  globalThis.localStorage.getItem = k => /lock/i.test(k) ? null : stash;
  for (const file of ["64-a-trait-that-grows", "65-fantasy-line", "66-top-of-the-tree", "67-old-save-army-ant", "10-trials-open"]) {
    const d = JSON.parse(fs.readFileSync(new URL("../dev/saves/" + file + ".json", import.meta.url), "utf8"));
    d.lastSave = Date.now() - 2 * 3600 * 1000;
    const was = Object.assign({}, d.ants), depth = d.dig && d.dig.depth;
    stash = JSON.stringify(d); G.load();
    note(game.life === null, file + ": a colony from before has a life");
    note((game.ants.digger || 0) >= Math.floor((was.digger || 0) * 0.3) && game.dig.depth >= (depth || 0), file + ": lost its diggers or its shaft");
    const problems = [];
    H.play(120, { problems, label: file });
    note(!problems.length, file + ": " + problems[0]);
  }
  // one that is digging when the line lands as somebody who does not
  colony("f_light"); game.life = null; H.play(600, {});
  note(game.ants.digger > 0 && game.dig.depth > 0, "the old colony never dug");
  const ants = game.ants; while (A.population(game) < G.flightGate(game)) ants.forager += 200;
  H.giveQueen(1); G.doFlight();
  note(game.life && game.life.e === "light" && game.dig.depth === 0, "the next landing does not begin her life");
  for (const junk of [5, "pack", { g: "nobody" }, { g: "elem", e: "mud", x: NaN, o: 9 }]) {
    const c = LV.cleanLife(junk);
    note(c === null || LV.LIVES[c.g] && c.o <= 2 && Number.isFinite(c.x), "a broken life is kept: " + JSON.stringify(c));
  }
  // away for hours
  for (const key of ["pack", "joined", "unburied", "keeper", "amber"]) {
    colony(ANTS[key]); H.play(300, {});
    const n = A.population(game), d = JSON.parse(JSON.stringify(game)); d.lastSave = Date.now() - 3 * 3600 * 1000;
    stash = JSON.stringify(d); G.load();
    for (let i = 0; i < 4000 && G.catchUp && G.catchUp(); i++);
    note(game.life && game.life.g === key, key + ": another life after an absence");
    note(A.population(game) >= n, key + ": " + n + " ants shrank to " + A.population(game) + " while away");
  }
  stash = null;
}

console.log("=== NAMES ===");
if (part("names")) {
  const seen = {}, taken = new Set();
  for (const t of [W.ANT_WORDS, W.TRAIT_WORDS, W.GROUP_WORDS, W.TRIAL_WORDS, W.UPGRADE_WORDS]) for (const id in t || {}) { taken.add(t[id][0]); taken.add(t[id][1]); }
  for (const mode of ["everyday", "legacy"]) for (const key in ANTS) {
    W.pickNames(mode); W.liveAs(LV.lifeFor(ANTS[key]));
    const mine = new Set();
    for (const id of ["forager", "digger", "excavator", "soldier"]) {
      const name = A.CASTES[id].name;
      note(name.length <= 16, key + ": " + name + " is too long");
      note(!taken.has(name), key + ": " + name + " is somebody else already");
      note(!mine.has(name), key + ": two workers are called " + name);
      mine.add(name);
      if (id !== "digger" && key !== "pack") note(/^(Forager|Excavator|Builds|Fights)/.test(A.CASTES[id].role), key + ": the text of " + name + " does not say her job");
    }
    for (const kind of ["gallery", "workings", "garden"]) note(D.ROOMS[kind].name.length <= 15 && !taken.has(D.ROOMS[kind].name) && D.ROOMS[kind].names.length >= 4, key + ": the building " + D.ROOMS[kind].name);
  }
  W.pickNames(""); W.liveAs(null);
  note(A.CASTES.forager.name === "Forager" && D.ROOMS.gallery.name === "Gallery" && W.hers("A digger") === "A digger", "Common ants lost their names");
  W.liveAs({ g: "elem", e: "fire" });
  note(W.hers("Gallery Wardens, a Big Forager and termite galleries") === "Gallery Wardens, a Big Forager and termite galleries", "a name of its own was changed");
  note(W.hers("A digger and foragers") === "An ash digger and ember carriers", "words: " + W.hers("A digger and foragers"));
  W.liveAs(null);
}

console.log("=== ON THE SCREEN ===");
if (part("screen")) {
  const says = id => { const out = []; const walk = n => { if (!n || n.hidden) return; out.push(n.textContent || ""); for (const c of n.children || []) walk(c); }; walk(elementFor(id)); return out.join(" | "); };
  for (const key in ANTS) {
    colony(ANTS[key]); H.play(700, {});
    for (const tab of ["ants", "dig", "upgrades", "combat", "prestige", "matriline", "settings", "library"]) {
      const b = elementFor("tabButton-" + tab);
      if (b && b.onclick) b.onclick();
      if (UI.renderNow) UI.renderNow();
    }
    elementFor("tabButton-ants").onclick();
    const ants = says("lifeBox");
    note(ants.includes(W.groupName(game.life.g)) && ants.includes(W.lifeSays(game.life)), key + ": the Ants tab does not say how she lives");
    elementFor("tabButton-dig").onclick();
    const dig = says("digCrew") + says("digDepth") + says("shaftHead") + says("entranceText");
    if (!LV.lifeDigs(game)) note(!/shaft|cm down|1 m down/i.test(dig), key + ": the Dig tab speaks of a shaft: " + dig);
    note(!/undefined|NaN/.test(ants + dig), key + ": " + ants + dig);
  }
}

for (const b of bad) console.log("  ** " + b);
console.log(bad.length ? "\n  " + bad.length + " problems" : "\n  lives: all good");
process.exit(bad.length ? 1 : 0);
