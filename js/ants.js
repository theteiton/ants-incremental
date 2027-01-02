import { studyAwayHours } from "./research.js";
import { trailMult, trait, traitDeep } from "./traits.js";
import { added, boost } from "./boosts.js";
import { traitFood, traitCap, traitBrood, traitEgg } from "./supercolony.js";
import { landHatchMult } from "./landing.js";
import { storeRate, winterHatchMult } from "./winter.js";
import { eventFoodMult, eventHatchMult } from "./events.js";
import { foundingQueens, queenBroodMult } from "./alates.js";
import { aphidFood, digMining, surfaceMult, digFoodMult, digHatchMult, digBroodMult, digCapAdd,
  roomPopCap, roomBroodCap, roomEggMult, guardPosts, workRooms } from "./dig.js";
import { opensFirst, sizeFirst } from "./firsthour.js";
import { rootFood } from "./forks.js";
import { moreColumns, outsidePay, preyPay, soldierPrice, wayUnlock } from "./ways.js";
import { huntBonus, huntersOut, nestFound } from "./raids.js";
import { tableMult } from "./royaltable.js";
import {
  instinctBaseCap, instinctBrood, instinctHatch, instinctOfflineHours, instinctEggCost
} from "./instincts.js";
import { garrisonedGuards, territoryYield, territoryEgg, territoryCap, territoryBrood } from "./hunt.js";
import { trophyTerritory, trophyFood, trophyEgg, trophyCap,
  trophyBrood, trophySpeed} from "./trophies.js";
import {
  gardenActive, gardenMultiplier, gardenNurseMultiplier, speciesCapMult, speciesBroodAdd,
  speciesExcavatorCapMult, speciesNaniticHalflifeMult, nomadic, nomadCap,
  speciesFoodCapPerAnt, dulosis, passiveOfflineHours, eggCostMultiplier, passiveEggCost
} from "./matriline.js";
import { CHALLENGES, bestTrialLevel, challengeDebuff, challengeReward, masteryFood,
  siegeActive, SIEGE_UNLOCK, barrenActive, sealedActive, sterileActive,
  barrenHatchScale, sealedCapScale, sterileAllowance,
  callowActive, callowCrowding, masteryNanitic, naniticsImmortal,
  blightThrottle, repletePerAnt, masteryOffline,
  masteryBrood, masteryCap, masteryUpgradeStrength, masteryUpgradeLevels,
  kindOn, trialFrom, trialRoom, underSky } from "./challenges.js";
import {
  prestigeFoodMultiplier,
  prestigeBaseCap,
  prestigeRoom,
  prestigeBroodSlots,
  prestigeNaniticMult
} from "./prestige.js";
import { casteSays, casteWord } from "./words.js";
import { bigBodies, bigMouths } from "./mutants.js";
import { lacksCaste, linkRoom, linksHold, lives, mainCaste, outsideLife, packFigure, packPay, roomless, standIn } from "./lives.js";

export const CASTES = {
  nanitic: {
    name: "Nanitic",
    unlockAt: 0,
    layable: false,
    role: "Undersized first generation, fed on the queen's wing muscle. Forages hard, tends the brood, and fades."
  },
  forager: {
    name: "Forager",
    unlockAt: 0,
    layable: true,
    role: "Gathers food."
  },
  excavator: {
    name: "Excavator",
    unlockAt: 16,
    layable: true,
    role: "Builds. The more there are, the cheaper every building in the nest."
  },
  digger: {
    name: "Digger",
    unlockAt: 16,
    layable: true,
    role: "Works the shaft under the nest: digs down and mines what the ground holds. Never goes outside."
  },
  nurse: {
    name: "Nurse",
    unlockAt: 64,
    layable: true,
    role: "Tends the brood, so every egg develops faster."
  },
  herder: {
    name: "Herder",
    unlockAt: 150,
    needs: "aphids",
    layable: true,
    role: "Milks the aphids in the barn. One at each place brings honeydew without ever going outside; the rest wait for a place."
  },
  gardener: {
    name: "Gardener",
    unlockAt: 200,
    needs: "garden",
    layable: true,
    role: "Weeds the fungus beds. With every bed tended the garden pays half as much again; more of them than beds do nothing."
  },
  mutant: {
    name: "Mutant",
    unlockAt: 0,
    layable: false,
    role: "Born by chance from an ordinary egg, with a trait of her own. Not counted with her kind."
  },
  soldier: {
    name: "Soldier",
    unlockAt: 256,
    layable: true,
    role: "Fights raids, and hunts between them for protein."
  },
  scout: {
    name: "Scout",
    unlockAt: 256,
    layable: true,
    role: "Ranges out over the regions and comes back with how strong everything out there is. Fights harder than any worker."
  },
  // The ranks above a soldier. A caste is never a strictly better version of
  // another one, and these are no exception: every grade fights harder and
  // hunts worse, because the head that wins a fight is the head that cannot
  // carry food home. An army of nothing but guards starves the colony of the
  // protein that trained it, which is the whole tension of the Units menu.
  major: {
    name: "Major",
    unlockAt: 256,
    layable: false,
    role: "A soldier grown into her armour. Fights three times as hard, hunts half as well."
  },
  supermajor: {
    name: "Supermajor",
    unlockAt: 256,
    layable: false,
    role: "Head and mandibles out of all proportion. Formidable at the gate, near useless away from it."
  },
  guard: {
    name: "Phragmotic Guard",
    unlockAt: 256,
    layable: false,
    role: "Her head is a living door, shaped to plug the tunnel. She never leaves it, and never hunts."
  },
  // The specialists. Not a grade above a soldier but a job beside her: each is
  // trained from a plain soldier and is worth more in one place and less in
  // every other. They exist for the Territory (territory.js), and open with it.
  patroller: {
    name: "Patroller",
    unlockAt: 256,
    layable: false,
    role: "Walks the edge of everything the colony holds. Fights whatever walks in, and takes back ground that fell."
  },
  raider: {
    name: "Raider",
    unlockAt: 256,
    layable: false,
    role: "Built for the column, not the gate. Leads every push into new ground and carries rival brood home."
  },
  sprayer: {
    name: "Sprayer",
    unlockAt: 256,
    layable: false,
    role: "Sprays formic acid before the fight starts, so whatever holds the ground meets the column already weakened."
  }
};

// A worker is called by how her colony lives (words.js). The names are read when they
// are shown, because the player can change them.
for (const id in CASTES) {
  const name = CASTES[id].name, role = CASTES[id].role;
  CASTES[id].usual = name;
  Object.defineProperty(CASTES[id], "name", { get: () => casteWord(id, name), enumerable: true });
  Object.defineProperty(CASTES[id], "role", { get: () => casteSays(id, role), enumerable: true });
}

// Rank is a ladder, and the trade runs the whole way up it: power multiplies,
// hunting falls to nothing. Promotion is free but slow -- veterans are made by
// surviving raids -- or bought with protein at the risk of losing the ant.
export const SOLDIER_RANKS = [
  { id: "soldier", power: 1, hunt: 1 },
  { id: "major", power: 3, hunt: 0.5, cost: 40, loss: 0.10 },
  { id: "supermajor", power: 9, hunt: 0.15, cost: 200, loss: 0.20 },
  { id: "guard", power: 25, hunt: 0, cost: 1200, loss: 0.35 }
];

export const RANK_IDS = SOLDIER_RANKS.map(r => r.id);

// What each specialist is worth, in plain soldiers, in each place she can be:
// `gate` at the nest, `march` in a push into the Territory, `patrol` holding
// ground the colony has already taken, and `hunt` as a share of a plain
// soldier's protein. Trained from a soldier for `cost` protein, nobody lost.
//
// The jobs come from real ants. Pogonomyrmex barbatus sends patrollers out
// first and it is the patrollers who fight the neighbours; slave-making species
// raid other nests and carry the larvae and pupae home; Formica wood ants spray
// formic acid at whatever threatens them. The Phragmotic Guard already plays the
// door-plugging head of Colobopsis and Cephalotes, so there is no second one.
export const SPECIALISTS = [
  { id: "patroller", gate: 1, march: 0.5, patrol: 6, hunt: 1, cost: 60 },
  { id: "raider", gate: 0.5, march: 4, patrol: 0, hunt: 0.5, cost: 90, carry: 1 },
  { id: "sprayer", gate: 2, march: 1, patrol: 0, hunt: 0.25, cost: 150 }
];

