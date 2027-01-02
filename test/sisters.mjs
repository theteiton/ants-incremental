// The sisters of a supercolony (js/sisters.js): how many there may be, which ant
// each is, what she brings to the nest being played and the orders she follows.
import { G, A, C, R, S, game, seed, reset, grantAllLineage, play, checkState } from "./harness.mjs";
import { readFileSync } from "node:fs";
const SC = await import("../js/supercolony.js");
const SI = await import("../js/sisters.js");
const T = await import("../js/tree.js");
const LV = await import("../js/lives.js");
const SP = await import("../js/species.js");
const K = await import("../js/kin.js");
const H = await import("../js/hunt.js");
const SCM = await import("../js/score.js");
const TR = await import("../js/traits.js");
const bad = [];
const note = (ok, m) => { if (!ok) bad.push(m); };
const great = n => { game.stats.bestTrial = { generic: n ? { [SI.SEVEN]: n } : {} }; };

function line(ant, minutes = 15) {
  reset(); seed(11); grantAllLineage();
  game.prestige.flightsTaken = 3;
  G.becomeAnt(ant);
  play(minutes * 60, { hand: true });
}
function send(kind) {
  const at = game.hunt.cells.findIndex(c => c.ring === 3 && !c.nest && !c.boss);
  Object.assign(game.hunt.cells[at], { held: true, monster: null, boss: false });
  return G.budNest(at, SC.nestTraits(game).slice(0, 3), kind);
}

console.log("=== A PLACE WITH EACH TIER FROM 7, AND TWO FROM THE TRIAL ===");
{
  const at = (ant, n) => { G.becomeAnt(ant); great(n); return SI.daughterPlaces(game); };
  reset();
  const way = T.wayTo("argentine");
  note(way.length === 10, "no way to a tier 10 ant");
  way.forEach((ant, i) => {
    note(at(ant, 0) === Math.max(0, i + 1 - 6), "tier " + (i + 1) + " gives " + SI.daughterPlaces(game));
    note(G.superReady() === i + 1 >= 7, "open at tier " + (i + 1));
  });
  note([0, 1, 2, 3, 4, 5].map(n => at("argentine", n)).join() === "4,5,5,5,5,6", "the trial gives other places");
  note([0, 5].map(n => at(way[5], n)).join() === "0,0", "the trial opens it below tier 7");
  great(1); note(!SI.orderOpen(game, "fly"), "fly is open at level 1");
  great(2); note(SI.orderOpen(game, "fly"), "fly is shut at level 2");
  // the tier a supercolony has come to stays
  G.becomeAnt("argentine"); SI.noteLine(game); G.becomeAnt("primordial"); great(0);
  note(SI.daughterPlaces(game) === 4, "a new line lost the places");
  note(SI.sisterKinds(game)[0] === "primordial" && SI.sisterKinds(game).includes("argentine"), "an ant of an earlier line is forgotten");
}

console.log("=== SHE IS WHO SHE WAS SENT AS ===");
{
  line("argentine");
  note(!send("f_sun"), "an ant the line never was walked out");
  const kinds = SI.sisterKinds(game).slice(1, 5), before = A.population(game);
  const list = kinds.map(k => send(k));
  note(list.every(Boolean), "a daughter did not go");
  note(!send(kinds[0]), "a fifth daughter without a place");
  note(SC.nests(game).every((n, i) => n.seat.kind === kinds[i] && JSON.stringify(n.life && n.life.g) === JSON.stringify((LV.lifeFor(kinds[i]) || { }).g)), "she lives like somebody else");
  note(SC.nests(game).every(n => Object.keys(n.ants).every(c => !n.ants[c] || !LV.lacksCaste(n, c))), "somebody has no work in her nest");
  note(A.population(game) + SC.nests(game).reduce((n, x) => n + A.population(x), 0) === before, "ants were made or lost on the way");
  play(600, { hand: true });
  note(SC.nests(game).every(n => A.population(n) > 50), "a sister does not grow");
  const gift = game.kin.gift, strong = R.combatPower(game);
  note(gift.strength > 0 || gift.food > 0, "they bring nothing");
  // what they bring is the played nest's, and stays out of a trial
  game.kin.gift = null;
  note(R.combatPower(game) < strong, "the strength they bring is not in the fight");
  game.kin.gift = gift;
  const trait = Object.keys(game.kin.lent.levels)[0], own = T.traitLevels(game)[trait] || 0;
  note(T.traitLevel(game, trait) === own + game.kin.lent.levels[trait], "the lent level does not count");
  game.challenge = "drought";
  note(K.sisterGift(game, "strength") === 0 && T.traitLevel(game, trait) === own, "sisters reach into a trial");
  game.challenge = null;

  console.log("=== HER ORDERS ===");
  note(!G.orderSister(0, "fly"), "fly was given before its level");
  note(G.orderSister(0, "food") && G.orderSister(1, "guard"), "an order was refused");
  const mine = K.sisterGift(game, "strength");
  note(mine > (gift.strength || 0), "the army at the gate adds nothing");
  const food = game.stats.foodEarned;
  play(120, { hand: true });
  const sent = SC.nests(game)[0].seat.sends;
  note(sent > 0 && sent <= A.foodPerSecond(game) * 1.5, "sent " + sent + " beside " + A.foodPerSecond(game));
  note(SC.nests(game).slice(1).every(n => !n.seat.sends), "a sister sends without being told");
  note(game.stats.foodEarned > food, "nothing was counted");
  note(!K.sisterGift(SC.nests(game)[1], "strength"), "the army stands at her own gate too");
  G.focusNest(1);
  note(game.kin.gift.no === game.seat.no, "the nest that was left gets what she should");
  G.focusNest(SC.nests(game).findIndex(n => n.seat.no === 1));

  console.log("=== A SAVE ===");
  const keep = () => JSON.stringify([SC.nests(game).map(n => [n.seat.kind, n.seat.order, n.life && n.life.g]), game.kin.tier, game.kin.been, game.kin.before]);
  const was = keep(), text = S.encodeSave ? S.encodeSave(game) : G.exportSave();
  reset();
  note(G.importSave(text), "the save was refused");
  note(keep() === was, "a reload changed a sister\n" + was + "\n" + keep());
}

