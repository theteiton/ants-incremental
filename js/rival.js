// The neighbour: one named rival colony in the Territory that plays back.
//
// She has a name in the run's own tongue, one of the six species, a temper, and
// a size of her own. She lives in a region of her own out in the Territory, and
// stays in it, unseen and doing nothing, until the player has fought through to
// ground next to hers: that is when they meet, and no count of ants brings it
// nearer (Teiton's rule, 24 December). From then on she plays: she takes empty
// ground on her own clock, gathers a column against the player's ground where
// she can be seen coming, and answers what the player does. Robbed or pushed
// back, she comes sooner and more often.
//
// Two figures make her a peer rather than a number, and both lag. Her SIZE
// drifts towards a share of the player's own size, and the share is set by the
// ground she holds, so taking her ground starves her. Her ARMS drift towards
// what the player's army is worth beside an ordinary raid (to the ARMS_CURVE,
// so a better army still ends up ahead). A colony that grows or arms quickly
// has the length of that lag to use it.
//
// The rules Teiton set hold here too: while the entrance is closed she never
// attacks, though she goes on growing and taking empty ground.
//
// She lives in the save at hunt.world.territory.foe, and her sectors carry
// `foe` and `seat` on the kept cells, so she resets with the run, travels with
// the nest and needs no migration: a Territory without her gets her on the next
// tick. Every number in here is a first pick, not a settled one.

import { combatPower, monsterPower, huntRate, RAID_INTERVAL } from "./raids.js";
import { runPeakCount, population } from "./ants.js";
import { territory, neighbours, touchesHome, reachable, heldCount, offence, patrolDefence,
  sprayCut, remember, TERRITORY_BASE, TERRITORY_RING, PATROL_LOSS, PATROL_BREAK_LOSS } from "./territory.js";
import { trait } from "./traits.js";
import { SPECIES } from "./species.js";
import { winterFoeMult } from "./winter.js";
import { tallyWin } from "./score.js";
import { noteFight } from "./fights.js";
import { creatureName, seededRng } from "./names.js";

export const FOE = {
  shareBase: 0.55,      // of the player's own size, with no ground but her nest
  sharePerSector: 0.05, // and for each sector she holds beyond it
  growSeconds: 1200,    // how long her size takes to close two thirds of a gap
  armsCurve: 0.9,       // how much of the player's edge over a raid she matches
  armsFloor: 0.25,
  armsSeconds: 1500,    // and how long she takes to match it
  moveSeconds: 150,     // between taking one empty sector and the next
  movePerSector: 12,    // a wider frontier is slower, as it is for the player
  thin: 0.24,           // she stops where a new sector would be held thinner than this
  raidShare: 0.5,       // of her strength, in a column against the player
  massStep: 0.15,       // and more each time she looks at the Patrollers and turns back
  massMax: 7,
  massThin: 0.08,       // while what she gathers is missing from her ground
  raidWarning: 90,      // seconds a gathering column can be seen for
  holdShare: 0.5,       // of her strength, spread over the ground she holds
  holdFalloff: 0.85,    // and thinner for each step away from her nest
  seatShare: 0.8,       // what stands at the nest itself
  terrain: 0.5,         // what the bare ground counts for once she is dug into it
  robShare: 0.35,       // what guards her stores
  robSeconds: 600,      // between one robbery and the next
  robHunt: 240,         // what a robbery carries off, in seconds of hunting
  theft: 0.1,           // of the banked protein, when she is the one robbing,
  theftHunt: 120,       // and never more than this many seconds of hunting
  spentBeaten: 0.3,     // strength she is short of after a column is beaten
  spentPushed: 0.1,     // and after losing a sector or being robbed
  spentMax: 0.5,
  spentSeconds: 2000,   // to recover all of it
  homeRing: 4,          // how far out her region lies: the nest itself,
  homeSectors: 3,       // and the sectors round it that are hers from the start
  successorSeconds: 2700,
  arriveRetry: 900
};

