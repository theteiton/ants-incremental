// What each reset pays for what it ends: every nest at a flight, the flight a
// trial or a matriline would have swallowed, the royal table and the kin scent.
import { G, A, C, S, game, seed, reset, giveQueen, grantAllLineage, play } from "./harness.mjs";
const M = await import("../js/matriline.js");
const T = await import("../js/royaltable.js");
const K = await import("../js/kin.js");
const H = await import("../js/hunt.js");
const SC = await import("../js/supercolony.js");
const SP = await import("../js/species.js");
const bad = [];
const note = (ok, m) => { if (!ok) bad.push(m); };
const near = (a, b, e = 0.06) => Math.abs(a - b) <= e;

// a full lineage, two species finished, and `n` daughters on different ground
function supercolony(n) {
  reset(); seed(5); grantAllLineage();
  game.prestige.flightsTaken = 3;
  game.matriline.finished = SP.SPECIES.slice(0, 2).map(s => s.id);
  play(25 * 60, { hand: true });
  const used = new Set();
  for (let i = 0; i < n; i++) {
    const at = game.hunt.cells.findIndex(c => c.ring === 3 && !used.has(c.area) && !c.nest);
    const cell = game.hunt.cells[at];
    used.add(cell.area);
    Object.assign(cell, { held: true, monster: null, boss: false });
    note(G.budNest(at, SC.nestTraits(game).slice(0, 3)), "could not bud");
  }
  play(20 * 60, { hand: true });
}

console.log("=== A FLIGHT PAYS FOR EVERY NEST, AND DAUGHTERS LEAVE SCENT ===");
supercolony(2);
giveQueen();
const homes = SC.nests(game).map(n => ({ area: n.seat.area, ring: n.seat.ring, traits: n.traits.slice() }));
{
  const list = G.flightNests();
  const scent = K.scentEarned(game);
  console.log("  " + list.map(n => n.ants + " ants: " + n.jelly).join(" | ") + "   scent " + scent);
  note(list.length === 3 && list.every(n => n.jelly > 0), "a nest paid nothing");
  note(near(G.flightReward(), list.reduce((n, x) => n + x.jelly, 0)), "the flight is not the sum of its nests");
  note(scent > 2, "two grown daughters left " + scent + " scent");
  game.kin.scent = 100;
  note(G.buyKin("back") && G.buyKin("back"), "could not buy scent");
  note(near(game.kin.scent, 100 - 4 - 8), "scent spent wrongly: " + game.kin.scent);
  const had = game.prestige.royalJelly;
  const reward = G.flightReward();
  G.doFlight();
  note(near(game.prestige.royalJelly - had, reward), "jelly paid differs from the figure shown");
  note(near(game.kin.scent, 88 + scent), "scent paid differs from the figure shown");
  note(!SC.nests(game).length && !game.seat && A.population(game) === 0, "something survived the flight");
  note(game.kin.coming.length === 2 && !game.kin.homes.length, "the two daughters are not on their way");
}

console.log("=== THEY FIND THE NEXT NEST ===");
{
  play(3600, { hand: true, stop: () => SC.nests(game).length > 0 });
  note(A.population(game) >= K.KIN.backAt, "a daughter came back at " + A.population(game) + " ants");
  play(3600, { hand: true, stop: () => SC.nests(game).length > 1 });
  const back = SC.nests(game);
  note(back.length === 2 && !game.kin.coming.length, back.length + " daughters came back");
  for (const n of back) {
    const was = homes.find(h => h.area === n.seat.area);
    note(was && was.ring === n.seat.ring && JSON.stringify(was.traits) === JSON.stringify(n.traits), "a daughter came back changed");
  }
  play(600, { hand: true });
  note(back.every(n => A.population(n) > K.KIN.party), "a returned daughter does not grow");
}

console.log("=== NESTS SHARE THEIR GROUND, NEVER WITH THEMSELVES ===");
{
  const kindOf = a => H.areaById(a).kind;
  const mine = SC.nests(game).map(n => n.seat);
  const share = K.homeShare(game);
  let want = 0;
  for (const s of mine) if (kindOf(s.area) === kindOf(mine[0].area)) want += H.homeGround(s, kindOf(s.area)) * share;
  note(near(H.kinGround(game, kindOf(mine[0].area)), want, 1e-9), "the first nest's share is wrong");
  G.focusNest(0);
  const own = game.seat;
  note(K.sisterHomes(game).every(h => h.no !== own.no), "a nest shares her own ground with herself");
  note(H.kinGround(game, kindOf(own.area)) < want + 1e-9, "a daughter is paid for her own ground twice");
  G.focusNest(0);
  // the same home twice pays once
  const twin = Object.assign({}, game.kin.homes[0], { no: 99, ring: 1 });
  const before = K.sisterHomes(game).length;
  game.kin.homes.push(twin);
  note(K.sisterHomes(game).length === before, "two sisters on one kind of ground both paid");
  game.kin.homes.pop();
}

