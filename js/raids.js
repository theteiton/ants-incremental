import { opens } from "./order.js";
import { added, boost } from "./boosts.js";
import { columnHunts, lifeLost, lives, packFigure, shadeFights, soldierLife, strengthLife, theDead } from "./lives.js";
import { crowdMult, effectTotal, housedGuards, foodPerSecond, globalFoodMultiplier, population, populationCap, runPeakCount,
  SOLDIER_RANKS, FIGHTER_IDS, rankOf, specialistOf, SPECIALISTS, soldierCount } from "./ants.js";
import { territoryHuntMult, PATROL_LOSS, PATROL_BREAK_LOSS } from "./territory.js";
import { digCombatMult, entranceClosed } from "./dig.js";
import { heroBodies, heroesFought, loseMutants, mortalMutants } from "./mutants.js";
import { dangerFoe, dangerRule, noteAttack, DANGER } from "./danger.js";
import { eventAttackMult } from "./events.js";
import { prestigeSoldierMult } from "./prestige.js";
import { instinctCombat, instinctProtein } from "./instincts.js";
import {
  passiveCombat, passiveProtein, passiveHunt, passiveSalvage, speciesHuntMult,
  speciesLossMult, speciesRaidIntervalMult, speciesCapture, speciesCaptureDiggerMult, dulosis, nomadic
} from "./matriline.js";
import { masterySoldier, siegeActive, siegeThreatScale, challengeFailed,
  SIEGE_UNLOCK, SIEGE_INTERVAL, SIEGE_REFERENCE, SIEGE_BASE, SIEGE_LOSS_CAP,
  masteryLosses, masteryCapture,
  SIEGE_RAMP, speciesTrialScale, trialRaidInterval, trialThreat,
  doorFought, eachFights, kindThreat, trialClock, trialFrom, watchOutside } from "./challenges.js";

export const RAID_UNLOCK = 256;
// The gate moved from 400 to 256; the threat curve deliberately did not. Monster
// power is still measured against a 400-ant nest, so a colony of any given size
// meets exactly the attacker it met before -- only the first one arrives sooner.
export const MONSTER_REFERENCE = 400;
export const RAID_INTERVAL = 360;
export const RAID_WARNING = 30;
export const EGG_PROTEIN_COST = 1;
export const FED_EGG_SPEED = 2;
export const MONSTER_BASE = 1000;
export const MONSTER_EXPONENT = 1.05;
export const MONSTER_GROWTH = 0.05;
// The per-win term used to compound forever, so a colony that kept winning
// eventually met a threat no army could hold. Measured over 24 hours: defence
// parked at 0.95-0.97 of the threat for hours, the colony lost 192 raids in a
// row and fell from 152K ants to 41K.
//
// 25 is measured, not picked. Swept over 12 hours on a finished colony, the
// value matters enormously and there is a cliff: at 40 (and uncapped, which is
// identical) the colony stalls at 33 wins, spends 69% of the run gone to ground
// and reaches 167K ants; at 25 it wins 118 of 118, never hides and reaches
// 227K. A player passes 25 wins at about two and a half hours, so everything
// before that is unchanged. The nest size term still grows without limit -- a
// bigger colony always draws worse, and the ratio erodes as it grows -- but
// winning stops being the thing that beats you.
export const MONSTER_GROWTH_CAP = 25;
export const PROTEIN_PER_POWER = 0.04;
export const FOOD_PER_POWER = 60;
export const LOSS_CAP = 0.2;
// Losing the last soldier used to be the start of a death spiral: the monster
// kept coming on the same timer, killed foragers next, and salvage scaled with
// a defence that no longer existed. Now the colony goes to ground instead --
// the attacks stop, and the ants forage warily until an army stands again.
export const HIDING_FOOD_PENALTY = 0.5;
// Hiding used to need the last soldier dead. A colony losing every raid with an
// army still standing got no reprieve at all -- it simply bled until the army
// was gone, which is the same death spiral arriving by a slower road. Three
// straight losses is the signal, and the nest shuts until it can hold again.
export const HIDING_LOSS_STREAK = 3;

export const SOLDIER_COMBAT = 25;
// a mutant worker fights like this many of the ants she was born among
export const MUTANT_COMBAT = 3;
// What every caste fights at before any Combat adaptation; the adaptations add
// to it. A soldier is SOLDIER_COMBAT, so a worker is about a hundredth of one.
export const BASE_COMBAT = { nanitic: 0.25, forager: 0.25, digger: 0.25, excavator: 2.5, nurse: 0.5, scout: 5, herder: 0.25, gardener: 0.25 };
export const HUNT_PROTEIN_PER_SOLDIER = 0.01;
export const RAID_RAMP = [0.25, 0.5, 0.75];

const COMBAT_EFFECT = {
  forager: "combatForager",
  excavator: "combatExcavator",
  nurse: "combatNurse"
};

// Lowest rank first, so the ants you spent protein on are the last to fall,
// and every soldier grade still dies before the castes that feed the colony.
export const DEATH_ORDER = ["soldier", "patroller", "raider", "sprayer",
  "major", "supermajor", "guard", "scout", "forager", "mutant", "nanitic", "digger", "herder", "gardener", "nurse", "excavator"];

