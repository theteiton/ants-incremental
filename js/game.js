import { boost } from "./boosts.js";
import { nomadic } from "./matriline.js";
import { HALLS, HALL_IDS, hallBuilt, hallOpen, partLevel, partTop } from "./halls.js";
import { gardenBeds, settleRooms, tended as bedsTended } from "./humid.js";
import { ROOM_KINDS, byInstalments, aphidPlaces, miningDiggers, miningWorkers, buildHall, hallPrice } from "./dig.js";
import {
  CASTES,
  EGG_TIME,
  eggCost,
  emergingCaste,
  broodCapacity,
  broodCount,
  touchBrood,
  foundingGeneration,
  foodCap,
  offlineCapSeconds,
  gardenBringing,
  gardenCapacity,
  upgradeCurrency,
  affordableBatch,
  eggBatchCost,
  RESERVE_EGG_COST,
  upgradeLevel,
  upgradeMaxed,
  upgradeMaxLevel,
  levelsOwned,
  nextLevelCost,
  eggPrice,
  casteStock,
  NANITIC_HATCH_SPEED,
  naniticLifespan,
  SOLDIER_RANKS,
  RANK_IDS,
  FIGHTER_IDS,
  specialistOf,
  soldierCount,
  RALLY_COOLDOWN,
  RALLY_DURATION,
  foodPerSecond,
  hatchRate,
  wingYield,
  WING_COUNT,
  WING_STRIP_TIME,
  isUnlocked,
  layableCastes,
  population,
  populationCap,
  UPGRADES,
  upgradeBranch,
  upgradeOwned,
  upgradeUnlocked, spawnRate,
  maxMarches, plainCaste, eggPricer, LARVA_FROM, LARVA_TO, runPeakCount} from "./ants.js";
import {
  foodPerProtein,
  EGG_PROTEIN_COST,
  FED_EGG_SPEED,
  RAID_INTERVAL,
  raidInterval, attackerPower, homeDefence,
  raidCountdown as countdownFor,
  raidImminent as imminentFor,
  raidsUnlocked,
  inHiding,
  nestFound,
  raidsHalted,
  clearLossStreak,
  combatPower,
  exchangeReady,
  proteinSaleValue,
  proteinPurchaseCost,
  huntRate,
  resolveRaid as resolveRaidFor,
  setAway
} from "./raids.js";
import { achievementLevelFor, levelPoints as levelPointsFor, totalTiers, totalXp,
  xpForLevel } from "./achievements.js";
import {
  activeChallenge,
  challengeActive,
  challengeById,
  challengeMastered,
  challengeAvailable,
  challengesUnlocked,
  bestTrialLevel,
  CHALLENGES,
  challengeFailed,
  challengeTarget,
  challengeTargetMet,
  touchTrials,
  challengeProgress,
  sterileActive,
  callowActive,
  blightCure,
  blightShare,
  trialTick,
  BLIGHT_SEED,
  unfedLarvaSpeed,
  masteryLosses,
  askNow, chainKinds, challengeLevel, greatLevel, kindOn, levelsToRepeat, levelsLeft, openTrialLevels, trialState,
} from "./challenges.js";
import { announce, forgetColonyMoments, momentsTick } from "./moments.js";
import {
  GENERIC, SPECIES, currentSpecies, checkSpeciesFinished,
  matrilineReady, matrilineJellyNeeded, matrilineVisible, matrilineCount, speciesFlightGate,
  haplotypeEarned, haplotype, jellyBanked, jellyKept, inheritedPrestige,
  matrilineUpgradeById, matrilineUpgradeOwned, LINEAGE_COST,
  speciesProteinCostMult, passiveFeedFree, dulosis, gardenActive,
  speciesOverflowsToProtein,
  finishedSpecies} from "./matriline.js";
import { devScale } from "./dev.js";
import { INSTINCTS, instinctById, instinctOwned, instinctPoints, instinctKeptFood
} from "./instincts.js";
import { discoverLibrary } from "./library.js";
import {
  automationUnlocked,
  PRESTIGE_UNLOCK,
  PRESTIGE_UPGRADES,
  prestigeStartingReserves,
  prestigeUpgradeOwned
} from "./prestige.js";
import {
  applySave,
  claimSave,
  clearSaves,
  decodeSave,
  encodeSave,
  holdsSave,
  readSave,
  SAVE_VERSION,
  stashSave,
  writeSave
} from "./save.js";

export { claimSave, holdsSave, SAVE_KEY, SAVE_VERSION, LEGACY_SAVE_KEYS, LOCK_KEY } from "./save.js";
export { GENERIC, SPECIES, SPECIES_TARGET, currentSpecies, playingSpecies, speciesById,
  speciesName, speciesFinished, speciesPoints, speciesComplete, speciesTrialLevels,
  speciesFlights, speciesFlightPoints, speciesBranch, speciesBranchOwned,
  MATRILINE_UPGRADES, matrilineUpgradeById, matrilineUpgradeOwned, matrilineUpgradesIn,
  matrilineReady, matrilineVisible, matrilineCount, matrilineJellyNeeded,
  matrilineFlights, matrilineTrialLevels, haplotype, haplotypeEarned, jellyBanked,
  lineageComplete, passiveScale, gardenActive, LINEAGE_COST,
  passiveCombat, passiveProtein, passiveHunt, passiveSalvage, passiveFeedFree,
  passiveOfflineHours, dulosis, nomadic } from "./matriline.js";
export { GENERIC_NAME } from "./species.js";
// a real import, not a re-export: speciesRatios is USED below, and a re-export
// creates no local binding
import { speciesRatios } from "./species.js";
import { anAnt, capital } from "./words.js";
import { broodStage, broodFedShare, LARVA_SPAN, BROOD_STAGES,
} from "./ants.js";
import { BUILD_EXP, TRAITS, hatchMutant, mutantName, mutantTick, isHero, rankUp as raiseRank, rankUpAll, takeMutants, teach,
  touchMutants } from "./mutants.js";
import { monsterById } from "./bestiary.js";
import { aphidFood, digMining, digTick, entranceClosed, researchClose as research, setEntrance as entrance,
  buildRoom as build, moveRoom as move, grantRoomsForSave, queenEggs, useQueenEggs, diggers,
  minePlaces, builderMult, roomOpen, digBarred, digUnlocked, roomCost, places, ROOMS } from "./dig.js";
import { grown, needsSpace } from "./buildings.js";
import { oldNest } from "./oldnest.js";
import * as forks from "./forks.js";
import { buildOrder, buildTick, releaseBuildStore, ORDERS as BUILD_ORDERS } from "./builders.js";
import * as plans from "./plans.js";
import { cleanPlan } from "./plans.js";
import { cleanResearch } from "./research.js";
import { rootFood } from "./forks.js";
import { answerEvent as answer, eventTick, eventTold } from "./events.js";
import { INHERIT_WIDTH, traitById, nestTraits, earnedTraits, nests as nestList,
  nestCount, networkAge, buddableCells, lineAnts,
  firstSeat, daughterSeat, nextSeatNumber, settleSeat, restSeat, openSeat, seatOldNests }
  from "./supercolony.js";
import { SISTERS, kindOf, noteLine, noteSisters, orderOf, orderOpen, cleanSister, daughterPlaces, daughtersLeft, sisterKinds, tierReached } from "./sisters.js";
import { initHunt, huntTick, huntUnlocked, marchTick, circleWhole, circlesTaken, groundWon, heldCells,
  SPAWN_SECONDS, ADVANCE_SECONDS, setGarrison, garrisonAvailable, marchesOut,
  seedBoard, canOccupy,
  garrisonedGuards, clampGarrisons, marchShare } from "./hunt.js";
import { openLevels } from "./worldmap.js";
import { WINTER, blankWinter, colonySleeps, daughterWinter, isWinter, winterStory, storeRate, thawSeconds, winterGround, winterSurfaceMult, winterTick } from "./winter.js";
import { cleanLanding, habitatOf, LAND_WORDS, landAt, landTick, landingOffers as offersFor, landSpawnMult, landSurfaceMult,
  meltWater, nestFlooded, outOfRock, onLand, HILLS_KEEP, spacesFree, steadyLand } from "./landing.js";
import { territoryTick, territoryOpen, territory, heldCount as sectorsHeld } from "./territory.js";
import { couldHold, homeGroundTick, settleColumn } from "./homeground.js";
import { rivalTick, rivalStory } from "./rival.js";
import { alatesTick, beginLast, cleanAlates, endLast, extraQueens, lastBroodOn, lastRoom, flightPlaces, foundingQueens, foundTogether, queensAt, queensReady, queensGrowing,
  queenRoom, raiseQueens as raise, settleFounders } from "./alates.js";
import { CROP_KEPT, rallyStretch, trait, traitDeep } from "./traits.js";
import { antById, choicesOf, pathAfter, traitsOfPath, wayTo } from "./tree.js";
import { EVOLVE_HAPLOTYPE, FLIGHT_COUNTS, sizeNeeded, sizeReached } from "./matriline.js";
import { KIN, buyKin as buyScent, cleanKin, crossingReady, endKin, kinParty, noteHomes } from "./kin.js";
import { blankKinds, feedTable as feed, jellyInHand } from "./royaltable.js";
import { blankWings, buyWings as purchaseWings, cleanWings, wingsHeld, wingsNext, wingsOwned, wingsPlace, WINGS } from "./autoflight.js";
import { roomHow, LIFE, beginLife, lacksCaste, lifeTick, lifeWay, lives, mainCaste, setLifeOrder } from "./lives.js";
import { beginWay, casteShares, cleanWay, herdsWatched, wayBarred, waysOpen, waysTick } from "./ways.js";
import { beginDanger, blankDanger, dangerLevel, dangerOpen, dangerReach, daughterDanger, keepDangerOpen, openByFlight, stepDown } from "./danger.js";
import { blankTally, recordFlight, setAside, sheet, steadyRate, tallyTick } from "./score.js";
import { keptIds } from "./keepers.js";
import { FIRST, first, instinctsOpen, waitsFirst } from "./firsthour.js";
// real imports, not re-exports: these are USED in tick() below
import { monsterPower, raidsUnlocked as raidsOpen } from "./raids.js";
import { awardTrophy, trophyCount } from "./trophies.js";
export { INSTINCTS, instinctById, instinctOwned, instinctPoints, instinctsSpent, affordableInstincts,
  instinctBaseCap, instinctBrood, instinctCombat, instinctProtein, instinctHatch,
  instinctOfflineHours, instinctKeptFood } from "./instincts.js";
export { speciesTrialLevel } from "./challenges.js";
export { challengeTarget, challengeTargetAmount, targetKind, challengeProgress, TARGET_KINDS,
  challengeFailed, challengeFailKind, FAIL_KINDS,
  callowActive, callowCrowding, masteryNanitic,
  CALLOW_CROWDING, CALLOW_SCALE,
  BARREN_SCALE, SEALED_SCALE, STERILE_ALLOWANCE,
  barrenActive, sealedActive, sterileActive,
  masteryBrood, masteryCap, masteryUpgradeStrength, masteryUpgradeLevels } from "./challenges.js";
export { CHALLENGES, CHALLENGE_MAX_LEVEL, CHALLENGE_REWARD_STEP,
  TRIAL_GIVES_UP, TRIAL_KEEPS, bestTrialLevel, challengeMastered, masteryFood, masteryOf,
  masterySoldier, siegeActive, siegeThreatScale, siegeThreatScaleAt,
  SIEGE_UNLOCK, SIEGE_INTERVAL, SIEGE_REFERENCE, SIEGE_BASE, SIEGE_LOSS_CAP,
  trialLevelsEver, trialsWithMastery,
  activeChallenge, challengeActive, challengeById, challengeDebuff, challengeDebuffAt,
  challengeLevel, challengeLevelsTotal, challengeReward,
  challengesUnlocked } from "./challenges.js";
export { PRESTIGE_UPGRADES, PRESTIGE_UNLOCK, AUTOMATIONS, prestigeUpgradeOwned, automationUnlocked } from "./prestige.js";

export const QUEEN_RESERVES = 100;
// How far back the bottleneck readout looks. A single frame's answer flickers
// between full and not-full every time an egg hatches; a minute of it is what
// the player actually experiences.
export const BOTTLENECK_WINDOW = 60;

// what the last return from being away was worth, for the summary line
export let lastAway = null;

export function save() {
  // half a night is no colony to keep: the save still says when the player left
  if (awayJob || inAside) return false;
  return writeSave(game);
}



function blankGame() {
  return {
    version: SAVE_VERSION,
    wingsShed: false,
    reserves: 0,
    food: 0,
    eggs: [],
    // the ground around the nest, and what has been kept from it
    hunt: { cells: null, tier: 0, open: false, march: null, spawnTimer: 0, advanceTimer: 0 },
    // the shaft under the nest, and what has come out of it this run (dig.js)
    dig: { depth: 0, work: 0, fungus: 0, spring: 0, chambers: 0, chamberCount: 0,
      relics: [], blocked: 0, log: [], finds: 0, research: false, closed: false,
      gallery: 0, brood: 0, lv: 1 },
    // where she came down, and what that land is doing (landing.js)
    landing: cleanLanding(null),
    // the season on the surface, and what is put by for the winter (winter.js)
    winter: blankWinter(),
    // what waits at the entrance, and what an answer left running (events.js)
    events: null,
    // ants raised and raids won since the matriline this nest stood through
    // (supercolony.js lineAnts); null for a colony founded in its own line
    since: null,
    // the winged queens raised for the next flight (alates.js)
    alates: cleanAlates(null),
    // what the colony score is counted from (score.js)
    tally: blankTally(),
    // how it lives and how hard it has it, both picked at the landing (ways.js, danger.js)
    way: null,
    // how it lives, by the ant who founded it (lives.js); null is the life of Common ants
    life: null,
    kills: 0,
    danger: blankDanger(),
    // the orders the player left for this nest (plans.js), and what the line has learned (research.js)
    plan: cleanPlan(null),
    research: cleanResearch(null),
    trophies: {},
    trophyKills: {},
    ants: { nanitic: 0, forager: 0, mutant: 0, herder: 0, gardener: 0, excavator: 0, digger: 0, nurse: 0, soldier: 0, scout: 0,
      major: 0, supermajor: 0, guard: 0, patroller: 0, raider: 0, sprayer: 0 },
    mutants: [],
    mutantWait: {},
    protein: 0,
    raidTimer: RAID_INTERVAL,
    raidsWon: 0,
    raidsLost: 0,
    lossStreak: 0,
    // eggs are cheaper until the nest has this many ants again (Small Sisters, traits.js)
    refill: 0,
    lastRaid: null,
    // the last fights of this nest, newest first (fights.js)
    fights: [],
    monster: null,
    monsterName: null,
    emerged: 0,
    nextCaste: "forager",
    upgrades: {},
    achievements: [],
    achievementPoints: 0,
    achievementXp: 0,
    achievementLevel: 0,
    // A level, once reached, is never taken back. Tiers pay food and hatch
    // bonuses, so a change to the ladders or to the XP curve must never cost a
    // live colony what it had already earned -- this is the guarantee, and it
    // makes any future reshaping safe by construction.
    peakAchievementLevel: 0,
    peakPopulation: 0,
    peakCastes: {},
    peakStrength: 0,
    naniticsDied: false,
    hiding: false,
    rallyTime: 0,
    rallyCooldown: 0,
    challenge: null,
    // what the running trial keeps: the goal met, the share that is sick
    trial: {},
    // messages still standing, and what they have already told (moments.js)
    moments: {},
    // per species now: challenges[speciesId][trialId]. Everything cleared
    // before layer 2 existed belongs to the generic line, which migrate() does.
    challenges: {},
    // path: the ants the line has been, the one she is last (tree.js). heirlooms:
    // what complete lines left behind. gate and big: what counts towards the next
    // one, the jelly and the largest flight by hand (matriline.js)
    matriline: { haplotype: 0, haplotypeTotal: 0, resets: 0, species: null, path: [], heirlooms: [],
      finished: [], upgrades: [], flights: 0, trialLevels: 0, autoLevels: 0, climbed: {}, gate: null, big: 0 },
    wings: 0,
    wingStrip: 0,
    queenName: "",
    settings: { exileEnabled: true, hideAhead: true, hideLocked: false, hideOwned: false, theme: "atlas", screen: "auto",
      upgradeFilter: "all", upgradeSort: "default", feedBrood: true,
      autoShed: true, autoBuy: true, autoBuild: true, autoLay: true, autoRatio: true, autoRank: false, foodReserve: 0, buildOrder: "need",
      stickyInspector: false, awayReport: true, tutorial: true,
      broodScope: "waiting", broodDirection: "back", layAmount: 10,
      next: { way: null, danger: 0 }, wayShares: {}, wings: blankWings(),
      notation: "suffix",
      ratios: { forager: 0, excavator: 3, digger: 15, nurse: 5, soldier: 8, herder: 3, gardener: 2 } },
    // met: everything the line has reached; fresh: what of it is still to be said (reveal.js)
    seen: { upgrades: 0, tracks: null, library: 0, updates: "", met: {}, fresh: [] },
    library: {},
    // what achievement tiers have been spent on. Spending never lowers the
    // level: the level is computed from XP and nothing here touches XP.
    instincts: [],
    runTime: 0,
    run: { peakPopulation: 0, peakCastes: {}, peakStrength: 0, foodEarned: 0, broodFull: 0, first: 1 },
    best: { population: 0, jelly: 0, timeTo1000: 0, score: 0 },
    // the last flights of the line, newest first (score.js)
    flights: [],
    peakUpgrades: { all: 0, colony: 0, combat: 0, deepest: 0 },
    stats: { foodEarned: 0, eggsHatched: 0, playtime: 0, exiled: 0, proteinEarned: 0,
      raidsWonTotal: 0, eggsCancelled: 0, challengeLevels: 0, bestTrial: {},
      trained: 0, trainingDeaths: 0, speciesFlights: {}, speciesQueens: {}, awayReturns: 0,
      flightsEver: 0, jellyEver: 0, peakHeld: 0, circlesEver: 0, deepestDig: 0, autoFlights: 0,
      dangerTop: 0, dangerOpen: false },
    chronicle: [],
    nests: [],
    seat: null,
    traits: [],
    prestige: { royalJelly: 0, royalJellyTotal: 0, flightsTaken: 0, upgrades: [], table: {}, kinds: blankKinds() },
    // what the supercolony's nests left behind, and what it bought (kin.js)
    kin: cleanKin(null),
    lastSave: Date.now()
  };
}