console.log("=== THE ROYAL TABLE ===");
{
  game.prestige.royalJelly = 100;
  const cap = A.populationCap(game), egg = A.eggPrice("forager", 100, game), hatch = A.hatchRate(game);
  note(T.tableCost(game) === 8 && G.feedTable("egg"), "could not feed the table");
  note(T.tableCost(game) === 10, "the price did not rise: " + T.tableCost(game));
  note(near(A.eggPrice("forager", 100, game) * 1.08, egg, egg * 1e-6), "an egg did not get cheaper");
  G.feedTable("room"); G.feedTable("pace");
  note(near(A.hatchRate(game) / hatch, 1.06, 1e-6), "the brood is not faster");
  note(A.populationCap(game) > cap, "the nest has no more room");
  note(near(game.prestige.royalJelly, 100 - 8 - 10 - 12), "jelly left: " + game.prestige.royalJelly);
  game.prestige.royalJelly = 1;
  note(!G.feedTable("egg") && T.tableLevels(game) === 3, "fed without the jelly");
  game.prestige.royalJelly = 100;
  const last = game.prestige.upgrades.pop();
  note(!G.feedTable("egg"), "fed before the lineage was complete");
  game.prestige.upgrades.push(last);
}

console.log("=== ENTERING A TRIAL ===");
{
  game.alates.ready = [];
  const jelly = game.prestige.royalJelly, flights = game.prestige.flightsTaken;
  const saved = JSON.stringify(game);
  note(!G.flightReady() && G.enterChallenge("drought"), "could not enter");
  note(game.prestige.royalJelly === jelly && game.prestige.flightsTaken === flights, "a colony that could not fly was paid");
  S.applySave(game, JSON.parse(saved), JSON.parse(saved)); A.touchBrood(); K.noteHomes(game);
  giveQueen();
  const reward = G.flightReward(), hatch = A.hatchRate(game);
  note(G.enterChallenge("drought"), "could not enter from a colony that can fly");
  note(near(game.prestige.royalJelly - jelly, reward) && game.prestige.flightsTaken === flights + 1, "entering did not count as the flight");
  note(game.food === 0 && A.population(game) === 0, "the trial did not start empty");
  note(T.tableMult(game, "pace") === 1 && T.tableLevels(game) === 3, "the table works in a trial, or was lost to it");
  note(hatch > 0 && game.kin.coming.length === 2, "the daughters are not waiting for the trial to end");
  note(game.kin.coming.length <= K.kinLevel(game, "back"), "more daughters follow than were bought");
  play(40 * 60, { hand: true });
  note(!SC.nests(game).length, "a daughter came into the trial");
  const after = game.prestige.royalJelly;
  G.abandonChallenge();
  note(game.prestige.royalJelly === after, "giving up was paid");
}

console.log("=== A NEW MATRILINE ===");
{
  play(30 * 60, { hand: true });
  giveQueen();
  game.prestige.royalJellyTotal = 200;
  const shown = M.haplotypeEarned(game, 1);
  const bare = M.haplotypeEarned(Object.assign({}, game, { prestige: Object.assign({}, game.prestige, { table: {} }) }), 1);
  note(near(shown / bare, 1.06, 0.01), "three levels on the table add " + (shown / bare));
  const scent = game.kin.scent, levels = JSON.stringify(game.kin.levels);
  const earned = G.doMatrilineReset("atta");
  console.log("  " + earned + " haplotype");
  note(near(earned, shown, 1e-9), "the matriline paid " + earned + ", shown " + shown);
  note(T.tableLevels(game) === 0 && T.tableCost(game) === 8, "the table was not cleared");
  note(game.kin.scent >= scent && JSON.stringify(game.kin.levels) === levels, "the matriline took the scent");
  // nobody lays for a nest nobody plays, so the daughters wait for Brood Instinct
  if (!game.kin.coming.length) game.kin.coming = [{ area: "loam", ring: 2, traits: [] }];
  play(90 * 60, { hand: true, stop: () => A.population(game) > 600 });
  note(!SC.nests(game).length, "a daughter came before the colony could lay by itself");
  game.prestige.upgrades.push("prestige_10");
  play(5, { hand: true });
  note(SC.nests(game).length === 1, "no daughter came once it could");
}

console.log("=== SAVES ===");
{
  game.prestige.table = { egg: 2 };
  const code = G.exportSave();
  const was = JSON.stringify([game.prestige.table, game.kin]);
  G.hardReset();
  note(game.kin.scent === 0 && !Object.keys(game.prestige.table).length, "erasing the colony kept something");
  note(G.importSave(code) && JSON.stringify([game.prestige.table, game.kin]) === was, "a save lost the table or the scent");
  for (const junk of [undefined, null, 5, "x", { scent: -3, total: NaN, levels: { back: 99, home: "a", nope: 4 }, coming: [null, { area: 3 }, { area: "loam", ring: 2 }], homes: 7 }]) {
    const old = JSON.parse(JSON.stringify(game));
    if (junk === undefined) { delete old.kin; delete old.prestige.table; } else { old.kin = junk; old.prestige.table = junk; }
    note(G.importSave(btoa(unescape(encodeURIComponent(JSON.stringify(old))))), "an old save did not load");
    const problems = [];
    play(30, { hand: true, problems });
    note(!problems.length && Number.isFinite(game.kin.scent) && T.tableLevels(game) === 0, "a broken save plays wrong: " + problems[0]);
    note(K.kinLevel(game, "back") <= 5, "more levels than there are");
  }
}

console.log("\n--- " + (bad.length ? bad.join("\n") : "every reset pays for what it ends") + " ---");
process.exit(bad.length ? 1 : 0);