// A won raid is not free. Losses scale with how close it was, so an army that
// barely holds is chewed down and one that overmatches walks away almost whole
// -- which is what makes a rank worth buying rather than a number worth
// meeting. Capped so a win can never cost more than a loss would.
export const WIN_LOSS_SHARE = 0.05;
// Veterancy: surviving a raid promotes a slice of the rank and file, free but
// slow -- and it STOPS at Major. Measured without a ceiling, 4% a raid over 118
// raids turned the whole army elite on its own: 13.2K guards of 28.1K bodies,
// fielding 37.5M strength against a 2.8M attacker. Free progress has to have a
// roof or the paid ladder above it is decoration.
export const VETERAN_SHARE = 0.03;
export const VETERAN_MAX_RANK = 1;


export function combatPerSoldier(game) {
  return SOLDIER_COMBAT * soldierLife(game) * (1 + effectTotal(game, "soldierPower")) *
    prestigeSoldierMult(game) * masterySoldier(game);
}

// what one ant of a given rank is worth at the gate
export function combatPerRank(game, id) {
  const rank = rankOf(id);
  return rank ? combatPerSoldier(game) * rank.power : 0;
}

export function combatPerCaste(game, caste) {
  if (rankOf(caste)) return combatPerRank(game, caste);
  const job = specialistOf(caste);
  if (job) return combatPerSoldier(game) * job.gate;
  if (caste === "mutant") return combatPerCaste(game, "forager") * MUTANT_COMBAT;
  if (caste === "digger" && shadeFights(game) > 0) return combatPerSoldier(game) * shadeFights(game);
  const effect = COMBAT_EFFECT[caste];
  return ((BASE_COMBAT[caste] || 0) * strengthLife(game, caste) + (effect ? effectTotal(game, effect) : 0)) * (traitDeep(game, "solenopsin") ? 2 : 1);
}

// Everything that multiplies the whole army, in one place. The nest, a
// garrison and a marching detachment are all the same soldiers under the same
// bonuses, so they read this rather than each repeating the product -- three
// copies of it would drift the first time a source was added.
export function combatMultiplier(game) {
  return passiveCombat(game) * instinctCombat(game) *
    trophyStrength(game) * territoryStrength(game) * digCombatMult(game) * traitCombat(game) * boost(game, "army") *
    eachFights(game) * kinCombat(game) * tableMult(game, "fight");
}

export function combatPower(game) {
  let power = 0;
  for (const id in game.ants) power += game.ants[id] * combatPerCaste(game, id);
  power += heroBodies(game) * combatPerSoldier(game);
  return power * combatMultiplier(game);
}

// What one garrisoned cell fights with: its own Guards and nothing else.
export function cellDefence(game, cell) {
  if (!cell || !cell.guard) return 0;
  return cell.guard * combatPerRank(game, "guard") * combatMultiplier(game);
}

// The Patrollers, wherever they are needed: they walk the edge of everything
// the colony holds, on the Doorstep and in the Territory, and nothing at the
// nest is counted with them. None are out while the entrance is closed.
export function patrolLegion(game) {
  if (entranceClosed(game)) return 0;
  let units = 0;
  for (const job of SPECIALISTS) units += (game.ants[job.id] || 0) * (job.patrol || 0);
  return units * combatPerSoldier(game) * combatMultiplier(game);
}

// The guards of the held ground: the soldiers who live in the guard chamber.
// They keep watch over all of it, so wherever something walks in they all come,
// and a higher guard chamber is a safer frontier.
export function groundGuard(game) {
  if (entranceClosed(game)) return 0;
  return housedStrength(game) * (1 + HOUSED_BONUS) * combatMultiplier(game) * (1 - marchShare(game)) * boost(game, "gate");
}

// The defence legion: this share of everyone else at the gate goes out to a held
// region when something walks into it. The rest never leaves the nest's door.
export const LEGION_SHARE = 0.5;

export function defenceLegion(game) {
  return entranceClosed(game) ? 0 : Math.max(0, homeDefence(game) - groundGuard(game)) * LEGION_SHARE;
}

// Everyone who stands up for a held region: the Guards and workers posted there,
// the guard chamber, the defence legion and the Patrollers.
export function regionDefence(game, cell) {
  return cellDefence(game, cell) +
    postedWorkers(game) * combatPerCaste(game, "forager") * combatMultiplier(game) +
    groundGuard(game) + defenceLegion(game) + patrolLegion(game);
}

// How many of the guard chamber's soldiers stand on each held region.
export function guardsPerRegion(game) {
  const held = game.hunt && game.hunt.cells ? game.hunt.cells.filter(c => c.held && !c.monster).length : 0;
  return held > 0 && !entranceClosed(game) ? housedGuards(game) / held : 0;
}

// What a fight costs the Patrollers, by how close it was, or by how far short
// they fell.
function patrolToll(game, defence, power, won) {
  const out = game.ants.patroller || 0;
  const share = won ? PATROL_LOSS * Math.pow(Math.min(1, power / defence), 3)
    : PATROL_BREAK_LOSS * Math.min(1, (power - defence) / power);
  const fell = Math.min(out, Math.floor(out * share));
  if (!(fell > 0)) return {};
  game.ants.patroller = out - fell;
  return { patroller: fell };
}

// Soldiers who live in the guard chamber fight half as hard again at the gate,
// and the strongest have the places. Guards out on held ground are not here.
export const HOUSED_BONUS = 0.5;
export function housedStrength(game) {
  let left = housedGuards(game);
  if (left <= 0) return 0;
  let power = 0;
  const away = garrisonedGuards(game);
  for (const id of FIGHTER_IDS.slice().sort((a, b) => combatPerCaste(game, b) - combatPerCaste(game, a))) {
    const n = Math.min(left, Math.max(0, (game.ants[id] || 0) - (id === "guard" ? away : 0)));
    power += n * combatPerCaste(game, id);
    left -= n;
    if (left <= 0) break;
  }
  return power;
}

