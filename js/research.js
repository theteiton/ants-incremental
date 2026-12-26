// What the colony learns, one study at a time.
//
// A study is paid for in food when it begins and then takes time, and the time
// passes whether anyone is watching or not. What it buys is mostly the right to
// leave orders (plans.js): what a colony has learned to do on its own, it does
// while the player is away.
//
// What is learned belongs to the LINE. A nuptial flight and a trial keep it, a
// new matriline starts again from nothing. The strength a study adds is quiet
// inside a trial, like the lineage's; the orders are not.
//
// A study costs `cost` seconds of what the colony gathers with its entrance
// open, and never less than FLOOR food a second of it.
//
// A leaf: ants.js and dig.js read it, so it imports nothing.

const FLOOR = 20;
export const STUDY_GROUPS = [
  { id: "orders", name: "Orders" },
  { id: "door", name: "The entrance" },
  { id: "nest", name: "The nest" }
];

// one entry of `minutes` and of `cost` a level
export const STUDIES = [
  { id: "trails", group: "orders", name: "Trail marks", minutes: [5, 20, 45], cost: [60, 120, 240],
    text: "The colony follows a plan you leave.",
    gives: n => "the plan holds " + PLAN_ROOM[n].steps + " buildings or studies and the next " + PLAN_ROOM[n].ways + " forks" },
  { id: "rounds", group: "orders", name: "Going round", minutes: [40], cost: [240], depth: 20, after: ["trails", 2],
    text: "A plan that is through begins again: the forks from the top of the list, and one more level of whichever building on it is cheapest." },
  { id: "settlers", group: "orders", name: "House hunting", minutes: [15], cost: [90], depth: 20, after: ["trails", 1],
    text: "The plan can settle an abandoned nest: move in, or strip it." },
  { id: "below", group: "orders", name: "War below", minutes: [25], cost: [150], depth: 20, after: ["trails", 1], raids: true,
    text: "The plan can start a termite war and send the soldiers into a cavern." },
  { id: "tandem", group: "orders", name: "Tandem running", minutes: [10, 25, 60], cost: [90, 180, 360], after: ["trails", 1],
    text: "One ant leads another along the way until she knows it.", each: 0.1,
    gives: n => "studies take " + n * 10 + "% less time" },
  { id: "doors", group: "door", name: "Door ants", minutes: [10], cost: [90], raids: true,
    text: "Ants with heads like corks. The entrance closes by itself when a fight around the nest is lost, and opens again on your terms. While it is shut nobody guards the ground outside. Every colony from now on knows how to close it, from 1 m down." },
  { id: "rain", group: "door", name: "Rain sense", minutes: [15], cost: [90], river: true,
    text: "On a river bank the entrance closes by itself before the water comes and opens when it has gone." },
  { id: "stores", group: "door", name: "Stores by the door", minutes: [20, 45], cost: [120, 240], after: ["doors", 1],
    text: "Food is laid up inside while the way out is open.", each: 0.25,
    gives: n => "while the door ants hold the entrance shut, " + n * 25 + "% of what is gathered outside still comes in" },
  { id: "shifts", group: "nest", name: "Long shifts", minutes: [20, 40, 80], cost: [120, 240, 480], after: ["trails", 1],
    text: "The colony works longer while nobody is watching.", each: 2,
    gives: n => "+" + n * 2 + " hours of time away" },
  { id: "gardens", group: "nest", name: "Clean gardens", minutes: [20, 40, 80], cost: [120, 240, 480], garden: true,
    text: "Weeded beds bear more.", each: 0.003,
    gives: n => "every level of the fungus garden adds " + (n * 3 / 10) + " points more food" },
  { id: "brood", group: "nest", name: "Warm brood", minutes: [15, 25, 45, 75, 120], cost: [120, 180, 270, 400, 600],
    text: "Nurses move the brood to wherever the nest is warmest.", each: 0.03,
    gives: n => "eggs develop " + n * 3 + "% faster" },
  { id: "drill", group: "nest", name: "Drill", minutes: [15, 25, 45, 75, 120], cost: [120, 180, 270, 400, 600], raids: true,
    text: "The soldiers practise the alarm.", each: 0.04,
    gives: n => "fighting strength +" + n * 4 + "%" }
];

// what a plan holds at each level of Trail marks
export const PLAN_ROOM = [{ steps: 0, ways: 0 }, { steps: 3, ways: 2 }, { steps: 6, ways: 5 }, { steps: 10, ways: 8 }];

export function studyById(id) {
  return STUDIES.find(s => s.id === id) || null;
}

export function cleanResearch(data) {
  const out = { level: {}, now: null };
  if (!data || typeof data !== "object") return out;
  for (const s of STUDIES) {
    const n = data.level && data.level[s.id];
    if (Number.isInteger(n) && n > 0) out.level[s.id] = Math.min(s.minutes.length, n);
  }
  const now = data.now;
  const s = now && studyById(now.id);
  if (s && (out.level[s.id] || 0) < s.minutes.length && now.left >= 0 && now.total > 0) {
    out.now = { id: s.id, left: now.left, total: now.total };
  }
  return out;
}

export function studied(game, id) {
  const r = game && game.research;
  return (r && r.level && r.level[id]) || 0;
}

export function studyFull(game, study) {
  return studied(game, study.id) >= study.minutes.length;
}

export function currentStudy(game) {
  return (game.research && game.research.now) || null;
}

export function studySeconds(game, study) {
  const n = Math.min(studied(game, study.id), study.minutes.length - 1);
  return study.minutes[n] * 60 * (1 - studied(game, "tandem") * studyById("tandem").each);
}

// `rate` is what the colony gathers in a second (plans.js openFood)
export function studyCost(game, study, rate) {
  return study.cost[Math.min(studied(game, study.id), study.minutes.length - 1)] * Math.max(FLOOR, rate || 0);
}

export function beginStudy(game, study) {
  const total = studySeconds(game, study);
  game.research.now = { id: study.id, left: total, total };
}

// Returns the study that was finished, if one was.
export function studyTick(game, dt) {
  const now = currentStudy(game);
  if (!now) return null;
  now.left -= dt;
  if (now.left > 0) return null;
  game.research.level[now.id] = studied(game, now.id) + 1;
  game.research.now = null;
  return studyById(now.id);
}

// ------------------------------------------------------------ what it is worth

function strength(game, id) {
  return game.challenge ? 0 : studied(game, id) * studyById(id).each;
}

export function studyGarden(game) { return strength(game, "gardens"); }
export function studyHatch(game) { return 1 + strength(game, "brood"); }
export function studyCombat(game) { return 1 + strength(game, "drill"); }
// only for a door the ants shut themselves: one closed by hand is as it was
export function studyStores(game) {
  return game.plan && game.plan.shut ? studied(game, "stores") * studyById("stores").each : 0;
}
// time away is no strength, so a trial keeps it
export function studyAwayHours(game) { return studied(game, "shifts") * studyById("shifts").each; }
