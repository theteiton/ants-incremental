// A trial played by itself.
//
// A new kind of ant climbs every ladder again, and so does a line that has
// entered a great trial. A level that has been cleared before does not have to be
// sat through again: the colony plays it alone, `autoMinutes` of it in about
// three seconds, by the same rules and with the same tick as by hand, in a
// colony of its own beside the one on the page (game.js openAside). If the goal
// is met in that time the level counts. If not, nothing is lost, and the card
// says how far it came.
//
// Teiton's ask, 2 January: "x minutes of trial plays auto while player waits few
// seconds". How many minutes, and what makes them grow, is in AUTO, so the ways
// he named can be held against each other.
import { closesUp, lifeShares, lives, setLifeOrder, usualOrder } from "./lives.js";
import { casteShares, setCasteShares } from "./ways.js";
import { game, canPlayAside, openAside, playAside, bankAside, tick, automationOn, buyUpgrade, carryOutSick,
  challengeCount, challengeMet, sendWatch, shedWings, startRally, rallyReady, stripReady, stripWing, watchSize } from "./game.js";
import { broodCapacity, foodPerSecond, maxMarches, nextLevelCost, population, populationCap, upgradeLevel, upgradeMaxed,
  upgradeUnlocked, UPGRADES } from "./ants.js";
import { blightShare, CHALLENGES, challengeById, challengeFailed,
  challengeTargetAmount, chainKinds, facing, levelsToRepeat, trialStage } from "./challenges.js";
import { ACHIEVEMENT_TRACKS, trackNext, trackTier } from "./achievements.js";
import { combatPower, monsterPower } from "./raids.js";
import { nextRegion } from "./homeground.js";
import { marchesOut, sendMarch } from "./hunt.js";
import { matrilineCount } from "./matriline.js";
import { tierOf } from "./tree.js";

// base           minutes played from the start
// perAchievement ...and for every tier of the achievement "Trials cleared"
// perTier        ...and for every tier of the ant she is now (off)
//                (the bonus on levels below the record is REPLAY in challenges.js, off)
export const AUTO = { base: 5, perAchievement: 1, perTier: 0, seconds: 3, step: 1 };

const track = () => ACHIEVEMENT_TRACKS.find(t => t.id === "trials");

// The first evolution opens it.
export function autoOpen(g) { return matrilineCount(g) > 0; }

export function autoMinutes(g) {
  const ant = g.matriline && g.matriline.species;
  return AUTO.base + AUTO.perAchievement * trackTier(g, track()) + AUTO.perTier * (ant ? tierOf(ant) : 0);
}
// how many levels cleared by hand bring the next minute
export function autoNext(g) { return trackNext(g, track()); }

// what can be played by itself right now, and how many levels that is
export function autoCan(g) {
  return autoOpen(g) ? CHALLENGES.filter(c => canPlayAside(c.id)) : [];
}
export function autoLevels(g) {
  return autoCan(g).reduce((n, c) => n + levelsToRepeat(g, c), 0);
}

// ------------------------------------------------------------- how it plays
//
// As a careful player would, with every automation on. Only what a trial is about
// is done on purpose. The simulated player the trials are measured with does the
// same (test/harness.mjs is the older one).
const FIGHTS = { soldier: 45 };
const SHARES = {
  siege: FIGHTS, k_pack: FIGHTS, k_root: { soldier: 40 }, k_lone: { soldier: 60, digger: 10, nurse: 5 },
  k_trail: { digger: 8, soldier: 14, nurse: 6 }
};

// the shares this colony goes by: its own, where it lives in its own way (lives.js)
const laysTo = () => lifeShares(game) ? casteShares(game) : game.settings.ratios;
function layTo(shares) {
  const all = Object.assign({}, laysTo(), shares);
  if (lifeShares(game)) setCasteShares(game, all); else game.settings.ratios = all;
}

export function autoBegin(id) {
  const p = game.prestige, s = game.settings;
  for (const u of ["autoShed", "prestige_9", "prestige_14", "prestige_10", "prestige_11"]) if (p.upgrades.indexOf(u) < 0) p.upgrades.push(u);
  for (const key of ["autoShed", "autoBuy", "autoBuild", "autoLay", "autoRatio", "territoryAuto"]) s[key] = true;
  s.buildOrder = "need";
  s.foodReserve = 0;
  s.wings = Object.assign({}, s.wings, { on: false });
  if (SHARES[id]) layTo(SHARES[id]);
  // a pack has no soldiers to raise more of, so it closes its ranks
  if (SHARES[id] && SHARES[id].soldier >= 40 && lives(game, "pack")) setLifeOrder(game, 2);
  if (SHARES[id] && SHARES[id].soldier >= 40 && lives(game, "unburied")) setLifeOrder(game, 2);
  if (id === "siege" && closesUp(game)) setLifeOrder(game, 2);
  if (id === "k_chain") layTo(chainShares(GATHER));
}

// Chains: a crowd that feeds itself first, then the same number of every kind.
const GATHER = { digger: 15, excavator: 3, nurse: 8, soldier: 3 };
function chainShares(shares) {
  const kinds = chainKinds(game), all = Object.fromEntries(Object.keys(game.settings.ratios).map(k => [k, 0]));
  return Object.assign(all, shares || Object.fromEntries(kinds.map(k => [k, Math.floor(96 / kinds.length)])));
}
export const chainsNow = () => population(game) >= CHAIN_FROM * challengeTargetAmount(game, challengeById("k_chain"));
const CHAIN_FROM = 2;