export const SPECIALIST_IDS = SPECIALISTS.map(s => s.id);

export function specialistOf(id) {
  return SPECIALISTS.find(s => s.id === id) || null;
}

// Everything that fights, cheapest first: a won fight takes the plain soldiers,
// then the specialists, then the grades protein was spent on.
export const FIGHTER_IDS = ["soldier"].concat(SPECIALIST_IDS, RANK_IDS.slice(1));

export function rankAt(index) {
  return SOLDIER_RANKS[index] || null;
}

export function rankOf(id) {
  return SOLDIER_RANKS.find(r => r.id === id) || null;
}

// Every rank counts as a soldier everywhere it matters -- egg price, upgrade
// gates, achievement tracks. Without this, promoting an ant would make the next
// soldier egg cheaper and could re-lock a Combat upgrade behind a soldier count
// the army had already passed.
export function soldierCount(game) {
  let total = 0;
  for (const id of FIGHTER_IDS) total += game.ants[id] || 0;
  return total;
}

export const NANITIC_GENERATION = 4;
// four for each queen that founded the nest (alates.js)
export function foundingGeneration(game) {
  return NANITIC_GENERATION * foundingQueens(game);
}
export const EGG_TIME = 24;

// The brood is a nursery, not a queue. A real ant develops through three
// distinct forms and only ONE of them eats: the egg is yolk, the pupa is sealed
// inside its own cuticle and takes nothing at all, and everything the adult
// will be is built during the larval stage in between.
//
// The stage is DERIVED from progress rather than stored, which is what lets
// this land without a save migration: every egg already carries the only number
// it needs. The spans are shares of EGG_TIME and must sum to 1.
export const BROOD_STAGES = [
  { id: "egg", name: "Egg", upto: 0.30,
    note: "Yolk and nothing else. It needs warmth and no food at all." },
  { id: "larva", name: "Larva", upto: 0.80,
    note: "The only stage that eats. Everything the adult will be is built here, out of what the nurses bring." },
  { id: "pupa", name: "Pupa", upto: 1.00,
    note: "Sealed in, rebuilding. It takes nothing and cannot be hurried by feeding." }
];

export const LARVA_FROM = BROOD_STAGES[0].upto;
export const LARVA_TO = BROOD_STAGES[1].upto;
export const LARVA_SPAN = (LARVA_TO - LARVA_FROM) * EGG_TIME;

export function broodStage(egg) {
  const share = (egg.progress || 0) / EGG_TIME;
  for (const stage of BROOD_STAGES) if (share < stage.upto) return stage;
  return BROOD_STAGES[BROOD_STAGES.length - 1];
}

// How much of its protein this larva has actually had, 0 to 1. Saves written
// before the nursery existed paid at laying and stored only the flag, so an egg
// with no `paid` is read from `fed` -- which is why this needs no migration and
// why an in-flight egg is never charged twice.
export function broodFedShare(egg) {
  return egg.paid !== undefined ? egg.paid : (egg.fed ? 1 : 0);
}
export const BASE_POPULATION_CAP = 30;
export const RESERVE_EGG_COST = 20;
export const NANITIC_LIFESPAN = 7200;
export const BASE_BROOD_SLOTS = 3;
// What one nurse does: every egg develops this much faster, and costs this much
// less because nothing is wasted. Speed alone was worth nothing measurable once
// food was the limit, which is most of the time (ant-kinds/IDEAS.md).
// Both go with the square root of how many there are: four times the nurses do
// twice as much. Counted one by one they ran away, and a colony of 40,000 paid a
// thirteenth of the price for an egg.
export const TUNE = { nurse: 0.14, thrift: 0.028 };

// Rallying is the one thing a player can do to the food rate by hand. It is a
// forager multiplier, so big foragers ride on it too and the founding
// nanitics do not -- they are not out there to be called back.
// The queen's four wings survive the shed as something to work on. Stripping
// one is the only food the colony has before the first nanitics emerge, and
// nothing is buyable during that wall -- the nanitic upgrades gate on nanitic
// count -- so the food banks and pays out the moment they hatch.
export const WING_COUNT = 4;
export const WING_FOOD = 80;
export const WING_STRIP_TIME = 10;

// Nanitics burn the queen's dissolved flight muscle. They start far above a
// forager and fade, so the founding phase is a race to raise a real workforce
// before the founders are spent -- and the two-hour death stops being a cliff
// because by then they produce almost nothing.
export const NANITIC_HALFLIFE = 1200;
export const NANITIC_HATCH_SPEED = 2;
// Nanitics tend the queen's second brood -- that is what a founding generation
// is for. It is also the only lever that moves the opening: the first ten
// minutes are brood-throughput bound, so no amount of extra food touches them.
export const NANITIC_BROOD_SLOTS = 1;

export const RALLY_MULT = 3;
export const RALLY_DURATION = 30;
export const RALLY_COOLDOWN = 90;


export const HIDING_FOOD_PENALTY = 0.5;

// What one achievement level is worth. Stated as the RATE rather than the top,
// because the rate is the thing a player feels -- every level is the same step
// up -- and the top is then whatever the ladder happens to reach.
//
// The relative shape is kept from the original design: jelly climbs fastest,
// then food, then hatch speed. Food was briefly 1.070, which put a x10 top on
// it and took a first run to 1,000 ants from 80 minutes to 57; 1.0479 is the
// settled figure.
export const ACHIEVEMENT_FOOD_RATE = 1.0479;
export const ACHIEVEMENT_HATCH_RATE = 1.0274;
export const ACHIEVEMENT_JELLY_RATE = 1.0643;

// How fast the ground refills. Four columns in the field is worth nothing if
// there is nothing to march at: measured, a mastered colony outguns the weakest
// cell by up to x3,907 and marches 97.8% of the time and still merges no
// circles, because the board only offers a new creature every 110 seconds.
//
// This is the FIRST achievement bonus that is not simply another multiplier on
// growth, and it is gated late on purpose -- it is only a bottleneck for a
// colony that has already outgrown the board. Nothing below the unlock level
// notices it exists.
export const ACHIEVEMENT_SPAWN_UNLOCK = 25;
export const ACHIEVEMENT_SPAWN_RATE = 1.05;

// Levels below the unlock pay nothing at all, so this cannot quietly speed up
// an early colony's board.
export function achievementSpawnBonus(game) {
  const over = (game.achievementLevel || 0) - ACHIEVEMENT_SPAWN_UNLOCK;
  return over > 0 ? Math.pow(ACHIEVEMENT_SPAWN_RATE, over) : 1;
}

export function achievementSpawnUnlocked(game) {
  return (game.achievementLevel || 0) >= ACHIEVEMENT_SPAWN_UNLOCK;
}

// ...and the trophy wall speeds it too, through the `speed` kind it already
// has. A wall built by hunting is what teaches a colony to find the next thing
// worth hunting.
export function spawnRate(game) {
  return achievementSpawnBonus(game) * trophySpeed(game);
}

// The cap lives in achievements.js, which already imports this file. Rather than
// import it back -- a cycle that would evaluate achievements.js before UPGRADES
// exists and throw -- achievements.js hands the cap over once it has derived it.
let achievementCap = 34;

export function registerAchievementCap(levels) {
  if (levels > 0) achievementCap = levels;
}

export function achievementCapLevels() {
  return achievementCap;
}

function achievementBonus(game, rate) {
  return Math.pow(rate, game.achievementLevel || 0);
}

const FOOD_PER_SECOND = {
  nanitic: 6,
  forager: 1,
  mutant: 0,
  herder: 0,
  gardener: 0,
  excavator: 0,
  nurse: 0,
  soldier: 0,
  major: 0,
  supermajor: 0,
  guard: 0
};