// What stands at the gate. Guards posted on the frontier are not at the gate,
// and neither is anything away with the march -- one is a standing commitment
// and the other is a temporary one, but the nest feels them the same way.
export function homeDefence(game) {
  // The Watch Outside: whoever was sent out, and nobody else
  const watch = watchOutside(game);
  if (watch !== null) return watch * combatPerSoldier(game) * combatMultiplier(game) * boost(game, "gate");
  const posted = garrisonedGuards(game) * combatPerRank(game, "guard");
  return Math.max(0, combatPower(game) + (housedStrength(game) * HOUSED_BONUS - posted) * combatMultiplier(game)) *
    (1 - marchShare(game)) * boost(game, "gate");
}

export function raidsSeen(game) {
  return (game.raidsWon || 0) + (game.raidsLost || 0);
}

// Nothing hides from the Endless Siege. Going to ground stops the raid clock,
// which inside this trial defeated its entire premise: measured, a colony lost
// three raids, shut the nest and then grew in peace, clearing every level in
// twelve minutes regardless of how strong the attackers were. It is found, and
// it stays found.
export function inHiding(game) {
  if (!nestFound(game) || siegeActive(game)) return false;
  if ((game.lossStreak || 0) >= HIDING_LOSS_STREAK) return true;
  return soldierCount(game) <= 0 && (game.hiding || hadSoldiers(game) || game.raidTimer <= 0);
}

const hadSoldiers = game => runPeakCount(game, "soldier") > 0;

// Whether anything out there knows this nest yet. Combat stays open for a line
// that has flown, but a new colony cannot lay a soldier before the size at which
// attacks begin, so until then it is neither attacked nor in hiding: it used to
// be on half food from its first ant after every flight, trial and matriline.
// From there it has one full wait between attacks to raise its first soldier.
export function nestFound(game) {
  return raidsUnlocked(game) && (runPeakCount(game, "population") >= raidUnlockAt(game) || soldierCount(game) > 0 && !lives(game, "pack"));
}

// The streak clears the moment the colony can hold the next one, which is what
// lets it come back out. Nothing else clears it: while the nest is shut the
// threat is static, so rebuilding an army is always enough.
export function clearLossStreak(game) {
  if ((game.lossStreak || 0) > 0 && combatPower(game) >= monsterPower(game)) {
    game.lossStreak = 0;
  }
}

export function hunting(game) {
  return raidsUnlocked(game) && game.raidTimer > RAID_WARNING && soldierCount(game) > 0;
}

// Hunting falls off with rank, which is the cost of an elite army: a nest of
// guards fields enormous strength and brings home nothing.
export function huntingSoldiers(game) {
  let effective = 0;
  for (const rank of SOLDIER_RANKS) effective += (game.ants[rank.id] || 0) * rank.hunt;
  for (const job of SPECIALISTS) effective += (game.ants[job.id] || 0) * job.hunt;
  return effective;
}

// A detachment in the field is still out there, and still eating what it kills
// -- but it is marching and fighting rather than working a trail, so it brings
// back half of what it would at home. Without this, sending the army away cost
// nothing at all in protein, which made the march decision cheaper than it is.
export const MARCH_HUNT_SHARE = 0.5;

// soldiers out after prey, counted in plain ones; a column on the march brings
// back half
export function huntersOut(game) {
  return (traitDeep(game, "column") ? 1 : 1 - marchShare(game) * (1 - columnHunts(game, MARCH_HUNT_SHARE))) * huntingSoldiers(game);
}

export function huntRate(game) {
  if (!hunting(game)) return 0;
  return huntersOut(game) * HUNT_PROTEIN_PER_SOLDIER * huntBonus(game) * packFigure(game, "protein");
}

// everything that makes a hunt bring more
export function huntBonus(game) {
  return (1 + effectTotal(game, "proteinYield")) *
    passiveHunt(game) * speciesHuntMult(game) * instinctProtein(game) *
    trophySpeed(game) * trophyHunt(game) * territoryHuntMult(game) * boost(game, "protein");
}


// ---------------------------------------------------------- how hard raids are
//
// One number for all of it: Danger (js/danger.js), picked at the landing. Asked
// with `plain`, the ramp and the attacker answer what they would be at Danger 0.

// what the colony's own record adds to the next attacker, capped
export function monsterWinGrowth(game) {
  const wins = game.raidsWon || 0;
  return 1 + MONSTER_GROWTH * Math.min(wins, MONSTER_GROWTH_CAP);
}

// one place decides the run-up, so the raid and the Formulas panel agree
export function raidRamp(game) {
  return siegeActive(game) ? SIEGE_RAMP : RAID_RAMP;
}

export function monsterRamp(game, plain) {
  if (!plain && dangerRule(game, "first")) return 1;
  const ramp = raidRamp(game);
  const seen = raidsSeen(game);
  return seen < ramp.length ? ramp[seen] : 1;
}

// A siege attacker is scaled against the 16-ant nest it actually arrives at.
// Running it through the ordinary 400-ant reference would send a 1,000-power
// monster at a colony of sixteen, which is not a trial but a wall.
export function monsterReference(game) {
  return siegeActive(game) ? SIEGE_REFERENCE : MONSTER_REFERENCE;
}