export const game = blankGame();

// The colony's own account of itself.
//
// An hour of play produces no story: every notable thing that happens is one
// line of interface that the next one overwrites. All of these events were
// already detected -- a founder dying, an oversized daughter emerging, a circle
// taken, a creature met -- and none of them was kept. Kept, they are a history,
// and a history is what an absence should return you to.
//
// Newest first, capped, and it costs the model nothing: it is a record of
// things that already happened rather than a new mechanic.
// What share of the mother walks out with a daughter. Small on purpose: a
// network is grown by founding often, not by halving a good nest.
export const BUD_SHARE = 0.1;

export const CHRONICLE_MAX = 60;

// An entry stores the EVENT, not the sentence. Written out in full it cost 180
// characters an entry and made a finished colony's save code 25.7% longer --
// and a save code that grows is a real cost here, because a truncated paste is
// the documented way importing fails. As a key and a couple of parameters an
// entry is about 48 characters and the same sixty of them add roughly a tenth.
//
// The sentence is built at render time, which also means the wording can be
// improved later without rewriting anybody's history.
export const CHRONICLE_EVENTS = {
  big: e => (e.b && e.b !== "Big Forager" ? "A mutant hatched: " + e.b + ". The colony calls her " : "An oversized daughter emerged. The colony calls her ") + e.a + ".",
  hero: e => "A soldier like no other hatched. She leads the line now: " + e.a + ".",
  founders: e => "The founding generation is spent. " + e.a + " of them worked " +
    "themselves to death on the queen's flight muscle, which is what a founding " +
    "generation is for.",
  circle: e => "All the ground round the nest is held, a metre each way, and guarded. " +
    "The army looks further out now — circle " + e.a + " of this line.",
  selfFlight: e => (e.b === 1 ? "The queens flew by themselves" : e.b + " times the queens flew by themselves") + ", for " + e.a + " jelly.",
  flight: e => "A daughter took the nuptial flight and founded a new colony, " +
    "carrying " + e.a + " royal jelly out of a nest of " + e.b + ".",
  kill: e => "First kill: " + e.a + ". The colony kept the " + e.b + ".",
  loss: e => "The nest did not hold. " + e.a + " ants died to " + e.b + ".",
  bud: e => "A daughter walked out with " + (e.b || 0) + " workers and founded a " +
    "nest of her own, carrying " + e.a + ".",
  sister: e => capital(anAnt(e.a)) + " walked out with " + (e.b || 0) + " workers and founded a nest of her own.",
  sisterFlight: e => (e.b === 1 ? "A sister flew by herself and brought " : "Sisters flew by themselves " + e.b + " times and brought ") +
    e.a + " Royal Jelly.",
  kin: e => "The line crossed the sea and left " + (e.a === 1 ? "a daughter nest" : e.a + " daughter nests") +
    " behind. What came along is " + e.b + " kin scent.",
  back: e => "Nest " + e.a + " followed the scent home and settled on her old kind of ground.",
  winter: e => winterStory(e.a),
  land: e => "The queen came down " + (LAND_WORDS[e.a] || "somewhere new") + ".",
  rival: e => rivalStory(e.a, e.b),
  event: e => eventTold(e.a, e.b),
  danger: e => "The line has shown what it can hold. Danger " + e.a + " is open to the next colony.",
  queens: e => e.a + " queens came down together and raised their first workers side by side. " +
    "Those are grown now, and one queen is left.",
  note: e => e.a
};

export function chronicleText(entry) {
  const build = CHRONICLE_EVENTS[entry && entry.k];
  return build ? build(entry) : (entry && entry.a) || "";
}

// flights in a row that nobody watched share one line, or a night would fill the record
function noteSelfFlight(jelly, kind = "selfFlight") {
  const last = game.chronicle && game.chronicle.find(e => e.k !== "founders" && e.k !== "big" && e.k !== "hero" &&
    (e.k === kind || e.k !== "selfFlight" && e.k !== "sisterFlight"));
  if (last && last.k === kind) {
    last.a = Math.round((last.a + jelly) * 10) / 10;
    last.b += 1;
  } else chronicle(kind, Math.round(jelly * 10) / 10, 1);
}

export function chronicle(kind, a, b) {
  if (!CHRONICLE_EVENTS[kind]) return;
  if (!Array.isArray(game.chronicle)) game.chronicle = [];
  const entry = { t: Math.round(game.stats.playtime || 0),
    run: Math.round(game.runTime || 0), k: kind };
  if (a !== undefined) entry.a = a;
  if (b !== undefined) entry.b = b;
  game.chronicle.unshift(entry);
  if (game.chronicle.length > CHRONICLE_MAX) game.chronicle.length = CHRONICLE_MAX;
}

// A raid worth remembering: the first time a creature is beaten, and any defeat
// that cost real ants. Everything else is routine and would bury the rest.
function noteRaid(result) {
  if (!result) return result;
  if (result.won && result.boss) {
    announce(game, "boss", result.monster, { name: result.name ? result.name + " is dead" : "",
      food: Math.round(result.food), protein: Math.round(result.protein) });
  }
  if (result.trophy && result.trophy.first) {
    const monster = monsterById(result.monster);
    chronicle("kill", monster ? monster.name : "something", result.trophy.name);
  }
  if (!result.won) {
    let lost = 0;
    for (const k in result.dead || {}) lost += result.dead[k];
    if (lost >= 20) {
      chronicle("loss", lost, (monsterById(result.monster) || { name: "something" }).name);
    }
  }
  return result;
}

// ---------------------------------------------------------- layer 3: the network
//
// Everything that belongs to ONE nest rather than to the line. A background nest
// is a snapshot of exactly these; everything else -- the matriline, the lineage,
// achievements, trophies, the chronicle, lifetime stats, settings -- is the
// line's and is shared by every nest in it.
//
// Listing what is per-nest rather than what is shared is the safe direction: a
// key nobody remembered to add stays shared, which is what it already was.
const NEST_KEYS = ["food", "protein", "reserves", "ants", "eggs", "mutants", "mutantWait",
  "upgrades", "runTime", "run", "hunt", "wings", "wingStrip", "wingsShed",
  "raidTimer", "monster", "monsterMod", "monsterName", "raidsWon", "raidsLost", "lossStreak",
  "emerged", "naniticsDied", "nextCaste", "traits",
  "lastRaid", "fights", "rallyTime", "rallyCooldown", "hiding", "dig", "landing", "winter", "seat", "events", "alates",
  "challenge", "plan", "since", "tally", "way", "life", "kills", "danger", "refill"];

// A nest that is not focused still runs, and it runs through the REAL tick().
// The away report already established the rule: anything that progresses in the
// background must take the same path the player would have watched, or
// switching to it lands somewhere the live path never would.
//
// `game` is a single exported object that every module holds a reference to, so
// the focused nest is swapped into it rather than passed around. Nothing
// observes the swap, because it begins and ends inside one synchronous call.
function swapIn(snapshot) {
  const held = {};
  settleSeat(game);
  for (const key of NEST_KEYS) {
    held[key] = game[key];
    if (key in snapshot) game[key] = snapshot[key];
  }
  openSeat(game);
  touchBrood();
  return held;
}

function swapOut(held, snapshot) {
  settleSeat(game);
  for (const key of NEST_KEYS) {
    snapshot[key] = game[key];
    game[key] = held[key];
  }
  openSeat(game);
  touchBrood();
}

//
// It does so in steps of a second, each nest in its turn: a page draws sixty
// frames a second, and six more colonies in every one of them was too much for a
// phone. The time a nest is owed is not in a save, which costs it a second at most.
const NEST_STEP = 1;
const owed = new WeakMap();
let nextNote = 0;
export function tickNests(dt) {
  const list = nestList(game);
  if (!list.length) return;
  nextNote -= dt;
  if (nextNote <= 0) { noteSisters(game); nextNote = NEST_STEP; }
  let worked = false;
  for (const nest of list) {
    const due = (owed.has(nest) ? owed.get(nest) : ((nest.seat && nest.seat.no) || 1) % 7 / -7 * NEST_STEP) + dt;
    // a night away takes them in steps twice as long as the nest you play: they
    // are most of its work, and nobody reads their minutes
    if (awayJob && due < 2 * dt - 1e-6) { owed.set(nest, due); continue; }
    // in short frames one at a time
    if (due < NEST_STEP && dt < NEST_STEP || worked && dt < NEST_STEP && due < 2 * NEST_STEP) { owed.set(nest, due); continue; }
    owed.set(nest, 0);
    worked = true;
    runNest(nest, Math.max(dt, due));
  }
}

function runNest(nest, dt) {
  const order = game.challenge ? "" : orderOf(game, nest);
  const share = order === "food" ? SISTERS.send : order === "guard" ? SISTERS.eats : 0, flies = order === "fly";
  const most = order === "guard" ? Infinity : share ? playedRate * dt * SISTERS.most / Math.max(1, game.kin.senders) : 0;
  const held = swapIn(nest);
  sending = { share, most, sent: 0 };
  try {
    // a colony just founded is on its feet sooner in short steps, as in awayStep()
    for (let left = dt; left > 1e-6;) {
      const step = flies && (game.runTime || 0) < SISTERS.young ? Math.min(left, SISTERS.fine) : left;
      tick(step, true);
      if (flies) sisterWings();
      left -= step;
    }
  } finally {
    swapOut(held, nest);
    // what an army on the road eats comes to nobody
    const sent = order === "food" ? sending.sent : 0;
    sending = null;
    if (nest.seat) nest.seat.sends = sent / dt;
    if (sent > 0) {
      game.food += sent;
      // it is hers, so the score of this colony does not count it
      setAside(game, sent);
      const holds = foodCap(game);
      if (holds > 0) game.food = Math.min(game.food, holds);
    }
  }
}
// what the nest being run sends to the one being played, and what that one earns a second
let sending = null, playedRate = 0;

// A daughter walks out with what she was given, on ground the colony holds.
// Exactly INHERIT_WIDTH traits and no more: what is not chosen is left behind,
// which is the whole reason this is a drift rather than an accumulation.
// `kind` is the ant she becomes (sisters.js); without one she is what the line is.
export function budNest(cellIndex, traitIds, kind) {
  if (!daughtersLeft(game)) return null;
  if (kind && !sisterKinds(game).includes(kind)) return null;
  const open = buddableCells(game);
  const spot = open.find(x => x.index === cellIndex);
  if (!spot) return null;
  const mine = nestTraits(game);
  const chosen = (traitIds || []).filter(id => traitById(id) && mine.indexOf(id) >= 0)
    .slice(0, INHERIT_WIDTH);
  const nest = blankNest(chosen);
  nest.plan = plans.copyPlan(game.plan);
  // she lives as she was taught to
  nest.way = game.way;
  // A daughter WALKS OUT, which is the whole difference between budding and a
  // nuptial flight. She does not land alone and start from a queen's flight
  // muscle -- she leaves with a share of the workers, and the mother is that
  // many ants poorer. So founding a nest costs something real, and the new one
  // is alive from its first second instead of sitting at nothing for ever
  // waiting for a queen nobody is watching to shed her wings.
  const before = population(game);
  let taken = 0;
  for (const caste in game.ants) {
    const move = Math.floor((game.ants[caste] || 0) * BUD_SHARE);
    if (move <= 0) continue;
    // mutants go by name: the youngest of them walk out, and the heroes stay
    if (caste === "mutant") {
      nest.mutants = takeMutants(game, move);
      nest.ants.mutant = nest.mutants.length;
      taken += nest.mutants.length;
      continue;
    }
    game.ants[caste] -= move;
    nest.ants[caste] = (nest.ants[caste] || 0) + move;
    taken += move;
  }
  // who walks out was raised in the same line as those who stay
  if (game.since) {
    const hers = Math.floor(game.since.ants * taken / Math.max(1, before));
    game.since = { ants: game.since.ants - hers, won: game.since.won };
    nest.since = { ants: hers, won: 0 };
  }
  // the line sends some of its own with her (kin.js)
  nest.ants[mainCaste(nest)] += kinParty(game);
  taken += kinParty(game);
  nest.winter = daughterWinter(game);
  nest.danger = daughterDanger(game);
  clampGarrisons(game);
  settleDaughter(nest, spot.cell.area, spot.cell.ring, taken);
  spot.cell.nest = nest.seat.no;
  if (kind && kind !== currentSpecies(game)) becomeSister(nest, kind);
  if (kind) chronicle("sister", kind, taken);
  else chronicle("bud", chosen.length
    ? chosen.map(id => traitById(id).name).join(", ") : "nothing at all", taken);
  noteSisters(game);
  save();
  return nest;
}

// She is another ant than her mother from her first day, and who walked out with her
// takes up the work there is in such a nest.
function becomeSister(nest, kind) {
  nest.seat.kind = kind;
  const held = swapIn(nest);
  try {
    nest.way = null;
    settleLife();
    const main = mainCaste(game);
    for (const caste in game.ants) {
      if (caste === main || !lacksCaste(game, caste) || !game.ants[caste]) continue;
      game.ants[main] += game.ants[caste];
      game.ants[caste] = 0;
    }
    // the Joined have room only where somebody holds on
    if (lives(game, "joined")) {
      const links = Math.ceil(population(game) * 0.12) - game.ants.digger, go = Math.min(game.ants[main], Math.max(0, links));
      game.ants[main] -= go;
      game.ants.digger += go;
    }
  } finally { swapOut(held, nest); }
}

// What a nest is told to do for the one being played (sisters.js SISTER_ORDERS).
export function orderSister(index, order) {
  const nest = index < 0 ? game : nestList(game)[index];
  if (!nest || !nest.seat || !orderOpen(game, order)) return false;
  // whoever was in her last brood and is told something else goes on laying
  if (index >= 0 && order !== "fly" && nest.alates && nest.alates.last > 0) {
    const held = swapIn(nest);
    try { endLast(game, flightAnts(), flightGate(game)); touchBrood(); } finally { swapOut(held, nest); }
  }
  nest.seat.order = order;
  noteSisters(game);
  save();
  return true;
}

// A nest past its founding: the queen came with her daughters, so there are no
// wings to shed and no reserves to live on.
function blankNest(traits) {
  const fresh = blankGame();
  const nest = {};
  for (const key of NEST_KEYS) nest[key] = fresh[key];
  nest.traits = traits;
  nest.runTime = 0;
  nest.wingsShed = true;
  nest.wings = 0;
  // she lives as she was brought up
  nest.life = game.life ? Object.assign({}, game.life) : null;
  return nest;
}

function settleDaughter(nest, area, ring, ants) {
  // they dig themselves in for as many as came, with a brood room to match
  while (grown(ROOMS.gallery.base, nest.dig.gallery) < ants) nest.dig.gallery++;
  nest.dig.brood = Math.max(0, ((game.dig && game.dig.brood) || 0) - 3);
  nest.emerged = Math.max(1, ants);
  if (!game.seat) game.seat = firstSeat(game);
  nest.seat = daughterSeat(nextSeatNumber(game), area, ring, ants);
  if (!Array.isArray(game.nests)) game.nests = [];
  game.nests.push(nest);
  noteHomes(game);
}

// A daughter of the last supercolony finds the new nest (kin.js "back"): one at
// a time as this nest grows, never into a trial, and only once the colony lays
// by itself, because a nest nobody plays would stand still without that.
function followScent() {
  const coming = game.kin.coming;
  if (!coming.length || game.challenge || !superReady() || !automationUnlocked(game, "autoLay")) return;
  if (population(game) < KIN.backAt * nestCount(game)) return;
  const her = coming.shift();
  const nest = blankNest(her.traits.filter(id => traitById(id)).slice(0, INHERIT_WIDTH));
  const ants = KIN.party + kinParty(game);
  nest.ants.nurse = nest.ants.excavator = Math.floor(ants / 10);
  nest.ants.forager = ants - nest.ants.nurse - nest.ants.excavator;
  settleDaughter(nest, her.area, her.ring, ants);
  if (her.kind) becomeSister(nest, her.kind);
  chronicle("back", nest.seat.no);
}

export function buyKin(id) {
  if (!buyScent(game, id)) return false;
  save();
  return true;
}

export function feedTable(id) {
  if (!feed(game, id)) return false;
  save();
  return true;
}

// Focus moves; nothing resets. The nest you leave keeps running.
export function focusNest(index) {
  const list = nestList(game);
  if (!(index >= 0 && index < list.length)) return false;
  const nest = list[index];
  const held = {};
  // The orders are for the nest they were given in. A look at a sister must not
  // send her off, and the one left behind goes on laying.
  if (wingsWork()) {
    if (lastBroodOn(game)) endLast(game, flightAnts(), flightGate(game));
    game.settings.wings.on = false;
  }
  settleSeat(game);
  for (const key of NEST_KEYS) {
    held[key] = game[key];
    game[key] = key in nest ? nest[key] : game[key];
  }
  for (const key of NEST_KEYS) nest[key] = held[key];
  owed.delete(nest);
  openSeat(game);
  touchBrood();
  // a sister who was raising queens by herself goes on laying while she is played
  if (orderOf(game, game) === "fly" && lastBroodOn(game)) { endLast(game, flightAnts(), flightGate(game)); touchBrood(); }
  noteSisters(game);
  save();
  return true;
}

// It opens with the first place for a daughter, at tier 7 (sisters.js).
export function superReady() {
  return daughterPlaces(game) > 0;
}

export function superProgress() {
  return { have: tierReached(game), need: SISTERS.from };
}

export function networkNests() {
  return nestCount(game);
}

export function networkHours() {
  return networkAge(game);
}

export function inheritableTraits() {
  return nestTraits(game).map(id => traitById(id)).filter(Boolean);
}

// One answer to what waits at the entrance, and the chronicle remembers it.
export function answerEvent(id, key) {
  if (!answer(game, id, key)) return false;
  chronicle("event", id, key);
  return true;
}