export const CASTE_COSTS = {
  // Workers are cheap and the room for them is dear: food goes into buildings
  // first (dig.js) and into eggs to fill them after.
  forager: { base: 1.5, exponent: 1.65 },
  excavator: { base: 80, exponent: 1.7 },
  // a digger mines 0.6 to 1.6 foragers' worth, so she costs four
  digger: { base: 6, exponent: 1.65 },
  scout: { base: 400, exponent: 1.7 },
  nurse: { base: 40, exponent: 1.6 },
  soldier: { base: 200, exponent: 1.7 },
  herder: { base: 10, exponent: 1.65 },
  gardener: { base: 60, exponent: 1.65 }
};


// Upgrades are LINES with LEVELS, not 29 one-shot purchases. Most of the old
// entries were the same upgrade at a bigger number -- six forager yields, four
// excavator caps, four nurse slots -- so they are one line each now, and the
// flavour name, cost and gate of every old entry survives as a level of it.
//
// Nothing about the balance moved: every level below carries the exact cost,
// gate and magnitude of the one-shot upgrade it replaces, in the same order.
// 12 lines, 29 defined levels, 21 colony and 8 combat -- the same totals the
// achievement ladders are generated from.
//
// A line can be pushed PAST its defined levels, and that is what the trials
// sell. Each trial gives back the thing it took, so Drought's cleared levels
// raise the cap on the three lines that make food. Extended levels cost protein
// as well as food, which is the sink protein never had.
export const EXTENDED_FOOD_STEP = 6;
export const EXTENDED_PROTEIN_BASE = 50000;
export const EXTENDED_PROTEIN_STEP = 4;
// An extended level is deliberately worth LESS than the defined one it repeats.
// Measured with them at full strength: the colony line repeating x2 five times
// is a x32 global multiplier on its own, food per second reached 1.56 trillion
// and population 2.66M -- twelve times what the same colony reaches without
// them, and past the top of every achievement ladder. Half an additive step and
// a flat x1.15 multiplicative one make five cleared levels worth about x3.6
// overall, which is a reward rather than a different game.
export const EXTENDED_ADD_SCALE = 0.5;
export const EXTENDED_MULT_STEP = 1.15;

export const UPGRADES = [
  { id: "nanitic_food", name: "The founding brood", branch: "colony",
    effect: { type: "casteFlat", caste: "nanitic" }, mastery: "food",
    levels: [
      { name: "Callow Cuticle", cost: 30, req: { caste: "nanitic", count: 1 }, add: 0.9,
        desc: "Thin-shelled nanitics are out foraging sooner. Each brings nearly one food a second more." },
      { name: "Hunger of the First", cost: 120, req: { caste: "nanitic", count: 2 }, add: 1.2,
        desc: "The first generation works itself to the bone." }
    ] },

  // This line used to buy the founders TIME -- a longer half-life and a longer
  // life with it. Long Burning takes the lifespan away entirely from its first
  // clear, which left these two upgrades selling something the trial gives for
  // nothing. They buy the other thing a founder does instead: she does not only
  // forage, she tends a chamber of the brood, and the opening is bound by brood
  // throughput rather than by food.
  //
  // The id is unchanged on purpose. A save stores levels against it, and the
  // migration from the retired nanitic_3 and nanitic_4 maps onto it.
  { id: "nanitic_vigour", name: "The founders' chambers", branch: "colony",
    effect: { type: "naniticSlots" },
    levels: [
      { name: "Living Larder", cost: 500, req: { caste: "nanitic", count: 3 }, add: 0.5,
        desc: "Nanitics store food in their own crops, and feed the brood from it. Each founder tends half a chamber more." },
      { name: "Borrowed Time", cost: 1200, req: { caste: "nanitic", count: 4 }, add: 1,
        desc: "They will not live to see the colony they build. They spend what time they have on it. Each founder tends a full chamber more." }
    ] },

  { id: "forager", name: "Foraging", branch: "colony",
    effect: { type: "casteFood", caste: "forager" }, mastery: "food",
    levels: [
      { name: "Scent Trails", cost: 260, req: { caste: "forager", count: 3 }, add: 0.5,
        desc: "Foragers mark the route home. Forager food +50%." },
      { name: "Leaf Shears", cost: 1500, req: { caste: "forager", count: 12 }, add: 0.75,
        desc: "Sharper mandibles cut faster. Forager food +75%." },
      { name: "Aphid Herding", cost: 8000, req: { caste: "forager", count: 35 }, add: 1,
        desc: "Milked aphids yield honeydew. Forager food +100%." },
      { name: "Deep Middens", cost: 25000, req: { caste: "forager", count: 90 }, add: 1.5,
        desc: "Nothing edible is wasted. Forager food +150%." },
      { name: "Trunk Trails", cost: 70000, req: { caste: "forager", count: 150 }, add: 2,
        desc: "Cleared highways speed every trip. Forager food +200%." },
      { name: "Canopy Routes", cost: 400000, req: { caste: "forager", count: 400 }, add: 3,
        desc: "The colony harvests the whole tree. Forager food +300%." }
    ] },

  { id: "excavator", name: "Excavation", branch: "colony",
    effect: { type: "galleryRoom" },
    levels: [
      { name: "Loose Soil", cost: 1200, req: { caste: "excavator", count: 3 }, add: 0.1,
        desc: "Easier digging. The galleries hold 10% more." },
      { name: "Vaulted Galleries", cost: 9000, req: { caste: "excavator", count: 15 }, add: 0.1,
        desc: "Arched roofs stop collapses. The galleries hold another 10%." },
      { name: "Deep Shafts", cost: 90000, req: { caste: "excavator", count: 22 }, add: 0.15,
        desc: "The nest reaches the water table. The galleries hold another 15%." },
      { name: "Cathedral Chambers", cost: 500000, req: { caste: "excavator", count: 55 }, add: 0.2,
        desc: "Halls big enough to lose a queen in. The galleries hold another 20%." }
    ] },

  { id: "nurse", name: "Nursing", branch: "colony",
    effect: { type: "nurseSpeed" },
    levels: [
      { name: "Warm Brood Pile", cost: 15000, req: { caste: "nurse", count: 3 }, add: 0.03,
        desc: "Brood is carried up to the sun-warmed chambers near the surface. Nurses hurry it a fifth more." },
      { name: "Trophallaxis", cost: 50000, req: { caste: "nurse", count: 12 }, add: 0.04,
        desc: "Mouth-to-mouth feeding of the brood. Nurses hurry it more." },
      { name: "Fungal Bedding", cost: 220000, req: { caste: "nurse", count: 30 }, add: 0.05,
        desc: "Antibiotic mulch keeps the brood clean. Nurses hurry it more." },
      { name: "Brood Nurseries", cost: 1.5e6, req: { caste: "nurse", count: 70 }, add: 0.06,
        desc: "Dedicated chambers sorted by age. Nurses hurry it more." }
    ] },

  { id: "colony", name: "Colony cohesion", branch: "colony",
    effect: { type: "globalFood" }, mastery: "food",
    levels: [
      { name: "Colony Cohesion", cost: 12000, req: { caste: "population", count: 60 }, mult: 1.25,
        desc: "A colony that acts as one body. All food +25%." },
      { name: "Pheromone Network", cost: 150000, req: { caste: "population", count: 300 }, mult: 1.5,
        desc: "Chemical memory spans the whole nest. All food +50%." },
      { name: "Living Bridges", cost: 650000, req: { caste: "population", count: 580 }, mult: 2,
        desc: "Ants become the infrastructure. All food +100%." }
    ] },

  // The queen lays only so fast (dig.js). This line, with the royal chamber,
  // is what raises it.
  { id: "queen_laying", name: "The queen", branch: "colony",
    effect: { type: "layRate" },
    levels: [
      { name: "Fat Body Reserves", cost: 3000, req: { caste: "population", count: 100 }, add: 0.5,
        desc: "The workers feed her before anyone else. She lays 50% more eggs." },
      { name: "Royal Retinue", cost: 60000, req: { caste: "population", count: 500 }, add: 1,
        desc: "A ring of workers takes each egg the moment it is laid. She lays twice as many." },
      { name: "Physogastry", cost: 800000, req: { caste: "population", count: 2000 }, add: 2,
        desc: "Her abdomen swells until she can barely move, and she lays without pause. Three times as many." }
    ] },

  { id: "combat_forager", name: "Alarm Pheromone", branch: "combat", afterFirstRaid: true,
    effect: { type: "combatForager" }, mastery: "soldier",
    levels: [
      { name: "Alarm Pheromone", cost: 30000, req: { caste: "population", count: 0 }, add: 1,
        desc: "The whole nest answers an attack. Every forager fights 1 harder." }
    ] },

  { id: "combat_excavator", name: "Gallery Wardens", branch: "combat", afterFirstRaid: true,
    effect: { type: "combatExcavator" }, mastery: "soldier",
    levels: [
      { name: "Gallery Wardens", cost: 120000, req: { caste: "excavator", count: 20 }, add: 10,
        desc: "Diggers block the tunnels with their bodies. Every excavator fights 10 harder." }
    ] },

  { id: "combat_nurse", name: "Brood Defenders", branch: "combat", afterFirstRaid: true,
    effect: { type: "combatNurse" }, mastery: "soldier",
    levels: [
      { name: "Brood Defenders", cost: 200000, req: { caste: "nurse", count: 20 }, add: 2,
        desc: "Nurses will not leave the brood. Every nurse fights 2 harder." }
    ] },

  { id: "soldier_power", name: "Soldiery", branch: "combat", currency: "protein",
    effect: { type: "soldierPower" }, mastery: "soldier",
    levels: [
      { name: "Sharpened Mandibles", cost: 25, req: { caste: "soldier", count: 3 }, add: 0.5,
        desc: "Honed jaws bite deeper. Soldiers fight 50% harder." },
      { name: "Chitin Plating", cost: 250, req: { caste: "soldier", count: 25 }, add: 1,
        desc: "Thickened armour. Soldier strength +100%." }
    ] },

  { id: "protein_yield", name: "Butchery", branch: "combat", currency: "protein",
    effect: { type: "proteinYield" },
    levels: [
      { name: "Hunting Parties", cost: 80, req: { caste: "soldier", count: 10 }, add: 0.5,
        desc: "Kills are stripped to the shell. Raids yield 50% more protein." },
      { name: "Butchery", cost: 700, req: { caste: "soldier", count: 50 }, add: 1,
        desc: "Nothing of the carcass is left. Raid protein +100%." }
    ] },

  // Deliberately NOT tagged with a mastery. Every other combat line can be
  // pushed past its defined levels by clearing the Endless Siege, and extended
  // levels are worth half a defined one -- which would mean half an army, and
  // an army is a whole thing. The number of columns a colony can field is a
  // small hard number by design; what a trial should buy is stronger soldiers,
  // not more places to put them.
  //
  // Measured on a mastered colony: it outguns the weakest cell on the board by
  // x643 to x3,907 and marches 97.8% of the time, and still merges no circles
  // in four hours, because one column cannot walk to thirty cells faster than
  // they refill. Power stopped being the constraint long before this; the road
  // did not.
  { id: "war_parties", name: "War Parties", branch: "combat", currency: "protein",
    effect: { type: "marchCount" },
    levels: [
      { name: "Second Column", cost: 1500, req: { caste: "soldier", count: 150 }, add: 1,
        desc: "The nest can hold two frontiers at once. A second army may be in the field." },
      { name: "Third Column", cost: 15000, req: { caste: "soldier", count: 400 }, add: 1,
        desc: "Scouts, runners and a chain of command. A third army may march." },
      { name: "Fourth Column", cost: 120000, req: { caste: "soldier", count: 1000 }, add: 1,
        desc: "The colony fights on four fronts and keeps a gate behind it. A fourth army may march." }
    ] },

  { id: "brood_slots", name: "Royal Larder", branch: "combat", currency: "protein",
    effect: { type: "broodSlots" },
    levels: [
      { name: "Royal Larder", cost: 2000, req: { caste: "soldier", count: 100 }, add: 3,
        desc: "Stored meat feeds the brood. Three more eggs develop at once." }
    ] }
];

