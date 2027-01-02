import { boost } from "./boosts.js";
import { bigBodies } from "./mutants.js";
import {
  achievementFoodBonus,
  ACHIEVEMENT_FOOD_RATE,
  baseFood,
  NANITIC_BROOD_SLOTS,
  NANITIC_HALFLIFE,
  broodCapacity,
  naniticLifespan,
  galleryMult,
  housedGuards,
  hatchRate,
  CASTES,
  casteFlatBonus,
  casteFoodPerSecond,
  casteHasMultiplier,
  casteMultiplier,
  effectTotal,
  foodPerSecond,
  preyFood,
  globalUpgradeMultiplier,
  foodPenalty,
  globalFoodMultiplier,
  hidingPenalty,
  runPeakCount,
  naniticHalflife,
  naniticVigour,
  slotsPerNanitic,
  populationCap,
  rallyActive,
  RALLY_MULT,
  nurseSpeed,
  UPGRADES,
  wingYield,
  WING_FOOD,
  WING_STRIP_TIME,
  upgradeBranch,
  upgradeCurrency,
  upgradeNeedsRaid,
  upgradeOwned,
  upgradeUnlocked,
  upgradeLevel,
  upgradeMaxLevel,
  upgradeMaxed,
  levelEffect,
  levelCost,
  levelReq,
  levelName,
  nextLevelCost,
  levelsOwned,
  DEFINED_LEVELS
} from "./ants.js";
import {
  combatPerSoldier,
  combatPower,
  HUNT_PROTEIN_PER_SOLDIER,
  MONSTER_BASE,
  MONSTER_EXPONENT,
  MONSTER_GROWTH,
  MONSTER_GROWTH_CAP,
  monsterWinGrowth,
  MONSTER_REFERENCE,
  foodPerProtein,
  huntersOut,
  monsterPower,
  monsterRamp,
  raidRewards,
  raidsUnlocked,
  nestFound,
  SOLDIER_COMBAT,
  BASE_COMBAT
} from "./raids.js";
import { dangerFoe, dangerLevel } from "./danger.js";
import {
  PRESTIGE_UPGRADES,
  prestigeUpgradeOwned,
  prestigeBaseCap,
  prestigeBroodSlots,
  prestigeFoodMultiplier,
  prestigeNaniticMult,
  prestigeSoldierMult
} from "./prestige.js";
import { activeChallenge, challengeDebuff, challengeReward, masteryFood } from "./challenges.js";
import { buyUpgrade, game, markSeen, setSetting } from "./game.js";
import { fmt, setText, fmtFactor, watch } from "./panels.js";
import { renderInstincts } from "./achievements.js";
import { rootFood, rootWorkers } from "./forks.js";
import { queenBroodMult } from "./alates.js";
import { herdPay, minePay, outsidePay, wayById } from "./ways.js";
import { tableMult } from "./royaltable.js";
import { STUDIES, studied, studyAwayHours, studyCombat, studyGarden, studyHatch } from "./research.js";
import { linkRoom, outsideLife, sourceLife, standIn } from "./lives.js";
import { roomBroodCap, aphidFood, roomPopCap, workRooms, diggers, digMining, digFoodMult, entranceClosed, layRate, surfaceMult } from "./dig.js";
import { hiding, met, upgradeShown } from "./reveal.js";
import { colonySleeps, isWinter, storeRate } from "./winter.js";
import { eventFoodMult } from "./events.js";

function setHidden(node, hide) { if (node && node.hidden !== !!hide) node.hidden = !!hide; }

const el = id => document.getElementById(id);

export function upgradeLockText(game, upgrade) {
  const parts = [];
  if (upgradeNeedsRaid(game, upgrade)) parts.push("survive your first raid");
  const req = levelReq(upgrade, Math.min(upgradeLevel(game, upgrade) + 1, upgradeMaxLevel(game, upgrade)));
  const caste = standIn(game, req.caste), have = runPeakCount(game, caste);
  if (req.count > 0 && have < req.count) {
    const label = req.caste === "population" ? "ants" : CASTES[caste].name.toLowerCase() + "s";
    parts.push("needs " + fmt(req.count) + " " + label + " (you have " + fmt(have) + ")");
  }
  return parts.length ? "Locked: " + parts.join(", and ") : "";
}

// ---------------------------------------------------------------- ants tab

const upgradeCards = {};

// Every rate in the game has the same shape: a base that upgrades add flat
// amounts to, multiplied by whatever scales the whole thing. These read that
// shape back out with live numbers, and name the one factor an upgrade moves.
const f = fmtFactor;

// The probe is "this colony with one more level of that line". Everything that
// shows a before-and-after reads it, so a preview can never disagree with what
// buying actually does.
// The probe has to be FRESH -- it is measured against the colony standing right
// now -- but the levels map inside it does not: for a given line at a given
// level it is the same map every frame until something is bought. Holding those
// maps stable is what lets the effect cache in ants.js hit on them; built fresh
// each time, every probe was a brand new cache key and the panel cost 2.02ms a
// frame against 0.70ms with no cache at all. Stable, it is 0.24ms.
const probeLevels = { key: null, byLine: {} };

// how often the before-and-after figures are recomputed, in milliseconds
const PREVIEW_INTERVAL = 250;
const previewCache = { at: 0, key: null, text: {}, formula: {}, spent: {} };

// Anything that changes what a preview would say, cheaply: which levels are
// held (a purchase), and which cards are on screen.
function previewKey() {
  const s = game.settings;
  return levelsOwned(game, null) + "|" + (s.upgradeFilter || "all") +
    "|" + (s.hideLocked ? 1 : 0) + (s.hideOwned ? 1 : 0);
}