// How she behaves. `move` and `raid` are clocks (lower is quicker), `thin` how
// far she stretches, `nerve` the odds she marches at (her column against the
// Patrollers), `floor` the grudge she never drops below, `needs` the grudge she
// has to hold before she marches at all.
export const TEMPERS = [
  { id: "fierce", name: "Fierce", move: 1.2, thin: 1, raid: 360, nerve: 0.75, hit: 1.15, hold: 1, floor: 20, needs: 0,
    note: "She marches on whoever stands next to her, provoked or not, and sometimes against the odds." },
  { id: "grasping", name: "Grasping", move: 0.65, thin: 0.75, raid: 540, nerve: 0.95, hit: 1, hold: 0.9, floor: 0, needs: 0,
    note: "She wants ground. She spreads fast and thin, and takes yours when it looks easy." },
  { id: "wary", name: "Wary", move: 1.2, thin: 1.1, raid: 420, nerve: 1.05, hit: 1, hold: 1.25, floor: 0, needs: 10,
    note: "She leaves alone whoever leaves her alone, and she does not forget being robbed or pushed." },
  { id: "thieving", name: "Thieving", move: 1, thin: 1, raid: 420, nerve: 0.85, hit: 1, hold: 1, floor: 5, needs: 0, steals: true,
    note: "She comes for the stores, not the ground: a column that gets through carries protein off." }
];

// What her species changes, by the same traits the six are played with.
export const FOE_SPECIES = {
  atta: { size: 1.25, hit: 0.85, hold: 1, note: "Her fungus feeds more ants than any other nest, and they fight worse." },
  solenopsis: { size: 1, hit: 1.2, hold: 1, mend: 2, note: "Many queens and a hard sting: her columns hit harder and her losses mend twice as fast." },
  camponotus: { size: 0.9, hit: 1, hold: 1.3, note: "She cuts her chambers from wood, so every sector she holds is harder to take." },
  eciton: { size: 1, hit: 1.1, hold: 0.85, raid: 0.7, moves: true,
    note: "She has no nest to lose. Drive her from her ground and she moves to the next; she falls when she has none left." },
  myrmecocystus: { size: 0.9, hit: 0.9, hold: 1, loot: 2, raid: 1.2, note: "Her stores hang from the ceiling. Robbing her pays twice." },
  polyergus: { size: 0.8, hit: 1.2, hold: 0.9, takes: 0.08, note: "She grows by what she takes: every column that gets through makes her larger." }
};

export const MOODS = [
  { at: 70, id: "war", name: "She is at war with you." },
  { at: 35, id: "angry", name: "She is angry." },
  { at: 10, id: "wary", name: "She remembers what you did." },
  { at: 0, id: "calm", name: "She bears you no grudge." }
];

export function foe(game) {
  const t = territory(game);
  return (t && t.foe) || null;
}

// standing on the map now, as against due to arrive
export function foeStands(game) {
  const f = foe(game);
  return !!f && f.state === "here";
}

export function foeTemper(f) { return TEMPERS.find(t => t.id === f.temper) || TEMPERS[0]; }
export function foeKind(f) { return FOE_SPECIES[f.species] || FOE_SPECIES.atta; }
export function foeSpeciesName(f) { return (SPECIES.find(s => s.id === f.species) || SPECIES[0]).name; }
export function foeMood(f) { return MOODS.find(m => (f.grudge || 0) >= m.at) || MOODS[MOODS.length - 1]; }

function ground(t) {
  const out = [];
  t.cells.forEach((c, i) => { if (c.foe) out.push(i); });
  return out;
}
export function foeGround(game) {
  const t = territory(game);
  return t ? ground(t) : [];
}
function seatOf(t) { return t.cells.findIndex(c => c.seat); }