export function shedWings() {
  if (game.wingsShed) return false;
  game.wingsShed = true;
  game.reserves = (QUEEN_RESERVES + prestigeStartingReserves(game)) * foundingQueens(game);
  game.wings = WING_COUNT * foundingQueens(game);
  return true;
}

// one source of truth for how long an egg still needs, because the founding
// four develop at double speed and a fed egg at double again -- the summary
// line and the brood window both read this rather than recomputing it
export function eggSecondsLeft(egg, queuePosition) {
  const founding = emergingCaste(game, egg, queuePosition) === "nanitic";
  // reads how fed it actually is, not a flag: a part-fed larva develops
  // part-way between the two speeds and the countdown has to say so
  const slow = founding || broodStage(egg).id === "pupa" ? 1 : unfedLarvaSpeed(game);
  const rate = hatchRate(game) * (slow + (FED_EGG_SPEED - slow) * broodFedShare(egg)) *
    (founding ? NANITIC_HATCH_SPEED : 1);
  return Math.max(0, (EGG_TIME - egg.progress) / rate);
}

export function stripReady() {
  return game.wingsShed && (game.wings || 0) > 0 && (game.wingStrip || 0) <= 0;
}

export function stripWing() {
  if (!stripReady()) return false;
  game.wings -= 1;
  game.wingStrip = WING_STRIP_TIME;
  return true;
}

export function rallyReady() {
  return game.wingsShed && (game.rallyTime || 0) <= 0 && (game.rallyCooldown || 0) <= 0;
}

export function startRally() {
  if (!rallyReady()) return false;
  game.rallyTime = RALLY_DURATION * rallyStretch(game);
  return true;
}

// every automation is gated the same way: unlocked by prestige, then switchable
export function autoShedUnlocked() {
  // Inherited Instinct carries it through a matriline reset. autoShed is the
  // one automation with no adaptation id of its own -- it reads flightsTaken --
  // so it cannot be handed back by re-granting an id like the others are.
  return automationUnlocked(game, "autoShed") ||
    inheritedPrestige(game).indexOf("autoShed") >= 0;
}

export function automationOn(key) {
  // Sterile is about which few adaptations the colony holds, and Nest Memory
  // spends the whole allowance on whatever is cheapest the moment it can --
  // measured, both of an allowance of two on nanitic_food, worth nothing two
  // hours in, and nothing gives a level back. The trial was decided by whether
  // the player thought to switch it off, which is not a decision it announced.
  if (key === "autoBuy" && sterileActive(game)) return false;
  return (key === "autoShed" ? autoShedUnlocked() : automationUnlocked(game, key)) && game.settings[key] !== false;
}

export function autoShedOn() {
  return automationOn("autoShed");
}

// Standing Orders picks the caste furthest below the share you asked for, and
// digs first when the nest is running out of room -- a colony that cannot grow
// is the one case where a ratio is the wrong answer.
// An egg dearer than everything the colony can hold can never be laid. Under a
// food cap (Myrmecocystus, the Repletes) a nurse egg passed it at 7,213 ants and
// the automation waited on it for ever: food sat at the cap and nothing hatched.
function beyondFoodCap(casteId) {
  const holds = foodCap(game);
  if (holds <= 0 || game.emerged === 0) return false;
  return eggCost(game, casteId).amount > holds;
}

export function managedCaste() {
  const pop = population(game);
  const ratios = casteShares(game);
  let want = null;
  let worst = 0;
  for (const id of layableCastes(game)) {
    // where nothing can be built an excavator has no work
    if (id === "excavator" && digBarred(game)) continue;
    // where the ants themselves are the nest, one more link is the next room
    if (id === "digger" && lives(game, "joined") && digBarred(game)) continue;
    if (id === "digger" && lives(game, "joined") && broodSpace() <= Math.max(2, pop * 0.04) && isUnlocked(game, id) && !beyondFoodCap(id)) return id;
    // and one more than there are places to work at would only stand about
    if (id === "herder" && casteStock(game, id) >= aphidPlaces(game)) continue;
    if (id === "gardener" && casteStock(game, id) >= gardenBeds(game)) continue;
    const target = (ratios[id] || 0) / 100;
    if (target <= 0 || !isUnlocked(game, id) || beyondFoodCap(id)) continue;
    const deficit = target - casteStock(game, id) / Math.max(1, pop);
    if (deficit > worst) { worst = deficit; want = id; }
  }
  // with every share met the surplus goes to food, not to whatever caste
  // happened to be chosen last -- otherwise the ratios overshoot badly
  return want || plainCaste(game);
}

// what the automation will lay next, which is not necessarily what the player
// has selected: Standing Orders decides for itself and leaves game.nextCaste
// alone, so laying by hand still works while it runs
// how much food laying will not touch. Without it the automation spends down
// to the next egg price every tick, which caps banked food at one egg and puts
// every dearer upgrade out of reach.
export function foodReserve() {
  if (!automationUnlocked(game, "foodReserve")) return 0;
  return Math.max(0, game.settings.foodReserve || 0);
}

export function autoCaste() {
  const caste = automationOn("autoRatio") ? managedCaste() : game.nextCaste;
  const fallback = plainCaste(game);
  if (!isUnlocked(game, caste)) return fallback;
  // under dulosis the queen lays nothing but soldiers, so a stale selection
  // has to fall through to what she can actually lay
  if (layableCastes(game).indexOf(caste) < 0) return fallback;
  return beyondFoodCap(caste) && !beyondFoodCap(fallback) ? fallback : caste;
}

// how many eggs the automation may lay in one tick
const AUTO_LAY_BATCH = 64;

// `again`: later broods of one long step, which only look at what is full
function runAutomation(dt, again) {
  // in the last brood the food stays in the store: nothing is bought or laid
  if (lastBroodOn(game)) return;
  if (automationOn("autoBuild")) {
    if (buildOrder(game) === "need") autoRooms(again);
    else buildInOrder();
  } else releaseBuildStore(game);
  if (automationOn("autoBuy")) {
    // every unlocked adaptation it can afford, not only ones owned before.
    // This runs ahead of laying on purpose: upgrades get first claim on the
    // food, or laying spends the colony down below their price every tick.
    for (const upgrade of UPGRADES) buyUpgradeLevels(upgrade.id);
  }
  if (!automationOn("autoLay") || saveForWay()) return;
  const caste = autoCaste();
  const reserve = foodReserve();
  // Top up the tended slots only: filling the queue would bury whatever the
  // player lays by hand, which is the problem destroying eggs exists to undo.
  //
  // Laid as ONE batch. This used to call layEgg() up to sixty-four times, and
  // every one of those invalidates the brood tally -- so the next iteration's
  // casteStock() walked the whole brood again. At a million ants with five
  // thousand eggs standing that is 64 x 5,169 walks in a single tick, and it
  // measured 12.4ms of a 16.7ms frame against 0.41ms with laying switched off.
  const room = Math.floor(broodCapacity(game) - game.eggs.length);
  if (room <= 0) return;
  const want = Math.min(AUTO_LAY_BATCH * Math.max(1, dt), room);
  if (game.emerged === 0) {
    // the founding phase spends reserves rather than food, and there are only
    // ever a handful of eggs, so the simple path is fine and stays readable
    let guard = 0;
    while (game.eggs.length < broodCapacity(game) && guard++ < want) {
      if (!layEgg(caste)) break;
    }
    return;
  }
  // what the store had no room for pays as well (overflow, below), as long as
  // the colony could hold the price of one egg
  const over = overflow > 0 && !beyondFoodCap(caste) ? overflow : 0;
  const holds = over ? foodCap(game) : Infinity;
  game.food += over;
  overflow -= over;
  const budget = Math.max(0, game.food - reserve);
  const n = affordableBatch(caste, casteStock(game, caste), budget, want, game);
  if (n > 0) layEggs(n, caste);
  if (game.food > holds) {
    overflow += game.food - holds;
    game.food = holds;
  }
  const pressed = pressedHere();
  pressed.brood = game.eggs.length >= broodCapacity(game);
  pressed.royal = queenBound();
}

// A colony that keeps its food in its own bodies spends it as fast as it comes
// in and is full again a second later. A step away is up to a minute, and paid
// at once it kept one bodyful of that minute and lost the rest: a Honeypot
// colony laid a sixth of the eggs it lays on an open page. So what did not fit
// waits beside the store until the step is over, and eggs are paid from both.
let overflow = 0;

// What is still over at the end of the step is lost, or rendered at the rate the
// colony currently earns: the same rate the rendering pit trades at, so there is
// no loop to run between the two.
function spillOver() {
  if (!(overflow > 0)) return;
  const more = Math.min(overflow, Math.max(0, foodCap(game) - game.food));
  game.food += more;
  overflow -= more;
  if (overflow > 0 && speciesOverflowsToProtein(game)) {
    const rendered = overflow / Math.max(1, foodPerProtein(game));
    game.protein += rendered;
    game.stats.proteinEarned = (game.stats.proteinEarned || 0) + rendered;
  }
  overflow = 0;
}

export function setNextCaste(casteId) {
  if (!CASTES[casteId] || !CASTES[casteId].layable) return false;
  if (layableCastes(game).indexOf(casteId) < 0) return false;
  if (!isUnlocked(game, casteId)) return false;
  game.nextCaste = casteId;
  return true;
}

export function broodSpace() {
  return populationCap(game) - population(game) - game.eggs.length;
}

// The queen lays only so fast (dig.js), so no more can go in at once than she
// has ready, whatever the room.
export function broodSlots(casteId) {
  if (lastBroodOn(game)) return 0;
  // a link takes no room, she makes it: so a few can always be laid
  const more = casteId === "digger" && lives(game, "joined") && !digBarred(game) ? 3 + Math.floor(population(game) * 0.06) : 0;
  return Math.max(0, Math.min(Math.floor(queenEggs(game)), Math.max(0, broodSpace() + more)));
}

function nestSlots() {
  return Math.max(0, broodSpace());
}

// What the colony is actually short of, in the order the constraints bind. A
// multiplier on a fraction f of the work is worth at most 1/(1-f) overall, so an
// upgrade aimed anywhere but the binding constraint buys almost nothing -- which
// is why the "+150%" forager line delivers about +44%, and why the first ten
// minutes of a run cannot be bought out of at any price.
// Sampled straight after the brood has been topped up and BEFORE anything
// hatches, which is the only moment the brood is as full as it is going to get
// -- read after the hatch loop it is always one egg short and never reports as
// bound at all. Brood-bound means the chambers are full, the cap has room, and
// the colony can pay for another egg: full chambers with an empty bank is being
// short of food, not short of chambers.
function sampleBottleneck(dt) {
  const run = game.run || (game.run = {});
  const cost = eggCost(game, autoCaste());
  const bound = game.eggs.length >= broodCapacity(game) &&
    broodSpace() > 0 && game[cost.resource] >= cost.amount ? 1 : 0;
  const weight = Math.min(1, dt / BOTTLENECK_WINDOW);
  run.broodFull = (run.broodFull || 0) * (1 - weight) + bound * weight;
  // which of the four stops the next egg, over the last ten seconds: at a fast
  // pace it changes with every egg
  const by = broodSpace() <= 0 ? "nest" : game.eggs.length >= broodCapacity(game) ? "brood"
    : queenEggs(game) < 1 ? "queen" : game[cost.resource] < cost.amount ? "food" : "none";
  const pressed = pressedHere();
  const held = pressed.held || (pressed.held = {});
  const share = Math.min(1, dt / LIMIT_WINDOW);
  for (const key of LAY_LIMITS) held[key] = (held[key] || 0) * (1 - share) + (key === by ? share : 0);
  const top = LAY_LIMITS.reduce((a, b) => held[b] > held[a] ? b : a);
  if (!pressed.limit || held[top] > held[pressed.limit] + 0.2) pressed.limit = top;
}

const LIMIT_WINDOW = 10;
const LAY_LIMITS = ["queen", "brood", "nest", "food", "none"];

// What keeps the colony from laying faster, for the line under automatic laying:
// "queen", "brood", "nest", "food", "way" (the food is kept for its building),
// "last" (the last brood) or "none".
export function layLimit() {
  if (lastBroodOn(game)) return "last";
  if (automationOn("autoLay") && saveForWay()) return "way";
  return pressedHere().limit || "none";
}

// The opening asks a player to read seven tabs before it has told them to do
// anything. A playtester put it plainly: overwhelming as soon as the wings come
// off. This names the ONE thing to do next, and only through the opening -- past
// soldiers the milestone line and the bottleneck line take over, and it retires
// itself rather than becoming furniture.
//
// It is state-driven rather than a script, so it survives a reload, an import
// and any order the player does things in.
export const TUTORIAL_STEPS = [
  { id: "shed",
    when: () => !game.wingsShed,
    // the queen panel right above already says why; this only says where to start
    text: "Start here: press Shed her wings. Everything else in the colony waits on it." },
  { id: "lay",
    // until her reserves are laid: it used to go after the first of the five
    when: () => game.emerged === 0 && canLay(game.nextCaste),
    text: () => "Lay an egg. Each costs 20 reserves, so there are " + (foundingQueens(game) > 1
      ? Math.floor(game.reserves / RESERVE_EGG_COST) + " in the " + foundingQueens(game) + " of them — and the first " + foundingGeneration(game)
      : Math.floor(game.reserves / RESERVE_EGG_COST) + " in her — and the first four") +
      " hatch as nanitics whatever caste you choose. That is how you get them; they cannot be laid on purpose.",
    act: () => layEgg(game.nextCaste), label: "Lay an egg" },
  { id: "strip",
    when: () => stripReady() && game.wings > 0 && game.stats.foodEarned < 200,
    text: () => "Strip a wing. It yields 80 food over ten seconds" +
      (game.emerged > 0 ? "." : ", and until the first workers emerge it is the only food there is."),
    act: () => stripWing(), label: "Strip a wing" },
  { id: "wait",
    when: () => game.emerged > 0 && population(game) < 8,
    text: "The founders work at six times a forager and fade by half every twenty minutes. The opening is a race to raise real workers before they are spent." },
  { id: "excavator",
    when: () => population(game) >= 8 && !isUnlocked(game, first(game) ? "digger" : "excavator"),
    text: () => first(game) ? "Keep laying. At 16 ants the queen can lay Diggers, and with the first of them the colony begins to build."
      : "Keep laying. At 16 ants the Dig tab opens, where the colony builds: a gallery is the room you are about to run out of." },
  { id: "digger",
    // what opens with her stands in the line over this one
    when: () => first(game) && !digUnlocked(game) && isUnlocked(game, "digger") && !game.eggs.some(e => e.caste === "digger"),
    text: "Lay a Digger. She cuts the shaft under the nest and mines food in it.",
    act: () => layEgg("digger"), label: "Lay a Digger" },
  { id: "gallery",
    // the first one, and again whenever the nest is full: one level is eight ants
    when: () => digUnlocked(game) && !digBarred(game) && roomOpen(game, "gallery") &&
      (!(game.dig.gallery > 0) || broodSpace() <= 0 && levelsOwned(game, null) > 0),
    text: () => "The nest holds " + populationCap(game) + " ants and not one more. " + (game.dig.gallery > 0 ? "Raise the gallery" : "Build a gallery") +
      " on the Dig tab: it costs " + fmtAmount(roomCost(game, "gallery")) + " food" + (game.dig.gallery > 0
      ? " and makes room for " + fmtAmount(galleryNext()) + "." : ", and every level after it about twice the last."),
    act: () => buildRoom("gallery"), label: () => game.dig.gallery > 0 ? "Raise the gallery" : "Build a gallery" },
  { id: "upgrades",
    when: () => digUnlocked(game) && levelsOwned(game, null) === 0,
    text: "The Upgrades tab has something you can afford. Every one of them shows what it does to your rates right now, so you can see which is worth it." },
  { id: "nurse",
    when: () => population(game) >= 40 && !isUnlocked(game, "nurse"),
    text: () => "Only a few eggs develop at once and the rest queue. " + (first(game) ? "Nurses, from 64 ants, make every egg faster, and a brood room, from " + FIRST["room.brood"] + ", holds more."
      : "A brood room holds more, and nurses, from 64 ants, make every egg faster.") },
  { id: "soldier",
    when: () => population(game) >= 200 && !isUnlocked(game, "soldier"),
    text: () => "Something starts attacking at 256 ants. " + (first(game) ? "Soldiers can be laid from " + FIRST["ant.soldier"] + " on" : "Soldiers unlock there too") + " — lose your last one and the nest goes to ground rather than dying, but it halves your food until an army stands again." }
];

