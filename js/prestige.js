export const PRESTIGE_UNLOCK = 1000;

export const PRESTIGE_UPGRADES = [
  { id: "prestige_1", name: "Founding Memory", cost: 1,
    desc: "The queen remembers her first flight. Starting reserves +50.",
    effect: { type: "startingReserves", add: 50 } },
  { id: "prestige_2", name: "Royal Lineage", cost: 1,
    desc: "The bloodline feeds itself better. All food production ×1.25.",
    effect: { type: "prestigeGlobalFood", mult: 1.25 } },
  { id: "prestige_3", name: "Chamber Instinct", cost: 1,
    desc: "The queen knows where to dig. Base population cap +20.",
    effect: { type: "prestigeBaseCap", add: 20 } },
  { id: "prestige_4", name: "Brood Pheromones", cost: 2,
    desc: "The queen's pheromones warm the chamber. +2 base brood slots.",
    effect: { type: "prestigeBroodSlots", add: 2 } },
  { id: "prestige_5", name: "Martial Lineage", cost: 2,
    desc: "Soldiers descended from veterans. Soldier combat power ×1.5.",
    effect: { type: "prestigeSoldierMult", mult: 1.5 } },
  { id: "prestige_6", name: "Ancient Vigour", cost: 3,
    desc: "The first workers carry the queen's strength. Nanitic food ×2.",
    effect: { type: "prestigeNaniticMult", mult: 2 } },
  { id: "prestige_7", name: "Deep Galleries", cost: 3,
    desc: "Remembered tunnels are wider. The galleries hold 10% more.",
    effect: { type: "prestigeRoom", add: 0.1 } },
  { id: "prestige_8", name: "Queen Sovereignty", cost: 4,
    desc: "The queen's presence lifts the whole colony. All food ×2.",
    effect: { type: "prestigeGlobalFood", mult: 2 } },

  { id: "prestige_9", name: "Nest Memory", cost: 3,
    desc: "The colony buys any adaptation it can reach and afford, before it spends the food on eggs.",
    effect: { type: "automation", key: "autoBuy" } },
  { id: "prestige_14", name: "Builders' Instinct", cost: 3,
    desc: "The colony builds and raises its rooms by itself: the room it is short of at once, the rest when they are cheap beside what it earns.",
    effect: { type: "automation", key: "autoBuild" } },
  { id: "prestige_10", name: "Brood Instinct", cost: 4,
    desc: "The queen lays the chosen caste without being told, keeping the brood chambers full.",
    effect: { type: "automation", key: "autoLay" } },
  { id: "prestige_11", name: "Standing Orders", cost: 6,
    desc: "The colony holds the caste balance you set, whatever egg you picked last.",
    effect: { type: "automation", key: "autoRatio" } },
  { id: "prestige_12", name: "Granary Instinct", cost: 5,
    desc: "The colony learns to keep a store back. Laying stops before it spends the food you are saving.",
    effect: { type: "automation", key: "foodReserve" } },

  // the end of the lineage is where the trials begin, so the tab that used to
  // say "there is nothing left to buy" has one more thing to buy
  { id: "prestige_13", name: "The Trials", cost: 8,
    desc: "The queen remembers hardship. Her daughters can found a colony under conditions that should kill it.",
    effect: { type: "challenges" } },
];

export const AUTOMATIONS = [
  { key: "autoShed", name: "Shed and strip her wings", note: "She sheds on landing, and strips each wing for food without being asked." },
  { key: "autoBuy", name: "Buy adaptations", note: "Buys any it can reach and afford, before laying." },
  { key: "autoBuild", name: "Build and raise rooms", note: "Raises the room the colony is short of, and the others once they are cheap. In the hills only the galleries, because each storey uses up rock." },
  { key: "autoLay", name: "Keep the brood full", note: "Lays into every free slot.", inBrood: true },
  { key: "autoRatio", name: "Hold the caste balance", note: "Chooses the caste of every egg." }
];