// every defined level across every line, which is what the achievement ladders
// are generated from -- extended levels deliberately do not add tiers, because
// a ladder built from a module constant cannot grow per save
export const DEFINED_LEVELS = UPGRADES.reduce((n, u) => n + u.levels.length, 0);

const UPGRADE_INDEX = {};
for (const line of UPGRADES) UPGRADE_INDEX[line.id] = line;

export function upgradeById(id) {
  return UPGRADE_INDEX[id] || null;
}

export function upgradeLevel(game, line) {
  const held = game.upgrades || {};
  return held[line.id] || 0;
}

// How far a line can be pushed. Defined levels, plus what the trials have
// given back: a trial pays into the thing it took, so Drought's cleared levels
// raise the food lines and nothing else.
export function upgradeMaxLevel(game, line) {
  // Sterile pays into every line rather than into one kind of them, so its
  // levels are added on top of whatever that line's own trial gives it
  const universal = masteryUpgradeLevels(game);
  if (!line.mastery) return line.levels.length + universal;
  return line.levels.length + masteryLevels(game, line.mastery) + universal;
}

// Inside Sterile the colony may hold only so many bought levels at once, and
// none at all on the last attempt. It is a count rather than a multiplier, so
// it steps down attempt by attempt instead of scaling.
export function upgradeAllowance(game) {
  return sterileAllowance(game);
}

export function overAllowance(game) {
  return levelsOwned(game, null) >= upgradeAllowance(game);
}

// Which upgrade lines a trial's mastery raises the cap on. The trials pay in
// two halves and the cards only ever named one of them: clearing a level of
// Drought also gives every food line another rung, which is a large part of
// what clearing is worth and went unmentioned entirely.
export function linesWithMastery(type) {
  return UPGRADES.filter(line => line.mastery === type);
}

export function upgradeMaxed(game, line) {
  return upgradeLevel(game, line) >= upgradeMaxLevel(game, line);
}

// what one level of a line is worth, defined or extended. An extended level
// repeats the last defined step, so a line never stops being worth buying and
// never suddenly jumps.
export function levelEffect(line, level) {
  const defined = line.levels[level - 1];
  if (defined) return defined;
  const last = line.levels[line.levels.length - 1];
  const past = level - line.levels.length;
  if (last.mult !== undefined) {
    return { mult: EXTENDED_MULT_STEP,
      desc: "The colony keeps refining what it already knows. All food x" +
        EXTENDED_MULT_STEP + " again." };
  }
  return { add: last.add * EXTENDED_ADD_SCALE,
    desc: "Another step past what the colony had learned, worth half the last one." };
}

export function levelCost(line, level) {
  const defined = line.levels[level - 1];
  if (defined) return { food: line.currency === "protein" ? 0 : defined.cost,
                        protein: line.currency === "protein" ? defined.cost : 0 };
  const last = line.levels[line.levels.length - 1];
  const past = level - line.levels.length;
  const base = line.currency === "protein" ? 0 : last.cost * Math.pow(EXTENDED_FOOD_STEP, past);
  const proteinBase = line.currency === "protein"
    ? last.cost * Math.pow(EXTENDED_FOOD_STEP, past)
    : EXTENDED_PROTEIN_BASE * Math.pow(EXTENDED_PROTEIN_STEP, past - 1);
  return { food: base, protein: proteinBase };
}

// the gate on a level: defined levels keep their own, extended levels inherit
// the last one, so nothing new is gated on a caste count nobody reaches
export function levelReq(line, level) {
  const defined = line.levels[level - 1];
  return (defined || line.levels[line.levels.length - 1]).req;
}

export function levelName(line, level) {
  const defined = line.levels[level - 1];
  return defined ? defined.name : line.name + " " + toRoman(level - line.levels.length);
}