// Past the opening the assistant keeps going, but it stops explaining and starts
// pointing: the next single thing worth doing, and where that thing is one safe
// click it offers to make it. Nothing here is irreversible -- exiling, destroying
// eggs, flying and resetting a matriline are all left to the player, because an
// assistant that does those is the automated mistake the game refuses to make.
export const ASSISTANT_STEPS = [
  { id: "army",
    // once, before anything has ever come: whoever lays few soldiers loses the
    // first fight, and nothing else on the page says so in time
    when: () => soldiersShort() > 0,
    text: () => { const n = soldiersShort(); return (nestFound(game) ? "The first attack is on its way" : "Something attacks the nest from 256 ants on") +
      ". With " + (n === 1 ? "one more soldier" : fmtAmount(n) + " more soldiers") + " the colony should hold it."; },
    act: () => layEggs(soldiersShort(), "soldier") > 0, label: "Lay soldiers" },
  { id: "strip_more",
    when: () => stripReady() && game.wings > 0,
    text: () => "There is still a wing to strip \u2014 80 food over ten seconds.",
    act: () => stripWing(), label: "Strip a wing" },
  { id: "rally",
    when: () => rallyReady() && population(game) >= 20,
    text: () => "The foragers can be rallied: triple food for thirty seconds, then a rest.",
    act: () => startRally(), label: "Rally them" },
  { id: "buy",
    // in the last brood the food is for the queens and the store
    when: () => !lastBroodOn(game) && !automationOn("autoBuy") && bestAffordableUpgrade() !== null,
    text: () => {
      const line = bestAffordableUpgrade();
      return "You can afford " + line.name + ", and it is the best value on the board right now.";
    },
    act: () => { const line = bestAffordableUpgrade(); return line ? buyUpgrade(line.id) : false; },
    label: () => {
      const line = bestAffordableUpgrade();
      return line ? "Buy " + line.name : "Buy it";
    } },
  { id: "dig",
    when: () => !lastBroodOn(game) && broodSpace() <= 0 && !digBarred(game) && digUnlocked(game) && roomOpen(game, "gallery"),
    text: () => "The nest is full. The next level of the gallery costs " + fmtAmount(roomCost(game, "gallery")) +
      " food, on the Dig tab, and makes room for " + fmtAmount(galleryNext()) + " ants.",
    act: () => buildRoom("gallery"), label: "Raise the gallery" },
  { id: "lay_on",
    // what automatic laying does by itself is nobody's next step: it was, for one
    // frame before each egg
    when: () => !automationOn("autoLay") && canLay(autoCaste()) && game.eggs.length < broodCapacity(game),
    text: () => "There is room in the brood and food for another egg.",
    act: () => layEgg(autoCaste()), label: () => "Lay a " + (CASTES[autoCaste()] || {}).name },
  { id: "queens",
    when: () => queenSpace() > 0 && queensReady(game) + queensGrowing(game) === 0,
    text: () => "The colony is large enough to raise winged queens. The nuptial flight needs at least one.",
    act: () => raiseQueens(1) > 0, label: "Raise a winged queen" },
  { id: "flight",
    when: () => flightReady(),
    text: () => "She can take the nuptial flight whenever you are ready. The colony begins again, " +
      "and what it keeps is on the Nuptial tab.",
    act: null },
  { id: "matriline",
    when: () => matrilineReady(game) && currentSpecies(game) === GENERIC,
    text: () => "The Matriline is open. Beginning one commits the line to a species for the whole run.",
    act: null }
];

// what the nest holds with one more level of the gallery
function galleryNext() {
  return populationCap(Object.assign({}, game, { dig: Object.assign({}, game.dig, { gallery: (game.dig.gallery || 0) + 1 }) }));
}

// How many more soldiers the first attack of a first colony asks for, those in
// the brood counted as grown and those out with a column as home. Twice what the
// attacker is worth, because half of them may be out when it comes, and never under
// ARMY_LEAST, because the one that comes is often stronger than the one in sight at
// 225 ants. 0 once it has come.
const ARMY_SPARE = 2, ARMY_LEAST = 12;
function soldiersShort() {
  if (!waitsFirst(game) || !isUnlocked(game, "soldier")) return 0;
  const laid = game.eggs.reduce((n, e) => n + (e.caste === "soldier"), 0), need = ARMY_SPARE * attackerPower(game) * (1 - marchShare(game));
  const holds = n => homeDefence(Object.assign({}, game, { ants: Object.assign({}, game.ants, { soldier: game.ants.soldier + laid + n }) }));
  const now = holds(0), few = Math.max(0, ARMY_LEAST - soldierCount(game) - laid);
  return now >= need ? few : Math.max(few, Math.ceil((need - now) / Math.max(1e-9, holds(1) - now)));
}

// the affordable upgrade with the most gain per unit of cost, which is what the
// suggestion is worth only if it is honest
function bestAffordableUpgrade() {
  let best = null;
  const rate = foodPerSecond(game);
  for (const line of UPGRADES) {
    if (upgradeMaxed(game, line) || !upgradeUnlocked(game, line)) continue;
    const cost = nextLevelCost(game, line);
    if (!cost || game.food < cost.food || game.protein < cost.protein) continue;
    const levels = Object.assign({}, game.upgrades);
    levels[line.id] = upgradeLevel(game, line) + 1;
    const probe = Object.assign({}, game, { upgrades: levels });
    const gain = (foodPerSecond(probe) - rate) +
      (populationCap(probe) - populationCap(game)) * 0.5 +
      (broodCapacity(probe) - broodCapacity(game)) * 20;
    const price = Math.max(1, cost.food + cost.protein * 1000);
    if (gain > 0 && (!best || gain / price > best.value)) best = { line, value: gain / price };
  }
  return best ? best.line : null;
}

export function tutorialStep() {
  if (game.settings.tutorial === false) return null;
  // the opening explains; after it the assistant points
  if (!isUnlocked(game, "soldier")) {
    for (const step of TUTORIAL_STEPS) {
      if (!step.when()) continue;
      return { id: step.id, text: typeof step.text === "function" ? step.text() : step.text, act: step.act || null,
        label: step.act ? (typeof step.label === "function" ? step.label() : step.label) : null };
    }
    // from the first gallery on she points as well, or nothing is said until 256 ants
    if (!digUnlocked(game)) return null;
  }
  for (const step of ASSISTANT_STEPS) {
    if (!step.when()) continue;
    return {
      id: step.id,
      text: typeof step.text === "function" ? step.text() : step.text,
      act: step.act || null,
      label: step.act ? (typeof step.label === "function" ? step.label() : step.label) : null
    };
  }
  return null;
}

// `id`: only this step. What the box still shows may not be the first any more.
export function doAssistantStep(id) {
  const step = id === undefined ? tutorialStep()
    : [...(isUnlocked(game, "soldier") ? [] : TUTORIAL_STEPS), ...ASSISTANT_STEPS].find(s => s.id === id && s.when());
  if (!step || !step.act) return false;
  return !!step.act();
}

export function dismissTutorial() {
  game.settings.tutorial = false;
  return true;
}

export function colonyBottleneck() {
  if (!game.wingsShed || game.emerged === 0) return null;
  if (lastBroodOn(game)) return { key: "last", text: "The last brood. No more workers' eggs are laid, and the food stays in the store." };
  const run = game.run || {};
  const full = Math.round(Math.min(1, run.broodFull || 0) * 100);
  // The cap and the space are read several times below and autoCaste() walks
  // every layable caste, so both are computed once. This runs every frame and
  // was the most expensive single call in the game at 22.8us; the answers are
  // the same, they are just not asked for five times over.
  const space = broodSpace();
  if (space <= 0) {
    const cap = populationCap(game);
    if (!digBarred(game)) {
      return { key: "cap", text: "The nest is full — " + population(game) + " ants in room for " +
        cap + ". " + (roomHow(game) || "The next level of the gallery makes more.") };
    }
    return { key: "sealed", text: "The nest is full at " + cap +
      " and nothing here widens it. What the ants you have produce is the whole game." };
  }
  // Atta's whole shape, said out loud. Foragers bringing back more leaves than
  // the garden can turn over is the binding constraint and nothing else can be
  // read from the food rate, which just looks low.
  if (gardenActive(game)) {
    const bringing = gardenBringing(game);
    const capacity = gardenCapacity(game);
    if (bringing > capacity) {
      return { key: "garden", text: "Garden-bound — the foragers bring back " +
        (bringing / Math.max(1, capacity)).toFixed(1) + " times more leaves than the fungus " +
        "can turn over, and the rest rots. Nurses widen the garden; more foragers do not." };
    }
  }
  // only now is the caste needed, and choosing it is the expensive part
  const cost = eggCost(game, autoCaste());
  if (full >= 60) {
    return { key: "brood", text: "Brood-bound — the chambers have been full " + full +
      "% of the last minute. A higher brood room, or more nurses to hurry the eggs, " +
      "grows the colony faster than more food does." };
  }
  if (game[cost.resource] < cost.amount) {
    return { key: "food", text: "Food-bound — the brood has room and the next egg costs " +
      fmtAmount(cost.amount) + " " + cost.resource + ". Anything that raises the food rate pays here." };
  }
  return { key: "none", text: "Nothing is holding the colony back — there is room in the " +
    "brood and food for the next egg. Whatever you lay now is what you get." };
}

function fmtAmount(n) {
  return n >= 1000 ? Math.round(n).toLocaleString("en-US") : n.toFixed(0);
}

export function canLay(casteId) {
  const caste = casteId || game.nextCaste;
  if (!game.wingsShed) return false;
  if (broodSlots(caste) <= 0) return false;
  const cost = eggCost(game, caste);
  return game[cost.resource] >= cost.amount;
}

// Lays one egg against a stock the caller already knows. The price depends only
// on how many of that caste exist, so a caller adding a run of them can count
// upwards itself instead of asking the brood to recount.
function layOne(caste, stock) {
  const resource = game.emerged === 0 ? "reserves" : "food";
  const amount = game.emerged === 0
    ? RESERVE_EGG_COST : eggPrice(caste, stock + 1, game);
  if (game[resource] < amount) return false;
  game[resource] -= amount;
  // Nothing is fed at laying any more. An egg is yolk: it eats when it becomes
  // a larva, and it eats continuously from then until it pupates, which is what
  // makes a protein supply matter all the time rather than at one instant. The
  // total per egg is unchanged -- it is simply drawn down over the stage that
  // actually consumes it, and a raid that lands mid-development now feeds the
  // larvae already in the chamber.
  //
  // Atta's Gongylidia still decides at laying, because it is a property of the
  // egg rather than of the larder. Only roll when the passive is actually
  // banked: an unconditional Math.random() per egg walks the shared stream and
  // moves every big-forager roll in the game with it.
  const freeShare = passiveFeedFree(game);
  const free = freeShare > 0 && Math.random() < freeShare;
  game.eggs.push({ caste, progress: 0, fed: free, free, paid: free ? 1 : 0 });
  useQueenEggs(game, 1);
  touchBrood();
  return true;
}

// The same, without invalidating the tally: a batch does it once at the end.
// layEggs() called this 100,000 times and paid for a fresh walk each time.
function layOneQuiet(caste, stock, price) {
  const resource = game.emerged === 0 ? "reserves" : "food";
  const amount = game.emerged === 0 ? RESERVE_EGG_COST : price(stock + 1);
  if (game[resource] < amount) return false;
  game[resource] -= amount;
  const freeShare = passiveFeedFree(game);
  const free = freeShare > 0 && Math.random() < freeShare;
  game.eggs.push({ caste, progress: 0, fed: free, free, paid: free ? 1 : 0 });
  return true;
}

export function layEgg(casteId) {
  const caste = casteId || game.nextCaste;
  if (!canLay(caste)) return false;
  return layOne(caste, casteStock(game, caste));
}

// Stock and chamber space only change because THIS loop is adding eggs, so both
// are counted locally. Calling layEgg() per egg re-walked the whole brood twice
// every time, which made laying quadratic: 60,000 eggs took 5.2 seconds and
// 187,000 froze the tab outright.
export function layEggs(count, casteId) {
  const caste = casteId || game.nextCaste;
  if (!game.wingsShed) return 0;
  let space = broodSlots(caste);
  let stock = casteStock(game, caste);
  let laid = 0;
  // the price curve is built once for the whole batch, not once per egg
  const price = eggPricer(game, caste);
  while (laid < count && space > 0 && layOneQuiet(caste, stock, price)) {
    stock++;
    space--;
    laid++;
  }
  if (laid) {
    useQueenEggs(game, laid);
    touchBrood();
  }
  return laid;
}

export function affordableEggs(casteId) {
  const caste = casteId || game.nextCaste;
  const slots = broodSlots(caste);
  if (slots <= 0) return 0;
  if (game.emerged === 0) {
    return Math.min(slots, Math.floor(game.reserves / RESERVE_EGG_COST));
  }
  return affordableBatch(caste, casteStock(game, caste), game.food, slots, game);
}

// The brood is strict FIFO, so a misclick of "lay max" can bury a caste you
// actually wanted behind hundreds of eggs. Destroying takes from the back of
// the queue -- the newest and least developed -- so the egg about to hatch is
// never the one that dies. Nothing is refunded, the same as exiling.
// One function mutates the brood. "Destroy the last n" is a range like any
// other, so the details window and every other caller go through here rather
// than splicing game.eggs themselves.
export function destroyEggRange(from, to) {
  const start = Math.max(0, Math.floor(from));
  const end = Math.min(game.eggs.length - 1, Math.floor(to));
  const taken = end - start + 1;
  if (!(taken > 0)) return 0;
  game.eggs.splice(start, taken);
  touchBrood();
  game.stats.eggsCancelled = (game.stats.eggsCancelled || 0) + taken;
  return taken;
}

// what each caste has coming, read off the queue rather than stored -- the
// emerging caste depends on queue position while the founders are still nanitic
// Move a batch to the front of the waiting queue. The brood is strict FIFO, so
// a player who laid a thousand foragers had to wait for all of them before a
// nurse could develop -- and the only way out was destroying eggs, which refunds
// nothing. This is the way out that costs nothing.
//
// It moves to the front of the WAITING part, never ahead of an egg already being
// tended: those have incubation paid into them and reordering them would throw
// that away, which is the thing this exists to avoid.
export function promoteEggRange(from, to) {
  const start = Math.max(0, Math.floor(from));
  const end = Math.min(game.eggs.length - 1, Math.floor(to));
  const taken = end - start + 1;
  if (!(taken > 0)) return 0;
  const tended = Math.min(broodCapacity(game), game.eggs.length);
  if (start <= tended) return 0;              // already at the front, or tended
  const moved = game.eggs.slice(start, end + 1);
  const rest = game.eggs.slice(0, start).concat(game.eggs.slice(end + 1));
  game.eggs = rest.slice(0, tended).concat(moved, rest.slice(tended));
  touchBrood();
  return taken;
}

export function pendingByCaste() {
  // emergingCaste only differs from the laid caste while the founding four are
  // still emerging, and inside the Nanitic Line. Past that it is the laid caste
  // exactly, which the brood tally already has counted -- so an established
  // colony does not walk its queue again. Measured at 208,000 eggs this call
  // alone cost 4.25ms a frame.
  if (game.emerged >= foundingGeneration(game) && !callowActive(game)) {
    const out = {};
    for (const caste of Object.keys(CASTES)) {
      const n = broodCount(game, caste);
      if (n > 0) out[caste] = n;
    }
    return out;
  }
  const out = {};
  for (let i = 0; i < game.eggs.length; i++) {
    const caste = emergingCaste(game, game.eggs[i], i);
    out[caste] = (out[caste] || 0) + 1;
  }
  return out;
}

export { EXCHANGE_RETURN, exchangeReady, proteinSaleValue, proteinPurchaseCost,
  foodPerProtein } from "./raids.js";

// The colony renders what it has killed down into something the brood can eat,
// or feeds food to the hunters to bring more back. Both directions lose a cut.
//
// Neither counts toward stats.foodEarned or stats.proteinEarned: those are
// lifetime "gathered" totals feeding the achievement ladders, and traded
// resources were not gathered. Crediting them let a player cycle food through
// protein and back to farm the Food gathered track -- losing 36% of the food
// each pass but banking 64% of it as newly earned, which is a tier for nothing.
export function sellProtein(amount) {
  const n = Math.min(Math.floor(amount), Math.floor(game.protein));
  if (!(n > 0) || !exchangeReady(game)) return 0;
  const food = proteinSaleValue(game, n);
  game.protein -= n;
  game.food += food;
  setAside(game, food);
  return n;
}

export function buyProtein(amount) {
  const n = Math.floor(amount);
  if (!(n > 0) || !exchangeReady(game)) return 0;
  const cost = proteinPurchaseCost(game, n);
  if (!(cost <= game.food)) return 0;
  game.food -= cost;
  game.protein += n;
  return n;
}

export function affordableProtein() {
  if (!exchangeReady(game)) return 0;
  return Math.floor(game.food / proteinPurchaseCost(game, 1));
}

export function proteinUnlocked() {
  // once had, always shown: larvae eat the first drops as they come in, and the
  // row that says so came and went twenty times a minute
  return game.protein > 0 || game.raidsWon > 0 || game.raidsLost > 0 || game.stats.proteinEarned > 0;
}

export function feedableEggs() {
  if (game.settings.feedBrood === false) return 0;
  return Math.floor(game.protein / EGG_PROTEIN_COST);
}

export function exileUnlocked() {
  return game.ants[mainCaste(game)] > 0 || game.stats.exiled > 0;
}

export function canExile(casteId) {
  return game.settings.exileEnabled && exileUnlocked() && CASTES[casteId].layable;
}

export function maxExilable(casteId) {
  if (!canExile(casteId)) return 0;
  return game.ants[casteId];
}

export function exile(casteId, count) {
  const allowed = Math.min(Math.floor(count), maxExilable(casteId));
  if (!(allowed > 0)) return 0;
  game.ants[casteId] -= allowed;
  game.stats.exiled += allowed;
  // under the Blight the sick go first, which is the only cure there is
  blightCure(game, population(game) + allowed, allowed);
  return allowed;
}

// The Blight's one lever: every ant that shows it goes, whatever she does. The
// diggers' chambers and the founders are left, so the nest keeps its room.
const CARRIED_OUT = ["forager", "nurse", "digger", "herder", "gardener", "soldier", "scout"];

export function sickAnts() {
  return blightShare(game) > BLIGHT_SEED ? Math.floor(blightShare(game) * population(game)) : 0;
}

export function carryOutSick() {
  const pop = population(game);
  const share = sickAnts() / Math.max(1, CARRIED_OUT.reduce((n, id) => n + (game.ants[id] || 0), 0));
  let out = 0;
  for (const id of CARRIED_OUT) {
    const n = Math.min(game.ants[id] || 0, Math.ceil((game.ants[id] || 0) * share));
    game.ants[id] -= n;
    out += n;
  }
  if (!out) return 0;
  game.stats.exiled += out;
  blightCure(game, pop, out);
  clampGarrisons(game);
  save();
  return out;
}

// Training a soldier into the next grade. It is bought with protein and it can
// kill her: the colony force-feeds an adult past what her moult was built for,
// and not all of them survive it. Rolled per ant so a small batch is a real
// gamble rather than a rounded average.
export function trainCost(index) {
  const rank = SOLDIER_RANKS[index + 1];
  return rank ? rank.cost : 0;
}

export function trainLossChance(index) {
  const rank = SOLDIER_RANKS[index + 1];
  return rank ? rank.loss : 0;
}