export function monsterBase(game) {
  return siegeActive(game) ? SIEGE_BASE * siegeThreatScale(game) : MONSTER_BASE;
}

export function monsterPower(game, plain) {
  const reference = monsterReference(game);
  const reach = Math.max(reference, runPeakCount(game, "population"));
  return monsterBase(game) * Math.pow(reach / reference, MONSTER_EXPONENT) *
    monsterWinGrowth(game) * monsterRamp(game, plain) * trialThreat(game) * kindThreat(game) * (plain ? 1 : dangerFoe(game));
}

// How many times harder everything out there is than it would be at Danger 0.
// What it leaves behind is paid without this.
export function hardness(game) {
  return monsterPower(game) / monsterPower(game, true);
}

// ------------------------------------------------------------ the attackers
//
// "What kind of monster am I facing" was a fair question with no answer: the
// nest was attacked by a number. Each attacker is now a thing, drawn from the
// band its strength falls in -- real ant predators for as long as the colony is
// a plausible size, and then rather less plausible ones, because by the time a
// nest holds a million ants a wild boar is no longer the frightening option.
//
// `from` is the attacker power at which one starts appearing. The band stays
// open afterwards, so a strong colony still meets the occasional woodpecker.
// The bestiary lives in bestiary.js now: fifty creatures across five bands,
// each band a collection goal and a bonus kind at once. Re-exported from here
// so nothing that already imported them from raids.js has to change.
export { MONSTERS, BANDS, BAND_TOP_GRADE, bandById } from "./bestiary.js";
// A real import as well as the re-export: everything below is USED here, and a
// re-export creates no local binding. That trap has now cost this codebase five
// separate crashes, each of which only fired on one code path.
import { foeLeft, gateLeft, trait, traitDeep } from "./traits.js";
import { MODIFIERS, MODIFIER_WEIGHTS, modifierById, topGradeFor, monsterById,
  monsterChoices, monsterFullName, modifierPower } from "./bestiary.js";
import { heightEdge } from "./terrain.js";
import { traitCombat } from "./supercolony.js";
import { kinCombat } from "./kin.js";
import { tableMult } from "./royaltable.js";
import { cellPower, marchShare, territoryStrength, territoryProtein,
  garrisonedGuards, clampGarrisons, holdPressure, clearBase, rosterFor,
  NAMED_GRADE, BOSS_REWARD, postedWorkers, beginWatch } from "./hunt.js";
import { creatureName } from "./names.js";
import { tallyLoss, tallyWin } from "./score.js";
import { lastBroodOn, loseQueens } from "./alates.js";
import { startRegion } from "./worldmap.js";
import { noteFight } from "./fights.js";
import { awardTrophy, trophyStrength, trophyProtein, trophySpeed, trophyHunt,
  trophySalvage, trophyCapture } from "./trophies.js";
export { modifierById, topGradeFor, monsterById, monsterChoices, monsterFullName };

// What arrives is a creature AND a modifier, so fifty bases read as hundreds of
// encounters and one creature stays worth meeting across many tiers -- the same
// aardvark is an early nuisance as a Starveling and a wall as an Ancient.
//
// The modifier is weighted: the ordinary form is much the commonest, and the
// deep ones are rare enough to be worth remembering. It is also capped by what
// the creature's band can carry, so nothing in the Small Things band ever
// arrives Ancient -- which is what makes hunting further out the way to climb
// the trophy grades rather than farming whatever is nearest.
// the weights live in bestiary.js beside the normalisation that uses them

export function rollModifier(monster) {
  const top = topGradeFor(monster);
  const open = MODIFIERS.filter(m => m.grade <= top);
  let total = 0;
  for (const m of open) total += MODIFIER_WEIGHTS[m.id] || 1;
  let roll = Math.random() * total;
  for (const m of open) {
    roll -= MODIFIER_WEIGHTS[m.id] || 1;
    if (roll <= 0) return m.id;
  }
  return open[open.length - 1].id;
}

// Only what lives in this run's land comes to the door (hunt.js rosterFor), and
// anything Great or deeper comes with a name from the run's tongue.
export function rollMonster(game) {
  const choices = monsterChoices(monsterPower(game, true), rosterFor(game));
  const picked = choices[Math.floor(Math.random() * choices.length)];
  game.monster = picked.id;
  game.monsterMod = rollModifier(picked);
  game.monsterName = null;
  const h = game.hunt;
  if (h && h.land && modifierById(game.monsterMod).grade >= NAMED_GRADE) {
    // its own count, so the door's timing never moves the names on the board
    if (typeof h.doorNamed !== "number") h.doorNamed = 0;
    const start = startRegion(h.land);
    game.monsterName = creatureName(h.land, "door" + h.doorNamed++, start ? start.id : null, false);
  }
  return game.monster;
}

export function currentModifier(game) {
  return modifierById(game.monsterMod || "plain");
}

// the attacker's actual strength: its form, and what the ground the colony holds
// draws after it. This is what the fight is about, so it is what is shown.
export function attackerPower(game) {
  return monsterPower(game) * modifierPower(currentMonster(game), game.monsterMod) * eventAttackMult(game) * holdPressure(game) * gateLeft(game);
}

export function attackerName(game) {
  const kind = monsterFullName(currentMonster(game), game.monsterMod || "plain");
  return game.monsterName ? game.monsterName + ", " + kind : kind;
}