function previewDue() {
  const now = Date.now();
  const key = previewKey();
  if (key !== previewCache.key || now - previewCache.at >= PREVIEW_INTERVAL) {
    previewCache.at = now;
    previewCache.key = key;
    return true;
  }
  return false;
}

function probeLevelsFor(line) {
  if (probeLevels.key !== game.upgrades) {
    probeLevels.key = game.upgrades;
    probeLevels.byLine = {};
  }
  const want = upgradeLevel(game, line) + 1;
  const id = line.id + ":" + want;
  let levels = probeLevels.byLine[id];
  if (!levels) {
    levels = Object.assign({}, game.upgrades);
    levels[line.id] = want;
    probeLevels.byLine[id] = levels;
  }
  return levels;
}

function probeWith(line) {
  return Object.assign({}, game, { upgrades: probeLevelsFor(line) });
}

function nextLevelOf(line) {
  return Math.min(upgradeLevel(game, line) + 1, upgradeMaxLevel(game, line));
}

// what the next level of this line adds or multiplies
function nextEffect(line) {
  return levelEffect(line, nextLevelOf(line));
}

// A level can cost food and protein at once past the defined rungs, so cost is
// a pair and every place that shows or compares one has to say both.
export function costText(game, line, rate) {
  const cost = nextLevelCost(game, line);
  if (!cost) return "";
  const bits = [];
  if (cost.food > 0) bits.push(fmt(cost.food) + " food");
  if (cost.protein > 0) {
    const worth = rate === undefined ? foodPerProtein(game) : rate;
    bits.push(fmt(cost.protein) + " protein" +
      (worth > 0 && cost.food <= 0 ? " (≈ " + fmt(cost.protein * worth) + " food)" : ""));
  }
  return bits.join(" + ");
}

export function canAfford(game, line) {
  const cost = nextLevelCost(game, line);
  return !!cost && game.food >= cost.food && game.protein >= cost.protein;
}

const fmtTimeShort = seconds => seconds >= 60
  ? Math.round(seconds / 60) + "m"
  : Math.round(seconds) + "s";

function casteName(id) {
  return CASTES[id].name.toLowerCase();
}

// A formula is a total and the factors that make it, so it can be read down a
// column instead of parsed left to right. One long "a x b x c x d x e" line was
// unreadable by the time a food rate had six terms in it, and the trials add
// more. Falsey rows drop out, so a factor that is doing nothing never shows.
function formula(total, rows) {
  return { total, rows: rows.filter(Boolean) };
}

// A factor names its kind -- upgrades, achievements, trials, lineage -- and
// carries the individual sources underneath it. Short labels keep the columns
// narrow; the nested rows say which upgrade, which trial, which adaptation.
const row = (label, value, children) => ({ label, value, children: (children || []).filter(Boolean) });

// every owned upgrade of one effect type, as child rows
function ownedRows(list, ownedTest, match, format) {
  return list.filter(u => match(u) && ownedTest(u)).map(u => row(u.name, format(u)));
}

// one row per LEVEL bought, named by that level, so the panel still says which
// upgrade each part of the number came from
function levelRows(game, match, format) {
  const rows = [];
  for (const line of UPGRADES) {
    if (!match(line)) continue;
    const held = upgradeLevel(game, line);
    for (let level = 1; level <= held; level++) {
      rows.push(row(levelName(line, level), format(levelEffect(line, level), line)));
    }
  }
  return rows;
}

function upgradeMultRows(game) {
  return levelRows(game, u => u.effect.type === "globalFood", e => "×" + f(e.mult));
}

function casteYieldRows(game, caste) {
  return levelRows(game,
    u => (u.effect.type === "casteFlat" || u.effect.type === "casteFood") && u.effect.caste === caste,
    (e, line) => "+" + f(line.effect.type === "casteFlat" ? e.add : baseFood(caste) * e.add));
}

function lineageFoodRows(game) {
  return ownedRows(PRESTIGE_UPGRADES, u => prestigeUpgradeOwned(game, u),
    u => u.effect.type === "prestigeGlobalFood", u => "×" + f(u.effect.mult));
}

// for the inspector, which is one block of text rather than a grid
export function formulaText(shape) {
  const lines = [];
  for (const r of shape.rows) {
    lines.push("    " + r.label + "  " + r.value);
    for (const child of r.children || []) lines.push("        " + child.label + "  " + child.value);
  }
  lines.push("    ——  " + shape.total);
  return lines.join("\n");
}

// What every caste shares, built once. A caste's own formula names it as a
// single factor rather than repeating all of it.
function sharedFoodFactor(game) {
  return globalFoodMultiplier(game) * foodPenalty(game);
}

const paysIn = u => u.mastery === "soldier" ? "soldier strength" : u.mastery;
const asWay = (game, pay) => [pay !== 1 && row(game.way && !game.life ? "they live as " + wayById(game.way).name : "how this colony lives", "×" + f(pay))];