export function trainableCount(index) {
  const from = SOLDIER_RANKS[index];
  const to = SOLDIER_RANKS[index + 1];
  if (!from || !to) return 0;
  return Math.min(game.ants[from.id] || 0, Math.floor(game.protein / to.cost));
}

export function trainSoldiers(index, count) {
  const from = SOLDIER_RANKS[index];
  const to = SOLDIER_RANKS[index + 1];
  if (!from || !to) return null;
  const n = Math.min(Math.floor(count), trainableCount(index));
  if (!(n > 0)) return null;
  game.protein -= n * to.cost;
  game.ants[from.id] -= n;
  let lost = 0;
  // Metapleural Gland shrinks this too. The mastery says every kind of ant
  // loss, and a moult gone wrong is one.
  const chance = to.loss * masteryLosses(game);
  for (let i = 0; i < n; i++) if (Math.random() < chance) lost++;
  game.ants[to.id] = (game.ants[to.id] || 0) + (n - lost);
  game.stats.trainingDeaths = (game.stats.trainingDeaths || 0) + lost;
  game.stats.trained = (game.stats.trained || 0) + (n - lost);
  return { trained: n - lost, lost, spent: n * to.cost };
}

// A specialist is trained from a plain soldier, for protein, and nobody dies
// of it: the job is learned, not grown into. They open with combat.
export function specialistTrainable(id) {
  const job = specialistOf(id);
  if (!job || !huntUnlocked(game)) return 0;
  return Math.max(0, Math.min(game.ants.soldier || 0, Math.floor(game.protein / job.cost)));
}

export function trainSpecialists(id, count) {
  const job = specialistOf(id);
  const n = Math.min(Math.floor(count), specialistTrainable(id));
  if (!job || !(n > 0)) return null;
  game.protein -= n * job.cost;
  game.ants.soldier -= n;
  game.ants[id] = (game.ants[id] || 0) + n;
  game.stats.trained = (game.stats.trained || 0) + n;
  return { id, trained: n, spent: n * job.cost };
}

export function researchClose() {
  const done = research(game);
  if (done) save();
  return done;
}

export function setEntrance(closed) {
  plans.doorByHand(game);
  return entrance(game, closed);
}

export function buildRoom(kind, spot) {
  return settled(putUp(kind, spot));
}

export const raiseUnique = (id, part) => settled(putUpHall(id, part));
function putUpHall(id, part) {
  const done = buildHall(game, id, part);
  if (done) teach(game, "excavator", BUILD_EXP);
  return done;
}

// raising anything teaches the excavator mutants, whoever ordered it
function putUp(kind, spot) {
  const done = build(game, kind, spot);
  if (done) teach(game, "excavator", BUILD_EXP);
  return done;
}

export const rankUp = m => settled(raiseRank(game, m));
export const rankUpEveryone = () => settled(rankUpAll(game, 0));

export function moveRoom(from, to) {
  return settled(move(game, from, to));
}

// what the player settles below 2 m (forks.js); each is kept at once
function settled(done) {
  if (done) save();
  return done;
}
export const chooseWay = side => settled(forks.chooseWay(game, side));
export const settleNest = (index, moveIn) => settled(forks.settleNest(game, index, moveIn));
export const takeCavern = index => settled(forks.takeCavern(game, index));
export const setWar = (index, on) => settled(forks.setWar(game, index, on));
// the orders on the Plans tab (plans.js)
export const beginStudy = id => settled(plans.wantStudy(game, id));
export const setPlan = (key, value) => { plans.setPlan(game, key, value); save(); };
export const addPlanStep = step => settled(plans.addStep(game, step));
export const changePlanStep = (index, to) => settled(plans.changeStep(game, index, to));
export const raisePlanStep = index => settled(plans.raiseStep(game, index));
export const addPlanWay = way => settled(plans.addWay(game, way));
export const dropPlanWay = index => settled(plans.dropWay(game, index));
export const restartPlanWays = () => { plans.restartWays(game); save(); };

// Builders' Instinct raises a building once the colony is pressing on it: the gallery
// when the nest is nine-tenths full, the brood room when every place is taken.
// Buildings come before upgrades, because a full nest can use nothing else.
// While the nest or the brood is full nothing can be laid, so the food for a
// dear level gathers by itself; what is not pressing is bought only when it
// costs less than EASY seconds of food.
export const EASY = 20;
// ...and the brood room, the royal chamber and the working faces, which used to
// wait until they were the limit, below this. A colony short of food never fills
// its brood, so it kept a queen in a bare hole at a price of nothing. Dearer than
// this they cost a young colony more than they bring, and faces with no digger
// to stand at them bring next to nothing.
export const easyPrice = kind => !["brood", "royal", "workings"].includes(kind) ? EASY : kind !== "workings" || diggers(game) > 0 ? 2 : 1;
const HILLS_CUT = new Set(["brood", "royal", "workings"]);

// What laying ran into on the tick before. Asked for only before laying, the
// answer hung on how long a tick is: in one second the queen has new eggs ready
// and some of the brood has hatched, so neither ever looked like the limit, and
// a colony left to itself never got its royal chamber.
// Kept for each nest: with one note for all, a sister ticked in the background
// wiped it, and the nest being played never raised its brood room or its queen's.
const pressedBy = {};
function pressedHere() {
  const no = (game.seat && game.seat.no) || 1;
  return pressedBy[no] || (pressedBy[no] = { brood: false, royal: false });
}

export function buildNeededRooms() {
  autoRooms();
}

// A colony that pays in parts would have every drop taken as it came in, and its
// jars never fill (the Repletes are asked to fill them). So the ants pay a part
// only from full jars; a player may pay whenever they like.
function autoRaise(kind) {
  if (byInstalments(game, kind) && game.food < foodCap(game) * 0.9) return false;
  return putUp(kind);
}

// The orders a player can pick (builders.js). `gathered` is what came in over this
// step: it is shared out once, however many broods the step is cut into.
let gathered = 0;
function buildInOrder() {
  const idle = game.wingsShed && game.emerged > 0 && (nestSlots() <= 0 || game.eggs.length >= broodCapacity(game) || queenBound());
  const built = buildTick(game, gathered, idle);
  gathered = 0;
  for (let i = 0; i < built; i++) teach(game, "excavator", BUILD_EXP);
}

export function setBuildOrder(id) {
  if (!BUILD_ORDERS[id]) return false;
  // what was put by for one order goes back before the next one looks
  releaseBuildStore(game);
  setSetting("buildOrder", id);
  save();
  return true;
}

function hillsCut(kind) {
  return !onLand(game, "hills") || outOfRock(game, kind) || !needsSpace(game.dig[kind] || 0) ||
    HILLS_CUT.has(kind) && spacesFree(game) > HILLS_KEEP;
}

function autoRooms(pressing) {
  if (digBarred(game)) return;
  if (population(game) + game.eggs.length >= populationCap(game) * 0.9) autoRaise("gallery");
  // In the hills every storey uses up rock, so what the rest of the rock becomes
  // is the player's to say: by itself a colony starts a storey only of the room
  // it is short of, and keeps the last spaces for its galleries. It used to
  // start nothing but galleries, and stood for hours where nobody was looking.
  const cut = hillsCut;
  const pressed = pressedHere();
  if (cut("brood") && (pressed.brood || game.eggs.length >= broodCapacity(game))) autoRaise("brood");
  // the queen is the limit when her eggs run out with room still free
  if (cut("royal") && (pressed.royal || queenBound())) autoRaise("royal");
  pressed.brood = pressed.royal = false;
  if (cut("workings") && roomOpen(game, "workings") && diggers(game) > minePlaces(game)) autoRaise("workings");
  // Miners behind a closed entrance send their foragers into the mine as well
  else if (game.way === "mine" && cut("workings") && workersWait() && roomCost(game, "workings") < foodPerSecond(game) * EASY) autoRaise("workings");
  // the barn holds Herders back as the mine does everybody
  if (game.way === "herd" && cut("aphids") && herdsWanted()) autoRaise("aphids");
  if (pressing) return;
  const rate = foodPerSecond(game), easy = rate * EASY;
  for (const kind of ["brood", "royal", "workings"]) if (roomOpen(game, kind) && cut(kind) && roomCost(game, kind) < rate * easyPrice(kind) && !byInstalments(game, kind)) putUp(kind);
  // never in parts: that would eat the store the eggs are laid from
  for (const kind of ROOM_KINDS.slice(4)) if (roomOpen(game, kind) && cut(kind) && roomCost(game, kind) < easy && !byInstalments(game, kind)) putUp(kind);
  for (const id of HALL_IDS) {
    if (!hallOpen(game, id)) continue;
    if (!hallBuilt(game, id)) { if (hallPrice(game, id) < easy) putUpHall(id); continue; }
    for (const part in HALLS[id].parts) if (partLevel(game, id, part) < partTop(game, id) && hallPrice(game, id, part) < easy) putUpHall(id, part);
  }
}

// Laying spends the store down to the price of the next egg, so a colony that
// lives on one building would never have the food for its next level: Miners
// stood at a full mine for ten minutes. While that building is what holds it
// back and the price is no more than WAY_HOLD seconds of food, nothing is laid.
const WAY_HOLD = 45;
function saveForWay() {
  const kind = game.way === "mine" ? "workings" : game.way === "herd" ? "aphids" : null;
  if (!kind || digBarred(game) || byInstalments(game, kind) || !automationOn("autoBuild") || buildOrder(game) !== "need") return false;
  if (!roomOpen(game, kind) || !hillsCut(kind)) return false;
  const full = kind === "aphids" ? herdsWanted() : diggers(game) > minePlaces(game);
  return full && roomCost(game, kind) < foodPerSecond(game) * WAY_HOLD;
}

// foragers shut in with no place in the mine
function workersWait() {
  return entranceClosed(game) && !nestFlooded(game) && miningDiggers(game) + miningWorkers(game) >= minePlaces(game);
}

// more herders asked for than there are herds, and soldiers to watch more of them
function herdsWanted() {
  // a winter or a flood is no reason to dig a larger barn
  const herds = aphidPlaces(steadyLand(game));
  const share = automationOn("autoRatio") ? (casteShares(game).herder || 0) / 100 * population(game) : Infinity;
  return game.ants.herder >= herds && share > herds && herdsWatched(game, soldierCount(game)) > herds;
}

// She has laid all she has and the nest still has room for more.
export function queenBound() {
  if (digBarred(game) || !game.wingsShed) return false;
  return queenEggs(game) < 1 && nestSlots() > 0;
}

// How the next colony lives. null is no way, and so is one this line cannot take.
export function setNextWay(id) {
  if (!waysOpen(game)) return false;
  const way = cleanWay(id);
  if (way && wayBarred(game, way)) return false;
  setSetting("next", Object.assign({}, game.settings.next, { way }));
  return true;
}

export function setQueenName(name) {
  game.queenName = String(name || "").slice(0, 24);
  return game.queenName;
}

export function queenTitle() {
  return game.queenName ? "Queen " + game.queenName : "The queen";
}

// the report is shown once per return; the frame loop must not reopen it
export function markAwaySeen() {
  if (lastAway) lastAway.seen = true;
}

export function markSeen(key, count) {
  game.seen[key] = count;
}

export function setSetting(key, value) {
  game.settings[key] = value;
  return game.settings[key];
}

export function exportSave() {
  save();
  return encodeSave(game);
}

export function importSave(text) {
  touchTrials();
  const data = decodeSave(text);
  if (!data) return false;
  if (!stashSave(data)) return false;
  load();
  return true;
}

export function hardReset() {
  touchTrials();
  clearSaves();
  awayJob = awayMark = awayTotal = awayFlights = null;
  Object.assign(game, blankGame());
  lastAway = null;
  touchBrood();
  return true;
}

// No flying out of a trial. doFlight() refounds the colony, which would clear
// game.challenge as a side effect -- so a colony that pushed past 1,000 inside
// a trial could leave it through the Nuptial tab and be paid jelly for it.
// The gate a species with a hard cap is held to, which is the flat figure for
// everyone else. One source, so the milestone line, the Nuptial tab and the
// flight itself cannot disagree about what it takes.
// Posting Guards on the frontier. It is a click and only a click -- nothing
// posts or recalls on the player's behalf, the same rule that keeps laying,
// exiling and destroying in the player's hands.
export function garrisonCell(index, count) {
  const n = setGarrison(game, index, count);
  save();
  return n;
}

export function guardsAvailable() {
  return garrisonAvailable(game);
}

export function guardsPosted() {
  return garrisonedGuards(game);
}

export function flightGate(game) {
  return speciesFlightGate(game, PRESTIGE_UNLOCK);
}

// The map opens when raids do, and it opens MOSTLY EMPTY -- a full circle of
// red on the first frame reads as a defeat screen rather than as somewhere to
// go. It fills as the colony watches.
export function openHunt() {
  const h = initHunt(game);
  if (h.open) return false;
  h.open = true;
  h.spawnTimer = SPAWN_SECONDS;
  h.advanceTimer = ADVANCE_SECONDS;
  return true;
}

// the ants a flight is measured on and paid for
export function flightAnts() {
  return lineAnts(game, population(game));
}

export function flightReady() {
  return !challengeActive(game) && flightAnts() >= flightGate(game) && queensReady(game) > 0;
}

// Winged queens (alates.js). Never in a trial, where nobody can fly.
export function queenSpace() {
  if (challengeActive(game) || !game.wingsShed) return 0;
  return Math.max(0, queensMost() - queensReady(game) - queensGrowing(game));
}

// how many winged queens the nest can keep now, ready and growing together
export function queensMost() {
  return (lastBroodOn(game) ? lastRoom : queenRoom)(flightAnts(), flightGate(game));
}

// The last brood (alates.js). From the second colony on, once the colony is
// large enough to fly. It ends with the flight, or the player calls it off.
export function lastBroodOpen() {
  return !challengeActive(game) && game.wingsShed && (game.stats.flightsEver || 0) > 0 &&
    !lastBroodOn(game) && flightAnts() >= flightGate(game);
}

export function startLastBrood() {
  if (!lastBroodOpen()) return false;
  beginLast(game);
  // orders for more queens than fit would call off what the player began
  if (wingsWork() && queensMost() < game.settings.wings.queens) game.settings.wings.on = false;
  touchBrood();
  save();
  return true;
}

// returns how many queens the nest has no room for any more
export function endLastBrood() {
  if (!lastBroodOn(game)) return 0;
  // or the orders would begin it again at once
  if (wingsWork()) game.settings.wings.on = false;
  const gone = endLast(game, flightAnts(), flightGate(game));
  touchBrood();
  save();
  return gone;
}

export function raiseQueens(count) {
  const n = raise(game, Math.min(count, queenSpace()), flightAnts(), flightGate(game), game.tally.rate || foodPerSecond(game));
  if (n) save();
  return n;
}

export function flightLands() {
  return flightPlaces(game);
}

// Only the nest being played flies. Her sisters belong to the layer above, so
// they stand, and each is paid for once: when her own colony flies.
export function flightReward() {
  return flightAnts() >= flightGate(game) ? sheet(game).jelly : 0;
}

// The three places she could come down, kept until she goes (landing.js).
export function landingOffers() {
  const fresh = !game.landing || !game.landing.offers;
  const offers = offersFor(game);
  if (fresh) save();
  return offers;
}

// `offer` is the landing place picked from landingOffers(); without one she
// comes down on neutral land.
//
// `sister` is a nest in the background flying by herself: she lives on as she did, is
// paid a part (SISTERS.pays), and her flight is in no list, no record and no gate.
export function doFlight(offer, auto, sister) {
  if (!flightReady()) return 0;
  const way = sister ? game.way : game.settings.next.way, level = sister ? dangerLevel(game) : game.settings.next.danger;
  const earned = bankFlight(auto, sister);
  const together = queensAt(game, offer);
  refoundColony(null, true, offer);
  foundTogether(game, together);
  // the ants who walked along (Colony Fission)
  game.ants[mainCaste(game)] += trait(game, "fission");
  // what was picked for the next colony is this one's from here on
  beginWay(game, way);
  settleRooms(game);
  beginDanger(game, level);
  if (habitatOf(game) && !auto) chronicle("land", habitatOf(game));
  return earned;
}

// ------------------------------------------------------- automatic flights
//
// The rules are in autoflight.js. This is asked once at the end of every tick of
// the nest being played, so nothing below it is left working on a colony that has
// just been founded.
let wingsHand = false;
// the flight window is open, and a choice being made there is the player's
export function holdWings(on) { wingsHand = !!on; }

export function buyWings() {
  if (!purchaseWings(game)) return false;
  save();
  return true;
}

export function setWings(key, value) {
  game.settings.wings = cleanWings(Object.assign({}, game.settings.wings, { [key]: value }));
  // in a last brood nothing grows any more, so no more can be asked for than fit
  if (lastBroodOn(game)) game.settings.wings.queens = Math.max(1, Math.min(game.settings.wings.queens, queensMost()));
  save();
  return game.settings.wings;
}

export function wingsWork() {
  return wingsOwned(game) && !wingsHeld(game);
}

// what the colony can grow to at all: an Army ant's column has an end
export function wingsMost() {
  return nomadic(game) ? Math.floor(populationCap(game) * 0.9) : Infinity;
}

function wingsTick() {
  if (wingsHand || !wingsWork() || !game.wingsShed) return;
  const order = game.settings.wings;
  flyBy(order, queens => {
    awaySum(true);
    if (!(doFlight(wingsPlace(order, flightLands()), true) > 0)) return;
    awaySum(false);
    const flown = game.flights[0];
    if (awayFlights) awayFlights.push(Object.assign({ to: habitatOf(game) }, flown));
    else announce(game, "selfFlight", flown.jelly, queens);
  });
}

// A sister told to fly does it the same way, with orders of her own, and nobody
// has to have bought anything. Like there, the line has to have flown once itself.
function sisterWings() {
  if (game.challenge || !game.wingsShed || !(game.prestige.flightsTaken > 0)) return;
  flyBy(SISTERS.wings, () => {
    const seat = game.seat, paid = doFlight(wingsPlace(SISTERS.wings, flightLands()), true, true);
    if (!(paid > 0)) return;
    seat.flown = (seat.flown || 0) + 1;
    seat.paid = Math.round(((seat.paid || 0) + paid) * 10) / 10;
  });
}