export function currentMonster(game) {
  if (!game.monster) rollMonster(game);
  return monsterById(game.monster);
}

// Protein and food are not comparable by their raw numbers: measured across a
// full run one protein is worth between 5,700 and 18,400 food, and the ratio
// triples as foragers outscale the soldier count. So the exchange is read from
// what the colony actually earns right now rather than fixed to a constant.
export function proteinPerSecond(game) {
  if (!raidsUnlocked(game)) return 0;
  const power = monsterPower(game);
  return huntRate(game) + raidRewards(game, power).protein / raidInterval(game);
}

export function foodPerProtein(game) {
  const perProtein = proteinPerSecond(game);
  if (!(perProtein > 0)) return 0;
  const power = monsterPower(game);
  const food = foodPerSecond(game) + raidRewards(game, power).food / raidInterval(game);
  return food / perProtein;
}

// Trading takes a cut in BOTH directions, which is what stops the exchange
// being a loop: food -> protein -> food returns 0.8 x 0.8 = 64% of what went
// in, so there is no round trip that makes anything. The fair rate is
// foodPerProtein(), read from what the colony earns right now rather than
// fixed -- one protein is worth between 2M and 4.1M food across a late run, so
// no constant would stay honest.
export const EXCHANGE_RETURN = 0.8;

export function exchangeReady(game) {
  return raidsUnlocked(game) && foodPerProtein(game) > 0;
}

// what selling n protein pays, and what buying n protein costs
export function proteinSaleValue(game, n) {
  return exchangeReady(game) ? n * foodPerProtein(game) * EXCHANGE_RETURN : 0;
}

export function proteinPurchaseCost(game, n) {
  return exchangeReady(game) ? n * foodPerProtein(game) / EXCHANGE_RETURN : Infinity;
}

// The share of a raid's spoils that a creature beaten on held ground pays. With
// a whole circle held one walks in every two minutes or so.
export const STRAY_SPOILS = 0.25;

// At a Danger where attacks on the nest come sooner each one leaves so much less:
// an hour of them brings what it does at Danger 0, and a harder colony never
// grows for it. Out on the map (`field`) nothing comes sooner.
function perAttack(game) {
  return dangerRule(game, "first") ? DANGER.often : 1;
}

export function raidRewards(game, power, field) {
  const spoils = boost(game, "spoils") * (field ? 1 : perAttack(game));
  power /= hardness(game);
  return {
    protein: Math.max(1, Math.round(power * PROTEIN_PER_POWER *
      (1 + effectTotal(game, "proteinYield")) * passiveProtein(game) *
      instinctProtein(game) * trophyProtein(game) *
      territoryProtein(game) * boost(game, "protein") * spoils)),
    food: power * FOOD_PER_POWER * globalFoodMultiplier(game) * spoils * (dangerRule(game, "bare") ? 0 : 1)
  };
}

// Polyergus grows only by raiding, so she has to be raided early -- gated at
// 256 with nothing but soldiers layable, the colony could never reach the gate
// that was the only way to get workers.
export const DULOSIS_UNLOCK = 16;
// the least a won raid brings home, so a small colony can still get started
export const CAPTURE_FLOOR = 4;
// the share of a capture that is somebody else's diggers
export const CAPTURE_DIGGERS = 0.25;
// Measured at 24 hours on a fully mastered colony with the whole tree bought:
// at 4 Polyergus reaches 103,476 ants against about 24,000 for every other
// species, because each captured digger is worth up to 58 cap once the
// excavator line is deep and she wins 299 raids in a day. At 2 she lands near
// twice the field, which is what a species that grows only by war should be.
export const CAPTURE_DIGGER_CAP = 2;
// the Joined build no galleries, so more of the catch has to hold the nest together
const CAPTURE_LINKS = 8;

export function raidUnlockAt(game) {
  if (siegeActive(game)) return SIEGE_UNLOCK;
  if (trialFrom(game)) return trialFrom(game);
  return dulosis(game) ? DULOSIS_UNLOCK : RAID_UNLOCK;
}

export function raidInterval(game) {
  // a siege keeps its own clock whoever it has found
  if (siegeActive(game)) return SIEGE_INTERVAL;
  if (trialClock(game)) return trialClock(game);
  return RAID_INTERVAL * perAttack(game) * speciesRaidIntervalMult(game) * trialRaidInterval(game);
}

export function raidsUnlocked(game) {
  const o = opens(game, "raids"); if (o !== undefined) return o;
  if (runPeakCount(game, "population") >= raidUnlockAt(game)) return true;
  // ...and once she has flown, the line does not forget. A refounded colony
  // starts at zero ants, which used to close Combat, the Hunt and the trophy
  // wall until it clawed back to 256 -- hiding a board the player was working
  // and a collection they were filling.
  return ((game.prestige && game.prestige.flightsTaken) || 0) > 0 ||
    (game.stats && game.stats.flightsEver > 0);
}

// A lost trial stops being attacked. The run is already over -- carrying on
// hammering the colony at half the nest per defeat would only punish a player
// for not having clicked Abandon yet.
export function raidsHalted(game) {
  return challengeFailed(game);
}

export function raidCountdown(game) {
  return Math.max(0, game.raidTimer);
}

export function raidImminent(game) {
  return raidsUnlocked(game) && game.raidTimer <= RAID_WARNING;
}

