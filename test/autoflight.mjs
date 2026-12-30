// Automatic flights: bought once, off until switched on, the number of queens is
// the rule, room and size, the last brood, the land, what a flight by itself pays
// and what it does not count for, resets, trials, the page closed, the screen.
import { elementFor, descendants } from "./dom.mjs";
await import("../js/ui.js");
const G = await import("../js/game.js"), A = await import("../js/ants.js"), S = await import("../js/save.js"), P = await import("../js/prestige.js");
const F = await import("../js/autoflight.js"), Q = await import("../js/alates.js"), M = await import("../js/matriline.js"), K = await import("../js/keepers.js");
const SC = await import("../js/score.js"), L = await import("../js/library.js"), T = await import("../js/royaltable.js");
const { WINGS } = F, game = G.game;
const bad = [];
const note = (ok, text) => { if (!ok) bad.push(text); };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));
function seed(n) { let s = n; Math.random = () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const says = id => [elementFor(id), ...descendants(elementFor(id))].filter(n => !n.hidden).map(n => n.textContent).join(" | ");
const run = (seconds, step = 1) => { for (let t = 0; t < seconds; t += step) G.tick(step); };

function colony(ants = 12000, order = {}, owned = true) {
  G.hardReset(); seed(4);
  game.prestige.upgrades = P.PRESTIGE_UPGRADES.map(u => u.id).concat(owned ? [F.WINGS_ID] : []);
  game.stats.flightsEver = game.prestige.flightsTaken = 5; game.matriline.flights = 5;
  G.shedWings();
  Object.assign(game, { emerged: 50, eggs: [], wings: 0, food: 1e6, protein: 1e5 });
  Object.assign(game.ants, { forager: Math.round(ants * 0.75), digger: Math.round(ants * 0.1), nurse: Math.round(ants * 0.05), soldier: Math.round(ants * 0.1), nanitic: 0 });
  game.tally = SC.blankTally();
  Object.assign(game.settings.wings, F.blankWings(), { on: true }, order);
}

console.log("=== THE HILLS UNWATCHED ===");
{
  colony(12000, { queens: 6, land: "hills" }); game.prestige.table = { egg: 3, pace: 3, room: 3, dig: 3, fight: 3 };
  const n = game.stats.autoFlights || 0;
  for (let t = 0; t < 3600 && (game.stats.autoFlights || 0) < n + 2; t += 0.5) G.tick(0.5);
  note((game.stats.autoFlights || 0) >= n + 2, "the second flight out of the hills was not made within the hour");
  note(game.landing.habitat === "hills" && game.landing.self === true, "she did not come down in the hills by herself");
  run(420, 0.5);
  note(game.dig.brood > 0, "no brood room was cut for queens who came to the hills by themselves");
  G.importSave(S.encodeSave(JSON.parse(JSON.stringify(game)))); note(game.landing.self === true, "a save forgets that they came by themselves");
}

console.log("=== BUYING IT ===");
{
  G.hardReset(); note(!F.wingsOpen(game) && !G.buyWings(), "there before the royal table");
  colony(12000, {}, false); game.settings.wings = F.blankWings();
  note(!game.settings.wings.on, "on from the start");
  game.prestige.kinds.brood = WINGS.price - 1; note(!G.buyWings(), "sold for too little");
  game.prestige.kinds.battle = 1e3; note(!G.buyWings(), "sold for Battle Jelly");
  game.prestige.royalJelly = 3; const was = M.lineageComplete(game);
  note(G.buyWings() && game.prestige.kinds.brood === 0 && game.prestige.royalJelly === 2 && game.prestige.kinds.battle === 1e3, "the price: " + JSON.stringify(game.prestige.kinds));
  note(!G.buyWings() && F.wingsOwned(game) && M.lineageComplete(game) === was && T.tableOpen(game), "bought twice, or it changed the lineage");
  run(5); note(Q.queensGrowing(game) === 0 && !Q.lastBroodOn(game), "it works while off");
}

console.log("=== THE NUMBER ===");
{
  colony(12000, { queens: 6, size: 10 });
  run(2); note(Q.lastBroodOn(game) && Q.queensGrowing(game) === 6, "no last brood or not six: " + Q.queensGrowing(game));
  let t = 0; const flights = game.stats.flightsEver, m = game.matriline.flights, jelly = T.jellyInHand(game), had = game.flights.length, sp = JSON.stringify([game.stats.speciesFlights, game.stats.speciesQueens]);
  while (game.flights.length === had && t < 3000) { note(Q.queensReady(game) < 6, "six are ready and nobody flew"); G.tick(1); t++; }
  const f = game.flights[0]; console.log("  six queens flew after " + t + " s: score " + f.score + ", " + f.jelly + " jelly");
  note(f && f.auto && f.queens === 6 && T.jellyInHand(game) > jelly + 1, "the flight: " + JSON.stringify(f));
  note(game.stats.flightsEver === flights && game.prestige.flightsTaken === 5 && game.matriline.flights === m && JSON.stringify([game.stats.speciesFlights, game.stats.speciesQueens]) === sp, "it counted as a flight");
  note(game.stats.autoFlights === 1 && G.population !== null && A.population(game) < 20 && game.runTime < 5, "no new colony: " + A.population(game));
  note(game.chronicle[0].k === "selfFlight" && /by themselves/.test(G.chronicleText(game.chronicle[0])), "the record says " + JSON.stringify(game.chronicle[0]));
  // too small, no room
  colony(3000, { queens: 6, size: 10 }); run(3); note(!Q.lastBroodOn(game) && !Q.queensGrowing(game), "it began below the wanted size");
  colony(3000, { queens: 12, size: 1 }); run(3); note(!Q.lastBroodOn(game), "it began without room for the number");
  note(F.sizeFor(12, true, 1000) === 8000 && F.sizeFor(6, true, 1000) === 1000 && F.sizeFor(5, false, 1000) === 4000, "the size for a number");
  for (let n = 1; n <= WINGS.most; n++) for (const last of [true, false]) { const at = F.sizeFor(n, last, 1000); note((last ? Q.lastRoom : Q.queenRoom)(at, 1000) >= n, "no room for " + n + " at " + at); }
  // without a last brood
  colony(12000, { queens: 4, size: 10, last: false }); run(2); note(!Q.lastBroodOn(game) && Q.queensGrowing(game) === 4, "without a last brood: " + Q.queensGrowing(game));
  const n4 = game.flights.length; for (t = 0; t < 3000 && game.flights.length === n4; t++) G.tick(1); note(game.flights.length > n4 && game.flights[0].queens === 4, "it never flew without a last brood");
  // nobody to fly: queens are taken away as fast as they come
  colony(12000, { queens: 7 }); const n0 = game.flights.length;
  for (t = 0; t < 1500; t++) { G.tick(1); Q.loseQueens(game, Q.queensReady(game) > 0 || Q.queensGrowing(game) > 6 ? 1 : 0); } note(game.flights.length === n0, "it flew without queens");
}

console.log("=== STANDING STILL ===");
{
  // attacks made it too small in the last brood
  colony(12000, { queens: 12, size: 5 }); run(2); note(Q.lastBroodOn(game), "no last brood for twelve");
  game.ants.forager = 0; game.ants.digger = 0; run(2); note(!Q.lastBroodOn(game), "stuck in a last brood it cannot finish");
  // called off by hand
  colony(12000); run(2); G.endLastBrood(); run(5); note(!Q.lastBroodOn(game) && !game.settings.wings.on, "it begins again what the player called off");
  // the flight window is open
  colony(12000); game.alates.ready.push(..."rrrrrr".split("").map(() => "river")); G.holdWings(true); run(3); note(!game.stats.autoFlights, "it flew while the player was choosing"); G.holdWings(false); run(3); note(game.stats.autoFlights === 1, "it did not fly after the window closed");
  // a trial, the first flight of a line
  colony(12000); G.enterChallenge("callow"); note(!!game.challenge, "no trial"); game.ants.forager = 12000; game.wingsShed = true; run(5); note(F.wingsHeld(game) === "trial" && game.challenge && !Q.queensGrowing(game), "it works in a trial");
  colony(12000); game.prestige.flightsTaken = 0; run(5); note(F.wingsHeld(game) === "first" && !Q.queensGrowing(game), "it takes the first flight of a line");
}

console.log("=== WHAT THE PLAYER CHANGES HALFWAY ===");
{
  // the number raised past the room in a last brood
  colony(12000, { queens: 12, size: 5 }); run(2); G.setWings("queens", 30); const room = G.queensMost();
  note(game.settings.wings.queens === room, "the number goes past the room: " + game.settings.wings.queens + " of " + room); const n = Q.queensGrowing(game) + Q.queensReady(game); run(2);
  note(Q.queensGrowing(game) + Q.queensReady(game) >= n || game.stats.autoFlights > 0, "queens lost to a press");
  // a last brood begun by hand, with orders for more than fit
  colony(3000, { queens: 12, size: 5 }); note(G.startLastBrood(), "no last brood"); run(3); note(Q.lastBroodOn(game) && !game.settings.wings.on, "the orders call off what the player began");
  // a sister nest: a look at her does not send her off
  colony(12000); const N = await import("../js/supercolony.js"); game.nests = [Object.assign(JSON.parse(JSON.stringify({ ants: game.ants, eggs: [], traits: [], run: { peakPopulation: 5000, peakCastes: {} } })), { seat: N.daughterSeat(2, "loam", 2, 0) })];
  run(2); G.focusNest(0); run(3); note(!game.settings.wings.on && !Q.lastBroodOn(game) && !(game.nests[0].alates.last > 0), "a visited nest begins her last brood, or the one left stays in hers");
  // an Army ant's column has an end
  note(F.wantedSize({ size: 5, queens: 6, last: true }, 700, 1880) === 1880 && F.wantedSize({ size: 1, queens: 6, last: true }, 700, 1880) === 700, "a size nobody reaches");
}

console.log("=== THE LAND AND WHAT COMES NEXT ===");
{
  const place = (h, queens) => ({ offer: { habitat: h }, queens });
  note(F.wingsPlace({ land: "hills" }, [place("river", 4), place("hills", 1)]).habitat === "hills", "the wanted land is not taken");
  note(F.wingsPlace({ land: "hills" }, [place("river", 1), place("farmland", 3)]).habitat === "farmland" && F.wingsPlace({ land: null }, []) === null, "the fallback");
  colony(12000); G.setNextWay("mine"); game.stats.dangerOpen = true; game.stats.dangerTop = 4; G.pickDanger(3);
  for (let t = 0; t < 3000 && !game.stats.autoFlights; t++) G.tick(1);
  note(game.way === "mine" && game.danger.level === 3, "the next colony lives " + game.way + " at " + game.danger.level);
  game.danger.opens = 9; game.danger.best = 3; const top = game.stats.dangerTop;
  Object.assign(game.ants, { forager: 15000 }); game.emerged = 60; for (let t = 0; t < 3000 && game.stats.autoFlights < 2; t++) G.tick(1);
  note(game.stats.autoFlights === 2 && game.stats.dangerTop === top, "a flight by itself opened Danger " + game.stats.dangerTop);
}

console.log("=== RESETS AND SAVES ===");
{
  colony(12000, { queens: 9, land: "river" }); G.importSave(G.exportSave());
  note(F.wingsOwned(game) && game.settings.wings.queens === 9 && game.settings.wings.land === "river" && game.settings.wings.on, "the save loses the orders");
  const o = JSON.parse(JSON.stringify(game)); o.settings.wings = { on: "yes", queens: 1e9, land: "moon", size: 7, last: 0 }; o.lastSave = Date.now(); G.importSave(S.encodeSave(o));
  note(!game.settings.wings.on && game.settings.wings.queens === WINGS.most && game.settings.wings.land === null && game.settings.wings.size === WINGS.size, "broken orders: " + JSON.stringify(game.settings.wings));
  delete o.settings.wings; G.importSave(S.encodeSave(o)); note(JSON.stringify(game.settings.wings) === JSON.stringify(F.blankWings()), "an old save");
  for (const kept of [false, true]) {
    colony(12000); if (kept) game.stats.bestTrial = { generic: { repletes: 1 } };
    game.prestige.royalJellyTotal = 1e6; note(G.doMatrilineReset("atta") > 0, "no matriline");
    note(F.wingsOwned(game) === kept, "after a new matriline " + (kept ? "the Repletes did not keep it" : "it is still there"));
  }
  note(/automatic flights/.test(K.KEEPERS.map(k => k.name).join()), "no keeper");
}

console.log("=== THE PAGE CLOSED ===");
for (const hours of [1, 14]) {
  colony(9000, { queens: 6, size: 5 }); game.stats.bestTrial = { generic: { repletes: 4 } };
  const o = JSON.parse(JSON.stringify(game)); o.lastSave = Date.now() - hours * 36e5;
  const began = Date.now(); G.importSave(S.encodeSave(o)); const took = Date.now() - began, a = G.lastAway;
  const f = a.flights;
  console.log("  " + hours + " h (" + (a.seconds / 3600).toFixed(1) + " worked): " + f.length + " flights, " + f.reduce((n, x) => n + x.jelly, 0).toFixed(0) + " jelly, about " + (f.reduce((n, x) => n + x.minutes, 0) / Math.max(1, f.length)).toFixed(0) + " min each, " + took + " ms");
  note(f.length >= Math.floor(a.seconds / 3600 / 2) && f.length > 0, hours + " hours and " + f.length + " flights");
  note(f.every(x => x.queens === 6 && x.jelly > 0 && x.score > 0 && x.auto), "a strange flight: " + JSON.stringify(f.find(x => x.queens !== 6)));
  note([a.won, a.lost, a.tiers, a.winters, a.slept, ...Object.values(a.plan)].every(x => Number.isFinite(x) && x >= 0), "the report counts backwards: " + JSON.stringify(a));
  note(took < 20000, hours + " hours take " + took + " ms");
  note(game.chronicle.filter(e => e.k === "selfFlight").length <= Math.max(2, f.length / 3), "the record is full of flights: " + game.chronicle.filter(e => e.k === "selfFlight").length);
}

console.log("=== IN PIECES ===");
{
  colony(9000, { queens: 6, size: 5 });
  const o = JSON.parse(JSON.stringify(game)); o.lastSave = Date.now() - 36e5; S.stashSave(S.decodeSave(S.encodeSave(o)));
  G.load(true); let p = G.awayPart(), pieces = 0, last = -1, longest = 0;
  note(p && p.done === 0 && !G.lastAway, "a night with flights is not taken in pieces");
  note(G.save() === false && S.readSave().lastSave === o.lastSave, "half a night was saved");
  while (G.awayPart() && pieces < 5000) { const t = Date.now(); G.awayWork(20); longest = Math.max(longest, Date.now() - t); p = G.awayPart(); if (p) { note(p.done > last, "a piece did nothing"); last = p.done; } pieces++; }
  console.log("  one hour in " + pieces + " pieces, the longest " + longest + " ms, " + (G.lastAway && G.lastAway.flights.length) + " flights");
  note(pieces > 1 && G.lastAway && G.lastAway.flights.length > 0 && Math.abs(G.lastAway.seconds - 3600) < 5, "the report after the pieces: " + JSON.stringify(G.lastAway && [G.lastAway.seconds, G.lastAway.flights.length]));
  game.settings.wings.on = false; note(!G.awayLater(4000), "a page that slept without flights"); game.settings.wings.on = true; note(!G.awayLater(100) && G.awayLater(4000), "a page that slept with flights"); G.awayWork(Infinity); note(!G.awayPart(), "not finished");
}

console.log("=== THE SCREEN ===");
{
  const open = () => { elementFor("tabButton-ants").fire("click"); elementFor("tabButton-prestige").fire("click"); };
  G.hardReset(); G.shedWings(); game.prestige.flightsTaken = game.stats.flightsEver = 1; open(); note(elementFor("wingsBox").hidden, "shown before the royal table");
  colony(3000, {}, false); open(); note(!elementFor("wingsBox").hidden && /Buy for 40 Brood Jelly/.test(says("wingsBox")) && descendants(elementFor("wingsBox")).some(n => n.className === "wings-orders" && n.hidden), "the shop says " + says("wingsBox"));
  colony(3000, { queens: 12, size: 5, land: "hills" }); open();
  const t = says("wingsBox"); console.log("  " + t);
  note(/12 queens/.test(t) && /Room now for 4, or 8 in a last brood/.test(t) && /from 8\.00K ants on/.test(t) && /Ready: 0 of 12/.test(t) && !/NaN|undefined|null|Infinity/.test(t), "the orders say that");
  const buttons = descendants(elementFor("wingsBox")).filter(n => n.tagName === "BUTTON" && /^[−+]$/.test(n.textContent)); buttons[1].fire("click"); note(game.settings.wings.queens === 13, "plus did nothing"); buttons[0].fire("click"); buttons[0].fire("click"); note(game.settings.wings.queens === 11, "minus did nothing");
  const e = L.libraryEntry("wings"); note(e && e.known(game) && !/NaN|undefined/.test(e.short + e.full), "no Library entry");
}

if (bad.length) { console.log("\nFAILED:\n  " + bad.join("\n  ")); process.exit(1); }
console.log("\nautomatic flights hold");
process.exit(0);