function flyBy(order, fly) {
  const next = wingsNext(order, { ants: flightAnts(), gate: flightGate(game), ready: queensReady(game),
    growing: queensGrowing(game), last: lastBroodOn(game), open: lastBroodOpen(), most: wingsMost() });
  if (next.do === "begin") { beginLast(game); touchBrood(); }
  else if (next.do === "off") { endLast(game, flightAnts(), flightGate(game)); touchBrood(); }
  else if (next.do === "raise") raise(game, Math.min(next.raise, queenSpace()), flightAnts(), flightGate(game), game.tally.rate || foodPerSecond(game));
  else if (next.do === "fly") fly(queensReady(game));
}

// A step of the time nobody watched. The first minutes of a colony decide how
// fast it is on its feet, and in steps of a minute or more she lays one egg where
// she would have laid ten: short steps there, for the colonies founded unwatched.
export function awayStep(step) {
  return wingsWork() && (game.runTime || 0) < WINGS.young ? Math.min(step, WINGS.fine) : step;
}

// The Danger of the next colony, and one level less for this one (danger.js).
export function pickDanger(level) {
  const next = game.settings.next;
  next.danger = Math.max(0, Math.min(dangerReach(game), Math.floor(level) || 0));
  save();
  return next.danger;
}

export function stepDangerDown() {
  if (!stepDown(game)) return false;
  save();
  return true;
}

// What a flight pays, whatever ends the colony. A trial and a new matriline
// begin from a colony that could fly as well, and ending it for nothing was a
// trap: the same player flying first and entering second was paid.
//
// An automatic flight (`auto`) pays its jelly and stands in the list of flights.
// Everything that counts flights leaves it out.
function bankFlight(auto, sister) {
  const result = sheet(game);
  if (sister) for (const at of [result, result.kinds || {}]) for (const key of ["jelly", "brood", "battle", "store"]) {
    if (at[key]) at[key] = Math.round(at[key] * SISTERS.pays * 10) / 10;
  }
  const earned = result.jelly;
  const gate = game.matriline;
  if (!sister) gate.gate = Math.round((jellyBanked(game) + Math.min(FLIGHT_COUNTS, earned)) * 100) / 100;
  if (!auto) gate.big = Math.max(gate.big || 0, flightAnts());
  // keep the running totals clean: the payout carries one decimal now
  if (result.kinds) {
    const have = Object.assign(blankKinds(), game.prestige.kinds);
    for (const kind in have) have[kind] = Math.round((have[kind] + result.kinds[kind]) * 100) / 100;
    game.prestige.kinds = have;
  } else game.prestige.royalJelly = Math.round((game.prestige.royalJelly + earned) * 100) / 100;
  if (!sister) recordFlight(game, result, { land: habitatOf(game), way: game.way, danger: dangerLevel(game), auto: !!auto });
  game.prestige.royalJellyTotal = Math.round((game.prestige.royalJellyTotal + earned) * 100) / 100;
  game.stats.jellyEver = Math.round(((game.stats.jellyEver || 0) + earned) * 100) / 100;
  if (sister) {
    noteSelfFlight(earned, "sisterFlight");
    return earned;
  }
  game.best.jelly = Math.max(game.best.jelly || 0, earned);
  if (auto) {
    game.stats.autoFlights = (game.stats.autoFlights || 0) + 1;
    noteSelfFlight(earned);
    return earned;
  }
  game.prestige.flightsTaken += 1;
  chronicle("flight", earned.toFixed(2), Math.round(population(game)));
  const opened = openByFlight(game);
  if (opened && dangerOpen(game)) chronicle("danger", opened);
  // Lifetime totals the achievement tracks read instead of the resettable
  // fields. A matriline reset zeroes flightsTaken and royalJellyTotal, and
  // measured that cost 25 tiers -- 8 from the flights track and 17 from royal
  // jelly -- which also shrinks the pool the Instincts are bought from. A track
  // must never lose a tier because a layer above it reset.
  game.stats.flightsEver = (game.stats.flightsEver || 0) + 1;
  // both counters feed layer 2: the matriline's own total is what Haplotype is
  // paid on, and the per-species total is one of the three roads to finishing a
  // species. The per-species one is a lifetime stat, so a species half-finished
  // in one matriline keeps its progress into the next.
  const m = game.matriline || (game.matriline = { flights: 0 });
  m.flights = (m.flights || 0) + 1;
  const flown = Object.assign({}, game.stats.speciesFlights || {});
  const line = currentSpecies(game);
  flown[line] = (flown[line] || 0) + 1;
  game.stats.speciesFlights = flown;
  const extra = Object.assign({}, game.stats.speciesQueens || {});
  extra[line] = (extra[line] || 0) + extraQueens(game, queenRoom(flightAnts(), flightGate(game)));
  game.stats.speciesQueens = extra;
  return earned;
}

// Everything that outlives a colony. A nuptial flight, entering a trial and
// leaving one all found a new colony and keep exactly this much.
// A new colony is founded somewhere new, so the ground it held is not its
// ground any more -- but a MERGED tier was taken permanently and is banked
// against the line rather than the nest. So the board resets and the tier
// count does not, which is what makes pushing a circle to completion worth
// doing before flying.
// `keepFood` is opt-in and only the flight asks for it. Every other caller
// founds a colony that genuinely starts from nothing, which is what a trial and
// a matriline reset are FOR.
//
// It ends the nest being played and nothing above it. The sister nests, and the
// number, the home ground and the traits of this one, are the supercolony's:
// only the crossing (below) takes them, and the circles with them.
function refoundColony(extra, keepFood, offer) {
  keepDangerOpen(game);
  const plan = plans.carryPlan(game);
  const bankedTier = circlesTaken(game);
  restSeat(game);
  const surviving = {
    kin: game.kin,
    prestige: game.prestige,
    achievements: game.achievements,
    achievementPoints: game.achievementPoints,
    achievementXp: game.achievementXp,
    achievementLevel: game.achievementLevel,
    peakAchievementLevel: game.peakAchievementLevel,
    peakPopulation: game.peakPopulation,
    peakCastes: game.peakCastes,
    peakStrength: game.peakStrength,
    peakUpgrades: game.peakUpgrades,
    best: game.best,
    flights: game.flights,
    stats: game.stats,
    settings: game.settings,
    seen: game.seen,
    library: game.library,
    queenName: game.queenName,
    challenges: game.challenges,
    instincts: game.instincts,
    // The matriline outlives every colony AND every flight -- it is the layer
    // above them. Without this the reset wiped the species it had just
    // committed to, along with the whole tree that paid for the inheritance.
    matriline: game.matriline,
    // Trophies are a lifetime collection, like achievements: what the line has
    // ever beaten, it has beaten. Nothing a reset does can take one back.
    trophies: game.trophies,
    trophyKills: game.trophyKills,
    nests: game.nests,
    seat: game.seat,
    traits: game.traits,
    moments: game.moments,
    // the flight itself is written into it just before this, and so is the Danger it opened
    chronicle: game.chronicle,
    plan,
    research: game.research
  };
  const keptFood = keepFood ? (game.food || 0) * Math.min(1, instinctKeptFood(game) + (traitDeep(game, "crop") ? CROP_KEPT : 0)) : 0;
  Object.assign(game, blankGame());
  Object.assign(game, surviving, extra || {});
  forgetColonyMoments(game);
  touchBrood();
  // Living Memory: a daughter leaves with a full crop. Applied after the wipe
  // rather than carried in `surviving`, because it is a share of what was
  // standing and not a field that persists.
  game.food = keptFood;
  // ...and it was put by in the colony before, so this one's score does not count it
  setAside(game, keptFood);
  // A fresh board on fresh ground, and the tiers already taken carried across.
  // The board reopens straight away for a line that has already flown -- the
  // ground is new, but knowing there IS ground is not something a colony
  // relearns. openHunt() rolls a fresh circle on the next tick.
  game.hunt = { cells: null, tier: bankedTier, open: false, march: null,
    spawnTimer: 0, advanceTimer: 0 };
  // ...and the land under it is rolled here, or is the one she picked
  landAt(game, offer, !digBarred(game));
  settleLife();
}

// The colony lives like the ant who founds it, and goes on so while it stands.
function settleLife() {
  beginLife(game);
  if (lifeWay(game)) beginWay(game, null);
  // nobody is sent to die for a shaft that cannot be dug
  if (lives(game, "unburied") && digBarred(game)) setLifeOrder(game, 0);
  if (game.life) game.nextCaste = plainCaste(game);
}

// One trial at a time for the whole line: the ladder is the line's, not a nest's.
export function trialElsewhere() {
  return nestList(game).find(n => n.challenge) || null;
}

export function enterChallenge(id) {
  if (!challengesUnlocked(game) || game.challenge || trialElsewhere()) return false;
  const challenge = challengeById(id);
  if (!challenge || !challenge.open || challengeLevel(game, id) >= openTrialLevels(game, challenge)) return false;
  if (flightReady()) bankFlight();
  setBack(challenge);
  foundTrial(challenge);
  return true;
}

// Entering a great trial takes the cleared levels of every trial below it, and
// with them the food each of them gave. What they taught is read from the record,
// which nothing takes.
function setBack(challenge) {
  if (challenge.group !== "great") return;
  game.challenges = levelsLeft(game);
}

function foundTrial(challenge, land) {
  refoundColony({ challenge: challenge.id }, false, land);
  // protein brought home is counted for the line's whole life, so from here on
  game.trial = { from: game.stats.proteinEarned || 0, won: 0, lost: 0 };
  if (challenge.kind === "herd") beginWay(game, "herd");
}

export function abandonChallenge() {
  if (!game.challenge) return false;
  refoundColony({ challenge: null });
  return true;
}

// the target is met but the level is not banked until the player says so --
// a colony that dissolved itself the moment it hit 600 would be a nasty
// surprise in the middle of a run
// every figure a trial might be measured against, gathered in one place
function challengeValues() {
  return { population: population(game), foodRate: foodPerSecond(game),
    runFood: (game.run && game.run.foodEarned) || 0, holds: foodCap(game),
    chains: kindOn(game, "chain") ? chainsNow() : 0 };
}

// One of Each: as many whole chains as there are ants of the rarest kind in them
function chainsNow() {
  return Math.min(...chainKinds(game).map(id => id === "soldier" ? soldierCount(game) : game.ants[id] || 0));
}

// The Watch Outside: a share of everyone indoors goes out for good.
export const WATCH_SHARE = 0.08;
export function watchSize() {
  return Math.max(0, Math.min(Math.floor(population(game)) - 10, Math.ceil(population(game) * WATCH_SHARE)));
}
export function sendWatch() {
  if (!kindOn(game, "watch") || !(watchSize() > 0)) return 0;
  const share = watchSize() / Math.max(1, CARRIED_OUT.reduce((n, id) => n + (game.ants[id] || 0), 0));
  let out = 0;
  for (const id of CARRIED_OUT) {
    const n = Math.min(game.ants[id] || 0, Math.round((game.ants[id] || 0) * share));
    game.ants[id] -= n;
    out += n;
  }
  trialState(game).watch = (trialState(game).watch || 0) + out;
  clampGarrisons(game);
  save();
  return out;
}

export function challengeMet() {
  return challengeTargetMet(game, challengeValues());
}

// how far along this trial's own measure the colony is
export function challengeCount() {
  return challengeProgress(game, challengeValues());
}

export function completeChallenge() {
  touchTrials();
  if (!challengeMet()) return false;
  const id = activeChallenge(game).id;
  const line = currentSpecies(game);
  const at = challengeLevel(game, id);
  // the first time a level is cleared by anyone, what it asked is kept with it
  if (at >= bestTrialLevel(game, id)) {
    const asks = Object.assign({}, game.stats.trialAsk);
    asks[id] = Object.assign({}, asks[id], { [at]: askNow(game, id, at) });
    game.stats.trialAsk = asks;
  }
  const higher = bankLevel(id);
  // the lifetime count stays global: the achievement track reads it, and a
  // track must never lose a tier because the line changed species
  game.stats.challengeLevels = (game.stats.challengeLevels || 0) + 1;
  const best = Object.assign({}, game.stats.bestTrial || {});
  const bestMine = Object.assign({}, best[line] || {});
  bestMine[id] = Math.max(bestMine[id] || 0, at + 1);
  best[line] = bestMine;
  game.stats.bestTrial = best;
  if (higher) game.matriline.trialLevels = (game.matriline.trialLevels || 0) + 1;
  refoundColony({ challenge: null });
  keepAutomation();
  return true;
}

// One more level of a trial for this line. Returns whether the line stands higher
// on it now than ever before: a great trial sets levels back, and the same one
// climbed twice pays its Haplotype once.
function bankLevel(id) {
  const line = currentSpecies(game);
  const mine = Object.assign({}, (game.challenges || {})[line]);
  mine[id] = challengeLevel(game, id) + 1;
  game.challenges = Object.assign({}, game.challenges, { [line]: mine });
  const m = game.matriline, was = (m.climbed && m.climbed[id]) || 0;
  m.climbed = Object.assign({}, m.climbed, { [id]: Math.max(was, mine[id]) });
  return mine[id] > was;
}

// ----------------------------------------------------- a trial played by itself
//
// autotrial.js plays a level somebody in the record has cleared: the same trial,
// founded and ticked as if the player had entered it, but in a colony of its own
// beside this one. `aside` is that colony. It takes the place of `game` only
// while playAside() runs and steps out again before anything else looks, so
// what is standing here goes on, a raid in there kills nobody, a loss costs
// nothing, and a page closed in the middle has lost nothing but the few seconds.
// Only a cleared level comes out of it (bankAside).
let inAside = false;

function trade(into) {
  const out = Object.assign({}, game);
  for (const key in game) if (!(key in into)) delete game[key];
  Object.assign(game, into);
  touchBrood();
  return out;
}

export function canPlayAside(id) {
  const challenge = challengeById(id);
  return !!challenge && !inAside && !awayJob && !game.challenge && !trialElsewhere() && challengesUnlocked(game) &&
    challengeAvailable(game, challenge) && levelsToRepeat(game, challenge) > 0;
}

// `ready` sets the colony up as the player would (autotrial.js)
export function openAside(id, ready) {
  if (!canPlayAside(id)) return null;
  const aside = { id, line: currentSpecies(game), resets: game.matriline.resets, level: challengeLevel(game, id), colony: null };
  const copy = {};
  // what a new colony leaves behind is not copied: the nests, the brood, the map
  for (const key in game) if (!["eggs", "nests", "hunt", "dig", "moments"].includes(key)) copy[key] = structuredClone(game[key]);
  const blank = blankGame();
  for (const key of ["eggs", "nests", "dig"]) copy[key] = blank[key];
  copy.hunt = Object.assign({}, blank.hunt, { tier: game.hunt.tier });
  // on the land the colony stands on: drawing a new one takes longer than the trial
  const land = game.hunt.land;
  const stood = trade(copy);
  inAside = true;
  try {
    foundTrial(challengeById(id), land ? { habitat: "hills", land } : null);
    game.landing = cleanLanding(null);
    if (ready) ready();
  } finally { aside.colony = trade(stood); inAside = false; }
  return aside;
}

export function playAside(aside, play) {
  if (inAside) return undefined;
  const stood = trade(aside.colony);
  inAside = true;
  try { return play(); } finally { aside.colony = trade(stood); inAside = false; }
}

// the level it cleared, if the line is still the one that sent it in
export function bankAside(aside) {
  if (currentSpecies(game) !== aside.line || game.matriline.resets !== aside.resets ||
      challengeLevel(game, aside.id) !== aside.level || !canPlayAside(aside.id)) return false;
  if (bankLevel(aside.id)) game.matriline.autoLevels = (game.matriline.autoLevels || 0) + 1;
  save();
  return true;
}

function keepAutomation() {
  const p = game.prestige;
  for (const id of keptIds(game)) if (id !== "autoShed" && p.upgrades.indexOf(id) < 0) p.upgrades.push(id);
}

// ------------------------------------------------------------- layer 2
//
// The matriline reset clears everything layer 1 gave the line -- the jelly, the
// whole lineage, the lot -- and hands back only what the matriline tree has
// bought the right to inherit. That is what makes the tree's first purchases
// worth making: without them a second matriline replays four and a half hours
// of content the player has already finished.
//
// `how` says which of her choices it is (tree.js choicesOf): an ant one tier up,
// a new line, or the same ant once more. Only going up asks for a flight of her size.
export function matrilineChoices() {
  const ready = matrilineReady(game), sized = evolveSized();
  return choicesOf(game).map(c => Object.assign({ open: ready && (c.how !== "up" || sized) }, c));
}

export function evolveSized() {
  return sizeReached(game, flightReady() ? flightAnts() : 0) >= sizeNeeded(game);
}

// what a matriline begun now pays
export function matrilinePays(how) {
  return Math.round((haplotypeEarned(game, flightReady() ? 1 : 0) + (how === "up" ? EVOLVE_HAPLOTYPE : 0)) * 10) / 10;
}