console.log("=== A SISTER FLIES BY HERSELF ===");
{
  great(2);
  const had = game.prestige.royalJellyTotal, gate = game.matriline.gate, flights = game.flights.length, taken = game.prestige.flightsTaken;
  note(G.orderSister(2, "fly"), "fly was refused");
  const her = SC.nests(game)[2], ground = [her.seat.area, her.seat.ring, her.seat.kind].join();
  Object.assign(her.ants, { [LV.mainCaste(her)]: 40000 });
  her.dig.gallery = 60; her.food = 1e9; her.protein = 1e6;
  play(1500, { hand: true, stop: () => her.seat.flown > 0 });
  note(her.seat.flown === 1 && game.prestige.royalJellyTotal > had, "she did not fly");
  note(Math.abs(game.prestige.royalJellyTotal - had - her.seat.paid) < 0.3 && game.matriline.gate === gate, "her jelly went somewhere else");
  note(game.flights.length === flights && game.prestige.flightsTaken === taken, "her flight is in the list of the line's");
  note([her.seat.area, her.seat.ring, her.seat.kind].join() === ground && her.life && LV.lifeFor(her.seat.kind).g === her.life.g, "she landed as somebody else");
  play(900, { hand: true });
  note(A.population(her) > 30, "her new colony stands still: " + A.population(her));
}

console.log("=== A NEW MATRILINE LEAVES EVERY OTHER NEST WHAT IT IS ===");
{
  line("marauder", 15);
  game.kin.tier = 7;
  send();
  const her = SC.nests(game)[0];
  note(!her.seat.kind && SI.kindOf(game, her) === "marauder", "a daughter like her mother");
  game.matriline.gate = 1e9; game.matriline.big = 1e9;
  const next = G.matrilineChoices().find(c => c.open && c.how === "up");
  note(next && G.doMatrilineReset(next.id, next.how) >= 0 && SP.currentSpecies(game) === next.id, "no matriline");
  note(her.seat.kind === "marauder" && !game.seat.kind, "the nest that stands became the new ant");
  note(her.life && her.life.g === LV.lifeFor("marauder").g, "she lives another way");
}

console.log("=== ANY ANT OF THE TREE CAN BE A SISTER ===");
{
  const part = Number(process.argv[2]) || 0;
  line("argentine", 12);
  game.kin.been = T.ANTS.map(a => a.id);
  game.kin.before = true;
  const problems = [], slow = [];
  for (const a of T.ANTS) {
    game.nests = [];
    for (const c of game.hunt.cells) c.nest = 0;
    const her = send(a.id);
    if (!her) { problems.push(a.id + " did not go"); continue; }
    const start = A.population(her);
    for (let i = 0; i < 20; i++) G.tickNests(15);
    G.focusNest(0);
    checkState(a.id, problems);
    if (A.population(game) < start) slow.push(a.id);
    G.focusNest(0);
  }
  for (const p of problems) bad.push(p);
  note(!slow.length, "these shrink in their first five minutes: " + slow.join(", "));
}

console.log("=== AN HOUR AWAY IS AN HOUR FOR HER TOO ===");
{
  reset(); seed(5);
  const data = JSON.parse(readFileSync(new URL("../dev/saves/131-four-sisters.json", import.meta.url), "utf8"));
  const ages = data.nests.map(n => n.runTime);
  data.lastSave = Date.now() - 3600 * 1000;
  G.importSave(S.encodeSave(data));
  SC.nests(game).forEach((n, i) => note(n.seat.flown || n.runTime - ages[i] > 3600 - 30 && n.runTime - ages[i] < 3600 + 30, "nest " + i + " lived " + Math.round(n.runTime - ages[i]) + " s of it"));
  checkState("after an hour away", bad);
}

console.log("=== SAVES FROM BEFORE ===");
{
  const old = { version: game.version, ants: { forager: 20 }, seat: null, matriline: { species: "camponotus", finished: ["camponotus"], path: [] } };
  const open = extra => { const fresh = {}; reset(); S.applySave(game, Object.assign(fresh, JSON.parse(JSON.stringify(game))), Object.assign({}, old, extra)); return SI.daughterPlaces(game); };
  note(open({}) === 0, "it is open to a line that never had it");
  note(open({ nests: [{ ants: {}, hunt: {} }] }) === 5, "a save with a daughter lost the tab");
  note(open({ kin: { crossings: 1 } }) === 5, "a line that crossed lost it");
  note(open({ matriline: Object.assign({}, old.matriline, { finished: ["camponotus", "atta"] }) }) === 5, "two finished ants no longer open it");
}

console.log("\n--- failures ---");
console.log(bad.length ? bad.join("\n") : "none");
process.exit(bad.length ? 1 : 0);