function colonyFoodFormula(game) {
  const rows = [];
  for (const caste of ["nanitic", "forager", "excavator", "nurse", "soldier"]) {
    // how the colony lives is a factor of its own under each source (ways.js)
    const pay = caste === "forager" ? outsidePay(game) * outsideLife(game, !nestFound(game)) : 1;
    const each = casteFoodPerSecond(game, caste) * pay;
    const held = game.ants[caste];
    if (held <= 0 || each <= 0) continue;
    rows.push(row(fmt(held) + " " + casteName(caste) + (held === 1 ? "" : "s") +
      " at " + fmt(each) + "/s", fmt(held * each) + "/s", asWay(game, pay)));
  }
  if (bigBodies(game) > 0) {
    rows.push(row("big foragers, gathering like " + fmt(bigBodies(game)) + " foragers", fmt(bigBodies(game) * casteFoodPerSecond(game, "forager") * outsidePay(game) * outsideLife(game, !nestFound(game))) + "/s", asWay(game, outsidePay(game) * outsideLife(game, !nestFound(game)))));
  }
  if (preyFood(game) > 0) rows.push(row(fmt(huntersOut(game)) + " hunters bring prey", fmt(preyFood(game)) + "/s"));
  if (surfaceMult(game) !== 1) rows.push(row((entranceClosed(game) ? "entrance closed" : colonySleeps(game) ? "the colony sleeps" : isWinter(game) ? "winter" : surfaceMult(game) < 1 ? "river over its bank" : "rich river bank") +
    ": everything from outside", "×" + f(surfaceMult(game))));
  if (diggers(game) > 0) rows.push(row(fmt(diggers(game)) + " diggers mining", fmt(digMining(game)) + "/s", asWay(game, minePay(game) * sourceLife(game, !nestFound(game)))));
  if (aphidFood(game) > 0) rows.push(row("honeydew from the aphid barn", fmt(aphidFood(game)) + "/s", asWay(game, herdPay(game))));
  if (rootFood(game) > 0) rows.push(row(fmt(rootWorkers(game)) + " foragers in the root hall" + (surfaceMult(game) < 1 ? "" : ", over what they gather outside"), fmt(rootFood(game)) + "/s"));
  if (storeRate(game) > 0) rows.push(row("out of the winter store", fmt(storeRate(game)) + "/s"));
  if (wingYield(game) > 0) rows.push(row("stripping a wing", fmt(wingYield(game)) + "/s"));
  if (!rows.length) rows.push(row("nothing is gathering yet", "0/s"));
  return formula(fmt(foodPerSecond(game)) + "/s", rows);
}

function overallFoodFormula(game) {
  const trials = challengeReward(game) * masteryFood(game);
  return formula("×" + f(sharedFoodFactor(game)), [
    globalUpgradeMultiplier(game) !== 1 &&
      row("upgrades", "×" + f(globalUpgradeMultiplier(game)), upgradeMultRows(game)),
    achievementFoodBonus(game) !== 1 &&
      row("achievements", "×" + f(achievementFoodBonus(game)), [
        row("level " + game.achievementLevel, "×" + f(ACHIEVEMENT_FOOD_RATE) + " each")
      ]),
    boost(game, "food") > 1 && row("mutants and buildings", "×" + f(boost(game, "food"))),
    trials > 1 && row("trials", "×" + f(trials), [
      challengeReward(game) > 1 && row("levels cleared", "×" + f(challengeReward(game))),
      masteryFood(game) > 1 && row("Deep Cisterns", "×" + f(masteryFood(game)))
    ]),
    prestigeFoodMultiplier(game) > 1 &&
      row("lineage", "×" + f(prestigeFoodMultiplier(game)), lineageFoodRows(game)),
    digFoodMult(game) > 1 && row("fungus, gardens and dry stores", "×" + f(digFoodMult(game))),
    eventFoodMult(game) !== 1 && row("what came to the entrance", "×" + f(eventFoodMult(game))),
    hidingPenalty(game) < 1 && row("hiding", "×" + f(hidingPenalty(game))),
    challengeDebuff(game) < 1 &&
      row(activeChallenge(game).name.toLowerCase(), "×" + f(challengeDebuff(game)))
  ]);
}


function foodFormula(game, caste) {
  return formula(fmt(casteFoodPerSecond(game, caste)) + "/s", [
    row("base", f(baseFood(caste))),
    casteFlatBonus(game, caste) !== 0 &&
      row("+ upgrades", f(casteFlatBonus(game, caste)), casteYieldRows(game, caste)),
    casteHasMultiplier(caste) && row("× vigour", "×" + f(casteMultiplier(game, caste))),
    caste === "nanitic" && prestigeNaniticMult(game) > 1 &&
      row("× lineage", "×" + f(prestigeNaniticMult(game))),
    caste === "nanitic" && row("× fading", "×" + f(naniticVigour(game))),
    caste === "forager" && rallyActive(game) && row("× rally", "×" + f(RALLY_MULT)),
    row("× multipliers", "×" + f(sharedFoodFactor(game)))
  ]);
}

function capFormula(game) {
  return formula(fmt(populationCap(game)), [
    row("gallery, level " + fmt((game.dig && game.dig.gallery) || 0), fmt(roomPopCap(game))),
    linkRoom(game) > 0 && row("+ " + CASTES.digger.name.toLowerCase() + "s", fmt(linkRoom(game) * boost(game, "mine"))),
    galleryMult(game) !== 1 && row("× wider tunnels", "×" + f(galleryMult(game))),
    tableMult(game, "room") > 1 && row("× royal table", "×" + f(tableMult(game, "room"))),
    prestigeBaseCap(game) > 0 && row("+ lineage", fmt(prestigeBaseCap(game))),
    workRooms(game) > 0 && row("+ who live where they work", fmt(workRooms(game))),
    housedGuards(game) > 0 && row("+ housed soldiers", fmt(housedGuards(game)))
  ]);
}

function broodFormula(game) {
  const more = effectTotal(game, "broodSlots") + prestigeBroodSlots(game);
  return formula(fmt(broodCapacity(game)), [
    row("brood room, level " + fmt((game.dig && game.dig.brood) || 0), fmt(roomBroodCap(game))),
    more > 0 && row("+ upgrades and lineage", fmt(more)),
    game.ants.nanitic > 0 && row("+ founders", fmt(game.ants.nanitic) +
      " × " + f(slotsPerNanitic(game))),
    tableMult(game, "room") > 1 && row("× royal table", "×" + f(tableMult(game, "room"))),
    queenBroodMult(game) < 1 && row("× winged queens growing", "×" + f(queenBroodMult(game)))
  ]);
}