export function doMatrilineReset(id, how) {
  touchTrials();
  const choice = matrilineChoices().find(c => c.open && c.id === id && (!how || c.how === how));
  if (!choice) return 0;
  if (flightReady()) bankFlight();
  const earned = haplotypeEarned(game) + (choice.how === "up" ? EVOLVE_HAPLOTYPE : 0);
  // Retained Royalty keeps a share of the JELLY IN HAND, uncapped. It used to
  // be capped at the price of the lineage, which meant a player who had banked
  // 160,000 kept 43 of it -- an insulting number for a node costing ten
  // haplotype. What must not carry is royalJellyTotal: that is the figure the
  // next matriline's gate is measured against, so it resets to nothing and the
  // gate is genuinely re-earned. The achievement track reads stats.jellyEver
  // instead, so zeroing it costs no tiers.
  const keep = Math.round(jellyInHand(game) * jellyKept(game) * 10) / 10;
  const inherited = inheritedPrestige(game);
  const m = game.matriline;
  const was = m.species;

  m.haplotype = Math.round((m.haplotype + earned) * 100) / 100;
  m.haplotypeTotal = Math.round((m.haplotypeTotal + earned) * 100) / 100;
  m.resets += 1;
  if (choice.how === "start" && greatLevel(game) >= 3) leaveHeirloom(m);
  m.path = pathAfter(game, choice);
  m.species = choice.id;
  if (choice.how !== "stay") announce(game, "newAnt", choice.id);
  m.gate = m.big = 0;
  m.flights = 0;
  m.trialLevels = m.autoLevels = 0;
  m.climbed = Object.assign({}, (game.challenges || {})[choice.id]);

  // The nest she is played in becomes the new ant, whatever it was. Every other one
  // stays what it is.
  if (game.seat) game.seat.kind = null;
  for (const nest of nestList(game)) if (nest.seat && !nest.seat.kind && choice.id !== was) nest.seat.kind = was || GENERIC;
  // the ladder a sister nest was climbing belonged to the old line
  for (const nest of nestList(game)) {
    nest.challenge = null;
    // Her ants stay, but the line that raised them has been paid or let go: from
    // here she counts afresh, and the old line's winged queens fly for no one.
    nest.since = { ants: 0, won: nest.raidsWon || 0 };
    nest.alates = blankGame().alates;
    // what she dared was the old line's strength, and she starts again without it
    nest.danger = blankDanger();
    // a way the new kind of ant cannot live by would only cost her the food
    if (nest.way && !nest.life && wayBarred(game, nest.way)) nest.way = null;
    // ...and neither what they beat nor what they put by is this line's
    nest.tally = Object.assign(blankTally(), { aside: (nest.food || 0) + ((nest.plan && nest.plan.saved) || 0),
      from: nest.runTime || 0, look: nest.runTime || 0 });
  }
  refoundColony({ challenge: null, research: greatLevel(game) >= 1 ? game.research : cleanResearch(null) });
  noteSisters(game);
  // A species whose optimum shares differ from the generic ones says so, and
  // committing to her is where they are set -- the automation would otherwise
  // go on laying to a default measured for a different animal.
  suitShares(was);
  // what the old line could hold says nothing about a line with nothing bought
  game.settings.next.danger = 0;
  game.settings.wayShares = {};
  game.prestige = {
    royalJelly: keep,
    royalJellyTotal: 0,
    flightsTaken: 0,
    upgrades: inherited.filter(id => id !== "autoShed"),
    table: {},
    // what was kept is plain again and fits any line
    kinds: blankKinds()
  };
  return earned;
}

// The third level of the great trial: a line that begins again leaves one level of
// its strongest trait to every line after it. Of two as strong, the newer one.
function leaveHeirloom(m) {
  const had = traitsOfPath(m.path || []);
  let best = null;
  for (const id in had) if (!best || had[id] >= had[best]) best = id;
  if (best) m.heirlooms = (m.heirlooms || []).concat([best]);
}

// The caste shares go with the ant: hers if she has some, and the ordinary ones
// back after an ant who had, unless the player has set others since.
function suitShares(was) {
  const mine = speciesRatios(currentSpecies(game)), hers = speciesRatios(was), now = game.settings.ratios;
  if (mine) game.settings.ratios = mine;
  else if (hers && Object.keys(hers).every(id => hers[id] === now[id])) game.settings.ratios = blankGame().settings.ratios;
}

// Makes the line an ant without a reset: for test saves and the tests.
export function becomeAnt(id) {
  const m = game.matriline, was = m.species;
  m.species = antById(id) ? id : null;
  m.path = m.species ? wayTo(id) : [];
  suitShares(was);
  settleLife();
}

// ------------------------------------------------------------- layer 3
//
// The crossing: the one reset of the supercolony, and the only thing that ends
// it. A few workers and a queen are carried over the sea, which is how the real
// ones spread, and everything on the old coast stays there: every nest, the
// circles, and both layers below. What the daughters leave is kin scent.
//
// Trial levels go with the matrilines that cleared them. The masteries are read
// off the best level any line ever reached and belong to the achievements, which
// no reset takes, so the record is folded under a name that is no species.
export function doCrossing() {
  touchTrials();
  if (!crossingReady(game)) return 0;
  const left = endKin(game);
  chronicle("kin", left.nests, left.earned);
  const past = {};
  for (const challenge of CHALLENGES) {
    const top = bestTrialLevel(game, challenge.id);
    if (top) past[challenge.id] = top;
  }
  // shares laid down for a species go with her
  if (speciesRatios(currentSpecies(game))) game.settings.ratios = blankGame().settings.ratios;
  game.settings.wayShares = {};
  game.nests = [];
  game.seat = null;
  game.traits = [];
  game.settings.next.danger = 0;
  refoundColony({ challenge: null, challenges: {}, research: cleanResearch(null) });
  game.hunt.tier = 0;
  game.stats.bestTrial = { past };
  game.stats.speciesFlights = {};
  game.stats.speciesQueens = {};
  const old = game.matriline;
  game.matriline = blankGame().matriline;
  if (greatLevel(game) >= 2) for (const key of ["haplotype", "haplotypeTotal", "upgrades"]) game.matriline[key] = old[key];
  game.matriline.heirlooms = old.heirlooms;
  game.prestige = Object.assign(blankGame().prestige, { upgrades: inheritedPrestige(game).filter(id => id !== "autoShed") });
  save();
  return left.earned;
}

export function buyInstinct(id) {
  const instinct = instinctById(id);
  if (!instinct || instinctOwned(game, id) || !instinctsOpen(game)) return false;
  if (instinctPoints(game) < instinct.cost) return false;
  game.instincts = (game.instincts || []).concat([id]);
  return true;
}

export function buyMatrilineUpgrade(id) {
  const upgrade = matrilineUpgradeById(id);
  if (!upgrade || matrilineUpgradeOwned(game, id)) return false;
  const m = game.matriline;
  if (!m || m.haplotype < upgrade.cost) return false;
  m.haplotype = Math.round((m.haplotype - upgrade.cost) * 100) / 100;
  m.upgrades = m.upgrades.concat([id]);
  return true;
}

export function buyPrestigeUpgrade(id) {
  const upgrade = PRESTIGE_UPGRADES.find(u => u.id === id);
  if (!upgrade) return false;
  if (prestigeUpgradeOwned(game, upgrade)) return false;
  if (game.prestige.royalJelly < upgrade.cost) return false;
  game.prestige.royalJelly -= upgrade.cost;
  game.prestige.upgrades.push(upgrade.id);
  return true;
}

// Levels, not lines. The three upgrade achievement tracks read these, and
// counting lines would have dropped their tops from 29 to 12 -- taking tiers,
// and with them achievement levels, off every save that already passed them.
function recordUpgradePeaks(game) {
  const peaks = game.peakUpgrades || (game.peakUpgrades = { all: 0, colony: 0, combat: 0 });
  const colony = levelsOwned(game, "colony");
  const combat = levelsOwned(game, "combat");
  let deepest = 0;
  for (const line of UPGRADES) deepest = Math.max(deepest, upgradeLevel(game, line));
  peaks.deepest = Math.max(peaks.deepest || 0, deepest);
  peaks.all = Math.max(peaks.all || 0, colony + combat);
  peaks.colony = Math.max(peaks.colony || 0, colony);
  peaks.combat = Math.max(peaks.combat || 0, combat);
}

// Buys ONE level. An extended level can cost food and protein at once, so the
// cost is a pair rather than an amount in a single currency.
export function buyUpgrade(id) {
  const line = UPGRADES.find(u => u.id === id);
  if (!line) return false;
  if (upgradeMaxed(game, line) || !upgradeUnlocked(game, line)) return false;
  const cost = nextLevelCost(game, line);
  if (!cost) return false;
  if (game.food < cost.food || game.protein < cost.protein) return false;
  game.food -= cost.food;
  game.protein -= cost.protein;
  game.upgrades = Object.assign({}, game.upgrades);
  game.upgrades[line.id] = upgradeLevel(game, line) + 1;
  return true;
}

// buys every level it can still reach and afford, which is what Nest Memory
// needs now that a line has more than one rung
export function buyUpgradeLevels(id) {
  let bought = 0;
  while (buyUpgrade(id)) bought++;
  return bought;
}

export function levelPoints(level) {
  return levelPointsFor(level);
}

export function checkAchievements() {
  const before = game.achievementPoints;
  recountAchievements();
  return game.achievementPoints - before;
}

export { totalXp, xpForLevel } from "./achievements.js";

function recountAchievements() {
  game.achievementPoints = totalTiers(game);
  game.achievementXp = totalXp(game);
  const earned = achievementLevelFor(game.achievementXp);
  // seeded from the saved level as well, so a colony that reached a level under
  // the old flat scoring keeps it without needing a migration
  game.peakAchievementLevel = Math.max(
    game.peakAchievementLevel || 0, game.achievementLevel || 0, earned);
  game.achievementLevel = game.peakAchievementLevel;
}

// What winter.js needs to know about the colony, read only when it asks.
function winterView(rate) {
  // what is put by for the winter is what comes from outside, and with it what
  // the colony lives on, wherever that is (ways.js)
  const gathered = g => Math.max(0, foodPerSecond(g) - (g.way === "mine" ? 0 : digMining(g)) - rootFood(g) - (g.way === "herd" ? 0 : aphidFood(g)));
  return { turns: !challengeActive(game) && (game.winter.phase !== "before" || runPeakCount(game, "population") >= WINTER.pop),
    closed: entranceClosed(game), rate,
    outside: () => gathered(game),
    keeps: cell => couldHold(game, cell),
    steady: () => {
      const day = Object.assign({}, steadyLand(game), { rallyTime: 0, wingStrip: 0,
        dig: Object.assign({}, game.dig, { closed: false }) });
      return { out: gathered(day), all: foodPerSecond(day) };
    } };
}

// what the ground taken this winter would pay if the thaw came now
export function winterPay() {
  return winterView(0).steady().all * thawSeconds(game, winterGround(game));
}

// `background` is set when this is a nest being run while the player is looking
// at another one. It stops the network ticking itself recursively, and it is the
// only difference between the two paths -- everything else a background nest
// does is exactly what a watched one does.
export function tick(dt, background) {
  if (!isFinite(dt) || dt <= 0) return;
  // A wing pays only for as long as it lasts. An offline chunk can be far
  // longer than the strip -- at an eight hour absence the step is 48s against
  // a 10s strip -- and would otherwise pay out several times over.
  const wingRate = wingYield(game);
  const wingSeconds = Math.min(dt, game.wingStrip || 0);
  // (what the winter store pays out is paid by winterTick)
  const foodRate = foodPerSecond(game) - storeRate(game);
  const earned = (foodRate - wingRate) * dt + wingRate * wingSeconds;
  const steady = steadyRate(game, foodRate);
  if (!background && !inAside) playedRate = Math.max(0, foodRate);
  game.food += earned;
  // a sister who sends food, or feeds an army on the road, does so before any of it is spent
  if (background && sending && sending.share > 0 && earned > 0) {
    const sent = Math.min(game.food, earned * sending.share, sending.most - sending.sent);
    game.food -= sent;
    sending.sent += sent;
  }
  game.stats.foodEarned += earned;
  // The high-water mark of what this LINE can produce with nothing holding it
  // back. A trial's target is a fraction of this, which is what makes the ask
  // self-scaling against every source of growth at once rather than against the
  // one mastery it used to read. Recorded outside a trial only, or a trial
  // would raise the bar it is being measured by.
  // reuses the rate already computed above -- calling foodPerSecond twice a tick
  // was the single most expensive thing this block could have done
  // a river bank in its rich minutes would raise that bar for ever, so they
  // are not counted
  if (!challengeActive(game) && landSurfaceMult(game) <= 1 && !isWinter(game) && foodRate > (game.stats.peakFoodRate || 0)) {
    game.stats.peakFoodRate = foodRate;
  }
  // Myrmecocystus holds its store in the bodies of living ants. What the colony
  // gathered it gathered -- the ladders count it -- but what it cannot hang up
  // it loses, so growing the nest is the only way to save.
  // It is lost only once this step is over: see spillOver().
  const holds = foodCap(game);
  if (holds > 0 && game.food > holds) {
    overflow = game.food - holds;
    game.food = holds;
  } else overflow = 0;
  // what THIS colony has gathered, which resets with it -- a trial that is
  // about sustaining output cannot be measured on a lifetime total
  if (game.run) game.run.foodEarned = (game.run.foodEarned || 0) + earned;
  // the line's own clock, so one nest drives it however many are running
  if (!background) game.stats.playtime += dt;
  game.runTime = (game.runTime || 0) + dt;

  if (game.wingStrip > 0) game.wingStrip = Math.max(0, game.wingStrip - dt);

  // the cooldown only starts once the rally is over, so the cycle is
  // RALLY_DURATION boosted then RALLY_COOLDOWN waiting
  if (game.rallyTime > 0) {
    game.rallyTime = Math.max(0, game.rallyTime - dt);
    if (game.rallyTime === 0) game.rallyCooldown = RALLY_COOLDOWN;
  } else if (game.rallyCooldown > 0) {
    game.rallyCooldown = Math.max(0, game.rallyCooldown - dt);
  }

  // the season turns before anything is spent, so what autumn puts by is put by
  const before = game.food;
  for (const e of winterTick(game, dt, winterView(foodRate))) {
    if (e.k === "thaw") {
      meltWater(game, WINTER.melt);
      if (huntUnlocked(game)) game.hunt.advanceTimer = Math.max(game.hunt.advanceTimer, WINTER.stir);
      if (e.first) chronicle("winter", game.winter.last);
    }
  }
  const winter = isWinter(game);
  const paid = Math.max(0, game.food - before);     // out of the store, and at the thaw

  if (!game.wingsShed && autoShedOn()) shedWings();
  // ...and strips them too. A player reported the instinct as broken because
  // she shed on landing and then sat there with four wings to click by hand --
  // two different acts, both called "wings", one automated. Four clicks on a
  // ten-second timer is a chore rather than a decision once you have flown
  // before, which is exactly what the flight is meant to sell.
  if (autoShedOn() && stripReady()) stripWing();
  plans.planTick(game, dt, earned + paid, background);
  gathered = earned + paid;
  runAutomation(dt);
  sampleBottleneck(dt);
  digTick(game, dt);
  mutantTick(game, dt, { forager: game.rallyTime > 0, nurse: game.eggs.length >= broodCapacity(game),
    scout: marchesOut(game).length > 0, gardener: bedsTended(game) >= 1,
    herder: aphidPlaces(game) > 0 && game.ants.herder >= aphidPlaces(game) });
  if (landTick(game, dt, { closed: entranceClosed(game), frozen: winter, population: population(game),
    eggProtein: EGG_PROTEIN_COST, fighters: FIGHTER_IDS,
    workers: ["forager", "digger", "herder", "gardener", "nurse", "excavator"] }).length) {
    touchBrood();
    clampGarrisons(game);
  }
  eventTick(game, dt, background);

  const rate = hatchRate(game);
  queensTick(dt, rate);
  // Away, a step is close to a minute and the brood can turn over several times
  // in it. Laid and hatched once a step, a colony with food to spare raised one
  // brood where a watched one raised five.
  const broods = game.eggs.length ? Math.min(MOST_BROODS, Math.max(1, Math.ceil(dt * rate / EGG_TIME))) : 1;
  for (let i = 0; i < broods; i++) {
    if (i) runAutomation(dt / broods, true);
    hatchTick(dt / broods, rate);
  }
  spillOver();
  waysTick(game, dt);
  lifeTick(game, dt, { closed: entranceClosed(game), winter, rally: game.rallyTime > 0, build: 1 / Math.sqrt(builderMult(game)),
    room: () => populationCap(game) / Math.max(1, population(game) + game.eggs.length), meat: n => slaughter(n) });
  tallyTick(game, dt, steady);
  outsideTick(dt, background);
}

// what the Keepers make of a part of the herd: a full one is worth this many minutes of hunting
function slaughter(n) {
  const got = n * LIFE.keeper.meat * aphidPlaces(steadyLand(game)) * 2;
  game.protein += got;
  game.stats.proteinEarned += got;
}

export function giveLifeOrder(o) {
  if (!setLifeOrder(game, o)) return false;
  save();
  return true;
}

// Winged queens are fed before the workers' brood. In the last brood they eat food
// too, also what a colony of jars had no room for (overflow).
function queensTick(dt, rate) {
  if (!lastBroodOn(game)) { alatesTick(game, dt, rate); return; }
  game.food += overflow;
  overflow = 0;
  const t = game.tally, had = game.food;
  alatesTick(game, dt, rate, exchangeReady(game) ? proteinPurchaseCost(game, 1) : 0, had - t.aside);
  t.spoils = Math.max(0, t.spoils - (had - game.food));
  const holds = foodCap(game);
  if (holds > 0 && game.food > holds) {
    overflow = game.food - holds;
    game.food = holds;
  }
}

const MOST_BROODS = 10;

