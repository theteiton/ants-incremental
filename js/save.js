import { cleanFights } from "./fights.js";
import { RAID_INTERVAL } from "./raids.js";
import { cleanLanding } from "./landing.js";
import { cleanWinter } from "./winter.js";
import { cleanAlates } from "./alates.js";
import { cleanPlan } from "./plans.js";
import { cleanResearch } from "./research.js";
import { cleanLife, cleanLifeShares } from "./lives.js";
import { cleanKills, cleanWay, cleanWayShares } from "./ways.js";
import { cleanWings } from "./autoflight.js";
import { cleanDanger, dangerForSave } from "./danger.js";
import { bestTrialLevel } from "./challenges.js";
import { cleanKin } from "./kin.js";
import { antById, cleanPath } from "./tree.js";
import { cleanKinds, cleanTable } from "./royaltable.js";
import { cleanFlights, cleanTally, oldTally } from "./score.js";
import { cleanRooms } from "./humid.js";
import { settleMutants } from "./mutants.js";
import { cleanHalls } from "./halls.js";

// v9 was the last before the colony score. It is read once and never written
// again, so going back to the version before finds the colony as it was.
export const SAVE_KEY = "ants_save_v10";
export const LEGACY_SAVE_KEYS = ["ants_save_v9", "ants_save_v8", "ants_save_v7", "ants_save_v6", "ants_save_v5", "ants_save_v4", "ants_save_v3", "ants_save_v2", "ants_save_v1"];
export const SAVE_VERSION = 10;
export const LOCK_KEY = "ants_lock";

// the tab the player most recently opened owns the save; older tabs go quiet
// rather than overwriting it when they close
const sessionId = String(Date.now()) + "." + Math.random().toString(36).slice(2);

export function claimSave() {
  try {
    localStorage.setItem(LOCK_KEY, sessionId);
  } catch (err) {
    return false;
  }
  return true;
}

export function holdsSave() {
  try {
    const owner = localStorage.getItem(LOCK_KEY);
    return owner === null || owner === sessionId;
  } catch (err) {
    return true;
  }
}

// which line each retired upgrade id became a level of
const LEGACY_UPGRADE_LINES = {
  nanitic_1: "nanitic_food", nanitic_2: "nanitic_food",
  nanitic_3: "nanitic_vigour", nanitic_4: "nanitic_vigour",
  forager_1: "forager", forager_2: "forager", forager_3: "forager",
  forager_4: "forager", forager_5: "forager", forager_6: "forager",
  excavator_1: "excavator", excavator_2: "excavator",
  excavator_3: "excavator", excavator_4: "excavator",
  nurse_1: "nurse", nurse_2: "nurse", nurse_3: "nurse", nurse_4: "nurse",
  colony_1: "colony", colony_2: "colony", colony_3: "colony",
  combat_1: "combat_forager", combat_2: "combat_excavator", combat_3: "combat_nurse",
  protein_1: "soldier_power", protein_3: "soldier_power",
  protein_2: "protein_yield", protein_4: "protein_yield",
  protein_5: "brood_slots"
};