// once a second of the trial
export function autoPlay() {
  const ch = challengeById(game.challenge), now = facing(game, ch);
  if (!game.wingsShed) shedWings();
  if (stripReady()) stripWing();
  if (rallyReady()) startRally();
  if (!automationOn("autoBuy")) buyBest();
  if (now.kind === "blight" && blightShare(game) >= 0.12) carryOutSick();
  // the crowd burns itself out, so she stops laying while there are enough
  if (now.kind === "callow") game.settings.autoLay = population(game) + game.eggs.length < CROWD;
  // soldiers are raised before the siege of the three tests begins, not in it
  if (ch.stages) {
    const army = trialStage(game, ch) === 1 || trialStage(game, ch) === 0 && challengeCount() > challengeTargetAmount(game, ch) * 0.6;
    if ((laysTo().soldier === FIGHTS.soldier) !== army) layTo({ soldier: army ? FIGHTS.soldier : 8 });
    // those who take orders close their ranks for the siege, and only for it
    if (closesUp(game)) setLifeOrder(game, trialStage(game, ch) === 1 ? 2 : usualOrder(game));
    // and for the last test a pack lays every kind: soldiers alone are soon dearer than the nest can hold
    if (lives(game, "pack") && trialStage(game, ch) === 2) layTo({ digger: 25, excavator: 20, nurse: 20 });
  }
  if (now.kind === "chain" && laysTo().soldier === GATHER.soldier && laysTo().nurse === GATHER.nurse && chainsNow()) layTo(chainShares());
  if (now.kind === "watch" && watchSize() > 0 && population(game) > 40 && combatPower(game) < monsterPower(game) * 1.3) sendWatch();
  if (now.kind === "lone" && !marchesOut(game).length) {
    const next = nextRegion(game);
    if (next) sendMarch(game, next.index, next.share, maxMarches(game));
  }
}
export const CROWD = 40;

// Where the colony may hold only a few adaptations, the one that brings the most
// for its price.
function buyBest() {
  let best = null;
  const food = foodPerSecond(game), cap = populationCap(game), brood = broodCapacity(game);
  for (const line of UPGRADES) {
    if (upgradeMaxed(game, line) || !upgradeUnlocked(game, line)) continue;
    const cost = nextLevelCost(game, line);
    if (!cost || game.food < cost.food || game.protein < cost.protein) continue;
    const probe = Object.assign({}, game, { upgrades: Object.assign({}, game.upgrades, { [line.id]: upgradeLevel(game, line) + 1 }) });
    const gain = foodPerSecond(probe) - food + (populationCap(probe) - cap) * 0.5 + (broodCapacity(probe) - brood) * 20;
    const worth = gain / Math.max(1, cost.food + cost.protein * 1000);
    if (gain > 0 && (!best || worth > best.worth)) best = { id: line.id, worth };
  }
  if (best) buyUpgrade(best.id);
}

// --------------------------------------------------------------- the queue
//
// `job` is what is being played now. Everything a page shows comes from autoState.
let job = null, last = null;

export function autoState() { return job || last; }
export function autoRunning() { return !!job; }

// Plays these trials, each up to what the record knows of it, one level after the
// other. A trial that does not get through is left where it stands.
export function startAuto(ids) {
  if (job || !autoOpen(game)) return false;
  const queue = ids.filter(id => canPlayAside(id));
  if (!queue.length) return false;
  job = { queue, done: [], short: [], levels: queue.reduce((n, id) => n + levelsToRepeat(game, challengeById(id)), 0),
    minutes: autoMinutes(game), now: null };
  last = null;
  return next();
}

export function stopAuto() { if (job) finish(true); }

function finish(stopped) {
  last = { over: true, stopped: !!stopped, done: job.done, short: job.short, minutes: job.minutes };
  job = null;
  return false;
}
export function forgetAuto() { last = null; }

function next() {
  while (job.queue.length) {
    const id = job.queue[0];
    const aside = canPlayAside(id) && openAside(id, () => autoBegin(id));
    if (aside) {
      job.now = { id, level: aside.level + 1, aside, t: 0, count: 0, goal: 0 };
      return true;
    }
    job.queue.shift();
  }
  return finish();
}

// Plays on for at most `ms` milliseconds of work, and no further than `seconds`
// of waiting are worth, so a fast machine shows it happening as well. Returns
// whether there is more to do.
export function workAuto(ms, seconds) {
  if (!job) return false;
  // somebody started a trial, a flight or another line in the meantime
  if (!canPlayAside(job.now.id)) { job.short.push({ id: job.now.id, level: job.now.level, off: true }); return finish(); }
  const all = job.minutes * 60, now = job.now, until = performance.now() + ms;
  const to = Math.min(all, now.t + Math.max(AUTO.step, all / AUTO.seconds * seconds));
  const end = playAside(now.aside, () => {
    let over = "";
    while (!over) {
      autoPlay();
      tick(AUTO.step);
      now.t += AUTO.step;
      if (challengeMet()) over = "met";
      else if (challengeFailed(game)) over = "lost";
      else if (now.t >= all) over = "time";
      if (now.t >= to || performance.now() >= until) break;
    }
    const ch = challengeById(now.id);
    now.count = challengeCount();
    now.goal = challengeTargetAmount(game, ch);
    now.stage = trialStage(game, ch);
    return over;
  });
  if (!end) return true;
  if (end === "met" && bankAside(now.aside)) {
    job.done.push({ id: now.id, level: now.level, seconds: now.t });
    if (!(levelsToRepeat(game, challengeById(now.id)) > 0)) job.queue.shift();
  } else {
    job.short.push({ id: now.id, level: now.level, count: now.count, goal: now.goal, lost: end === "lost", stage: now.stage });
    job.queue.shift();
  }
  return next();
}