// steps from her nest to every sector, over the map's own borders
function stepsFrom(t, from) {
  const steps = t.cells.map(() => Infinity);
  if (from < 0) return steps;
  steps[from] = 0;
  const queue = [from];
  while (queue.length) {
    const i = queue.shift();
    for (const j of neighbours(t.cells[i])) {
      if (t.cells[j] && steps[j] === Infinity) { steps[j] = steps[i] + 1; queue.push(j); }
    }
  }
  return steps;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const peakOf = game => Math.max(1, runPeakCount(game, "population"));
// The nest she measures herself against: what stands there now, but never less
// than half of what it has been, or losing ants on purpose would shrink her.
const sizeOf = game => Math.max(population(game), peakOf(game) / 2);

// ------------------------------------------------------------ what she is worth

export function foeShareTarget(game) {
  const f = foe(game);
  if (!f) return 0;
  return (FOE.shareBase + FOE.sharePerSector * Math.max(0, foeGround(game).length - 1)) * foeKind(f).size;
}

function armsTarget(game) {
  const raid = monsterPower(game, true);     // what Danger adds is hers on top
  const edge = raid > 0 ? combatPower(game) / raid : 1;
  return Math.max(FOE.armsFloor, Math.pow(Math.max(0, edge), FOE.armsCurve));
}

// Everything she has, in the same units as the colony's own army.
export function foeStrength(game) {
  const f = foe(game);
  if (!f || f.state !== "here") return 0;
  return monsterPower(game) * (f.ants / peakOf(game)) * f.arms * (1 - (f.spent || 0));
}

export function foeColumn(game) {
  const f = foe(game);
  return f ? foeStrength(game) * (FOE.raidShare + FOE.massStep * (f.mass || 0)) * foeTemper(f).hit * foeKind(f).hit : 0;
}

// what is left on her own ground while she gathers for a larger column
export function foeGuarding(f) {
  return 1 - FOE.massThin * (f.mass || 0);
}

// What a push into one of her sectors has to beat: the ground itself, and her
// share of ants on it. The more ground she holds the thinner each part is held.
export function foeHold(game, cell) {
  const f = foe(game);
  const t = territory(game);
  if (!f || !t) return 0;
  const land = monsterPower(game) * TERRITORY_BASE * Math.pow(TERRITORY_RING, cell.ring - 1) * FOE.terrain;
  const own = foeStrength(game) * foeGuarding(f) * foeTemper(f).hold * foeKind(f).hold;
  if (cell.seat) return land + own * FOE.seatShare;
  const steps = stepsFrom(t, seatOf(t))[t.cells.indexOf(cell)];
  const far = Number.isFinite(steps) ? Math.max(0, steps - 1) : 4;
  return land + own * FOE.holdShare * Math.pow(FOE.holdFalloff, far) / Math.sqrt(Math.max(1, ground(t).length));
}

// ---------------------------------------------------------------- her arrival

function rollFoe(game, serial) {
  const land = (game.hunt && game.hunt.land) || "land";
  const rng = seededRng(land + "|foe|" + serial);
  return {
    state: "due", serial, name: creatureName(land, "foe" + serial, null, false),
    species: SPECIES[Math.floor(rng() * SPECIES.length)].id,
    temper: TEMPERS[Math.floor(rng() * TEMPERS.length)].id,
    size: 0.7 + rng() * 0.25, match: 0.85 + rng() * 0.25,
    ants: 0, arms: 1, grudge: 0, spent: 0, mass: 0, robWait: 0, timer: 0, stance: "leave", won: 0, lost: 0
  };
}

// the player has reached her: they hold ground next to hers
export function foeMet(game) {
  const f = foe(game);
  return !!f && f.state === "here" && f.met === true;
}

// Where she settles: as near ring homeRing as there is room, away from ground
// the player already stands next to, and on a rival nest if one is there (she
// is that nest, and keeps its species).
function pickSeat(game, f) {
  const t = territory(game);
  const free = t.cells.map((c, i) => i).filter(i => !t.cells[i].held && !touchesHome(t.cells[i]));
  if (!free.length) return -1;
  const rng = seededRng(((game.hunt && game.hunt.land) || "") + "|seat|" + f.serial);
  const apart = i => !neighbours(t.cells[i]).some(j => t.cells[j] && t.cells[j].held);
  const cost = i => Math.abs(t.cells[i].ring - FOE.homeRing) * 2 + (apart(i) ? 0 : 5) + (t.cells[i].rival ? 0 : 1);
  const least = Math.min(...free.map(cost));
  const best = free.filter(i => cost(i) === least);
  return best[Math.floor(rng() * best.length)];
}

function settle(game, f, index) {
  const t = territory(game);
  const cell = t.cells[index];
  if (cell.rival) {
    const kind = SPECIES.find(s => s.name === cell.rival);
    if (kind) f.species = kind.id;
    cell.rival = null;
  }
  cell.held = false;
  cell.foe = true;
  cell.seat = true;
  f.state = "here";
  f.ants = Math.round(sizeOf(game) * f.size * foeKind(f).size);
  f.arms = armsTarget(game) * f.match;
  f.grudge = foeTemper(f).floor;
  f.timer = moveWait(game, f);
  f.raidTimer = raidWait(game, f);
  f.plan = null;
  // the ground round the nest, the far side of it first; never ground the
  // colony can walk to from its own doorstep
  const round = neighbours(cell).filter(j => t.cells[j] && !t.cells[j].held && !touchesHome(t.cells[j]))
    .sort((a, b) => t.cells[b].ring - t.cells[a].ring || a - b).slice(0, FOE.homeSectors - 1);
  for (const j of round) {
    t.cells[j].foe = true;
    t.cells[j].rival = null;
  }
  f.met = false;
}

// A later queen has to land somewhere. Where the colony holds everything, she
// comes over the rim and fights for a sector of it.
function arrive(game, f) {
  const t = territory(game);
  const seat = pickSeat(game, f);
  if (seat >= 0) { settle(game, f, seat); return null; }     // nobody sees it
  const rim = t.cells.map((c, i) => i).filter(i => t.cells[i].held)
    .reduce((a, b) => a < 0 || t.cells[b].ring > t.cells[a].ring ? b : a, -1);
  if (rim < 0) { f.timer = FOE.arriveRetry; return null; }
  const power = monsterPower(game) * f.size * armsTarget(game) * f.match * FOE.raidShare;
  const defence = patrolDefence(game);
  const won = defence >= power && defence > 0;
  const dead = patrolToll(game, power, defence, won);
  if (won) { f.timer = FOE.arriveRetry; tallyWin(game, power); }
  else settle(game, f, rim);
  noteFight(game, { k: "rival", won, p: power, d: defence, name: f.name, dead });
  return { kind: "foe-rim", foe: f.name, won, cell: rim, power, defence, dead };
}

// ------------------------------------------------------------------ her clocks

function moveWait(game, f) {
  return (FOE.moveSeconds + FOE.movePerSector * foeGround(game).length) * foeTemper(f).move;
}
function raidWait(game, f) {
  return foeTemper(f).raid * (foeKind(f).raid || 1) / (1 + (f.grudge || 0) / 60) / (1 - trait(game, "fences"));
}

// She plays by the ground: the nearest empty sector she can still hold.
function takeEmpty(game, f) {
  const t = territory(game);
  const steps = stepsFrom(t, seatOf(t));
  const mine = ground(t);
  let best = -1, bestAt = Infinity;
  for (const i of mine) {
    for (const j of neighbours(t.cells[i])) {
      const c = t.cells[j];
      if (!c || c.held || c.foe) continue;
      // another nest is worth a step more; ring 1 is the player's doorstep and
      // the last place she goes
      const at = steps[j] + (c.rival ? 1 : 0) + (touchesHome(c) ? 2 : 0) + j / 100;
      if (at < bestAt) { best = j; bestAt = at; }
    }
  }
  if (best < 0) return null;
  const thin = Math.pow(FOE.holdFalloff, Math.max(0, bestAt - 1)) / Math.sqrt(mine.length + 1);
  if (thin < FOE.thin * foeTemper(f).thin) return null;
  const c = t.cells[best];
  c.foe = true;
  if (c.rival) { c.rival = null; f.ants = Math.round(f.ants * 1.05); }
  return best;
}

// The player's sectors she stands next to.
function bordering(t) {
  return t.cells.map((c, i) => i).filter(i => t.cells[i].held &&
    neighbours(t.cells[i]).some(j => t.cells[j] && t.cells[j].foe));
}

// She has looked at the Patrollers and decided. Her eye is out by up to a
// tenth either way, so a near thing can go wrong for her.
function planRaid(game, f, roll) {
  const temper = foeTemper(f);
  if ((f.grudge || 0) < temper.needs) { f.mass = 0; return null; }
  const t = territory(game);
  const reach = bordering(t);
  if (!reach.length) return null;
  // the stores are in the nest, and nothing finds a nest that has gone to ground
  if (temper.steals && (game.hiding || !(game.protein > 0))) return null;
  const seen = patrolDefence(game) * (0.9 + roll * 0.2);
  if (foeColumn(game) < seen * temper.nerve) {
    // too well watched: she waits and gathers more, off her own ground
    f.mass = Math.min(FOE.massMax, (f.mass || 0) + 1);
    return null;
  }
  // where her own ground stands thickest around it
  let best = reach[0], most = -1;
  for (const i of reach) {
    const around = neighbours(t.cells[i]).filter(j => t.cells[j] && t.cells[j].foe).length + t.cells[i].ring / 10;
    if (around > most) { most = around; best = i; }
  }
  return { cell: best };
}

function patrolToll(game, power, defence, won) {
  const patrollers = game.ants.patroller || 0;
  const share = won ? PATROL_LOSS * Math.pow(Math.min(1, defence > 0 ? power / defence : 1), 3)
    : PATROL_BREAK_LOSS * (power > 0 ? Math.min(1, (power - defence) / power) : 1);
  const lost = Math.min(patrollers, Math.floor(patrollers * share));
  if (lost > 0) game.ants.patroller = patrollers - lost;
  return lost > 0 ? { patroller: lost } : {};
}

// what `seconds` of hunting are worth now, whether or not the soldiers happen
// to be called in for a raid this minute
function huntWorth(game, seconds) {
  return huntRate(Object.assign({}, game, { raidTimer: RAID_INTERVAL })) * seconds;
}

// The column arrives. The ground it falls on is held by the Patrollers, as it
// is against any neighbour, and no worker is ever in it.
export function foeRaid(game) {
  const f = foe(game);
  const t = territory(game);
  if (!f || !f.plan) return null;
  const index = f.plan.cell;
  const cell = t.cells[index];
  f.plan = null;
  if (!cell || !cell.held) return null;       // lost or given up while she gathered
  const power = foeColumn(game);
  const defence = patrolDefence(game);
  const won = defence >= power && defence > 0;
  const dead = patrolToll(game, power, defence, won);
  const event = { kind: "foe-raid", foe: f.name, won, cell: index, power, defence, dead };
  noteFight(game, { k: "rival", won, p: power, d: defence, name: f.name, dead });
  f.mass = 0;
  if (won) {
    tallyWin(game, power);
    f.lost++;
    f.spent = Math.min(FOE.spentMax, (f.spent || 0) + FOE.spentBeaten);
    f.ants = Math.round(f.ants * 0.95);
  } else {
    f.won++;
    if (foeKind(f).takes) f.ants = Math.round(f.ants * (1 + foeKind(f).takes));
    if (foeTemper(f).steals) {
      event.stolen = Math.min(game.protein, Math.max(0, Math.min(game.protein * FOE.theft, huntWorth(game, FOE.theftHunt))));
      game.protein -= event.stolen;
    } else {
      cell.held = false;
      cell.lost = true;     // the next push may take it back, pressed or not
      cell.foe = true;
    }
    // she has had what she came for
    f.grudge = Math.max(foeTemper(f).floor, f.grudge - 15);
  }
  remember(t, event);
  return event;
}

// ------------------------------------------------------------- what the player does

export function stance(game) {
  const f = foe(game);
  return f && f.stance === "press" ? "press" : "leave";
}
export function setStance(game, to) {
  const f = foe(game);
  if (f) f.stance = to === "press" ? "press" : "leave";
  return stance(game);
}

function provoke(game, f, by) { f.grudge = clamp((f.grudge || 0) + by * (1 - trait(game, "fences")), foeTemper(f).floor, 100); }

// Called by a push that has just taken one of her sectors (territory.js).
export function foeLostGround(game, index) {
  const f = foe(game);
  const t = territory(game);
  const cell = t.cells[index];
  const seat = !!cell.seat;
  delete cell.foe;
  delete cell.seat;
  if (!f || f.state !== "here") return { fell: false };
  provoke(game, f, 20);
  f.spent = Math.min(FOE.spentMax, (f.spent || 0) + FOE.spentPushed);
  f.ants = Math.round(f.ants * (seat ? 0.8 : 0.96));
  const left = ground(t);
  if (seat && foeKind(f).moves && left.length) {
    // the army ants pick the bivouac up and carry it to the ground furthest off
    const steps = stepsFrom(t, index);
    t.cells[left.reduce((a, b) => steps[b] > steps[a] ? b : a)].seat = true;
    return { fell: false, moved: true };
  }
  if (!seat && left.length) return { fell: false };
  // her nest is gone: what she held is empty ground again, and after a while
  // another queen finds it
  for (const i of left) { delete t.cells[i].foe; delete t.cells[i].seat; }
  t.fallen = { name: f.name, species: f.species, count: ((t.fallen && t.fallen.count) || 0) + 1 };
  const next = rollFoe(game, f.serial + 1);
  next.timer = FOE.successorSeconds;
  next.stance = f.stance;
  next.news = [["fell", f.name]];
  t.foe = next;
  return { fell: true };
}

export function robPower(game) {
  return foeStrength(game) * FOE.robShare * foeGuarding(foe(game)) * foeTemper(foe(game)).hold * (1 - sprayCut(game)) *
    winterFoeMult(game);
}
export function robLoot(game) {
  return huntWorth(game, FOE.robHunt) * (foeKind(foe(game)).loot || 1);
}
// "" when a robbery can go now, otherwise why it cannot
export function robBlock(game, closed) {
  const f = foe(game);
  if (!foeStands(game)) return "nobody";
  if (closed) return "closed";
  if (!foeGround(game).some(i => reachable(game, i))) return "far";
  if (f.robWait > 0) return "wait";
  if (!(offence(game) >= robPower(game))) return "weak";
  return "";
}
export function rob(game, closed) {
  if (robBlock(game, closed)) return null;
  const f = foe(game);
  const t = territory(game);
  const event = { kind: "foe-robbed", foe: f.name, won: true, cell: foeGround(game).find(i => reachable(game, i)),
    power: robPower(game), strength: offence(game), dead: {}, loot: robLoot(game) };
  game.protein += event.loot;
  game.stats.proteinEarned += event.loot;
  f.robWait = FOE.robSeconds;
  f.spent = Math.min(FOE.spentMax, (f.spent || 0) + FOE.spentPushed);
  provoke(game, f, 25);
  remember(t, event);
  return event;
}

// -------------------------------------------------------------------- the clock

// One step of her life. Like the Territory's own clocks each fires at most once
// a call, so a long step away cannot run a war nobody saw. Returns the moments
// worth remembering in the chronicle, as [what, name].
export function rivalTick(game, dt, closed, roll) {
  const t = territory(game);
  if (!t || !Array.isArray(t.cells) || !t.cells.length) return [];
  const news = [];
  if (!t.foe) t.foe = rollFoe(game, 0);
  const f = t.foe;
  if (f.news) { news.push(...f.news); delete f.news; }
  f.timer -= dt;
  if (f.state !== "here") {
    // nothing comes over the rim at a nest that has shut itself in
    if (f.timer <= 0 && !(closed && pickSeat(game, f) < 0)) {
      const event = arrive(game, f);
      if (event) remember(t, event);
    }
    if (f.state !== "here") return news;
  }
  // a save from before she had a region: whoever has fought her has met her
  if (f.met === undefined) f.met = f.won + f.lost + f.serial > 0;
  if (!f.met && bordering(t).length) {
    // reached. She has a full wait before her first column, like any other
    f.met = true;
    f.timer = moveWait(game, f);
    f.raidTimer = raidWait(game, f);
    remember(t, { kind: "foe-came", foe: f.name, won: true, cell: seatOf(t) });
    news.push([f.serial ? "next" : "met", f.name]);
  }
  // she grows into the ground she has, and arms against the army she faces
  const want = sizeOf(game) * foeShareTarget(game);
  f.ants = Math.max(1, f.ants + (want - f.ants) * (1 - Math.exp(-dt / FOE.growSeconds)));
  f.arms += (armsTarget(game) * f.match - f.arms) * (1 - Math.exp(-dt / FOE.armsSeconds));
  f.spent = Math.max(0, (f.spent || 0) - dt * (foeKind(f).mend || 1) * FOE.spentMax / FOE.spentSeconds);
  f.robWait = Math.max(0, (f.robWait || 0) - dt);
  // a grudge fades by a point a minute, half as fast again for a colony that
  // has decided to leave her alone; robbing her at every chance outruns either
  f.grudge = Math.max(foeTemper(f).floor, (f.grudge || 0) - dt / 60 * (f.stance === "leave" ? 1.5 : 1));
  if (!f.met) return news;     // she stays where she lives
  if (f.timer <= 0) {
    f.timer = moveWait(game, f);
    takeEmpty(game, f);
  }
  if (closed) {
    // she cannot find a nest that is shut: a gathered column goes home
    f.plan = null;
    f.raidTimer = Math.max(f.raidTimer, FOE.raidWarning * 2);
    return news;
  }
  f.raidTimer -= dt;
  if (f.plan) {
    if (f.raidTimer <= 0) {
      foeRaid(game);
      f.raidTimer = raidWait(game, f);
      if (!heldCount(game) && !foeTemper(f).steals) news.push(["swept", f.name]);
    }
  } else if (f.raidTimer <= FOE.raidWarning) {
    f.plan = planRaid(game, f, roll === undefined ? Math.random() : roll);
    // seen gathering for the whole warning, or she looks again later
    f.raidTimer = f.plan ? FOE.raidWarning : raidWait(game, f) / 2 + FOE.raidWarning;
  }
  return news;
}

// ------------------------------------------------------------------- her words

export function rivalStory(what, name) {
  if (what === "met") return "The colony's ground has reached another's. The scouts have a name for it: " + name + ".";
  if (what === "next") return "The colony's ground has reached a new queen's. It calls her nest " + name + ".";
  if (what === "fell") return "The nest of " + name + " fell, and its ground stands empty.";
  if (what === "swept") return name + " drove the colony off the last of its ground in the Territory.";
  return String(name || "");
}