function soldierFormula(game) {
  return formula(fmt(combatPerSoldier(game)) + " each", [
    row("base", fmt(SOLDIER_COMBAT)),
    row("× upgrades", "×" + f(1 + effectTotal(game, "soldierPower"))),
    prestigeSoldierMult(game) > 1 && row("× lineage", "×" + f(prestigeSoldierMult(game)))
  ]);
}

function armsFormula(game, caste, type) {
  const each = (BASE_COMBAT[caste] || 0) + effectTotal(game, type);
  return formula(fmt(game.ants[caste] * each), [
    row("each fights at", f(each)),
    row("× count", fmt(game.ants[caste]))
  ]);
}

function proteinFormula(game) {
  const rate = game.ants.soldier * HUNT_PROTEIN_PER_SOLDIER * (1 + effectTotal(game, "proteinYield"));
  return formula(f(rate) + "/s", [
    row("soldiers", fmt(game.ants.soldier)),
    row("× each brings", f(HUNT_PROTEIN_PER_SOLDIER)),
    row("× upgrades", "×" + f(1 + effectTotal(game, "proteinYield")))
  ]);
}

function monsterFormula(game) {
  const reach = Math.max(MONSTER_REFERENCE, runPeakCount(game, "population"));
  const ramp = monsterRamp(game);
  return formula(fmt(monsterPower(game)), [
    row("base, nest of " + MONSTER_REFERENCE, fmt(MONSTER_BASE)),
    row("× nest size", "×" + f(Math.pow(reach / MONSTER_REFERENCE, MONSTER_EXPONENT))),
    row("× your wins", "×" + f(monsterWinGrowth(game)) +
      ((game.raidsWon || 0) > MONSTER_GROWTH_CAP ? " (capped)" : "")),
    ramp < 1 && row("× ramp", "×" + f(ramp)),
    dangerLevel(game) > 0 && row("× Danger " + dangerLevel(game), "×" + f(dangerFoe(game)))
  ]);
}

// what the line has learned (research.js); quiet inside a trial
function studiesFormula(game) {
  const rows = [
    studyHatch(game) > 1 && row("warm brood: eggs develop", "×" + f(studyHatch(game))),
    studyCombat(game) > 1 && row("drill: fighting strength", "×" + f(studyCombat(game))),
    studyGarden(game) > 0 && row("clean gardens: food for each garden level", "+" + f(studyGarden(game) * 100) + "%"),
    studyAwayHours(game) > 0 && row("long shifts: time away", "+" + f(studyAwayHours(game)) + "h")
  ].filter(Boolean);
  const known = STUDIES.reduce((n, s) => n + studied(game, s.id), 0);
  return known > 0 ? formula(fmt(known) + " learned", rows.length ? rows : [row("orders and doors only", "×1")]) : null;
}

// every layer at once, for the Formulas panel in Settings
export function formulaSummary(game) {
  const rows = [
    { name: "Colony food", shape: colonyFoodFormula(game) },
    { name: "Shared multipliers", shape: overallFoodFormula(game) }
  ];
  for (const caste of ["nanitic", "forager"]) {
    if (game.ants[caste] > 0) {
      rows.push({ name: CASTES[caste].name + " food", shape: foodFormula(game, caste) });
    }
  }
  if (wingYield(game) > 0) {
    rows.push({ name: "Wing muscle", shape: formula(fmt(wingYield(game)) + "/s", [
      row("per wing", fmt(WING_FOOD) + " food"),
      row("over", WING_STRIP_TIME + "s")
    ]) });
  }
  rows.push({ name: "Population cap", shape: capFormula(game) });
  rows.push({ name: "Brood slots", shape: broodFormula(game) });
  if (game.ants.soldier > 0) rows.push({ name: "Soldier strength", shape: soldierFormula(game) });
  const studies = studiesFormula(game);
  if (studies) rows.push({ name: "Studies", shape: studies });
  if (raidsUnlocked(game)) rows.push({ name: "Next attacker", shape: monsterFormula(game) });
  if (game.ants.soldier > 0) rows.push({ name: "Hunting", shape: proteinFormula(game) });
  return rows;
}