function toRoman(n) {
  const table = [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
  let out = "";
  for (const [value, sign] of table) while (n >= value) { out += sign; n -= value; }
  return out;
}

export function population(game) {
  let total = 0;
  for (const id in game.ants) total += game.ants[id];
  return total;
}

export function casteCount(game, key) {
  if (key === "population") return population(game);
  if (key === "soldier") return soldierCount(game);
  return game.ants[key];
}

// "Owned" now means every level a colony can currently reach is bought. It is
// what the panel greys out and what the achievement tracks used to count; the
// tracks count levels instead, so a merged line cannot take a tier back.
export function upgradeOwned(game, upgrade) {
  return upgradeMaxed(game, upgrade);
}

// total levels held, all lines or one branch -- the figure the upgrade
// achievement ladders are generated against
export function levelsOwned(game, branch) {
  let total = 0;
  for (const line of UPGRADES) {
    if (branch && upgradeBranch(line) !== branch) continue;
    total += upgradeLevel(game, line);
  }
  return total;
}

export function definedLevelsIn(branch) {
  let total = 0;
  for (const line of UPGRADES) {
    if (branch && upgradeBranch(line) !== branch) continue;
    total += line.levels.length;
  }
  return total;
}

export function upgradeBranch(upgrade) {
  return upgrade.branch || "colony";
}

// Two scopes, and they must not be confused. The run peak is the largest this
// colony has ever been and resets with the nuptial flight; it gates what the
// colony has earned — castes, upgrades, raids. The all-time peak never falls
// and feeds achievements only. Gating on all-time meant a brand-new colony of
// zero ants was already past every gate, facing a monster scaled to the best
// colony the player ever had.
export function runPeakCount(game, key) {
  const live = casteCount(game, key);
  const run = game.run || {};
  if (key === "population") return Math.max(run.peakPopulation || 0, live);
  const peaks = run.peakCastes || {};
  return Math.max(peaks[key] || 0, live);
}

export function peakCasteCount(game, key) {
  const live = casteCount(game, key);
  if (key === "population") return Math.max(game.peakPopulation || 0, live);
  const peaks = game.peakCastes || {};
  return Math.max(peaks[key] || 0, live);
}

export function upgradeNeedsRaid(game, upgrade) {
  return !!upgrade.afterFirstRaid && (game.raidsWon || 0) + (game.raidsLost || 0) === 0;
}

// gated on the NEXT level's requirement, so a line opens one rung at a time
export function upgradeUnlocked(game, upgrade) {
  if (upgradeNeedsRaid(game, upgrade)) return false;
  if (overAllowance(game)) return false;
  const next = Math.min(upgradeLevel(game, upgrade) + 1, upgradeMaxLevel(game, upgrade));
  const req = levelReq(upgrade, next);
  return runPeakCount(game, standIn(game, req.caste)) >= req.count;
}

// what buying the next level of this line costs, in both currencies
export function nextLevelCost(game, line) {
  const next = upgradeLevel(game, line) + 1;
  if (next > upgradeMaxLevel(game, line)) return null;
  const cost = levelCost(line, next);
  const less = boost(game, "upgrades");
  return less > 1 ? { food: cost.food / less, protein: cost.protein } : cost;
}

export function upgradeCurrency(upgrade) {
  return upgrade.currency || "food";
}

export function visibleUpgrades(game) {
  return UPGRADES.filter(u => !upgradeMaxed(game, u) && upgradeUnlocked(game, u));
}

export function effectTotal(game, type, caste) {
  return sumEffect(game, type, caste);
}

export function baseFood(casteId) {
  return FOOD_PER_SECOND[casteId] || 0;
}

// the upgrade half of the food multiplier, without the achievement half
export function globalUpgradeMultiplier(game) {
  return productEffect(game, "globalFood");
}

// Every level bought on every matching line. This is the one place the old
// "is it owned" test became "how many levels", and everything that reads a rate
// goes through here, so a line and its levels can never disagree with the game.
// Sterile gives back the strength of what you buy, so its mastery lifts every
// additive adaptation effect at once -- and unlike the level allowance it is
// felt inside the trial too, on the few levels the colony is still allowed.
function sumEffect(game, type, caste) {
  return rawSumEffect(game, type, caste) * masteryUpgradeStrength(game);
}

// Both effect walks are O(lines x levels held), and foodPerSecond reaches
// globalFoodMultiplier once per caste -- so a single food rate was doing that
// walk nine times over for an identical answer, and every one of those answers
// depends on nothing but which levels are held.
//
// `game.upgrades` is REPLACED rather than mutated when a level is bought, so its
// object identity is an exact key: a different object means different levels,
// and the same object means the same answer. A WeakMap means the upgrade
// panel's probe objects -- a fresh one per line per frame -- are collected
// rather than accumulated, and a probe correctly misses because it genuinely
// holds different levels.
//
// Measured at 60,000 ants: foodPerSecond 14.4us -> 3.4us, combatPower 7.7 ->
// 1.3, and the ordinary run paces identically to the tenth of a minute, because
// nothing about the arithmetic changed -- only how often it is done.
const effectCache = new WeakMap();

function cachedEffect(game, key, compute) {
  const held = game.upgrades;
  if (!held || typeof held !== "object") return compute(game);
  let mine = effectCache.get(held);
  if (!mine) { mine = new Map(); effectCache.set(held, mine); }
  const hit = mine.get(key);
  if (hit !== undefined) return hit;
  const value = compute(game);
  mine.set(key, value);
  return value;
}

function walkSumEffect(game, type, caste) {
  let total = 0;
  for (const line of UPGRADES) {
    const effect = line.effect;
    if (effect.type !== type) continue;
    if (caste && effect.caste !== caste) continue;
    const held = upgradeLevel(game, line);
    for (let level = 1; level <= held; level++) total += levelEffect(line, level).add || 0;
  }
  return total;
}

function rawSumEffect(game, type, caste) {
  return cachedEffect(game, "s|" + type + "|" + (caste || ""),
    g => walkSumEffect(g, type, caste));
}

function walkProductEffect(game, type, caste) {
  let total = 1;
  for (const line of UPGRADES) {
    if (line.effect.type !== type) continue;
    if (caste && line.effect.caste !== caste) continue;
    const held = upgradeLevel(game, line);
    for (let level = 1; level <= held; level++) total *= levelEffect(line, level).mult || 1;
  }
  return total;
}

function productEffect(game, type, caste) {
  return cachedEffect(game, "p|" + type + "|" + (caste || ""),
    g => walkProductEffect(g, type, caste));
}

// does this caste have any multiplier upgrades at all? the formula only shows
// the term when there is one to show
export function casteHasMultiplier(casteId) {
  return UPGRADES.some(u => u.effect.type === "casteMult" && u.effect.caste === casteId);
}

// how many levels a trial has given back for one kind of thing. Drought pays
// into food, so its cleared levels raise the food lines' cap and nothing else.
function masteryLevels(game, type) {
  let total = 0;
  for (const challenge of CHALLENGES) {
    if (!challenge.mastery || challenge.mastery.type !== type) continue;
    total += bestTrialLevel(game, challenge.id);
  }
  return total;
}

export function achievementFoodBonus(game) {
  return achievementBonus(game, ACHIEVEMENT_FOOD_RATE);
}

export function achievementHatchBonus(game) {
  return achievementBonus(game, ACHIEVEMENT_HATCH_RATE);
}

export function achievementJellyBonus(game) {
  return achievementBonus(game, ACHIEVEMENT_JELLY_RATE);
}

// flat food added to a caste's base: casteFood upgrades are stored as a share of
// the base, casteFlat upgrades as the food itself
export function casteFlatBonus(game, casteId) {
  const base = FOOD_PER_SECOND[casteId] || 0;
  return base * sumEffect(game, "casteFood", casteId) + sumEffect(game, "casteFlat", casteId);
}

export function casteMultiplier(game, casteId) {
  return productEffect(game, "casteMult", casteId);
}

// how long the founders take to halve, stretched by the upgrades that buy them
// time rather than output
export function naniticHalflife(game) {
  return NANITIC_HALFLIFE * speciesNaniticHalflifeMult(game) /
    callowCrowding(game, game.ants.nanitic);
}

// The upgrades that slow the fade extend the life with it. Without this a
// colony that bought Borrowed Time still lost its founders at two hours while
// they were producing a quarter of their output -- the cliff the decay exists
// to remove, handed back to the player who paid to avoid it.
export function naniticLifespan(game) {
  // Inside the Nanitic Line nothing dies of old age -- the whole colony is
  // founders sharing one clock, so a lifespan would end every ant at the same
  // instant. Clearing that trial once buys the same thing for every colony
  // afterwards, which is the trial giving back precisely what it took.
  if (callowActive(game) || naniticsImmortal(game)) return Infinity;
  return NANITIC_LIFESPAN;
}

export function naniticVigour(game) {
  return Math.pow(0.5, (game.runTime || 0) / naniticHalflife(game));
}

// food per second from the wing currently being stripped
export function wingYield(game) {
  return (game.wingStrip || 0) > 0 ? WING_FOOD / WING_STRIP_TIME : 0;
}

export function rallyActive(game) {
  return (game.rallyTime || 0) > 0;
}

export function rallyMultiplier(game, casteId) {
  return casteId === "forager" && rallyActive(game) ? RALLY_MULT * boost(game, "rally") : 1;
}

export function casteFoodPerSecond(game, casteId) {
  const base = FOOD_PER_SECOND[casteId];
  if (!base) return 0;
  // Crowding bites on what a founder gathers, not only on how fast she fades.
  // A shorter half-life is a weaker lever than a doubled output -- it only
  // reduces what she makes later -- so as a pure decay debuff it lost to the x2
  // mastery every time and the last level came in easier than the first. Now
  // every founder takes something off every other founder, immediately, which
  // is what makes "past a point, more of them is worse" true.
  const naniticMult = casteId === "nanitic"
    ? prestigeNaniticMult(game) * naniticVigour(game) * masteryNanitic(game) /
      callowCrowding(game, game.ants.nanitic)
    : 1;
  return (base + casteFlatBonus(game, casteId)) *
    casteMultiplier(game, casteId) * naniticMult * rallyMultiplier(game, casteId) *
    globalFoodMultiplier(game) * foodPenalty(game);
}

export function hidingPenalty(game) {
  return game.hiding ? HIDING_FOOD_PENALTY : 1;
}

// Everything that raises food above its base. Penalties are not in here --
// they live in foodPenalty(), so a debuff is one term in one place rather than
// something hidden inside a factor called "colony".
export function globalFoodMultiplier(game) {
  // A nest's own traits are worth something only in that nest. This is not the
  // global food multiplier the design refuses: every other nest in the network
  // is untouched by it, and a trait is earned by one colony's history.
  const nestOwn = traitFood(game);
  return nestOwn * (productEffect(game, "globalFood") * achievementFoodBonus(game) *
    prestigeFoodMultiplier(game) * challengeReward(game) * masteryFood(game) *
    huntTerritory(game) * trophyFood(game) * digFoodMult(game) * eventFoodMult(game) * boost(game, "food"));
}

// Held ground, and the trophies that make holding it pay more. Bounded on
// purpose: a full board is x1.72 and merged tiers go as the square root of the
// count, so the map can never become the whole game however long it is played.
export function huntTerritory(game) {
  return territoryYield(game) * trophyTerritory(game);
}

// Everything that takes food away, multiplied together. Trials plug in here,
// and so does whatever comes after them.
// Atta's whole rewrite, in one term. Foragers bring back leaves rather than
// food and only the fungus garden turns leaves into food, so gathering beyond
// what the garden can turn over is simply wasted -- and what widens the garden
// is nurses, not foragers. The comparison is in ants rather than in food on
// purpose: a food-denominated throttle would have to read foodPerSecond, which
// reads the penalty, which reads the throttle.
//
// It is the point of the whole layer. Measured on a colony 24 hours in,
// foragers carry 84.6% of all food and ten of the twelve upgrade lines move the
// rate by nothing at all; under Atta the binding constraint stops being food.
// Measured against the generic line at one hour, sweeping yield against
// capacity-per-nurse. At yield 3 Atta peaks at x4.73 -- strictly better, which
// is a buff rather than a rewrite. At 1.6 she peaks at x0.24 and is never worth
// playing. At 2 she peaks at x1.59 with 20% nurses and runs x0.01 on the
// generic 5%, which is the shape wanted: a species that demands a differently
// shaped colony and rewards finding it.
//
// The response is that sharp because it compounds -- half the rate in the first
// ten minutes is a fraction of the colony an hour later -- so the colony has to
// SAY when the garden is the thing binding it, or the cliff is a trap rather
// than a puzzle. That is what the bottleneck line does.
export const GARDEN_BASE = 4;
export const GARDEN_PER_NURSE = 4;
export const GARDEN_YIELD = 2;

export function gardenBringing(game) {
  return game.ants.forager + bigMouths(game) + game.ants.nanitic;
}

export function gardenCapacity(game) {
  return (GARDEN_BASE + game.ants.nurse * GARDEN_PER_NURSE * gardenNurseMultiplier(game)) *
    gardenMultiplier(game);
}

export function gardenThrottle(game) {
  // where every daughter is a founder there is nobody to tend a garden, and
  // founders live on the queen's reserves rather than on the fungus
  if (!gardenActive(game) || callowActive(game)) return 1;
  const bringing = gardenBringing(game);
  if (bringing <= 0) return GARDEN_YIELD;
  return Math.min(1, gardenCapacity(game) / bringing) * GARDEN_YIELD;
}

// Everything that takes food away, multiplied together. Trials plug in here,
// and so does whatever comes after them.
export function foodPenalty(game) {
  return hidingPenalty(game) * challengeDebuff(game) * gardenThrottle(game) *
    blightThrottle(game);
}

// Myrmecocystus keeps its store in the bodies of living ants, so what the
// colony can bank is set by how many of them there are and anything gathered
// beyond it is lost. 0 means no cap, which is every other line.
export function foodCap(game) {
  // the trial and the species do the same thing; the trial wins where both
  // apply, because it is the harder of the two and it is what is being tested
  const per = repletePerAnt(game) || speciesFoodCapPerAnt(game);
  return per > 0 ? per * Math.max(1, population(game)) : 0;
}

// Myrmecocystus banks its own passive here too -- the social stomach is what
// keeps the colony working while nobody is watching.
// masteryOffline is what clearing the Repletes pays: the colony that learned to
// hang its food from the ceiling keeps working longer while nobody is watching.
export function offlineCapSeconds(game) {
  return (8 + passiveOfflineHours(game) + instinctOfflineHours(game) + studyAwayHours(game)) *
    masteryOffline(game) * 3600 + added(game, "offline") * 3600;
}

export function foodPerSecond(game) {
  let rate = 0;
  // how much gathering outside is worth to this colony (ways.js)
  const pay = outsidePay(game) * outsideLife(game, !nestFound(game)), trail = trailMult(game);
  for (const id in game.ants) rate += game.ants[id] * casteFoodPerSecond(game, id) * (id === "forager" ? pay * trail : 1);
  // what comes from outside is cut while the entrance is closed; what the
  // diggers mine under the nest is not (dig.js)
  return (rate + bigBodies(game) * casteFoodPerSecond(game, "forager") * pay * trail + preyFood(game) + wingYield(game)) * surfaceMult(game) + digMining(game) + rootFood(game) + aphidFood(game) + storeRate(game);
}

// what soldiers bring home, in a colony that lives by hunting (ways.js)
export function preyFood(game) {
  // pack hunters bring prey before anything has found the nest, too (lives.js)
  if (lives(game, "pack")) {
    return huntersOut(game) * casteFoodPerSecond(game, "forager") * packPay(game, !nestFound(game));
  }
  const each = game.way === "hunt" ? preyPay(game, huntBonus(game)) : 0;
  return each > 0 ? huntersOut(game) * casteFoodPerSecond(game, "forager") * each : 0;
}

// What one excavator adds to the cap. Sealed Nest sets it to nothing -- the soil
// sets like stone and diggers widen it not at all -- and the dig-out rule has to
// read this rather than assume it: an excavator is only allowed past the cap
// because she raises it, and where she does not, the exemption never closes.
// How many columns can be in the field at once. One always, plus what War
// Parties has bought.
export function maxMarches(game) {
  return 1 + sumEffect(game, "marchCount") + moreColumns(game) + (lives(game, "pack") ? packFigure(game, "columns") : 0) + (traitDeep(game, "allout") ? 1 : 0);
}

// How much more the galleries hold than their level says: the Excavation line,
// the lineage's wider tunnels and a species that cuts instead of digging.
export function galleryMult(game) {
  return (1 + sumEffect(game, "galleryRoom") + prestigeRoom(game)) * speciesExcavatorCapMult(game) * boost(game, "gallery") * (1 + trait(game, "widehalls"));
}

// everything that multiplies room for ants, wherever the room comes from
export function roomMults(game) {
  return traitCap(game) * masteryCap(game) * speciesCapMult(game) * territoryCap(game) * trophyCap(game) * tableMult(game, "room");
}

// The galleries are the room (dig.js). A nomadic column has no nest to build
// in and holds what it holds; under Sealed Nest nothing can be dug, by instinct
// or by hand. Soldiers housed in the guard chamber take no gallery room, and
// neither do those who live in the building they work in.
export function populationCap(game) {
  let room = trialRoom(game);
  if (room) return Math.floor(room);
  if (sealedActive(game)) room = (BASE_POPULATION_CAP + prestigeBaseCap(game)) * sealedCapScale(game);
  else if (nomadic(game)) room = nomadCap(game) + instinctBaseCap(game) + digCapAdd(game);
  else room = (roomPopCap(game) + linkRoom(game) * boost(game, "mine")) * galleryMult(game) + prestigeBaseCap(game) + instinctBaseCap(game) + digCapAdd(game);
  room = Math.max(1, Math.floor(room * roomMults(game))) + housedGuards(game) + workRooms(game) + (sealedActive(game) ? 0 : roomless(game));
  return sealedActive(game) ? room : linksHold(game, room, population(game) + game.eggs.length);
}

// soldiers of any grade living in the guard chamber
export function housedGuards(game) {
  return Math.min(guardPosts(game), Math.max(0, soldierCount(game) - garrisonedGuards(game)));
}

// what the first nurse adds to the speed every egg develops at. Under Barren
// Brood nothing develops any faster for being tended.
export function speedPerNurse(game) {
  return barrenActive(game) ? 0 : TUNE.nurse + sumEffect(game, "nurseSpeed");
}

export function nurseSpeed(game) {
  return 1 + speedPerNurse(game) * Math.sqrt(game.ants.nurse || 0);
}

// what an egg costs with this many nurses, as a share of the plain price
export function nurseThrift(game) {
  return barrenActive(game) ? 1 : 1 / (1 + TUNE.thrift * Math.sqrt(game.ants.nurse || 0));
}

export function hatchRate(game) {
  return achievementHatchBonus(game) * barrenHatchScale(game) * instinctHatch(game) * digHatchMult(game) *
    landHatchMult(game) * eventHatchMult(game) * nurseSpeed(game) * boost(game, "hatch") * tableMult(game, "pace") * winterHatchMult(game) * underSky(game, "wind") * (1 + trait(game, "instep"));
}

export function slotsPerNanitic(game) {
  return NANITIC_BROOD_SLOTS + sumEffect(game, "naniticSlots");
}

export function foundersBrood(game) {
  return slotsPerNanitic(game) * game.ants.nanitic * masteryNanitic(game);
}

// places for eggs, with everything that adds to them or multiplies them
export function broodOf(game, places) {
  return traitBrood(game) + Math.max(1, Math.floor(
    (places + sumEffect(game, "broodSlots") + speciesBroodAdd(game) + instinctBrood(game)) *
    masteryBrood(game) * territoryBrood(game) * trophyBrood(game) * digBroodMult(game) * boost(game, "brood") * tableMult(game, "room")));
}

export function broodCapacity(game) {
  // each queen of a shared founding tends her own first brood
  const raw = broodOf(game, roomBroodCap(game) + BASE_BROOD_SLOTS * (foundingQueens(game) - 1) +
    prestigeBroodSlots(game) + foundersBrood(game));
  // winged queens take room from the workers' brood while they grow
  return Math.max(1, Math.floor(raw * queenBroodMult(game)));
}

export function incubationTime(game) {
  return EGG_TIME / hatchRate(game);
}

// How many of each caste are queued. This is O(eggs), and casteStock() reaches
// it for every layable caste on every tick and every frame -- so a colony with a
// 208,000-egg queue was walking that queue a dozen times a frame and the tick
// alone cost 13.4ms. The tally is counted once and reused until the brood
// actually changes.
//
// Invalidation is explicit rather than inferred: touchBrood() is called from
// every place that adds or removes an egg. Inferring it from eggs.length would
// be wrong, because a lay and a hatch inside one tick return to the same length
// with different contents.
let broodTally = null;

export function touchBrood() {
  broodTally = null;
}

function broodCounts(game) {
  if (broodTally) return broodTally;
  const tally = {};
  for (const egg of game.eggs) tally[egg.caste] = (tally[egg.caste] || 0) + 1;
  broodTally = tally;
  return tally;
}

export function broodCount(game, casteId) {
  return broodCounts(game)[casteId] || 0;
}

export function casteStock(game, casteId) {
  const held = casteId === "soldier" ? soldierCount(game) : game.ants[casteId];
  return held + broodCount(game, casteId);
}

// Under dulosis the soldier is not an army raised on top of a workforce -- she
// IS the workforce, and the only egg the queen can lay. Priced on the soldier
// curve (200 x n^1.6 against a forager's 1.5 x n^1.65) the colony could not
// afford to grow at all: measured, 21 ants after an hour and then a spiral into
// losing every raid, which is the one thing this species cannot survive.
//
// eggPrice() stays the single source for the curve; the species only chooses
// WHICH curve, and `game` is optional so nothing that does not care has to pass
// it. The three callers that price a real egg all have it.
export function eggCurve(game, casteId) {
  if (casteId === "soldier" && game && (dulosis(game) || lives(game, "pack"))) return CASTE_COSTS.forager;
  if (casteId === "soldier" && game) {
    const price = soldierPrice(game) * jarPrice(game);
    if (price !== 1) return { base: CASTE_COSTS.soldier.base * price, exponent: CASTE_COSTS.soldier.exponent };
  }
  return CASTE_COSTS[casteId] || CASTE_COSTS.forager;
}

// The single source for what an egg costs, discount included. eggBatchCost sums
// the same curve in closed form, so both read this rather than curve.base --
// they would otherwise disagree the moment a species cheapened the brood, which
// is exactly how the cost and the "lay max" preview drifted apart before.
//
// `from`: past this many ants food has to be carried further to every larva, so
// each egg costs more again. Room used to hold a large nest back; since the
// galleries have levels it is this. It goes on rising: held at 4,500 ants, as it
// first was, a finished lineage had six times the live game's ants after four
// hours, because buildings that pay a percentage multiply one another.
//
// A colony that keeps its food in its own bodies cannot save for an egg dearer
// than they hold, so for her the rise past `jars` ants waits wherever the next
// forager would cost more than `share` of that. Held at 4,500 for good, which was
// the first answer, Honeypot ants had four times everybody else's ants in an hour.
export const CROWD = { from: 2000, jars: 4500, share: 0.8 };
export function crowdMult(game) {
  const n = population(game);
  if (n <= CROWD.from) return 1;
  const holds = foodCap(game);
  if (!(holds > 0) || n <= CROWD.jars) return n / CROWD.from;
  const curve = CASTE_COSTS.forager;
  const egg = plainEgg(game, curve) * Math.pow(Math.max(1, casteStock(game, "forager")), curve.exponent);
  return Math.max(CROWD.jars, Math.min(n, CROWD.share * holds / egg * CROWD.from)) / CROWD.from;
}

// A colony that lives from its jars cannot save for an egg dearer than all of
// them hold, and a soldier passed that at 3 ants in a hundred while what attacks
// goes by the size of the whole nest: a Honeypot stood in hiding for hours. For
// her a soldier costs at most `share` of the jars while the army is `army` of
// the nest, and more again beyond that.
export const JARS = { share: 0.7, army: 0.08 };
function jarPrice(game) {
  const holds = foodCap(game);
  if (!(holds > 0)) return 1;
  const curve = CASTE_COSTS.soldier;
  const full = eggBase(game, curve) * soldierPrice(game) * Math.pow(Math.max(1, JARS.army * population(game)), curve.exponent);
  return Math.min(1, JARS.share * holds / full);
}
function eggBase(game, curve) {
  if (!game) return curve.base;
  return plainEgg(game, curve) * crowdMult(game);
}
// everything in the price but the size of the nest
function plainEgg(game, curve) {
  return curve.base * eggCostMultiplier(game) * instinctEggCost(game) *
    passiveEggCost(game) * nurseThrift(game) * territoryEgg(game) * trophyEgg(game) * roomEggMult(game) / tableMult(game, "egg");
}

export function eggPrice(casteId, n, game) {
  const curve = eggCurve(game, casteId);
  const exponent = curve.breakAt && n > curve.breakAt ? curve.exponent2 : curve.exponent;
  return eggBase(game, curve) * Math.pow(n, exponent);
}

// The same price, with the constant part computed once. Every term in
// eggBase() -- the matriline discount, the instincts, the species passive, the
// midden, the trophy wall -- is identical for every egg in one batch, and
// trophyEgg() alone walks all forty-nine creatures. Paying that per egg made
// eggPrice cost about 2us, which is nothing until automation lays five
// thousand of them in a single tick and the frame is gone.
export function eggPricer(game, casteId) {
  const curve = eggCurve(game, casteId);
  const base = eggBase(game, curve);
  const breakAt = curve.breakAt;
  const exponent = curve.exponent;
  const exponent2 = curve.exponent2;
  return n => base * Math.pow(n, breakAt && n > breakAt ? exponent2 : exponent);
}

// What a run of eggs costs, without adding them up one at a time. Egg n costs
// base * n^e, so the total from stock+1 to stock+count is a sum of powers --
// close enough to the integral of the same curve that the midpoint rule is
// accurate to a fraction of a percent, and it is O(1) instead of O(count).
//
// This exists because the "Lay max (N)" label recomputed the count every frame
// by walking one egg at a time: a colony that could afford 187,000 eggs did
// 187,000 iterations per frame to draw a button, which is what froze the tab.
function powerSum(base, exponent, from, to) {
  if (to <= from) return 0;
  const p = exponent + 1;
  return base * (Math.pow(to + 0.5, p) - Math.pow(from + 0.5, p)) / p;
}

// small runs are summed exactly: the midpoint rule is at its worst on the first
// few eggs, where the curve is steepest against the interval -- measured at 6%
// out on a single egg from an empty colony, which is precisely the opening
export const EXACT_BATCH = 32;

export function eggBatchCost(casteId, stock, count, game) {
  if (count <= 0) return 0;
  const curve = eggCurve(game, casteId);
  return batchCost(curve, eggBase(game, curve), stock, count);
}

// with the constant part handed in: trying sizes for a batch asks for it once
function batchCost(curve, base, stock, count) {
  if (count <= EXACT_BATCH) {
    let total = 0;
    for (let n = stock + 1; n <= stock + count; n++) {
      total += base * Math.pow(n, curve.breakAt && n > curve.breakAt ? curve.exponent2 : curve.exponent);
    }
    return total;
  }
  const from = stock;
  const to = stock + count;
  if (!curve.breakAt || to <= curve.breakAt) {
    return powerSum(base, curve.exponent, from, to);
  }
  if (from >= curve.breakAt) {
    return powerSum(base, curve.exponent2, from, to);
  }
  // the curve steepens partway through this batch, so it is two sums
  return powerSum(base, curve.exponent, from, curve.breakAt) +
    powerSum(base, curve.exponent2, curve.breakAt, to);
}

// the largest batch affordable on `budget`, found by bisection rather than by
// counting. Deliberately never overshoots: layEggs() stops when the money runs
// out anyway, so a label that is one low is harmless and one high is a lie.
export function affordableBatch(casteId, stock, budget, limit, game) {
  // whole eggs only: between 83 and 83.2 the search below never ends
  limit = Math.floor(limit);
  if (!(limit > 0) || !(budget > 0)) return 0;
  const curve = eggCurve(game, casteId);
  const base = eggBase(game, curve);
  if (batchCost(curve, base, stock, limit) <= budget) return limit;
  let low = 0;
  let high = limit;
  while (low < high) {
    const mid = Math.floor((low + high + 1) / 2);
    if (batchCost(curve, base, stock, mid) <= budget) low = mid; else high = mid - 1;
  }
  return low;
}

export function eggCost(game, casteId) {
  if (game.emerged === 0) {
    return { resource: "reserves", amount: RESERVE_EGG_COST };
  }
  const caste = casteId || game.nextCaste;
  return { resource: "food", amount: eggPrice(caste, casteStock(game, caste) + 1, game) };
}

// Under siege the colony meets its first attacker at 16 ants, so it has to be
// able to lay a soldier at 16 as well. Without this the trial is unwinnable by
// construction: attacked from 16, unable to raise a defender until 256.
export function casteUnlockAt(game, casteId) {
  // under dulosis the soldier is the only thing that can be laid, so she cannot
  // also be gated behind a colony size that only soldiers could reach
  if (casteId === "soldier" && (dulosis(game) || lives(game, "pack"))) return 0;
  if (casteId === "soldier" && siegeActive(game)) return SIEGE_UNLOCK;
  if (trialFrom(game) && (kindOn(game, "chain") || casteId === "soldier")) return Math.min(trialFrom(game), CASTES[casteId].unlockAt);
  return wayUnlock(game, casteId, sizeFirst(game, "ant." + casteId, CASTES[casteId].unlockAt));
}

export function isUnlocked(game, casteId) {
  // a kind that works in one building waits until it stands
  if (lacksCaste(game, casteId)) return false;
  const needs = CASTES[casteId].needs;
  if (needs && !((game.dig && game.dig[needs]) > 0)) return false;
  const early = opensFirst(game, "ant." + casteId);
  return early !== undefined ? early : runPeakCount(game, "population") >= casteUnlockAt(game, casteId);
}

// A kind this colony's queen never raises, whatever its size: by how she lives, or
// because a column on the march digs nothing and builds nothing.
export function neverLaid(game, casteId) {
  return lacksCaste(game, casteId) || nomadic(game) && (casteId === "digger" || casteId === "excavator");
}

export function layableCastes(game) {
  const all = Object.keys(CASTES).filter(id => CASTES[id].layable);
  // Polyergus lays nothing but soldiers. Every worker in the nest is brood
  // taken from a raid, which is what dulosis actually is.
  if (game && dulosis(game)) return all.filter(id => id === "soldier");
  return game ? all.filter(id => !neverLaid(game, id)) : all;
}

// who is laid when nothing else is asked for: the workers who bring the food
export function plainCaste(game) {
  const can = layableCastes(game), main = mainCaste(game);
  return can.indexOf(main) >= 0 ? main : can[0] || main;
}

export function emergingCaste(game, egg, queuePosition) {
  // in the Nanitic Line every daughter is a founder, whatever was laid
  if (callowActive(game)) return "nanitic";
  const before = game.emerged + (queuePosition || 0);
  return before < foundingGeneration(game) ? "nanitic" : egg.caste;
}

export function nextEggCaste(game) {
  if (callowActive(game)) return "nanitic";
  return game.emerged + game.eggs.length < foundingGeneration(game) ? "nanitic" : game.nextCaste;
}