export function prestigeUpgradeOwned(game, upgrade) {
  const p = game.prestige;
  if (!p || !Array.isArray(p.upgrades)) return false;
  return p.upgrades.indexOf(upgrade.id) >= 0;
}

function prestigeProductEffect(game, type) {
  let total = 1;
  for (const upgrade of PRESTIGE_UPGRADES) {
    if (upgrade.effect.type !== type) continue;
    if (!prestigeUpgradeOwned(game, upgrade)) continue;
    total *= upgrade.effect.mult;
  }
  return total;
}

function prestigeSumEffect(game, type) {
  let total = 0;
  for (const upgrade of PRESTIGE_UPGRADES) {
    if (upgrade.effect.type !== type) continue;
    if (!prestigeUpgradeOwned(game, upgrade)) continue;
    total += upgrade.effect.add;
  }
  return total;
}

export const JELLY_SCALE = 3;
export const JELLY_EXPONENT = 0.8;

// Earned from the colony standing at the moment of the flight, not from
// peakPopulation -- that survives the reset, so paying out on it let a player
// flight repeatedly with no ants and collect every time.
//
// The payout is deliberately not floored. Under sqrt-and-floor every flight
// paid exactly 1 whatever the colony did: tripling a run from 1,000 to 3,000
// ants moved the raw value from 1.00 to 1.73 and still rounded to 1, so
// pushing a run was punished and the whole tree took 35 identical flights.
// `past`: raids won before the line this flight is for
export function royalJellyEarned(game, population, jellyBonus, gate, past) {
  if (population < (gate || PRESTIGE_UNLOCK)) return 0;
  const raw = JELLY_SCALE *
    Math.pow(population / PRESTIGE_UNLOCK, JELLY_EXPONENT) *
    (1 + Math.max(0, (game.raidsWon || 0) - (past || 0)) / 20) *
    (jellyBonus || 1);
  return Math.max(1, Math.round(raw * 10) / 10);
}

// what an hour of this colony is currently worth in jelly, so a player can see
// whether to fly now or push on
export function jellyPerHour(reward, runTime) {
  if (!(runTime > 60)) return 0;
  return reward / (runTime / 3600);
}

// automation is the thing the flight actually sells, so it is bought with
// jelly rather than handed over by a flight count
export function automationUnlocked(game, key) {
  if (key === "autoShed") return (game.prestige && game.prestige.flightsTaken || 0) > 0;
  return PRESTIGE_UPGRADES.some(u =>
    u.effect.type === "automation" && u.effect.key === key && prestigeUpgradeOwned(game, u));
}

// A trial suppresses everything the lineage bought that makes the colony
// stronger, and nothing it bought that makes the colony run itself. Tedium is
// not difficulty, and six trials of manual laying is not a challenge.
function suppressed(game) {
  return !!game.challenge;
}

export function prestigeFoodMultiplier(game) {
  return suppressed(game) ? 1 : prestigeProductEffect(game, "prestigeGlobalFood");
}

export function prestigeStartingReserves(game) {
  return suppressed(game) ? 0 : prestigeSumEffect(game, "startingReserves");
}

export function prestigeBaseCap(game) {
  return suppressed(game) ? 0 : prestigeSumEffect(game, "prestigeBaseCap");
}

export function prestigeRoom(game) {
  return suppressed(game) ? 0 : prestigeSumEffect(game, "prestigeRoom");
}

export function prestigeBroodSlots(game) {
  return suppressed(game) ? 0 : prestigeSumEffect(game, "prestigeBroodSlots");
}

export function prestigeSoldierMult(game) {
  return suppressed(game) ? 1 : prestigeProductEffect(game, "prestigeSoldierMult");
}

export function prestigeNaniticMult(game) {
  return suppressed(game) ? 1 : prestigeProductEffect(game, "prestigeNaniticMult");
}