// returns [the formula as it stands, what this upgrade moves inside it]
function formulaLines(upgrade, probe) {
  const effect = upgrade.effect;
  const type = effect.type;
  const step = nextEffect(upgrade);

  if (type === "casteFood" || type === "casteFlat") {
    const caste = effect.caste;
    const added = type === "casteFlat" ? step.add : baseFood(caste) * step.add;
    return [
      formulaText(foodFormula(game, caste)),
      "adds " + f(added) + " to " + casteName(caste) + " yield — " +
        f(casteFlatBonus(game, caste)) + " → " + f(casteFlatBonus(probe, caste))
    ];
  }
  if (type === "casteMult") {
    const caste = effect.caste;
    return [
      formulaText(foodFormula(game, caste)),
      "raises " + casteName(caste) + " vigour — " +
        f(casteMultiplier(game, caste)) + " → " + f(casteMultiplier(probe, caste))
    ];
  }
  if (type === "globalFood") {
    return [
      formulaText(overallFoodFormula(game)),
      "raises the colony bonus — " + f(globalUpgradeMultiplier(game)) +
        " → " + f(globalUpgradeMultiplier(probe))
    ];
  }
  if (type === "galleryRoom") {
    return [
      formulaText(capFormula(game)),
      "widens the galleries by " + f(100 * step.add) + "% — ×" + f(galleryMult(game)) + " → ×" + f(galleryMult(probe))
    ];
  }
  if (type === "naniticSlots") {
    return [
      formulaText(broodFormula(game)),
      "adds " + f(step.add) + " to what each founder tends — " +
        f(slotsPerNanitic(game)) + " → " + f(slotsPerNanitic(probe))
    ];
  }
  if (type === "nurseSpeed") {
    return [
      "nurses hurry the brood by ×" + f(nurseSpeed(game)) + " → ×" + f(nurseSpeed(probe))
    ];
  }
  if (type === "broodSlots") {
    return [
      formulaText(broodFormula(game)),
      "adds " + f(step.add) + " to the base — " +
        effectTotal(game, "broodSlots") + " → " + effectTotal(probe, "broodSlots")
    ];
  }
  if (type === "soldierPower") {
    return [
      formulaText(soldierFormula(game)),
      "raises soldier power — " + f(1 + effectTotal(game, "soldierPower")) +
        " → " + f(1 + effectTotal(probe, "soldierPower"))
    ];
  }
  if (type === "combatForager" || type === "combatExcavator" || type === "combatNurse") {
    const caste = type === "combatForager" ? "forager"
      : type === "combatExcavator" ? "excavator" : "nurse";
    return [
      formulaText(armsFormula(game, caste, type)),
      "adds " + f(step.add) + " to " + casteName(caste) + " strength — " +
        f((BASE_COMBAT[caste] || 0) + effectTotal(game, type)) + " → " +
        f((BASE_COMBAT[caste] || 0) + effectTotal(probe, type))
    ];
  }
  if (type === "proteinYield") {
    return [
      formulaText(proteinFormula(game)),
      "raises protein yield — " + f(1 + effectTotal(game, "proteinYield")) +
        " → " + f(1 + effectTotal(probe, "proteinYield"))
    ];
  }
  return [];
}

// Amdahl's bound, applied to an upgrade line. A multiplier on a fraction f of
// the colony's work is worth at most 1/(1-f) overall, however large it is -- so
// a line whose caste has faded to nothing buys nothing, at any price. Measured,
// nanitic_food can be pushed to level 12 and each extended level costs millions
// of protein to move the colony's rate by x1.000003, because four founders
// cannot be more than a rounding error against twenty thousand foragers.
// Clearing Sterile makes it worse, since it raises the cap on every line at
// once, including the ones that have nothing left to give.
//
// Only EXTENDED levels are marked. A defined level is part of the designed
// ladder and is left alone whatever the current rates say.
const SPENT_GAIN = 1.001;
// Only a caste-scoped FOOD line can run out this way, and only those are
// tested. A line paying in cap, brood, combat strength or raid protein moves
// nothing the food rate can see, and reading its flat x1.000000 as "spent"
// would grey out lines that are working perfectly -- protein_yield was the one
// that caught this. globalFood is excluded for the opposite reason: it
// multiplies all of the work, so its bound is infinite and it never runs out.
const SPENT_TYPES = { casteFlat: 1, casteFood: 1, casteMult: 1 };

// A founders' chamber has to be worth the walk to it. Below this many seconds
// of founder life left, it is not: nothing the extra slots hatch pays back
// before the founders who dug them are gone.
export const NANITIC_SPENT_WINDOW = 300;

// how long the founders have, or Infinity once Long Burning has been cleared
function naniticTimeLeft(game) {
  if (game.ants.nanitic <= 0) return 0;
  const life = naniticLifespan(game);
  if (!isFinite(life)) return Infinity;
  return Math.max(0, life - (game.runTime || 0));
}

function levelIsSpent(line) {
  const type = line.effect && line.effect.type;
  // the founders' own line is spent when the founders are almost gone, whatever
  // the slots would be worth to a colony that still had them
  if (type === "naniticSlots") {
    return naniticTimeLeft(game) < NANITIC_SPENT_WINDOW;
  }
  if (!SPENT_TYPES[type]) return false;
  if (upgradeLevel(game, line) < line.levels.length) return false;
  const before = foodPerSecond(game);
  if (before <= 0) return false;
  return foodPerSecond(probeWith(line)) / before < SPENT_GAIN;
}

function spentText(line) {
  if (line.effect && line.effect.type === "naniticSlots") {
    const left = naniticTimeLeft(game);
    return left <= 0
      ? "The founders are already gone — these chambers have nobody to dig them."
      : "The founders have about " + Math.round(left) + "s left. Chambers bought now " +
        "go with them.";
  }
  const caste = line.effect && line.effect.caste;
  return caste
    ? "Nothing left to gain — " + (CASTES[caste] ? CASTES[caste].name.toLowerCase() : caste) +
      "s are too small a share of the colony for another level to show."
    : "Nothing left to gain — another level does not move any rate the colony has.";
}

// What a line is worth RIGHT NOW: this colony against the same colony with that
// line unbought. It answers the question a finished card should answer -- not
// "what does the next level add", which is nothing, but "what am I getting".
const zeroLevels = { key: null, byLine: {} };

function withoutLine(line) {
  if (zeroLevels.key !== game.upgrades) {
    zeroLevels.key = game.upgrades;
    zeroLevels.byLine = {};
  }
  let levels = zeroLevels.byLine[line.id];
  if (!levels) {
    levels = Object.assign({}, game.upgrades);
    delete levels[line.id];
    zeroLevels.byLine[line.id] = levels;
  }
  return Object.assign({}, game, { upgrades: levels });
}