function hatchTick(dt, rate) {
  const tended = broodCapacity(game);
  // What one larva eats across the whole of its larval stage. Camponotus
  // recycles nitrogen so it costs less; Atta's Gongylidia pays it outright.
  const proteinPerEgg = EGG_PROTEIN_COST * speciesProteinCostMult(game) / boost(game, "larva");
  const feedOn = game.settings.feedBrood !== false;
  // only the tended slots develop, so only they are walked -- scanning a
  // 187,000-egg queue every tick to skip all but the first 1,600 was wasted work
  // Walked FORWARD and compacted in one pass. It used to walk backwards and
  // splice each hatched egg out where it stood, which is O(n) per hatch and so
  // O(n^2) per tick -- with a million-ant colony hatching thousands of eggs a
  // tick that is the freeze. Survivors are written down over the gaps and the
  // untended tail is shifted once, at the end, only if anything actually
  // hatched.
  const limit = Math.min(tended, game.eggs.length);
  let write = 0;
  let hatchedThisTick = 0;
  // Everything constant for the whole tick, hoisted out of a loop that walks
  // every tended egg: at a million ants the brood runs to hundreds of
  // thousands, so a function call per egg is milliseconds of the frame.
  const allFounders = callowActive(game);
  const generation = foundingGeneration(game);
  const larvaFrom = LARVA_FROM * EGG_TIME;
  const larvaTo = LARVA_TO * EGG_TIME;
  const fedGain = FED_EGG_SPEED - 1;
  const unfed = unfedLarvaSpeed(game);
  const step = rate * dt;
  for (let i = 0; i < limit; i++) {
    const egg = game.eggs[i];
    // game.emerged is read live, not hoisted: it rises as eggs hatch inside
    // this very loop, and in the founding phase that is what decides whether
    // the next one out is a nanitic
    const founding = allFounders || game.emerged + i < generation;
    // A part-fed larva develops part-way between the two speeds rather than
    // falling off a cliff, so a colony that runs short of protein slows down
    // instead of stopping -- the same rule the old lump payment followed, made
    // continuous.
    const share = egg.paid !== undefined ? egg.paid : (egg.fed ? 1 : 0);
    egg.fed = share > 0;
    const at = egg.progress;
    const wasLarva = at >= larvaFrom && at < larvaTo;
    const pace = wasLarva && !founding && unfed < 1
      ? unfed + (FED_EGG_SPEED - unfed) * share : 1 + fedGain * share;
    const delta = step * pace * (founding ? NANITIC_HATCH_SPEED : 1);
    egg.progress = at + delta;
    // ...and now it eats, for the part of the larval window it just crossed.
    // Charged on the progress ACTUALLY made rather than on `rate * dt`: a fed
    // larva moves at up to double speed, so billing it at the unfed rate let it
    // outrun its own appetite and leave the stage having paid 0.72 of 1.00.
    // Summed over the stage this comes to exactly one egg's worth.
    if (wasLarva && share < 1 && !(proteinPerEgg > 0)) {
      // the Nitrogen Loop: what costs nothing is always there to eat
      egg.paid = Math.min(1, share + delta / LARVA_SPAN);
      egg.fed = true;
    } else if (wasLarva && share < 1 && feedOn && game.protein > 0) {
      const want = Math.min(1 - share, delta / LARVA_SPAN);
      const cost = Math.min(game.protein, want * proteinPerEgg);
      if (cost > 0) {
        game.protein -= cost;
        egg.paid = Math.min(1, share + cost / proteinPerEgg);
        egg.fed = true;
      }
    }
    if (egg.progress >= EGG_TIME) {
      const caste = allFounders || game.emerged < generation
        ? "nanitic" : egg.caste;
      const born = hatchMutant(game, caste);
      if (born) {
        chronicle(isHero(born) ? "hero" : "big", mutantName(game, born), born.t.length ? TRAITS[born.t[0]].name : "");
      } else {
        game.ants[caste]++;
      }
      game.emerged++;
      game.stats.eggsHatched++;
      hatchedThisTick++;
    } else {
      game.eggs[write++] = egg;
    }
  }
  if (hatchedThisTick) {
    if (game.since) game.since.ants += hatchedThisTick;
    // one shift of the queue behind the tended window, rather than one per egg
    for (let i = limit; i < game.eggs.length; i++) game.eggs[write++] = game.eggs[i];
    game.eggs.length = write;
    touchBrood();
    if (foundingQueens(game) > 1 && game.emerged >= generation) {
      chronicle("queens", settleFounders(game));
    }
  }
}

// The longest the fighting outside runs in one go, in seconds. A step with the
// page closed is close to a minute, and longer after a long night: a column that
// walks out and back in 24 seconds was gone for two whole steps, so attacks came
// to a nest with half its army out, which never happens with the page open.
const FIGHT_STEP = 10;

function outsideTick(dt, background) {
  const winter = isWinter(game);
  for (let left = dt, first = true; first || left > 1e-6; first = false) {
    const step = Math.min(left, FIGHT_STEP);
    left -= step;
    groundTick(step, winter, background);
    if (first) countsTick(dt, background);
    attackTick(step, winter, background);
  }

  if (!isUnlocked(game, game.nextCaste) || layableCastes(game).indexOf(game.nextCaste) < 0) {
    game.nextCaste = plainCaste(game);
  }
  checkAchievements();
  checkSpeciesFinished(game);
  discoverLibrary(game);
  if (!background) {
    noteLine(game);
    momentsTick(game, { superReady: superReady(), places: daughterPlaces(game) });
  }

  // ...and every other nest in the network runs too. Only the focused nest
  // drives this, or the network would tick itself once per nest per nest.
  if (!background && !inAside) {
    tickNests(dt);
    followScent();
    wingsTick();
  }
}

function groundTick(dt, winter, background) {
  // The ground around the nest. Monsters appear on the rim and walk inward,
  // and anything that walks into ground the colony holds has started a defence
  // battle where it stands -- there is no separate "it reached the centre".
  // opens with the soldiers, the same gate raids have always used
  if (raidsUnlocked(game) && !huntUnlocked(game)) openHunt();
  // A circle with nobody on it can be walked onto from its first second. Both
  // the first board and every merged one are seeded here, where the attacker's
  // base strength is known.
  if (huntUnlocked(game) && game.hunt.baseCount === 0 && game.hunt.baseLeft === 0 &&
      !game.hunt.cells.some(c => c.held || c.monster)) {
    seedBoard(game, monsterPower(game, true));
  }
  if (huntUnlocked(game)) {
    // in winter nothing comes and nothing that is there stirs
    const breach = winter ? { breached: [] }
      : huntTick(game, dt, monsterPower(game, true), undefined, spawnRate(game) * landSpawnMult(game));
    for (const cell of breach.breached) {
      // a breach is a raid, resolved by whatever is not away with the march
      const met = noteRaid(resolveRaidFor(game, cell));
      plans.afterFight(game, met, cell);
      if (!background && met && !met.won && !cell.wait) {
        announce(game, "groundLost", Object.values(met.dead || {}).reduce((n, x) => n + x, 0));
      }
    }
    // and the army in the field, which fights with only what was sent
    marchTick(game, dt, (cell, march) => {
      const fight = noteRaid(settleColumn(game, cell, march, resolveRaidFor(game, cell, true, march && march.share)));
      if (fight && march && march.auto && game.fights[0]) game.fights[0].auto = true;
      return fight;
    });
    // The high-water mark of ground held, which a reset must never walk back.
    // Counted rather than filtered: heldCells() allocates an array every tick
    // and only its length was ever wanted.
    let holding = 0;
    for (const c of game.hunt.cells) if (c.held && !c.monster) holding++;
    if (holding > (game.stats.peakHeld || 0)) game.stats.peakHeld = holding;
    // the nest's whole circle held: it counts for good, and the next scale opens
    groundWon(game);
    if (circleWhole(game)) {
      game.stats.circlesEver = (game.stats.circlesEver || 0) + 1;
      chronicle("circle", game.stats.circlesEver);
    }
    // the wider map opens a level at a time as the nest grows (worldmap.js)
    openLevels(game, runPeakCount(game, "population"));
    // and the Territory fights itself: pushes out and pushes back (territory.js)
    // nothing pushes out, or is pushed back, while the entrance is closed
    // the Doorstep comes first: columns at its own ground, Patrollers at what fell
    if (!entranceClosed(game) && !colonySleeps(game)) {
      for (const fight of homeGroundTick(game, dt)) noteRaid(fight);
      territoryTick(game, dt);
    }
    // the named neighbour lives on her own clock, closed entrance or not (rival.js)
    // and she keeps to her nest while it is winter
    for (const [what, name] of rivalTick(game, winter ? 0 : dt, winter || entranceClosed(game))) chronicle("rival", what, name);
  }
}

// what happens once a step, however long: the trial, the founders, the records
function countsTick(dt, background) {
  // the running trial: its sickness spreads, and a goal once met stays met
  if (!background && game.challenge && trialTick(game, challengeValues(), dt) === "stage") {
    // the last of the three tests asks for more than these ants can hold now
    game.trial.held = foodCap(game);
    announce(game, "trialStage", game.challenge);
  }

  if (!game.naniticsDied && game.runTime >= naniticLifespan(game) && game.ants.nanitic > 0) {
    chronicle("founders", game.ants.nanitic);
    game.ants.nanitic = 0;
    game.naniticsDied = true;
  }

  const pop = population(game);
  if (game.refill > 0 && pop >= game.refill) game.refill = 0;
  const run = game.run || (game.run = { peakPopulation: 0, peakCastes: {}, peakStrength: 0 });
  game.peakPopulation = Math.max(game.peakPopulation, pop);
  run.peakPopulation = Math.max(run.peakPopulation || 0, pop);
  for (const id in game.ants) {
    if (game.ants[id] > (game.peakCastes[id] || 0)) game.peakCastes[id] = game.ants[id];
    if (game.ants[id] > (run.peakCastes[id] || 0)) run.peakCastes[id] = game.ants[id];
  }
  // Every rank counts as a soldier. Recording only the base rank would let a
  // promotion look like a loss, re-locking Combat upgrades gated on soldiers.
  const soldiers = soldierCount(game);
  if (soldiers > (game.peakCastes.soldier || 0)) game.peakCastes.soldier = soldiers;
  if (soldiers > (run.peakCastes.soldier || 0)) run.peakCastes.soldier = soldiers;
  const strength = combatPower(game);
  if (strength > (game.peakStrength || 0)) game.peakStrength = strength;
  if (strength > (run.peakStrength || 0)) run.peakStrength = strength;
  recordUpgradePeaks(game);
  const best = game.best || (game.best = { population: 0, jelly: 0, timeTo1000: 0 });
  best.population = Math.max(best.population || 0, pop);
  if (!best.timeTo1000 && pop >= 1000) best.timeTo1000 = game.runTime;
}

// attacks on the nest itself, and the hunting between them
function attackTick(dt, winter, background) {
  clearLossStreak(game);
  game.hiding = inHiding(game);
  // The interval belongs to the trial, and a colony can be holding a longer
  // one: entering a trial refounds the colony, which starts the clock at the
  // ordinary six minutes, and a save can predate the trial entirely. Without
  // this the first attack of a ninety-second siege arrived six minutes late --
  // only the raids after it used the trial's clock.
  const interval = raidInterval(game);
  if (game.raidTimer > interval) game.raidTimer = interval;
  // the siege opens when the nest is worth finding, not on an empty chamber
  // ...and any nest when it is large enough to raise soldiers (raids.js nestFound)
  const unfound = !nestFound(game);
  if (raidsHalted(game) || unfound) {
    // the trial is lost; the attacks stop and the colony waits to be abandoned
    game.raidTimer = raidInterval(game);
  } else {
    // with the entrance closed nobody goes out to hunt
    const hunted = entranceClosed(game) ? 0 : huntRate(game) * winterSurfaceMult(game) * dt;
    game.protein += hunted;
    game.stats.proteinEarned += hunted;
    // in winter nothing comes of itself; what an answer at the entrance called
    // up is already here (events.js attackNow)
    if (game.hiding || entranceClosed(game) || (winter && game.raidTimer > 0)) {
      // nothing finds the nest while it is shut -- hiding, or the entrance
      // closed from inside (dig.js); the next attack waits
      game.raidTimer = raidInterval(game);
    } else {
      game.raidTimer -= dt;
      // its first wait is over and it never raised a soldier: it goes to ground
      // before anything arrives
      if (inHiding(game)) {
        game.hiding = true;
        game.raidTimer = raidInterval(game);
      }
      let guard = 0;
      while (game.raidTimer <= 0 && guard++ < 512) {
        const met = noteRaid(resolveRaidFor(game));
        plans.afterFight(game, met);
        const gone = met && met.took ? met.took.ready + met.took.growing : 0;
        if (gone && !background) announce(game, "queenTaken", gone);
        game.raidTimer += raidInterval(game);
      }
    }
  }
}


// What happened while nobody watched is counted from figures of the colony, and a
// colony that flies by itself begins them again. So the sum is taken before it
// flies, and the count starts afresh in the next one.
let awayMark = null, awayTotal = null, awayFlights = null;

function awayMarks() {
  return { won: game.raidsWon, lost: game.raidsLost, tiers: circlesTaken(game), trophies: trophyCount(game),
    winters: game.winter.times, slept: game.winter.sleptAll, plan: Object.assign({}, game.plan.did) };
}

function awaySum(end) {
  if (!awayMark) return;
  const now = awayMarks();
  if (end) {
    const t = awayTotal || (awayTotal = { won: 0, lost: 0, tiers: 0, trophies: 0, winters: 0, slept: 0, plan: {} });
    for (const k in t) if (k !== "plan") t[k] += now[k] - awayMark[k];
    for (const k in now.plan) t.plan[k] = (t.plan[k] || 0) + now.plan[k] - (awayMark.plan[k] || 0);
  }
  awayMark = now;
}

const NOW = { old: oldNest, cap: populationCap, brood: broodCapacity };

// `later` leaves a long time away with flights in it to awayWork()
export function load(later) {
  touchTrials();
  lastAway = null;
  awayJob = awayMark = awayTotal = awayFlights = null;
  const data = readSave();
  if (!data) return 0;

  applySave(game, blankGame(), data);
  // a nest saved before a key became its own would otherwise read the focused one's
  for (const nest of nestList(game)) {
    const blank = blankGame();
    for (const key of NEST_KEYS) if (!(key in nest) && key !== "dig") nest[key] = blank[key];
  }
  seatOldNests(game);
  noteHomes(game);
  for (const nest of [game].concat(nestList(game))) cleanSister(nest.seat);
  noteLine(game);
  noteSisters(game);
  keepAutomation();
  touchBrood();
  // excavators used to be dug whenever the nest was full, whatever their share;
  // now they are an ordinary caste, and a share of nothing lays none
  const shares = game.settings.ratios;
  if (game.dig && !game.dig.lv && shares && !(shares.excavator > 0)) game.settings.ratios = Object.assign({}, shares, { excavator: 3 });
  grantRoomsForSave(game, NOW);
  for (const nest of nestList(game)) {
    const held = swapIn(nest);
    try { grantRoomsForSave(game, NOW); } finally { swapOut(held, nest); }
  }
  game.peakPopulation = Math.max(data.peakPopulation || 0, population(game));
  game.run.peakPopulation = Math.max(game.run.peakPopulation || 0, population(game));
  for (const id in game.ants) {
    if (game.ants[id] > (game.peakCastes[id] || 0)) game.peakCastes[id] = game.ants[id];
  }
  recountAchievements();

  // What the clock says, and what the colony was actually paid for. The report
  // needs both: away for thirty hours against an eight hour cap means
  // twenty-two hours the colony did not work, and the old one-line note said
  // "while you were away -- 8h" and never mentioned it.
  const cap = offlineCapSeconds(game);
  const requested = Math.max(0, (Date.now() - game.lastSave) / 1000) * devScale();
  const elapsed = Math.min(requested, cap);
  beginAway(elapsed, requested, cap);
  // a night with flights builds a map for each new colony, which is seconds of
  // work: whoever draws the page takes it in pieces (ui.js), all others at once
  if (!(later && slowAway() && elapsed >= AWAY_LATER)) awayWork(Infinity);
  return elapsed;
}

// what makes a night seconds of work: flights, and every nest beside this one
const slowAway = () => wingsWork() || nestList(game).length > 0;
const AWAY_LATER = 900;
let awayJob = null;

function beginAway(elapsed, requested, cap) {
  awayJob = { elapsed, requested, cap, done: 0, step: Math.max(1, elapsed / 600),
    before: { food: game.stats.foodEarned, protein: game.stats.proteinEarned,
      hatched: game.stats.eggsHatched, population: population(game),
      held: huntUnlocked(game) ? heldCells(game).length : 0, sectors: sectorsHeld(game) } };
  awayMark = awayMarks();
  awayTotal = null;
  awayFlights = [];
}

// A page that slept a long time with the colony open. Returns false when the
// time is short, or nobody flies in it, and the page may tick it itself.
export function awayLater(elapsed) {
  if (awayJob || elapsed < AWAY_LATER || !slowAway()) return false;
  beginAway(elapsed, elapsed, offlineCapSeconds(game));
  return true;
}

// How far the time away is worked through, or null when none is left to do.
export function awayPart() {
  return awayJob && { done: awayJob.done, of: awayJob.elapsed, flights: awayFlights.length };
}

// Works through it for `ms` milliseconds. Returns true once it is finished.
export function awayWork(ms) {
  const job = awayJob;
  if (!job) return true;
  const until = Date.now() + ms;
  // nights are safe: an attack that breaks in kills as ever and takes nothing
  setAway(true);
  try {
    while (job.done < job.elapsed) {
      const dt = Math.min(awayStep(job.step), job.elapsed - job.done);
      tick(dt);
      job.done += dt;
      if (Date.now() >= until) break;
    }
  } finally { setAway(false); }
  if (job.done < job.elapsed) return false;
  endAway(job);
  return true;
}

function endAway({ elapsed, requested, cap, before }) {
  awaySum(true);
  const did = awayTotal, flights = awayFlights;
  awayJob = awayMark = awayTotal = awayFlights = null;
  if (elapsed >= 60) {
    // a persisted count, so the library can say whether this colony has ever
    // actually come back to a working nest rather than guessing from playtime
    game.stats.awayReturns = (game.stats.awayReturns || 0) + 1;
    lastAway = { seconds: elapsed, requested, cap, capped: requested > cap + 1,
      food: game.stats.foodEarned - before.food,
      protein: game.stats.proteinEarned - before.protein,
      hatched: game.stats.eggsHatched - before.hatched,
      won: did.won, lost: did.lost,
      popBefore: before.population, popAfter: population(game),
      // what the ground did: held cells before and after, circles taken, and
      // trophies picked up on the way
      heldBefore: before.held, heldAfter: huntUnlocked(game) ? heldCells(game).length : 0,
      sectorsBefore: before.sectors, sectorsAfter: sectorsHeld(game),
      tiers: did.tiers, trophies: did.trophies, plan: did.plan, winters: did.winters, slept: did.slept,
      // the colonies that flew by themselves, the newest last
      flights,
      onMap: huntUnlocked(game),
      hiding: !!game.hiding, seen: false };
  }
}

export function raidCountdown() {
  return countdownFor(game);
}

export function raidImminent() {
  return imminentFor(game);
}

export function resolveRaid() {
  return noteRaid(resolveRaidFor(game));
}