export function migrate(data) {
  if (data.version === 1) {
    data.upgrades = [];
    data.achievements = [];
    data.achievementPoints = 0;
    data.achievementLevel = 0;
    data.stats = {
      foodEarned: typeof data.food === "number" ? data.food : 0,
      eggsHatched: typeof data.emerged === "number" ? data.emerged : 0,
      playtime: 0
    };
    data.version = 2;
  }
  if (data.version === 2) {
    data.peakPopulation = 0;
    data.naniticsDied = false;
    data.settings = { exileEnabled: true, hideLocked: false };
    if (data.stats) data.stats.exiled = 0;
    data.version = 3;
  }
  if (data.version === 3) {
    data.queenName = "";
    data.settings = Object.assign({ exileEnabled: true, hideLocked: false }, data.settings, {
      hideOwned: false,
      theme: "dark"
    });
    data.seen = { upgrades: 0, achievements: 0 };
    data.bigForagers = [];
    data.foragersSinceBig = 0;
    if (data.ants) data.ants.bigforager = 0;
    data.version = 4;
  }
  if (data.version === 4) {
    data.protein = 0;
    data.raidTimer = RAID_INTERVAL;
    data.raidsWon = 0;
    data.raidsLost = 0;
    data.lastRaid = null;
    data.version = 5;
  }
  if (data.version === 5) {
    data.prestige = { royalJelly: 0, royalJellyTotal: 0, flightsTaken: 0, upgrades: [],
    };
    data.runTime = typeof data.stats === "object" && data.stats ? data.stats.playtime || 0 : 0;
    data.peakUpgrades = { all: 0, colony: 0, combat: 0 };
    if (data.stats) data.stats.raidsWonTotal = data.raidsWon || 0;
    // an existing colony keeps the gates it has already earned
    data.best = { population: data.peakPopulation || 0, jelly: 0, timeTo1000: 0 };
    data.run = {
      peakPopulation: data.peakPopulation || 0,
      peakCastes: Object.assign({}, data.peakCastes || {}),
      peakStrength: data.peakStrength || 0
    };
    data.version = 6;
  }
  if (data.version === 6) {
    // The 29 one-shot upgrades became 12 lines with levels. Every old id maps to
    // a rung of its line, so a colony keeps exactly what it bought: owning
    // forager_1 and forager_2 is Foraging at level 2. Ids are counted rather
    // than positioned, because a save can hold a later rung without an earlier
    // one only if the game once allowed it, and levels are cumulative anyway.
    const owned = Array.isArray(data.upgrades) ? data.upgrades : [];
    const levels = {};
    for (const id of owned) {
      const line = LEGACY_UPGRADE_LINES[id];
      if (line) levels[line] = (levels[line] || 0) + 1;
    }
    data.upgrades = levels;
    // peakUpgrades already counted one-shot upgrades, which is the same number
    // as levels held -- 29 of them either way -- so it carries over untouched.
    data.lossStreak = 0;
    data.version = 7;
  }
  if (data.version === 7) {
    // Trial clears became per-species. Everything a save already holds was
    // earned as generic ants -- the first run is generic ants, and that is the
    // whole reason the layer works -- so it all moves under that one key rather
    // than being lost or spread.
    const cleared = (data.challenges && typeof data.challenges === "object") ? data.challenges : {};
    data.challenges = { generic: Object.assign({}, cleared) };
    if (data.stats && data.stats.bestTrial && typeof data.stats.bestTrial === "object") {
      data.stats.bestTrial = { generic: Object.assign({}, data.stats.bestTrial) };
    }
    data.matriline = { haplotype: 0, haplotypeTotal: 0, resets: 0, species: null,
      finished: [], upgrades: [], flights: 0, trialLevels: 0 };
    data.instincts = [];
    // seed the lifetime counters the achievement tracks now read, so a save
    // that predates them keeps every tier it had already earned
    if (data.stats) {
      const p = data.prestige || {};
      data.stats.flightsEver = Math.max(data.stats.flightsEver || 0, p.flightsTaken || 0);
      data.stats.jellyEver = Math.max(data.stats.jellyEver || 0, p.royalJellyTotal || 0);
    }
    data.version = 8;
  }
  if (data.version === 8) {
    // The Hunt. An existing colony gets an empty board at tier zero and no
    // trophies -- nothing is granted and nothing is lost. The board opens
    // itself when raids are unlocked, the same gate raids have always used.
    data.hunt = { cells: null, tier: 0, open: false, march: null,
      spawnTimer: 0, advanceTimer: 0 };
    data.trophies = {};
    data.trophyKills = {};
    data.version = 9;
  }
  if (data.version === 9) {
    // The colony score. Royal Jelly in hand stays plain and fits any line of the
    // table, nothing has been flown for a score yet, and a colony that is running
    // gets its tally when it is loaded (applySave), as its ants are needed for it.
    if (data.prestige) data.prestige.kinds = { brood: 0, battle: 0, store: 0 };
    data.flights = [];
    data.best = Object.assign({}, data.best, { score: 0 });
    data.version = 10;
  }
  return data;
}

export function readSave() {
  const keys = [SAVE_KEY].concat(LEGACY_SAVE_KEYS);
  for (const key of keys) {
    let raw = null;
    try {
      raw = localStorage.getItem(key);
    } catch (err) {
      return null;
    }
    if (!raw) continue;
    try {
      return migrate(JSON.parse(raw));
    } catch (err) {
      return null;
    }
  }
  return null;
}

export function writeSave(game) {
  if (!holdsSave()) return false;
  game.lastSave = Date.now();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(game));
  } catch (err) {
    return false;
  }
  return true;
}