function ownedEffect(upgrade) {
  const without = withoutLine(upgrade);
  const type = upgrade.effect.type;
  const f = (a, b) => fmt(b) + " against " + fmt(a) + " without it";
  if (type === "nurseSpeed") return "Eggs develop at ×" + f(hatchRate(without), hatchRate(game));
  if (type === "galleryRoom") {
    return "Cap " + f(populationCap(without), populationCap(game));
  }
  if (type === "soldierPower" || type === "combatForager" ||
      type === "combatExcavator" || type === "combatNurse") {
    return "Fighting strength " + f(combatPower(without), combatPower(game));
  }
  if (type === "proteinYield") {
    const power = monsterPower(game);
    return "Raid protein " + f(raidRewards(without, power).protein, raidRewards(game, power).protein);
  }
  if (type === "broodSlots" || type === "naniticSlots") {
    return "Brood of " + fmt(broodCapacity(game)) + " eggs at once, " + fmt(broodCapacity(without)) + " without it";
  }
  if (type === "layRate") return "The queen lays " + fmt(layRate(game) * 60) + " eggs a minute, " + fmt(layRate(without) * 60) + " without it";
  const now = foodPerSecond(game);
  const bare = foodPerSecond(without);
  if (now > 0 && bare > 0 && Math.abs(now - bare) / now > 0.0005) {
    return "Food " + fmt(bare) + "/s to " + fmt(now) + "/s — worth ×" +
      fmtFactor(now / bare) + " to the colony as it stands";
  }
  return "Fully bought.";
}

function previewUpgrade(upgrade) {
  const probe = probeWith(upgrade);
  const type = upgrade.effect.type;
  if (type === "nurseSpeed") {
    return game.ants.nurse === 0 ? "Needs nurses to matter"
      : "Every egg " + fmtFactor(hatchRate(probe) / hatchRate(game)) + " times as fast";
  }
  if (type === "galleryRoom") {
    return "Cap " + fmt(populationCap(game)) + " to " + fmt(populationCap(probe));
  }
  if (type === "soldierPower" || type === "combatForager" ||
      type === "combatExcavator" || type === "combatNurse") {
    return "Fighting strength " + fmt(combatPower(game)) + " to " + fmt(combatPower(probe));
  }
  if (type === "proteinYield") {
    const power = monsterPower(game);
    return "Raid protein " + fmt(raidRewards(game, power).protein) +
      " to " + fmt(raidRewards(probe, power).protein);
  }
  if (type === "naniticSlots") {
    if (game.ants.nanitic === 0) return "The founders are already gone.";
    const left = naniticTimeLeft(game);
    return "Brood " + broodCapacity(game) + " to " + broodCapacity(probe) + " eggs at once" +
      (isFinite(left) ? " — for the " + fmtTimeShort(left) + " the founders have left" : "");
  }
  if (type === "broodSlots") {
    return "Brood " + broodCapacity(game) + " to " + broodCapacity(probe) + " eggs at once";
  }
  if (type === "layRate") {
    return "She lays " + fmt(layRate(game) * 60) + " to " + fmt(layRate(probe) * 60) + " eggs a minute";
  }
  if (type === "casteFood" || type === "casteFlat" || type === "casteMult") {
    const caste = upgrade.effect.caste;
    if (game.ants[caste] === 0) {
      return "Does nothing while you have no " + CASTES[caste].name.toLowerCase() + "s.";
    }
  }
  const before = foodPerSecond(game);
  const after = foodPerSecond(probe);
  if (before <= 0) return "No effect until you have that caste";
  const gain = ((after / before - 1) * 100).toFixed(0);
  return fmt(before) + "/s to " + fmt(after) + "/s (+" + gain + "% overall)";
}

// a protein cost only compares to a food cost through what the colony earns,
// so sorting by price converts protein into its food equivalent first
// A level can cost both currencies now, so the comparable price is the food
// plus the protein converted at what the colony currently earns.
// `rate` is optional and is what makes this cheap in a loop: foodPerProtein()
// reads the colony, not the upgrade, so it is the same number for all twelve
// lines in one pass -- and it is the single most expensive call in the game at
// ~10us. Sorting by price reached it twice per comparison, which cost 613us a
// frame against 8.5us with the rate read once.
export function comparableCost(game, upgrade, rate) {
  const cost = nextLevelCost(game, upgrade);
  if (!cost) return Infinity;
  if (rate === undefined) rate = foodPerProtein(game);
  return cost.food + cost.protein * (rate > 0 ? rate : 10000);
}

export function proteinInFood(game, upgrade, rate) {
  const cost = nextLevelCost(game, upgrade);
  if (!cost || cost.protein <= 0) return 0;
  if (rate === undefined) rate = foodPerProtein(game);
  return rate > 0 ? cost.protein * rate : 0;
}

function reqCount(line) {
  return levelReq(line, nextLevelOf(line)).count;
}

const SORTS = {
  "default": null,
  "name": (a, b) => a.name.localeCompare(b.name),
  "name-desc": (a, b) => b.name.localeCompare(a.name),
  "cost": (a, b) => comparableCost(game, a, sortRate) - comparableCost(game, b, sortRate),
  "cost-desc": (a, b) => comparableCost(game, b, sortRate) - comparableCost(game, a, sortRate),
  "req": (a, b) => reqCount(a) - reqCount(b) || a.name.localeCompare(b.name),
  "req-desc": (a, b) => reqCount(b) - reqCount(a) || a.name.localeCompare(b.name)
};

// The price sort converts protein into food, and that rate is a property of the
// colony rather than of any one line -- so it is read once per sort and handed
// to every comparison, rather than being recomputed inside the comparator.
let sortRate = 0;

function sortedUpgrades() {
  const compare = SORTS[game.settings.upgradeSort || "default"];
  return compare ? UPGRADES.slice().sort(compare) : UPGRADES;
}