// Only the fighters, cheapest first. A won raid costs soldiers and nothing else --
// the workers never came out.
function killSoldiers(game, toll) {
  const dead = {};
  let remaining = Math.floor(toll);
  for (const id of FIGHTER_IDS) {
    if (remaining <= 0) break;
    const held = game.ants[id] || 0;
    if (held <= 0) continue;
    const taken = Math.min(held, remaining);
    game.ants[id] -= taken;
    dead[id] = taken;
    remaining -= taken;
  }
  // a Guard who died is no longer holding a door
  if (dead.guard) clampGarrisons(game);
  theDead(game, bodies(dead));
  return dead;
}

// What holding the gate costs. It scales with how close the fight was -- an
// army that overmatches walks away nearly whole, one that barely holds is
// chewed down -- which is what makes a rank worth buying rather than a number
// worth merely meeting.
export function winToll(game, defence, power) {
  if (!(defence > 0)) return 0;
  const closeness = Math.min(1, power / defence);
  return Math.floor(soldierCount(game) * WIN_LOSS_SHARE * Math.pow(closeness, 3) / boost(game, "shield") * (1 - trait(game, "carriedhome")) * packFigure(game, "toll") *
    (dangerRule(game, "toll") ? DANGER.toll : 1));
}

// Surviving a raid makes veterans. Walked from the top down so an ant promoted
// by this raid is not promoted twice by the same one.
export function promoteVeterans(game) {
  const moved = {};
  // VETERAN_MAX_RANK is the highest rank veterancy may PRODUCE, so the loop
  // stops one index below it -- promoting at i moves an ant from i to i+1.
  for (let i = Math.min(VETERAN_MAX_RANK - 1, SOLDIER_RANKS.length - 2); i >= 0; i--) {
    const from = SOLDIER_RANKS[i].id;
    const to = SOLDIER_RANKS[i + 1].id;
    const n = Math.floor((game.ants[from] || 0) * VETERAN_SHARE * packFigure(game, "veterans"));
    if (n <= 0) continue;
    game.ants[from] -= n;
    game.ants[to] = (game.ants[to] || 0) + n;
    moved[to] = n;
  }
  return moved;
}

// An attack that broke in takes ants by the size of the whole nest, and the army
// first. The army is a twelfth of the nest, so one defeat by something large was
// the end of all of it, and with it of the ground outside. No attack kills more
// than this share of the fighters; the workers lose what they always did.
export const ARMY_LOSS = 0.5;

function killAnts(game, toll) {
  const dead = {};
  let remaining = toll;
  for (const caste of DEATH_ORDER) {
    if (remaining <= 0) break;
    const fighter = FIGHTER_IDS.indexOf(caste) >= 0;
    // the heroes are among the mutants, and they are carried home, not lost
    const held = caste === "mutant" ? mortalMutants(game) : game.ants[caste];
    if (held <= 0) continue;
    const met = Math.min(held, remaining);
    const taken = fighter ? Math.min(met, Math.ceil(held * ARMY_LOSS)) : met;
    if (caste === "mutant") loseMutants(game, Math.ceil(taken));
    else game.ants[caste] -= taken;
    dead[caste] = taken;
    remaining -= met;
  }
  if (dead.guard) clampGarrisons(game);
  theDead(game, bodies(dead) - (dead.digger || 0));
  return dead;
}

// A raid you win is a raid you took something from. Eciton carries brood home
// with the column; Polyergus has no other way to grow at all, which is what
// makes dulosis a rewrite rather than a debuff. It compounds with the colony,
// so it is growth rather than a trickle.
function captureBrood(game, less) {
  const share = speciesCapture(game);
  if (share <= 0) return 0;
  // A floor as well as a share, because a share of a tiny colony is nothing and
  // Polyergus has no other way to grow at all -- measured, 21 ants after an
  // hour and a death spiral, because two captures a raid could not build an
  // army fast enough to keep winning them.
  // What makes the eggs of a large nest dearer (ants.js crowdMult) thins this out
  // as well: every won column brings brood home, and a share of the whole colony
  // each time gave her 115,000 ants in two hours where other lines have 35,000.
  const want = Math.max(CAPTURE_FLOOR,
    Math.floor(population(game) * share * masteryCapture(game) * trophyCapture(game) / crowdMult(game)));
  // The column carries what the nest has room for and no more: without that
  // Eciton walked its own captures past the nomadic cap -- 859 ants in a column
  // built for 500.
  const room = Math.max(0, Math.floor(populationCap(game) - population(game)));
  let taken = Math.min(less < 1 ? Math.floor(want * less + Math.random()) : want, room);
  // The Failed Raid: part of what was taken goes missing on the way home
  const found = speciesTrialScale(game, "polyergus");
  if (found < 1) taken = Math.floor(taken * found + Math.random());
  // A raided nest is a whole nest, so a few of what comes back are its
  // excavators, and under dulosis no other can ever be had: they are what makes
  // her buildings cheaper. A column on the march has nothing to build.
  const diggers = nomadic(game) ? 0
    : Math.min(taken, CAPTURE_DIGGER_CAP * (lives(game, "joined") ? CAPTURE_LINKS : 1) * speciesCaptureDiggerMult(game), Math.max(1, Math.round(taken * CAPTURE_DIGGERS)));
  const rest = taken - diggers;
  if (diggers <= 0 && rest <= 0) return 0;
  // where the ants themselves are the nest, those are the ones who hold on
  game.ants[lives(game, "joined") ? "digger" : "excavator"] += diggers;
  game.ants.forager += rest;
  return diggers + rest;
}