export function clearSaves() {
  try {
    localStorage.removeItem(SAVE_KEY);
    for (const key of LEGACY_SAVE_KEYS) localStorage.removeItem(key);
  } catch (err) {
    // a blocked localStorage still lets the caller reset the colony in memory
  }
}

export function encodeSave(game) {
  return btoa(unescape(encodeURIComponent(JSON.stringify(game))));
}

export function decodeSave(text) {
  try {
    const data = JSON.parse(decodeURIComponent(escape(atob(String(text).trim()))));
    if (!data || typeof data !== "object" || !data.ants) return null;
    // The save of another game is text of the same kind, and one of them has
    // ants in it too: it took the colony's place. Here every ant is a number.
    const ants = Object.values(data.ants);
    if (typeof data.ants !== "object" || !ants.length || !ants.every(n => typeof n === "number" || n === null)) return null;
    return data;
  } catch (err) {
    return null;
  }
}

export function stashSave(data) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (err) {
    return false;
  }
  return true;
}

const count = x => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

function cleanSince(data) {
  return data && typeof data === "object" ? { ants: count(data.ants), won: count(data.won) } : null;
}

// merges a loaded save onto a blank colony, filling in anything the save predates
export function applySave(game, fresh, data) {
  Object.assign(game, fresh, data);
  game.ants = Object.assign(fresh.ants, data.ants);
  game.stats = Object.assign(fresh.stats, data.stats);
  game.settings = Object.assign(fresh.settings, data.settings);
  game.settings.next = Object.assign({ way: null, danger: 0 }, data.settings && data.settings.next);
  game.settings.next.way = cleanWay(game.settings.next.way);
  game.settings.wings = cleanWings(game.settings.wings);
  game.settings.wayShares = cleanWayShares(game.settings.wayShares);
  game.settings.lifeShares = cleanLifeShares(game.settings.lifeShares);
  const seen = data.seen || {};
  game.seen = { upgrades: seen.upgrades || 0, tracks: seen.tracks || null,
    library: seen.library || 0, updates: seen.updates || "",
    // null: a save from before reveal.js, which takes stock of it
    met: seen.met && typeof seen.met === "object" ? Object.assign({}, seen.met) : null,
    fresh: Array.isArray(seen.fresh) ? seen.fresh.filter(id => typeof id === "string").slice(0, 20) : [] };
  game.library = Object.assign({}, data.library || {});
  game.instincts = Array.isArray(data.instincts) ? data.instincts.slice() : [];
  // a save already on v8 never went through that migration, so seed here too
  const sp = data.prestige || {};
  game.stats.flightsEver = Math.max(game.stats.flightsEver || 0, sp.flightsTaken || 0);
  game.stats.jellyEver = Math.max(game.stats.jellyEver || 0, sp.royalJellyTotal || 0);
  game.eggs = Array.isArray(data.eggs) ? data.eggs : [];
  // an array here is a save that predates lines; migrate() has already turned
  // it into a level map, so anything still array-shaped is corrupt and drops
  game.upgrades = data.upgrades && !Array.isArray(data.upgrades)
    ? Object.assign({}, data.upgrades) : {};
  game.achievements = Array.isArray(data.achievements) ? data.achievements : [];
  game.protein = data.protein || 0;
  game.raidTimer = typeof data.raidTimer === "number" ? data.raidTimer : RAID_INTERVAL;
  game.rallyTime = data.rallyTime || 0;
  game.rallyCooldown = data.rallyCooldown || 0;
  game.monster = data.monster || null;
  game.monsterMod = data.monsterMod || null;
  game.monsterName = data.monsterName || null;
  // a nest saved before names has no key, and a missing key would let the
  // focused nest's name ride along when the nests swap (game.js swapIn)
  if (Array.isArray(game.nests)) {
    for (const n of game.nests) if (n && typeof n === "object" && !("monsterName" in n)) n.monsterName = null;
  }
  // the shaft came after save v9; a save without one starts at the surface,
  // and so does any nest in the network that predates it
  // a save without one starts at the surface; a missing room count is left
  // undefined so load() can grant the rooms the nest already is (dig.js)
  const surface = () => {
    const d = JSON.parse(JSON.stringify(fresh.dig));
    delete d.gallery;
    delete d.brood;
    delete d.lv;
    return d;
  };
  game.dig = data.dig && typeof data.dig === "object" ? data.dig : surface();
  // where the rooms stand; a save from before the map has no list and gets one
  // when load() settles its rooms (humid.js)
  for (const n of [game].concat(Array.isArray(game.nests) ? game.nests : [])) {
    if (n && n.dig && "rooms" in n.dig) n.dig.rooms = cleanRooms(n.dig.rooms);
    if (n && n.dig) n.dig.halls = cleanHalls(n.dig.halls);
  }
  if (Array.isArray(game.nests)) {
    for (const n of game.nests) if (n && typeof n === "object" && !n.dig) n.dig = surface();
    // the same rule for the nest's own events (events.js makes a blank one)
    for (const n of game.nests) if (n && typeof n === "object" && !("events" in n)) n.events = null;
  }
  // a save from before the queen chose stands on neutral land; every nest needs
  // the key, or the focused nest's land would ride along when they swap
  game.landing = cleanLanding(data.landing);
  if (Array.isArray(game.nests)) {
    for (const n of game.nests) if (n && typeof n === "object") n.landing = cleanLanding(n.landing);
  }
  // ...and the same for its winter; a save from before there was one has its
  // first year ahead of it (winter.js)
  game.winter = cleanWinter(data.winter);
  if (Array.isArray(game.nests)) {
    for (const n of game.nests) if (n && typeof n === "object") n.winter = cleanWinter(n.winter);
  }
  // ...and the same for its winged queens; a save from before them has none
  game.alates = cleanAlates(data.alates);
  if (Array.isArray(game.nests)) {
    for (const n of game.nests) if (n && typeof n === "object") n.alates = cleanAlates(n.alates);
  }
  // ...and the same for what it has raised since a matriline it stood through;
  // a save from before the count pays for every ant, as it did when it was made
  game.since = cleanSince(data.since);
  if (Array.isArray(game.nests)) {
    for (const n of game.nests) if (n && typeof n === "object") n.since = cleanSince(n.since);
  }
  // ...and the same for what its score is counted from. A nest without one was
  // running before there was a score (score.js oldTally).
  game.way = cleanWay(data.way);
  game.life = cleanLife(data.life);
  game.kills = cleanKills(data.kills);
  game.danger = cleanDanger(data.danger);
  if (Array.isArray(game.nests)) {
    for (const n of game.nests) if (n && typeof n === "object") { n.way = cleanWay(n.way); n.life = cleanLife(n.life); n.kills = cleanKills(n.kills); n.danger = cleanDanger(n.danger); }
  }
  game.tally = data.tally ? cleanTally(data.tally) : oldTally(game);
  if (Array.isArray(game.nests)) {
    for (const n of game.nests) if (n && typeof n === "object") n.tally = n.tally ? cleanTally(n.tally) : oldTally(n);
  }
  game.flights = cleanFlights(data.flights);
  game.fights = cleanFights(data.fights);
  if (Array.isArray(game.nests)) {
    for (const n of game.nests) if (n && typeof n === "object") n.fights = cleanFights(n.fights);
  }
  // the orders a player left are a nest's own, what was studied is the line's
  game.plan = cleanPlan(data.plan);
  if (Array.isArray(game.nests)) {
    for (const n of game.nests) if (n && typeof n === "object") n.plan = cleanPlan(n.plan);
  }
  game.research = cleanResearch(data.research);
  game.challenge = data.challenge || null;
  game.challenges = Object.assign({}, data.challenges || {});
  // Every level was cleared by hand until trials could be played by themselves, so
  // a save from before that has each of them in the record of the line it is of.
  if (!(data.stats && data.stats.trialAsk)) {
    const best = game.stats.bestTrial = Object.assign({}, game.stats.bestTrial);
    for (const line in game.challenges) {
      const held = best[line] = Object.assign({}, best[line]);
      for (const id in game.challenges[line]) held[id] = Math.max(held[id] || 0, game.challenges[line][id] || 0);
    }
    game.stats.trialAsk = {};
  }
  game.wings = data.wings || 0;
  game.wingStrip = data.wingStrip || 0;
  game.peakCastes = Object.assign({}, data.peakCastes || {});
  game.runTime = typeof data.runTime === "number" ? data.runTime : (data.stats && data.stats.playtime) || 0;
  game.peakUpgrades = Object.assign({ all: 0, colony: 0, combat: 0, deepest: 0 }, data.peakUpgrades || {});
  game.best = Object.assign({ population: 0, jelly: 0, timeTo1000: 0, score: 0 }, data.best || {});
  const savedRun = data.run;
  game.run = savedRun && typeof savedRun === "object"
    ? { peakPopulation: savedRun.peakPopulation || 0,
        peakCastes: Object.assign({}, savedRun.peakCastes || {}),
        peakStrength: savedRun.peakStrength || 0,
        foodEarned: savedRun.foodEarned || 0,
        // the rolling brood-saturation figure the bottleneck line reads. A save
        // that predates it starts at zero and settles within a minute of play.
        broodFull: savedRun.broodFull || 0,
        // the first colony of its save, which opens things in its own order
        // (firsthour.js); one that began before that order has no mark
        ...(savedRun.first ? { first: savedRun.first === 2 ? 2 : 1 } : {}) }
    // a save written before the split earned its gates already; keep them
    : { peakPopulation: data.peakPopulation || 0,
        peakCastes: Object.assign({}, data.peakCastes || {}),
        peakStrength: data.peakStrength || 0, foodEarned: 0, broodFull: 0 };
  const savedMat = (data.matriline && typeof data.matriline === "object") ? data.matriline : {};
  game.matriline = {
    haplotype: savedMat.haplotype || 0,
    haplotypeTotal: savedMat.haplotypeTotal || 0,
    resets: savedMat.resets || 0,
    species: antById(savedMat.species) ? savedMat.species : null,
    // a save from before the tree stands on the usual way to the ant she is
    path: cleanPath(savedMat.path, savedMat.species),
    heirlooms: Array.isArray(savedMat.heirlooms) ? savedMat.heirlooms.slice() : [],
    gate: typeof savedMat.gate === "number" ? savedMat.gate : null,
    big: savedMat.big || 0,
    finished: Array.isArray(savedMat.finished) ? savedMat.finished.slice() : [],
    upgrades: Array.isArray(savedMat.upgrades) ? savedMat.upgrades.slice() : [],
    flights: savedMat.flights || 0,
    trialLevels: savedMat.trialLevels || 0,
    autoLevels: savedMat.autoLevels || 0,
    climbed: Object.assign({}, savedMat.climbed || (data.challenges || {})[savedMat.species || "generic"])
  };
  const savedPrestige = data.prestige || {};
  game.prestige = {
    royalJelly: savedPrestige.royalJelly || 0,
    royalJellyTotal: savedPrestige.royalJellyTotal || 0,
    flightsTaken: savedPrestige.flightsTaken || 0,
    upgrades: Array.isArray(savedPrestige.upgrades) ? savedPrestige.upgrades : [],
    table: cleanTable(savedPrestige.table),
    kinds: cleanKinds(savedPrestige.kinds)
  };
  // Building used to come with Nest Memory. A save from then keeps both, and
  // whoever had the buying switched off has the building off as well.
  const setBy = data.settings || {};
  if (!("autoBuild" in setBy)) {
    const had = game.prestige.upgrades;
    if (had.indexOf("prestige_9") >= 0 && had.indexOf("prestige_14") < 0) game.prestige.upgrades = had.concat(["prestige_14"]);
    if (setBy.autoBuy === false) game.settings.autoBuild = false;
  }
  game.kin = cleanKin(data.kin);
  // places for daughters came after the Supercolony (sisters.js). Where it was open
  // already it stays open, and nobody loses a nest.
  if (!(data.kin && typeof data.kin === "object" && "tier" in data.kin)) {
    game.kin.before = (Array.isArray(game.nests) && game.nests.length > 0) || game.kin.crossings > 0 || game.matriline.finished.length >= 2;
  }
  // Danger took the place of the raid settings. A running colony stands at 0
  // (cleanDanger); what the line had dared before says which levels are open.
  if (!(data.stats && "dangerTop" in data.stats)) dangerForSave(game, bestTrialLevel(game, "siege") > 0);
  // mutants, and the Big Foragers of a save from before them; each nest its own
  settleMutants(game);
  if (Array.isArray(game.nests)) for (const n of game.nests) if (n && typeof n === "object") settleMutants(game, n);
  game.version = SAVE_VERSION;
  return game;
}