const BRANCHES = [
  { id: "all", name: "All" },
  { id: "colony", name: "Colony" },
  { id: "combat", name: "Combat" },
  { id: "instincts", name: "Instincts" }
];

export function buildUpgrades(onChange) {
  const filters = el("upgradeFilters");
  BRANCHES.forEach(branch => {
    const button = document.createElement("button");
    button.textContent = branch.name;
    button.dataset.branch = branch.id;
    button.onclick = () => {
      setSetting("upgradeFilter", branch.id);
      renderUpgrades();
    };
    filters.appendChild(button);
  });
  const list = el("upgradeList");
  UPGRADES.forEach(upgrade => {
    const card = document.createElement("button");
    card.className = "upgrade";
    card.innerHTML =
      '<span class="upgrade-head"><b></b><span class="upgrade-level"></span>' +
      '<span class="upgrade-cost"></span></span>' +
      '<span class="upgrade-desc"></span>' +
      '<span class="upgrade-effect"></span>' +
      '<span class="upgrade-formula"></span>' +
      '<span class="upgrade-lock"></span>';
    card.onclick = () => {
      if (buyUpgrade(upgrade.id)) (onChange || onColonyChange)();
    };
    watch(card, {
      title: upgrade.name,
      body: upgrade.desc || "",
      note: () => {
        const held = upgradeLevel(game, upgrade);
        const max = upgradeMaxLevel(game, upgrade);
        const head = upgrade.name + " — level " + held + " of " + max + ".";
        if (upgradeMaxed(game, upgrade)) {
          // A bought line said only "Fully bought", which tells the player
          // nothing about what they are getting for it -- and by then the card
          // is the only record of what the line ever did.
          const lines = [head + (upgrade.mastery
            ? " Every level you have unlocked is bought."
            : " Fully bought.")];
          const last = levelEffect(upgrade, Math.max(1, held));
          if (last && last.desc) lines.push("", "WHAT IT DOES", last.desc);
          lines.push("", "RIGHT NOW", ownedEffect(upgrade));
          if (upgrade.mastery) {
            lines.push("", "Clearing another level of the trial that pays in " +
              paysIn(upgrade) + " raises this cap.");
          }
          return lines.join("\n");
        }
        const next = nextLevelOf(upgrade);
        const lines = [head, "", "NEXT — " + levelName(upgrade, next),
          levelEffect(upgrade, next).desc || "One more step of the same."];
        const locked = upgradeLockText(game, upgrade);
        if (locked) { lines.push("", locked); return lines.join("\n"); }
        lines.push("", "Costs " + costText(game, upgrade) + ".");
        return lines.concat(formulaLines(upgrade, probeWith(upgrade)), previewUpgrade(upgrade)).join("\n");
      },
      warn: false
    });
    upgradeCards[upgrade.id] = {
      card,
      name: card.querySelector("b"),
      level: card.querySelector(".upgrade-level"),
      desc: card.querySelector(".upgrade-desc"),
      cost: card.querySelector(".upgrade-cost"),
      effect: card.querySelector(".upgrade-effect"),
      formula: card.querySelector(".upgrade-formula"),
      lock: card.querySelector(".upgrade-lock")
    };
    list.appendChild(card);
  });
  el("upgradeSort").onchange = event => {
    setSetting("upgradeSort", event.target.value);
    renderUpgrades();
  };
  el("hideLocked").onchange = event => {
    setSetting("hideLocked", event.target.checked);
    renderUpgrades();
  };
  el("hideOwned").onchange = event => {
    setSetting("hideOwned", event.target.checked);
    renderUpgrades();
  };
}