// the Captives' Quarter: a beaten nest's brood wakes up as this colony's workers
function takeCaptives(game, less) {
  const share = added(game, "captives");
  if (!(share > 0) || nomadic(game)) return 0;
  const n = Math.min(Math.floor(population(game) * share * less + Math.random()), Math.max(0, Math.floor(populationCap(game) - population(game))));
  if (n > 0) game.ants.forager += n;
  return Math.max(0, n);
}

// What an attack on the nest that broke in takes with it, beside the ants it
// kills: food out of the store and winged queens, who are why anything breaks
// in at all. Only while somebody is there to see it: nothing is taken while the
// page is closed (game.js load()), and nothing in a trial, which has its own rules.
export const PLUNDER = { food: 0.25, queens: 1, last: 2 };

let away = false;
export function setAway(on) { away = !!on; }
export function isAway() { return away; }

function plunder(game) {
  if (away || game.challenge || traitDeep(game, "heavydoor")) return null;
  const food = Math.round((game.food || 0) * PLUNDER.food);
  game.food -= food;
  const queens = loseQueens(game, lastBroodOn(game) ? PLUNDER.last : PLUNDER.queens);
  return { food, ready: queens.ready, growing: queens.growing };
}

// `share` is what an attacking column took along; without it, all that is out.
export function resolveRaid(game, cell, attacking, share) {
  // A cell fights with its own creature and its own strength; the timer's raid
  // uses whatever is currently rolled. Either way the modifier is what decides
  // the trophy grade.
  const mod = cell ? modifierById(cell.mod) : currentModifier(game);
  const which = cell ? cell.monster : currentMonster(game).id;
  // A defence battle scales with how much of the circle the colony occupies:
  // gently at a fifth of it, x5 with the whole of it held. Expansion pays in
  // food and costs in exposure, so rushing every cell is not free.
  const pressure = attacking ? 1 : holdPressure(game);
  // ...and the ground itself takes a side: uphill is harder whichever way the
  // fight runs (terrain.js), mean-neutral across a circle.
  const tired = cell && cell.second && traitDeep(game, "longwatch") ? 0.5 : 1;
  const power = cell
    ? cellPower(game, cell, monsterPower(game)) * heightEdge(cell, attacking) * pressure * tired
    : attackerPower(game);
  // Three different bodies of soldiers can be the ones fighting, and which it
  // is depends entirely on where the battle is:
  //
  //   attacking   the detachment, fighting with what was SENT
  //   held ground that cell's own Guards and the workers posted there, with the
  //               defence legion and the Patrollers come to help; a loss takes
  //               everyone posted there and some of those who came
  //   "retake"    the legion and the Patrollers, taking back ground that fell
  //   otherwise   the home army, less anything posted or away
  //
  // The march used to read `1 - share`, so a detachment fought with whatever
  // stayed behind and committing the whole army fought at zero.
  const region = !attacking && !!cell;
  const workers = region ? postedWorkers(game) : 0;
  const retaking = attacking === "retake";
  const patrols = retaking || region ? patrolLegion(game) : 0;
  const legion = retaking || region ? defenceLegion(game) : 0;
  const watch = region ? guardsPerRegion(game) : 0;
  // a column wins, loses and bleeds with what went, never with those who stayed
  const went = attacking && !retaking ? (share > 0 ? share : marchShare(game)) : 1;
  const defence = retaking ? legion + patrols : attacking
    ? combatPower(game) * went * boost(game, "field")
    : (region ? regionDefence(game, cell) : homeDefence(game));
  const won = defence >= power;
  const boss = !!(cell && cell.boss);
  if (!cell) { noteAttack(game, won, defence * monsterRamp(game) / power); doorFought(game, won, { home: defence, foe: power, out: marchShare(game), m: which }); }
  const kind = retaking ? "retake" : attacking ? "column" : region ? "ground" : "gate", outside = attacking ? 0 : marchShare(game);
  const soldier = combatPerSoldier(game) * combatMultiplier(game);
  const name = cell ? cell.name || null : game.monsterName || null;
  // What the line's traits take off an enemy it still pays for: the spoils and
  // the score are of the creature as it came.
  const whole = power / (cell ? foeLeft(game, cell.boss) * (1 - (cell.worn || 0)) * tired : gateLeft(game));
  const reward = raidRewards(game, whole, !!cell);
  // what walks onto held ground is one stray, not a raid worth sacking
  if (region) { reward.protein = Math.max(1, reward.protein * STRAY_SPOILS); reward.food *= STRAY_SPOILS; }
  // a loss salvages from the plain spoils: the boss bonus is for killing it
  const plainProtein = reward.protein * mod.reward;
  reward.protein = Math.round(reward.protein * mod.reward * (boss ? BOSS_REWARD : 1));
  reward.food = Math.round(reward.food * mod.reward * (boss ? BOSS_REWARD : 1));

  if (won) {
    // what you keep from it -- and a boss always hands over the grade it wore
    const taken = which ? awardTrophy(game, which, mod.grade, boss ? () => 0 : undefined) : null;
    if (cell) {
      // the ground is the colony's again -- and if this was one of the circle's
      // residents, that is one fewer standing between the colony and open ground
      clearBase(game, cell);
      cell.monster = null;
      cell.mod = null;
      cell.boss = false;
      delete cell.name;
      delete cell.worn;
      delete cell.second;
      cell.held = true;
      cell.lost = false;
    }
    game.protein += reward.protein;
    game.stats.proteinEarned = (game.stats.proteinEarned || 0) + reward.protein;
    game.food += reward.food;
    game.stats.foodEarned += reward.food;
    game.raidsWon++;
    tallyWin(game, whole, reward.food);
    if (!region) game.lossStreak = 0;
    const heroes = region ? [] : heroesFought(game, { won, power, defence, boss, soldier, army: defence });
    game.stats.raidsWonTotal = (game.stats.raidsWonTotal || 0) + 1;
    // a region's win costs its own Guards, and a few of those who came to help
    const toll = winToll(game, defence, power) * went;
    const fallen = region || retaking ? sumDead(region ? regionToll(game, cell, toll) : {},
        legion > 0 ? killSoldiers(game, toll * LEGION_SHARE) : {},
        patrols > 0 ? patrolToll(game, defence, power, true) : {})
      : killSoldiers(game, toll);
    const promoted = promoteVeterans(game);
    const captured = captureBrood(game, cell ? 1 : perAttack(game)) + (region ? 0 : takeCaptives(game, cell ? 1 : perAttack(game)));
    if (game.since) game.since.ants += captured;
    game.lastRaid = { won: true, power, defence, protein: reward.protein, food: reward.food,
      dead: fallen, promoted, captured, monster: which, mod: mod.id, trophy: taken,
      name, boss, heroes };
    noteFight(game, { k: kind, won, p: power, d: defence, m: which, mod: mod.id, name, dead: fallen, got: reward.protein, away: outside });
    if (!cell) rollMonster(game);
    return game.lastRaid;
  }

  const shortfall = Math.min(1, (power - defence) / power);
  // A garrison that loses is overrun where it stands. The Guards posted there
  // die and the rest of the nest is untouched -- which is the point of posting
  // them: the cell is defended instead of the colony being dragged into it.
  // A region that loses is lost whole: its ground, its yield, every Guard
  // posted there and every worker posted there. Nothing else in the nest dies.
  let dead;
  if (region) {
    dead = regionToll(game, cell, Infinity);
    const fell = Math.min(workers, game.ants.forager || 0);
    game.ants.forager = Math.max(0, (game.ants.forager || 0) - fell);
    if (fell > 0) dead.forager = fell;
    theDead(game, fell);
    // the guards who stood on it die with it. Those who came to help turn back
    // from a fight they cannot win: a colony left alone bled its army dry on
    // ground it could not have kept
    if (legion > 0) dead = sumDead(dead, killSoldiers(game, watch));
    if (patrols > 0) dead = sumDead(dead, patrolToll(game, defence, power, false));
    // the Patrollers will want it back (homeground.js), unless it is not lost yet
    if (!beginWatch(game, cell)) cell.lost = true;
    delete cell.second;
  } else {
    const cap = siegeActive(game) ? SIEGE_LOSS_CAP : LOSS_CAP;
    const toll = Math.max(1, Math.floor(population(game) * cap * shortfall * went *
      speciesLossMult(game) * masteryLosses(game) * (1 - trait(game, "carriedhome"))));
    // what eggs are made cheaper for until it is made good
    if (traitDeep(game, "smallsisters")) game.refill = Math.max(game.refill || 0, population(game));
    dead = killAnts(game, toll);
  }
  // a boss that was fought keeps a part of it
  if (boss && attacking) cell.worn = 1 - (1 - (cell.worn || 0)) * (1 - trait(game, "trigger") * Math.min(1, defence / power));
  const salvage = Math.round(plainProtein * (defence / power) *
    passiveSalvage(game) * trophySalvage(game));
  game.protein += salvage;
  game.stats.proteinEarned = (game.stats.proteinEarned || 0) + salvage;
  game.raidsLost++;
  const took = cell ? null : plunder(game);
  if (!cell) { tallyLoss(game, power); lifeLost(game); }
  // a held region that falls fought alone; the nest's army never met it, so it
  // is no defeat of the nest and does not count towards going to ground
  if (!region) game.lossStreak = (game.lossStreak || 0) + 1;
  const heroes = region ? [] : heroesFought(game, { won, power, defence, boss, soldier, army: defence });
  // a lost breach leaves the ground to whatever took it
  game.lastRaid = { won: false, power, defence, protein: salvage, food: 0, dead, promoted: {},
    monster: which, mod: mod.id, trophy: null, name, boss, heroes, took };
  noteFight(game, { k: kind, won, p: power, d: defence, m: which, mod: mod.id, name, dead, got: salvage, away: outside });
  if (!cell) rollMonster(game);
  return game.lastRaid;
}

const bodies = dead => Object.values(dead).reduce((n, x) => n + x, 0);
function sumDead(...lists) {
  const all = {};
  for (const list of lists) for (const id in list) all[id] = (all[id] || 0) + list[id];
  return all;
}

// Guards posted on a region die there, up to `count`, and no one else does.
function regionToll(game, cell, count) {
  const fell = Math.min(cell.guard || 0, game.ants.guard || 0, Math.max(0, count));
  if (!(fell > 0)) return {};
  game.ants.guard = Math.max(0, (game.ants.guard || 0) - fell);
  cell.guard = Math.max(0, (cell.guard || 0) - fell);
  clampGarrisons(game);
  return { guard: fell };
}