export function renderUpgrades() {
  let owned = 0;
  let locked = 0;
  sortRate = foodPerProtein(game);
  // the before-and-after figures are recomputed on a slow clock, and at once
  // whenever a purchase or a filter changes what they would say
  const fresh = previewDue();
  const levelsHeld = levelsOwned(game, null);
  // Ordered by CSS, not by moving the nodes. appendChild on a card already in
  // the list detaches it first, and a button detached between mousedown and
  // mouseup never receives the click -- buying an upgrade needed an
  // autoclicker to land both inside one frame.
  sortedUpgrades().forEach((upgrade, i) => {
    upgradeCards[upgrade.id].card.style.order = i;
  });
  const inSight = upgradeShown(game);
  const beyond = UPGRADES.filter(u => !inSight(u)).length;
  UPGRADES.forEach(upgrade => {
    const ui = upgradeCards[upgrade.id];
    const isOwned = upgradeOwned(game, upgrade);
    const isOpen = upgradeUnlocked(game, upgrade);
    if (isOwned) owned++;
    if (!isOpen) locked++;

    const branch = upgradeBranch(upgrade);
    const filter = game.settings.upgradeFilter || "all";
    ui.card.classList.toggle("combat", branch === "combat");
    ui.card.classList.toggle("colony", branch === "colony");
    ui.card.hidden = !inSight(upgrade) || (!isOpen && game.settings.hideLocked) ||
      (isOwned && game.settings.hideOwned) ||
      (filter !== "all" && branch !== filter);
    ui.card.classList.toggle("owned", isOwned);
    ui.card.classList.toggle("locked", !isOpen);
    const held = upgradeLevel(game, upgrade);
    const max = upgradeMaxLevel(game, upgrade);
    const affordable = canAfford(game, upgrade);
    ui.card.disabled = isOwned || !isOpen || !affordable;

    setText(ui.name, upgrade.name);
    setText(ui.level, "Lv " + held + " / " + max);
    setText(ui.desc, isOwned
      ? levelName(upgrade, held) + " — " + (levelEffect(upgrade, held).desc || "")
      : levelName(upgrade, nextLevelOf(upgrade)) + " — " +
        (levelEffect(upgrade, nextLevelOf(upgrade)).desc || ""));

    setText(ui.cost, isOwned ? "fully bought" : costText(game, upgrade, sortRate));
    ui.cost.classList.toggle("affordable", !isOwned && isOpen && affordable);
    ui.cost.classList.toggle("owned-tag", isOwned);

    setText(ui.lock, isOwned
      ? (upgrade.mastery && (!hiding(game) || met(game, "tab.challenges"))
          ? "Clear another level of the trial that pays in " + paysIn(upgrade) + " to raise this cap."
          : "")
      : upgradeLockText(game, upgrade));
    // A hidden card is not read, and the preview is the most expensive thing
    // this panel does: each one copies the whole game object twice and recomputes
    // the food rate, the cap, the brood and the fighting strength against it.
    // Measured at 0.70ms a frame for twelve lines, which is most of the panel's
    // cost -- and with a branch filter or Hide owned on, most of them are hidden.
    const shown = !ui.card.hidden;
    if (!shown || !isOpen) {
      previewCache.text[upgrade.id] = "";
      previewCache.formula[upgrade.id] = "";
      previewCache.spent[upgrade.id] = false;
    } else if (isOwned) {
      // A bought line still says what it is doing. Blank read as "this does
      // nothing" rather than as "there is nothing left to buy".
      if (fresh) {
        previewCache.text[upgrade.id] = ownedEffect(upgrade);
        previewCache.formula[upgrade.id] = "";
        previewCache.spent[upgrade.id] = false;
      }
    } else if (fresh) {
      const spent = levelIsSpent(upgrade);
      previewCache.spent[upgrade.id] = spent;
      previewCache.text[upgrade.id] = spent ? spentText(upgrade) : previewUpgrade(upgrade);
      previewCache.formula[upgrade.id] = formulaLines(upgrade, probeWith(upgrade))[1] || "";
    }
    ui.card.classList.toggle("spent", !!previewCache.spent[upgrade.id]);
    setText(ui.effect, previewCache.text[upgrade.id] || "");
    setText(ui.formula, previewCache.formula[upgrade.id] || "");
  });
  // An empty grid with nothing said reads as a broken tab. It is usually
  // "Hide owned" doing exactly what it promises, and at 29 of 29 it hides
  // every card there is.
  const showing = UPGRADES.filter(u => !upgradeCards[u.id].card.hidden).length;
  const note = el("upgradeEmpty");
  note.hidden = showing > 0;
  if (showing === 0) {
    const filter = game.settings.upgradeFilter || "all";
    const reasons = [];
    if (game.settings.hideOwned && owned > 0) reasons.push("Hide maxed");
    if (game.settings.hideLocked && locked > 0) reasons.push("Hide locked");
    if (owned === UPGRADES.length) {
      setText(note, "Every adaptation the colony can reach is bought — " +
        levelsHeld + " levels across all " + UPGRADES.length +
        " lines. Clearing more of a trial raises the lines it pays into. " +
        "Untick Hide maxed to look back over what the colony has.");
    } else if (reasons.length) {
      setText(note, "Nothing to show here: " + reasons.join(" and ") +
        (filter === "all" ? "" : " and the " + filter + " filter") +
        " account for all " + UPGRADES.length + ".");
    } else if (beyond) {
      setText(note, "Nothing here yet. Adaptations come into view with the ants they are for.");
    } else {
      setText(note, "No " + filter + " adaptations to show.");
    }
  }
  el("upgradeTally").textContent = levelsHeld + " levels across " +
    owned + " / " + UPGRADES.length + " lines";
  el("upgradeLocked").textContent = beyond ? beyond + (beyond === 1 ? " more comes" : " more come") + " with new ants and fights"
    : locked > 0 ? locked + " still locked" : "all unlocked";
  el("upgradeSort").value = game.settings.upgradeSort || "default";
  el("hideLocked").checked = !!game.settings.hideLocked;
  el("hideOwned").checked = !!game.settings.hideOwned;
  const instincts = !hiding(game) || met(game, "instincts"), combat = !hiding(game) || met(game, "tab.combat");
  const has = { all: true, colony: instincts || combat, combat, instincts };
  const filter = game.settings.upgradeFilter || "all";
  if (!has[filter]) setSetting("upgradeFilter", "all");
  for (const button of el("upgradeFilters").children) {
    setHidden(button, !has[button.dataset.branch]);
    button.classList.toggle("active", button.dataset.branch === filter);
  }
  // The instincts are a different tree with a different currency, so they keep
  // their own block rather than being mixed into the line cards -- but "All"
  // has to mean all of them, or the tree is invisible unless you already know
  // to look for it, which is the problem moving it here was meant to solve.
  const onInstincts = filter === "instincts";
  const showInstincts = instincts && (onInstincts || filter === "all");
  setHidden(el("instinctPanel"), !showInstincts);
  setHidden(el("upgradeList"), onInstincts);
  if (showInstincts) renderInstincts(game);
  markSeen("upgrades", affordableUpgrades());
}

export function affordableUpgrades(branch) {
  let ready = 0;
  for (const upgrade of UPGRADES) {
    if (branch && upgrade.branch !== branch) continue;
    if (upgradeMaxed(game, upgrade) || !upgradeUnlocked(game, upgrade)) continue;
    if (canAfford(game, upgrade)) ready++;
  }
  return ready;
}

export function upgradeBadge() {
  return Math.max(0, affordableUpgrades() - (game.seen.upgrades || 0));
}
