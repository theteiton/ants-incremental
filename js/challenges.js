import { PRESTIGE_UPGRADES, prestigeUpgradeOwned } from "./prestige.js";
import { currentSpecies } from "./species.js";
import { nomadCap, nomadic } from "./matriline.js";
import { CHAIN, LIFE_ASK, LINE_ASK, LINE_FOES, RAIDER_ASK, RAIDER_INTERVAL, at, haltedThreatAt, tidyGoal, trialFigures, trialGoalAt, trialPowerAt, trialScaleAt } from "./trials.js";
import { ANT_TRIALS, GREAT_TRIALS } from "./anttrials.js";
import { antById, tierOf } from "./tree.js";
import { lifeFor, lifeGroup } from "./lives.js";

const lifeGroupFor = ant => (lifeFor(ant) || {}).g;

// A trial founds a colony under conditions that should kill it. Each one takes
// one thing away, asks for the thing it is about, and pays that same thing back
// for good. What each attempt asks, and how much is taken, is in trials.js.
//
// The goal once met stays met (game.trial.met): a colony that banks its food or
// wins its raids has done it, whatever it spends or loses the second after.
export const TARGET_KINDS = {
  population: { noun: "ants", verb: "Raise", gerund: "raising", of: "in one colony" },
  healthy: { noun: "healthy ants", verb: "Raise", gerund: "raising", of: "in one colony" },
  raids: { noun: "raids", verb: "Win", gerund: "winning", of: "with one colony" },
  // a colony that is not allowed to grow cannot be asked for a headcount, so
  // it is asked to make what little it has produce instead
  foodRate: { noun: "food a second", verb: "Reach", gerund: "reaching", of: "at any one moment", rate: true },
  // a trial about holding output up over time cannot be measured on a rate,
  // which a handful of ants meets in the first minute
  runFood: { noun: "food", verb: "Gather", gerund: "gathering", of: "with this one colony" },
  // food STANDING rather than food gathered: there is nowhere to put it, so
  // banking it is the test
  banked: { noun: "food banked at once", short: "food at once", verb: "Hold", gerund: "having", of: "in the bodies of living ants" },
  // attacks on the nest itself. A column that wins out there has held nothing
  held: { noun: "attacks on the nest", short: "attacks beaten", verb: "Beat back", gerund: "beating back", of: "with one colony" },
  waves: { noun: "whole packs", short: "packs beaten", verb: "Beat back", gerund: "beating back", of: "without a single defeat in them" },
  hunted: { noun: "protein", verb: "Bring home", gerund: "bringing home", of: "with this one colony" },
  regions: { noun: "regions at once", verb: "Hold", gerund: "holding", of: "round the nest" },
  chains: { noun: "whole chains", verb: "Have", gerund: "having", of: "in one colony" }
};

// A trial can be LOST as well as won. Declared per trial so the next ones can
// each fail in their own way, and read from the colony rather than stored --
// there is no separate failure flag to keep in step with the save.
// ---------------------------------------------------------- the three matriline
// trials. Same rule as layer 1: each takes one thing away and gives that same
// thing back. None of the three pays a global food multiplier -- Deep Cisterns
// is the only mastery with f = 1 and it silently broke three trials once.

// The Blight. Ophiocordyceps unilateralis, which is real and does exactly this.
// The infected SHARE is what grows: a daughter raised by sick nurses hatches
// sick, so a colony cannot outrun the fungus by growing. Carrying the sick out
// is the only cure, and it never takes the last spore.
export const BLIGHT_RATE = 0.0075;        // how fast the share climbs, a second
export const BLIGHT_SCALE = 1.25;         // per attempt
export const BLIGHT_SEED = 0.02;          // the share it starts at, and the least a cure leaves
export const BLIGHT_CEILING = 0.62;       // this share infected ends the run
// A colony has to exist before it can fall: below this headcount nothing is sick.
export const BLIGHT_JUDGED_FROM = 10;

// The Slave-Maker. Polyergus, which raids other nests for brood and cannot feed
// itself: the species' own rewrite, applied to whatever species is playing.
// What a won raid captures, as a share of the colony, shrinking with each
// attempt. Without it dulosis cannot grow by a single ant.
export const DULOSIS_CAPTURE = 0.05;
export const DULOSIS_SCALE = 0.78;

// The Repletes. Myrmecocystus, whose repletes hang from the ceiling as living
// jars: what one ant can hold, shrinking with each attempt.
export const REPLETE_PER_ANT = 800;
export const REPLETE_SCALE = 0.9;
// ...and growing with what the line has learned, by this power of it. An egg that
// costs more than the nest can hold is never laid, so with the same jars for
// everybody a strong line was full after five minutes and could only wait.
export const REPLETE_LEARNS = 0.12;

export const FAIL_KINDS = {
  blight: {
    test: game => blightShare(game) >= BLIGHT_CEILING,
    rule: "The colony falls when " + Math.round(100 * BLIGHT_CEILING) +
      "% of it is infected, and that can happen while you are away.",
    lost: "The fungus has the nest. Give the trial up to found a clean colony."
  },
  // at the nest and nowhere else: a column beaten in the field, or a region
  // walked over, used to end the siege as well, and nobody could see why
  raidLost: {
    test: game => atTheDoor(game).lost > 0,
    rule: "One lost attack on the nest ends it, and that can happen while you are away. Columns and regions may be lost.",
    lost: "The line broke. The trial is over — give it up to found a fresh colony and try again."
  }
};

export function challengeFailKind(challenge) {
  return challenge && challenge.fail ? FAIL_KINDS[challenge.fail] : null;
}

export function challengeFailed(game) {
  const challenge = activeChallenge(game);
  const fail = challengeFailKind(challenge);
  // a goal already met cannot be lost again before it is claimed
  return !!fail && !trialMet(game) && fail.test(game);
}

// `game` only matters for a great trial, which asks for something else in each
// of its stages
export function challengeTarget(challenge, game) {
  const now = game ? facing(game, challenge) : challenge;
  return (now && now.target) || { kind: "population" };
}

export function targetKind(challenge, game) {
  return TARGET_KINDS[challengeTarget(challenge, game).kind] || TARGET_KINDS.population;
}

// How far the line has come by everything the trials taught it. What an attempt
// has learned from the levels before it is already in its goals (trials.js), so
// only what comes on top of that raises them -- a line that has cleared nothing
// else is exactly 1.
export function lineStrength(game, id, level) {
  return strengthParts(game, id, level).reduce((total, part) => total * part.by, 1);
}

function strengthParts(game, id, level, learns) {
  const own = challengeById(id);
  const at = level === undefined ? challengeLevel(game, id) : level;
  const types = learns || trialFigures(id).learns || [];
  const parts = [];
  for (const challenge of CHALLENGES) {
    if (!challenge.mastery || types.indexOf(challenge.mastery.type) < 0) continue;
    const held = bestTrialLevel(game, challenge.id) - (challenge === own ? at : 0);
    if (held > 0) parts.push({ challenge, own: challenge === own, held, by: Math.pow(challenge.mastery.step, held) });
  }
  // ...and the food every cleared level of this line brings, its own levels in
  // this trial aside. Forty of them are worth as much as the whole Drought
  const clears = types.indexOf("food") < 0 ? 0 : challengeLevelsTotal(game) - (own && own.group !== "great" ? challengeLevel(game, id) : 0);
  if (clears > 0) parts.push({ clears: true, held: clears, by: Math.pow(CHALLENGE_REWARD_STEP, clears) });
  return parts;
}

// What a level asked when it was first cleared, which is what it asks again: a
// line that has learned more since is through it sooner. { g: how much the goal
// was raised, f: how much its attackers were }. A level from before this was kept
// asks the square root of what it would ask of the line today.
function askedBefore(game, id, level) {
  if (level >= bestTrialLevel(game, id)) return null;
  const all = (game.stats && game.stats.trialAsk) || {};
  const kept = all[id] && all[id][level];
  const g = raisedNow(game, id, level), f = foesNow(game, id, level);
  // and never more than it would ask of her today: a new ant has less than the
  // one before her had when she cleared it
  return kept ? { g: Math.min(kept.g, g), f: Math.min(kept.f, f) } : { g: Math.sqrt(g), f: Math.sqrt(f) };
}

const raisedNow = (game, id, level) => Math.pow(lineStrength(game, id, level), trialPowerAt(id, level));
function foesNow(game, id, level) {
  const f = trialFigures(id);
  return f.foesBy ? Math.pow(strengthParts(game, id, level, f.foesLearn).reduce((n, p) => n * p.by, 1), at([].concat(f.foesBy), level)) : 1;
}
const raised = (game, id, level) => { const was = askedBefore(game, id, level); return was ? was.g : raisedNow(game, id, level); };
const foesLearned = (game, id) => {
  const level = attemptAt(game, id), was = game.challenge === id ? askedBefore(game, id, level) : null;
  return was ? was.f : foesNow(game, id, level);
};

// what is kept of a level the moment it is cleared for the first time
export function askNow(game, id, level) {
  return { g: raisedNow(game, id, level), f: foesNow(game, id, level) };
}

// What raised this trial's goal above its own figure and by how much each, or
// null where nothing did or another rule set it (a raiding line, a full column).
// A level asked for again has only `again`: it stands at what it was.
export function goalRaisedBy(game, challenge) {
  if (challenge.stages) return null;
  const level = challengeLevel(game, challenge.id);
  const base = trialGoalAt(challenge.id, level);
  const by = raised(game, challenge.id, level);
  if (!(by > 1.005) || challengeTargetAmount(game, challenge) !== tidyGoal(base * by)) return null;
  if (level < bestTrialLevel(game, challenge.id)) return { base, by, again: true, parts: [] };
  const power = trialPowerAt(challenge.id, level);
  return { base, by, parts: strengthParts(game, challenge.id, level).map(p => Object.assign(p, { by: Math.pow(p.by, power) })) };
}

const NOMAD_ASK = 0.6;

export function challengeTargetAmount(game, challenge) {
  const now = facing(game, challenge);
  const level = challenge.stages ? attemptOf(game, challenge) : challengeLevel(game, now.id);
  const ask = id => trialGoalAt(id, level) * raised(game, id, level);
  let goal = ask(now.id);
  if (challenge.stages) {
    const f = trialFigures(challenge.id), t = trialState(game);
    goal *= f.asks[trialStage(game, challenge)];
    // a colony that comes out of a siege could hold this at once, so it is asked
    // for more than its ants could hold when the test began
    if (now.kind === "repletes" && game.challenge === challenge.id) goal = Math.max(goal, (t.held || 0) * ((f.holdBy || {})[lifeGroup(game)] || f.hold));
  }
  const kind = challengeTarget(now).kind;
  const counted = kind === "population" || kind === "healthy";
  // a line that takes its workers in raids grows by the raid, whatever else is
  // taken from it, so it is measured against the Slave-Maker's own ladder
  const line = currentSpecies(game);
  if (line === "polyergus" && now.id !== "dulosis" && !now.species && counted) goal = Math.min(goal, ask("dulosis") * RAIDER_ASK.ants);
  goal *= (LINE_ASK[now.id] || {})[line] || (LIFE_ASK[now.id] || {})[lifeGroupFor(line)] || 1;
  // a column that cannot grow past its ceiling is not asked to
  const ceiling = counted && nomadic(game) ? nomadCap(game) * masteryCap(game) * NOMAD_ASK : Infinity;
  return tidyGoal(Math.min(goal, ceiling));
}

// the attempt of the core trials a great one begins with, at its own next level
function attemptOf(game, challenge) { return challengeLevel(game, challenge.id) + trialFigures(challenge.id).from; }

// the debuff for the level being attempted, and the permanent reward held from
// levels already cleared. They multiply against each other, which is the race.
// Five levels and then the trial is mastered. Measured across three seeds at
// 28-30m, 32-34m, 35-38m, 39-43m and 42-45m, so the whole ladder is five
// sittings of well under an hour rather than an open-ended grind.
//
// Measured across three seeds at 28-30m, 32-34m, 34-37m, 39-41m and 42-46m, so
// the whole ladder is five sittings inside an hour with a real ramp. The scale
// has to beat the mastery doubling or the net goes flat: at 0.44 the drought
// and the reward cancelled and level 5 came in no harder than level 1.
//
// Clearing pays twice, and the two halves are deliberately different shapes.
// The trial itself pays a small compounding buff per level cleared; the
// achievement pays on the deepest level ever reached, which no reset can undo.
// A trial's debuff has a KIND, and only a food trial touches food. Drought's
// multiplier used to be applied to any active challenge, which would have cut
// the Siege colony's food as well -- two trials wearing one debuff.
export const CHALLENGE_MAX_LEVEL = 5;

// Endless Siege. It does not scale a number down, it changes when the game
// happens: the first attacker arrives at 16 ants instead of 256 and comes every
// ninety seconds instead of every six minutes, so soldiers have to exist before
// anything else does. Its own threat curve is measured against that 16-ant
// nest rather than the 400-ant one the ordinary game uses.
export const SIEGE_UNLOCK = 16;
export const SIEGE_INTERVAL = 60;
export const SIEGE_REFERENCE = 16;
// 140 is measured, against the raids-won target and the rule that ONE defeat
// ends the run. Because a win takes ninety seconds, fifteen of them put a hard
// floor of about 28 minutes under every level, so difficulty is not how long it
// takes -- it is whether the line holds at all, and the ladder is a ladder of
// how much of the colony has to be soldiers.
//
// Swept at 80 / 100 / 120 / 140 across three soldier shares. At 80 every level
// clears on any army, at 100 the ladder is only two steps, at 140 the first
// level -- which is what unlocks the Units menu -- cannot be cleared without
// already restructuring the colony. At 120:
//   30% soldiers -> clears level 1
//   45% soldiers -> clears levels 1-4
//   60% soldiers -> clears all five
//   45% soldiers, training ranks hard -> clears all five
// so entering is achievable on a modest army and finishing is not. There are
// two ways to finish and they are a real choice: turn 60% of the colony into
// soldiers, or keep 45% and spend the protein turning them into elites. The
// second only works if you train with a thin cushion -- measured, a player who
// waits for a 1.8x margin before training never trains at all. The ladder
// is monotonic, no level being easier than the one before it, and runs are lost
// late rather than at a cliff on the first full-strength attack.
export const SIEGE_BASE = 120;
// The level scale has to BEAT the mastery doubling, the same trap Drought hit.
// Hardened Line pays x2 soldier strength per level cleared, so at 1.3 the
// reward outran the difficulty and level 5 came in easier than level 1 --
// measured at 6W/0L on the last level against 0W/3L on the first. At 2.8 the
// net is (2.8/2)^level, a real ramp, matching Drought's 1/0.36 against its x2.
export const SIEGE_LEVEL_SCALE = 2.8;

// A raid loses at most a fifth of the colony, which is tuned for an attack
// every six minutes. At ninety seconds that is far too gentle: measured, the
// colony outgrew the siege and cleared in 12 minutes while losing every single
// raid. Under siege a defeat costs half the nest, so losing is actually losing.
export const SIEGE_LOSS_CAP = 0.5;

// The ordinary ramp softens three attacks, which is tuned for six-minute gaps.
// At ninety seconds that puts a cliff at raid four -- the first attack at full
// strength arrives about five minutes in, and measured, that is where levels
// were being lost rather than at the end where the scaling is meant to bite.
// Five gentler steps give the colony a run-up, so the trial is decided late.
export const SIEGE_RAMP = [0.05, 0.12, 0.25, 0.5, 0.8];

// Barren Brood. Nurses add nothing to the brood at any level -- that is its
// identity -- so the difficulty has to come from somewhere else, and it comes
// from the chambers themselves running cold: eggs develop more slowly each
// attempt. The scale has to beat the x2 brood mastery or level five arrives
// easier than level one, the same trap Drought and the Siege both hit.
export const BARREN_SCALE = 0.42;

// Sealed Nest. Excavators raise no cap, so the colony is stuck at whatever its
// base is -- and that base shrinks each attempt. It cannot be asked for a
// headcount when it is not allowed to grow, so it is asked for a rate instead.
// The cap mastery doubles per level, so 0.40 leaves the nest at 0.8^level -- a
// gentle ramp on purpose, because a handful of ants has a hard ceiling on what
// it can bring in however long it is given.
export const SEALED_SCALE = 0.40;

// Sterile. The colony may hold only so many bought adaptation levels at once,
// and that allowance falls to nothing by the last attempt. Unlike the others
// this debuff is a count rather than a multiplier, so it steps rather than
// scales.
export const STERILE_ALLOWANCE = [10, 7, 4, 2, 0];

// Nanitic Line. Every egg emerges as a founder, and the founders burn each other
// out: the more of them there are, the faster the whole generation fades. That
// crowding IS the mechanic, and it is what makes the trial buildable at all --
// the old note called it blocked because the founders share one decay clock and
// a colony of them would die together, but a decay that rises with the count
// needs no per-ant ageing. They fade towards nothing rather than dropping dead,
// so the colony is never wiped, it just stops being worth anything.
//
// More ants therefore means less output each, and past a point less output in
// total. Finding that point is the trial, so it is asked for a rate.
// Crowding bites on what a founder gathers as well as on how fast she fades. A
// shorter half-life alone is a weaker lever than a doubled output, so as a pure
// decay debuff it lost to the x2 mastery every time and the last level came in
// easier than the first.
//
// The scale is 2.15 rather than something steeper because the output goes to
// zero either way -- the line always burns out -- so what each level really sets
// is how much one colony can extract before it does. At 2.8 those ceilings ran
// a fifteenfold spread. The goals in trials.js sit under each attempt's own
// ceiling.
//
// How LONG a level takes is not set here. The founders' half-life is twenty
// minutes and nothing extends it any more, so almost everything a colony will
// ever gather arrives in the first half hour whatever these numbers say. Making
// the trial a longer sitting means a longer half-life inside it, not more
// crowding.
export const CALLOW_CROWDING = 0.012;
export const CALLOW_SCALE = 1.25;
export const CHALLENGE_BASE_DEBUFF = 0.25;
export const CHALLENGE_LEVEL_SCALE = 0.36;
export const CHALLENGE_REWARD_STEP = 1.1;

// What every trial does, stated once. Players asked what a trial actually
// changes and the cards did not say -- "cut hard" is not a number, and nothing
// mentioned that the lineage stays behind.
export const TRIAL_KEEPS = [
  "Nest Memory, Builders' Instinct, Brood Instinct, Standing Orders and Granary Instinct all work, except Nest Memory in Sterile. Automatic flights wait.",
  "Every achievement bonus still pays — food, hatch speed, and what a flight does for big foragers.",
  "Colony and Combat upgrades can be bought as normal.",
  "Rallying the foragers and stripping the wings work as normal."
];

export const TRIAL_GIVES_UP = [
  "No Royal Lineage food multipliers.",
  "No extra population cap, brood slots or starting reserves from the lineage.",
  "The queen cannot take a nuptial flight until the trial is claimed or abandoned."
];

export const CHALLENGES = [
  {
    id: "drought",
    name: "Drought",
    open: true,
    flavour: "The trails run dry. Foraging trips come back light, and the colony lives on what little the workers can carry home.",
    // the live figure is filled in by the UI -- this says what it applies to
    debuff: "All food production is multiplied by the drought figure, on top of everything a trial already gives up.",
    // a trial takes one thing away and its achievement gives that same thing
    // back, permanently -- the Drought starves the colony, so surviving it
    // teaches the colony to eat
    kind: "food",
    target: { kind: "population" },
    mastery: { type: "food", step: 2, name: "Deep Cisterns",
      desc: "What the colony learned from the Drought. Every level of it doubles all food, for good." },
    plan: ""
  },
  {
    id: "blight",
    name: "The Blight",
    open: true,
    kind: "blight",
    matriline: true,
    flavour: "A fungus takes the workers one at a time. It grows in them, steers them, and puts them where its spores will carry furthest. Ophiocordyceps unilateralis, which does exactly this and is not invented.",
    debuff: "A sickness spreads through the colony, and daughters raised by sick nurses hatch sick. An infected ant gathers nothing and does not count, and carrying her out is the only cure.",
    // it takes ants, so it gives back every ant you would otherwise lose
    target: { kind: "healthy" },
    fail: "blight",
    mastery: { type: "losses", step: 0.72, name: "Metapleural Gland",
      desc: "What the colony learned from the Blight. Every level of it cuts every kind of ant loss -- raids, training, all of it -- for good." },
    plan: ""
  },
  {
    id: "dulosis",
    name: "The Slave-Maker",
    open: true,
    kind: "dulosis",
    matriline: true,
    flavour: "She cannot feed herself. Her mandibles are sabres, good for one thing, and the nest is run entirely by workers she stole as brood. Polyergus.",
    debuff: "No worker caste can be laid at all. Only soldiers -- and every worker in the nest is one you captured.",
    // it denies you a workforce, so it gives you one that never leaves
    target: { kind: "population" },
    mastery: { type: "capture", step: 1.6, name: "Dulotic Instinct",
      desc: "What the colony learned raiding. Every level of it captures more from a won raid, in every colony afterwards." },
    plan: ""
  },
  {
    id: "repletes",
    name: "The Repletes",
    open: true,
    kind: "repletes",
    matriline: true,
    flavour: "There is nowhere to put it. Some of the workers swell until they cannot walk and hang from the ceiling as living jars, and that is the whole granary. Myrmecocystus.",
    debuff: "Food cannot be banked above what the living ants can hold, and each attempt gives them less room.",
    // it denies you a store, so it gives you the longest store there is
    target: { kind: "banked" },
    mastery: { type: "offline", step: 1.5, name: "Social Stomach",
      desc: "What the colony learned hanging from the ceiling. Every level of it lengthens how long the colony keeps working while nobody is watching." },
    plan: ""
  },
  {
    id: "sealed",
    name: "Sealed Nest",
    open: true,
    kind: "sealed",
    flavour: "The soil sets like stone. However many ants she raises, the chambers do not widen.",
    debuff: "Nothing can be built, and the bare nest is smaller with every attempt.",
    // it denies you room, so it gives room back
    target: { kind: "runFood" },
    mastery: { type: "cap", step: 2, name: "Hollowed Earth",
      desc: "What the colony learned sealed in. Every level of it doubles the population cap, for good." },
    plan: ""
  },
  {
    id: "barren",
    name: "Barren Brood",
    open: true,
    kind: "barren",
    flavour: "The chambers stay cold. Nurses tend them and nothing develops any faster for it.",
    debuff: "Nurses hurry nothing, and every egg develops more slowly with each attempt.",
    // it denies you throughput, so it gives throughput back
    mastery: { type: "brood", step: 2, name: "Warm Chambers",
      desc: "What the colony learned from the cold. Every level of it doubles the brood, for good." },
    plan: ""
  },
  {
    id: "siege",
    name: "Endless Siege",
    open: true,
    kind: "siege",
    flavour: "Something out there has learned where the nest is, and it is not waiting six minutes.",
    debuff: "The first attacker arrives at 16 ants and they come every ninety seconds. Soldiers unlock at 16 too, because nothing else would survive it.",
    // A siege is cleared by outlasting it, not by growing past it -- and it is
    // lost the first time the nest does not hold.
    target: { kind: "held" },
    fail: "raidLost",
    // it demands soldiers, so it gives soldiers back
    mastery: { type: "soldier", step: 2, name: "Hardened Line",
      desc: "What the colony learned under siege. Every level of it doubles what every soldier is worth at the gate, for good." },
    plan: ""
  },
  {
    id: "sterile",
    name: "Sterile",
    open: true,
    kind: "sterile",
    ramp: 1,
    flavour: "Nothing the colony learns takes hold. Every generation begins from instinct alone.",
    debuff: "The colony can hold only a few bought adaptation levels at once, and fewer with every attempt \u2014 none at all on the last. Nest Memory does not run here: which few you hold is yours to decide, and nothing gives a level back.",
    // it denies you adaptations, so it gives adaptations back
    mastery: { type: "upgrades", step: 1.25, levels: 1, name: "Learned by Heart",
      desc: "What the colony kept when nothing else took hold. Every level raises the max of every upgrade line by one, and makes every level you buy a quarter stronger." },
    // Akami spotted that Drought already suppresses the lineage, which left
    // Sterile with no identity of its own. Its restriction is the twenty-nine
    // bought upgrades, which no other trial touches.
    plan: ""
  },
  // ---------------------------------------------------------- species trials
  //
  // Layer 2 is 0.9 hours because finishing a species is twenty points and a
  // nuptial flight -- worth one of them -- takes half a minute on a mastered
  // colony. No repricing fixes that: forty flights is the same minute forty
  // times. The only unit in this game that costs real time is a trial level,
  // now that the target scales with the colony.
  //
  // Each one takes away THE THING THAT SPECIES IS, which is why they are cheap
  // to build and impossible to confuse: the debuff is a scale on that species'
  // own active, and the mastery gives the same active back. A species trial can
  // only be entered while playing her, so `speciesTrialLevel` already records
  // them correctly and no new save shape is needed.
  {
    id: "sp_atta", name: "The Blighted Garden", open: true, kind: "species",
    species: "atta", matriline: true,
    flavour: "Escovopsis is in the beds. The fungus the colony eats is being eaten, and the leaves come back to a garden that cannot turn them over.",
    debuff: "The garden turns over a fraction of what it should, and less with every attempt. Foragers still bring leaves; nothing downstream can use them.",
    target: { kind: "population" },
    mastery: { type: "garden", step: 1.6, name: "Fungal Husbandry",
      desc: "What the colony learned when the beds failed. Every level widens the garden for good." },
    plan: ""
  },
  {
    id: "sp_solenopsis", name: "The Single Queen", open: true, kind: "species",
    species: "solenopsis", matriline: true,
    flavour: "The other queens are dead. What was a nest of many laying chambers is one ordinary colony with a great many mouths.",
    debuff: "One queen lays for the whole nest. Royal chambers cannot be built, the extra room of a many-queened nest is gone, and she lays slower with every attempt.",
    // every egg counts here, so it asks what the few ants she raises are worth
    target: { kind: "foodRate" },
    mastery: { type: "queens", step: 1.5, name: "Pleometrosis",
      desc: "What the line learned burying its queens. Every level raises the cap a polygyne nest holds, for good." },
    plan: ""
  },
  {
    id: "sp_camponotus", name: "Aposymbiotic", open: true, kind: "species",
    species: "camponotus", matriline: true,
    flavour: "Blochmannia is gone from the gut. Nitrogen that was recycled for nothing must now be caught, killed and carried.",
    debuff: "A larva that gets no protein barely develops, and feeding one costs far more than it should. Both get worse with every attempt.",
    target: { kind: "population" },
    mastery: { type: "symbiont", step: 0.7, name: "Bacteriocytes",
      desc: "What the line learned without its endosymbiont. Every level cuts what feeding the brood costs, for good." },
    plan: ""
  },
  {
    id: "sp_eciton", name: "The Halted Column", open: true, kind: "species",
    species: "eciton", matriline: true,
    flavour: "The column cannot move. A colony that is its own nest and has stopped walking is a colony with no nest at all.",
    debuff: "The column holds a fraction of what it should, and less with every attempt. Nothing can be built, and what hunts it comes as often as ever.",
    // it cannot grow, so it is asked to do what an army does
    target: { kind: "held" },
    mastery: { type: "column", step: 1.5, name: "Statary Phase",
      desc: "What the line learned standing still. Every level lets the column hold more, for good." },
    plan: ""
  },
  {
    id: "sp_myrmecocystus", name: "The Broken Jars", open: true, kind: "species",
    species: "myrmecocystus", matriline: true,
    flavour: "The repletes have been raided. What hung from the ceiling is on the floor, and the colony has nowhere to put tomorrow.",
    debuff: "Each living ant holds a fraction of the food she should, and less with every attempt.",
    target: { kind: "banked" },
    mastery: { type: "crop", step: 1.6, name: "Distended Crop",
      desc: "What the line learned with its jars broken. Every level lets each ant hold more, for good." },
    plan: ""
  },
  {
    id: "sp_polyergus", name: "The Failed Raid", open: true, kind: "species",
    species: "polyergus", matriline: true,
    flavour: "The nests she found were empty, or ready. A slave-maker who takes no brood has no workers, and a queen with sabres for jaws cannot feed herself.",
    debuff: "A won raid captures a fraction of the brood it should, and less with every attempt. She has to go out more often for it, and there is no other way to grow.",
    target: { kind: "population" },
    mastery: { type: "sabre", step: 1.5, name: "Pheromone Mimicry",
      desc: "What the line learned coming home empty. Every level takes more from a nest you beat, for good." },
    plan: ""
  },
  {
    id: "callow",
    name: "Nanitic Line",
    open: true,
    kind: "callow",
    flavour: "Every daughter emerges undersized, burns bright on the queen's reserves, and is gone.",
    debuff: "Every egg hatches as a founder, whatever caste you chose \u2014 and the more founders there are, the faster the whole generation fades.",
    target: { kind: "runFood" },
    // It takes a workforce that will not last, so the first clear buys exactly
    // that: the founders stop dying of old age. After that every level makes a
    // founder better at all of it rather than at foraging alone -- she gathers,
    // she tends the brood, and a trial about founders should lift the whole ant.
    mastery: { type: "nanitic", step: 1.6, lifespan: true, name: "Long Burning",
      desc: "What the colony learned from a generation that would not last. The first level means the founders never die of old age — they still fade as the queen's reserves run out, so an old founder is a living one rather than a useful one — and every level after makes each of them better at everything she does." },
    plan: ""
  }
];

CHALLENGES.push(...ANT_TRIALS, ...GREAT_TRIALS);

const CHALLENGE_INDEX = {};
for (const challenge of CHALLENGES) CHALLENGE_INDEX[challenge.id] = challenge;

export function challengeById(id) {
  return CHALLENGE_INDEX[id] || null;
}

// bought with Royal Jelly at the end of the lineage, so the trials begin
// exactly where the tree used to run out
export function challengesUnlocked(game) {
  return PRESTIGE_UPGRADES.some(u =>
    u.effect.type === "challenges" && prestigeUpgradeOwned(game, u));
}

// The levels a line still has once it has entered a great trial: only those of
// the great trials themselves.
export function levelsLeft(g) {
  const line = currentSpecies(g), mine = (g.challenges || {})[line] || {}, left = {};
  for (const id in mine) if ((challengeById(id) || {}).group === "great") left[id] = mine[id];
  return Object.assign({}, g.challenges, { [line]: left });
}

export function activeChallenge(game) {
  return game.challenge ? challengeById(game.challenge) : null;
}

export function challengeActive(game) {
  return !!activeChallenge(game);
}

// A species trial belongs to one species and is only offered while she is the
// one being played. Everything else is open to any line.
export function challengeAvailable(game, challenge) {
  if (challenge.branches) return openTrialLevels(game, challenge) > 0;
  if (challenge.tier) return tierOf(currentSpecies(game)) >= challenge.tier;
  return !challenge.species || challenge.species === currentSpecies(game);
}

// How many levels a trial has, and how many of them are open to this ant. A
// trial by ant opens one with every tier from the second on, a great one with
// every tier from its own.
export function challengeTop(challenge) {
  return challenge.top || CHALLENGE_MAX_LEVEL;
}

export function openTrialLevels(game, challenge) {
  const ant = antById(currentSpecies(game)), tier = ant ? ant.tier : 0;
  if (challenge.branches) {
    return ant && challenge.branches.includes(ant.branch) && !(challenge.never || []).includes(ant.id)
      ? Math.min(challengeTop(challenge), tier - 1) : 0;
  }
  if (challenge.tier) return Math.max(0, Math.min(challengeTop(challenge), tier - challenge.tier + 1));
  return !challenge.species || challenge.species === currentSpecies(game) ? challengeTop(challenge) : 0;
}

// A great trial is made of other ones. Which of them it is at, and the trial whose
// rule holds right now; for every other trial that is itself.
export function trialStage(game, challenge) {
  return challenge.stages && game.challenge === challenge.id ? Math.min(challenge.stages.length - 1, (game.trial && game.trial.stage) || 0) : 0;
}

export function facing(game, challenge) {
  return challenge && challenge.stages ? challengeById(challenge.stages[trialStage(game, challenge)]) : challenge;
}

// The attempt a handicap is at: the trial's own, or what the great one that
// borrows it begins with.
export function attemptAt(game, id) {
  const ch = activeChallenge(game);
  return ch && ch.stages ? challengeLevel(game, ch.id) + trialFigures(ch.id).from : challengeLevel(game, id);
}

export function playableChallenges(game) {
  return CHALLENGES.filter(ch => challengeAvailable(game, ch));
}

export function speciesTrialActive(game) {
  const ch = activeChallenge(game);
  return ch && ch.kind === "species" ? ch : null;
}

// What a species trial does to the active it is about: the same shape every
// other debuff uses, so the ramp and the mastery race work identically. A
// species whose trial is not running is untouched, which is what lets the
// consuming sites read this unconditionally.
export function speciesTrialScale(game, speciesId) {
  const ch = speciesTrialActive(game);
  if (!ch || ch.species !== speciesId) return 1;
  return trialScaleAt(ch.id, challengeLevel(game, ch.id));
}

// Cleared levels are the line's own: a new ant climbs the ladders again, and so
// does a line that has entered a great trial. What they taught is not (masteryOf
// reads the record, bestTrialLevel), and a level in the record can be played by
// itself in a few seconds (autotrial.js). A great trial stays cleared.
export function challengeLevel(game, id, speciesId) {
  const great = CHALLENGE_INDEX[id] && CHALLENGE_INDEX[id].group === "great";
  if (great && !speciesId) return bestTrialLevel(game, id);
  const mine = (game.challenges && game.challenges[speciesId || currentSpecies(game)]) || {};
  return mine[id] || 0;
}

// how many levels the line has cleared now, which is what the food bonus is paid on
export function challengeLevelsTotal(game) {
  const mine = (game.challenges && game.challenges[currentSpecies(game)]) || {};
  let total = 0;
  for (const id in mine) if (CHALLENGE_INDEX[id] && CHALLENGE_INDEX[id].group !== "great") total += mine[id] || 0;
  return total;
}

// how far anyone has come through the great trial of the big tier
export const greatLevel = game => bestTrialLevel(game, "great4");

// Levels this line has still to climb again: cleared before, by whomever.
export function levelsToRepeat(game, challenge) {
  return Math.max(0, Math.min(bestTrialLevel(game, challenge.id), openTrialLevels(game, challenge)) - challengeLevel(game, challenge.id));
}

// the debuff for the level currently being attempted -- level 1 is the first
// attempt, so a colony with no completions faces CHALLENGE_BASE_DEBUFF
export function challengeDebuffAt(level) {
  const clamped = Math.min(level, CHALLENGE_MAX_LEVEL - 1);
  return CHALLENGE_BASE_DEBUFF * Math.pow(CHALLENGE_LEVEL_SCALE, clamped);
}

export function challengeMastered(game, id) {
  return challengeLevel(game, id) >= challengeTop(challengeById(id));
}

// Teiton's other idea for a level cleared before: more food in it for every level
// the record stands above it. 1 is off, and the auto trial's minutes do the work
// (autotrial.js AUTO). Measured against each other in TRIALS.md.
export const REPLAY = { food: 1 };
function replayFood(game) {
  const now = activeChallenge(game);
  return now && REPLAY.food !== 1 ? Math.pow(REPLAY.food, Math.max(0, bestTrialLevel(game, now.id) - challengeLevel(game, now.id))) : 1;
}

// Only a food trial cuts food. Every other kind changes the shape of the run
// instead, and reads its own numbers below.
export function challengeDebuff(game) {
  return replayFood(game) * trialDebuff(game);
}
function trialDebuff(game) {
  if (challengeKind(game) !== "food") return 1;
  return challengeDebuffAt(attemptAt(game, "drought"));
}

export function challengeKind(game) {
  const challenge = facing(game, activeChallenge(game));
  return challenge ? challenge.kind || "food" : null;
}

export function siegeActive(game) {
  return challengeKind(game) === "siege";
}

export function barrenActive(game) {
  return challengeKind(game) === "barren";
}

export function sealedActive(game) {
  return challengeKind(game) === "sealed";
}

export function sterileActive(game) {
  return challengeKind(game) === "sterile";
}

export function callowActive(game) {
  return challengeKind(game) === "callow";
}

export function blightActive(game) {
  return challengeKind(game) === "blight";
}

export function dulosisTrial(game) {
  return challengeKind(game) === "dulosis";
}

// A won raid brings brood home, and under this trial that is the ONLY way the
// colony grows. Shrinks with each attempt.
export function dulosisCapture(game) {
  if (!dulosisTrial(game)) return 0;
  const level = Math.min(attemptAt(game, "dulosis"), CHALLENGE_MAX_LEVEL - 1);
  return DULOSIS_CAPTURE * Math.pow(DULOSIS_SCALE, level);
}

export function repleteActive(game) {
  return challengeKind(game) === "repletes";
}

// ------------------------------------------------------------------ the Blight
//
// The infection grows ON the infected, so it compounds, and it grows faster the
// larger a share of the colony it already holds. That shape is what makes
// exiling worth doing early and hopeless late.
// `game.trial.sick` is the infected SHARE. It climbs along a logistic curve, so
// it is slow while few are sick, fastest at half and exact at any tick length.
export function trialState(game) {
  if (!game.trial || typeof game.trial !== "object") game.trial = {};
  return game.trial;
}

export function trialMet(game) {
  return !!(game.challenge && game.trial && game.trial.met);
}

export function blightShare(game) {
  if (!blightActive(game)) return 0;
  return Math.max(0, Math.min(1, (game.trial && game.trial.sick) || 0));
}

export function blightCount(game, pop) {
  return Math.round(blightShare(game) * Math.max(0, pop || 0));
}

export function blightRateAt(level) {
  return BLIGHT_RATE * Math.pow(BLIGHT_SCALE, Math.min(level, CHALLENGE_MAX_LEVEL - 1));
}

export function blightTick(game, pop, dt) {
  if (!blightActive(game)) return;
  const t = trialState(game);
  if (pop < BLIGHT_JUDGED_FROM) { t.sick = 0; return; }
  const share = Math.min(0.9999, Math.max(BLIGHT_SEED, t.sick || 0));
  const odds = share / (1 - share) * Math.exp(blightRateAt(attemptAt(game, "blight")) * dt);
  t.sick = odds / (1 + odds);
}

// seconds until the colony falls if nothing is done
export function blightLeft(game) {
  const share = Math.max(BLIGHT_SEED, blightShare(game));
  const odds = s => s / (1 - s);
  return Math.max(0, Math.log(odds(BLIGHT_CEILING) / odds(share)) /
    blightRateAt(attemptAt(game, "blight")));
}

// `out` ants were carried out of `pop`, the sick ones first
export function blightCure(game, pop, out) {
  if (!blightActive(game) || !(pop > out)) return;
  const t = trialState(game);
  if (!(t.sick > 0)) return;
  t.sick = Math.max(BLIGHT_SEED, (t.sick * pop - out) / (pop - out));
}

// an infected ant gathers nothing, so the colony produces what is left of it
export function blightThrottle(game) {
  return 1 - blightShare(game);
}

// The two trials that live by raiding are found more often.
export function trialRaidInterval(game) {
  return dulosisTrial(game) || speciesTrialScale(game, "polyergus") < 1 ? RAIDER_INTERVAL : 1;
}

// The Halted Column stands where everything can find it: how much stronger what
// comes for it is than what would come for a column on the move.
export function trialThreat(game) {
  const ch = speciesTrialActive(game);
  return ch && ch.id === "sp_eciton" && ch.species === currentSpecies(game)
    ? haltedThreatAt(challengeLevel(game, ch.id)) : 1;
}

// The Single Queen: no royal chamber, no polygyne room, and she lays at `scale`.
export function singleQueen(game) {
  const ch = speciesTrialActive(game);
  return !!ch && ch.id === "sp_solenopsis" && ch.species === currentSpecies(game);
}

// Aposymbiotic: how fast a larva develops with no protein in her. 1 everywhere else.
export function unfedLarvaSpeed(game) {
  return speciesTrialScale(game, "camponotus");
}

// What the repletes can hold per ant, shrinking with each attempt.
export function repletePerAnt(game) {
  if (!repleteActive(game)) return 0;
  const t = trialState(game);
  return t.jar || (t.jar = repleteHolds(game, attemptAt(game, "repletes")));
}
export function repleteHolds(game, level) {
  return Math.round(REPLETE_PER_ANT * Math.pow(REPLETE_SCALE, Math.min(level, CHALLENGE_MAX_LEVEL - 1)) *
    Math.pow(lineStrength(game, "repletes", level), REPLETE_LEARNS));
}

// ---------------------------------------------------------------- the masteries
//
// Each gives back exactly what its trial took. None of them multiplies all food.
export function masteryLosses(game) {
  // a SHRINKING multiplier: 0.72 per level cleared, floored so it can never
  // make a loss into a gain
  return Math.max(0.05, masteryOf(game, "losses"));
}

export function masteryCapture(game) {
  return masteryOf(game, "capture");
}

export function masteryOffline(game) {
  return masteryOf(game, "offline");
}

// How much faster the generation fades for being crowded. Every founder shortens
// the half-life of every other one, and each attempt makes the crowding worse.
export function callowCrowding(game, founders) {
  if (!callowActive(game)) return 1;
  const level = Math.min(attemptAt(game, "callow"), CHALLENGE_MAX_LEVEL - 1);
  const weight = CALLOW_CROWDING * Math.pow(CALLOW_SCALE, level);
  return 1 + Math.max(0, founders) * weight;
}

export function masteryNanitic(game) {
  return masteryOf(game, "nanitic");
}

// The founders stop dying of old age once the Nanitic Line has been cleared
// even once. Inside the trial nothing dies anyway -- the whole colony shares one
// decay clock, so a lifespan would end every ant at the same instant.
export function naniticsImmortal(game) {
  for (const challenge of CHALLENGES) {
    if (!challenge.mastery || !challenge.mastery.lifespan) continue;
    if (bestTrialLevel(game, challenge.id) > 0) return true;
  }
  return false;
}

// how much slower the brood runs on this attempt
export function barrenHatchScale(game) {
  if (!barrenActive(game)) return 1;
  return Math.pow(BARREN_SCALE, Math.min(attemptAt(game, "barren"), CHALLENGE_MAX_LEVEL - 1));
}

// how much of the base nest is left on this attempt
export function sealedCapScale(game) {
  if (!sealedActive(game)) return 1;
  return Math.pow(SEALED_SCALE, Math.min(attemptAt(game, "sealed"), CHALLENGE_MAX_LEVEL - 1));
}

// how many bought adaptation levels the colony may hold at once
export function sterileAllowance(game) {
  if (!sterileActive(game)) return Infinity;
  const level = Math.min(attemptAt(game, "sterile"), STERILE_ALLOWANCE.length - 1);
  return STERILE_ALLOWANCE[level];
}

export function masteryBrood(game) {
  return masteryOf(game, "brood");
}

export function masteryCap(game) {
  return masteryOf(game, "cap");
}

// Sterile gives back the strength of what you buy, not a resource. The
// multiplier lifts every additive adaptation effect; the level count raises how
// far every line can be pushed.
export function masteryUpgradeStrength(game) {
  return masteryOf(game, "upgrades");
}

export function masteryUpgradeLevels(game) {
  let total = 0;
  for (const challenge of CHALLENGES) {
    if (!challenge.mastery || !challenge.mastery.levels) continue;
    total += challenge.mastery.levels * bestTrialLevel(game, challenge.id);
  }
  return total;
}

// how much harder this attempt's attackers are than the first
// one source for how much harder an attempt's attackers are, so the cards, the
// hover and the raid itself cannot drift apart
export function siegeThreatScaleAt(level) {
  return Math.pow(SIEGE_LEVEL_SCALE, Math.min(level, CHALLENGE_MAX_LEVEL - 1));
}

export function siegeThreatScale(game) {
  if (!siegeActive(game)) return 1;
  return siegeThreatScaleAt(attemptAt(game, "siege")) * foesLearned(game, "siege") * (LINE_FOES.siege[currentSpecies(game)] || 1);
}

// What the trials themselves pay: a small buff for every level cleared
// anywhere, applied inside a trial as well as outside. It has to apply inside
// or there is no race -- each level would be strictly harder with nothing to
// meet it, and the ladder would stall at two.
export function challengeReward(game) {
  return Math.pow(CHALLENGE_REWARD_STEP, challengeLevelsTotal(game));
}

// The deepest level ever reached in one particular trial. Read from a lifetime
// stat as well as the colony, because cleared levels live on the colony and a
// deeper reset would otherwise take an achievement back.
// A mastery, once earned, is held for good and by every line. Clearing a trial
// unlocks its bonus and does nothing else — so a matriline that becomes a new
// species keeps the x32 food it already had rather than dropping to x1, which is
// what reading this per species did, and it made every reset a cliff.
//
// The deepest level ANY line has reached, so it is a high-water mark across the
// whole game and no reset of any kind can walk it back. The per-species record
// still exists and still matters: it is what a species is finished on and why
// the ladders are worth replaying. It just does not gate the bonus.
// `bestTrialLevel` walks every line's record and `masteryOf` calls it once per
// trial, so the six species masteries -- which sit on hot paths like
// `speciesCapMult` and `nomadCap` -- turned one tick from 0.077ms into 0.242ms,
// a 3.1x regression measured the moment they were wired.
//
// Invalidation is EXPLICIT, the same rule the brood tally follows: a cleared
// level is the only thing that can move any of these, and inferring it from the
// shape of `game.challenges` would mean walking the thing being cached.
// A cache was tried here and taken out again. Memoising these on an explicit
// `touchTrials()` made a tick about 10% faster and made every mastery read
// STALE for any code that writes `game.challenges` or `stats.bestTrial`
// directly -- which the trial harness does, and which is a silent wrong number
// rather than a crash. The brood tally can be cached because six functions own
// every write to the brood; trial records have no such choke point. Ten percent
// of a tick that is already 1.5% of a frame is not worth a class of silent bug.
export function touchTrials() {}

export function bestTrialLevel(game, id) {
  let top = 0;
  const best = (game.stats && game.stats.bestTrial) || {};
  for (const line in best) {
    const held = best[line];
    if (held && (held[id] || 0) > top) top = held[id];
  }
  const cleared = game.challenges || {};
  for (const line in cleared) {
    const held = cleared[line];
    if (held && (held[id] || 0) > top) top = held[id];
  }
  return top;
}

// What ONE line has done with this trial by hand, which is what finishing a
// species counts and what the per-species records are for. A level played by
// itself (autotrial.js) is not in it, until a deeper one is cleared by hand.
export function speciesTrialLevel(game, id, speciesId) {
  const key = speciesId || currentSpecies(game);
  const best = (game.stats && game.stats.bestTrial && game.stats.bestTrial[key]) || {};
  return best[id] || 0;
}

// The achievement half, paid per trial on that trial's deepest level. Each one
// gives back the thing it took: the Drought starves the colony and pays in
// food, and the trials still to come pay in cap, brood, soldiers and the rest.
export function masteryOf(game, type) {
  let total = 1;
  for (const challenge of CHALLENGES) {
    if (!challenge.mastery || challenge.mastery.type !== type) continue;
    total *= Math.pow(challenge.mastery.step, bestTrialLevel(game, challenge.id));
  }
  return total;
}

// What a trial by ant taught, for the sum it pays into (boosts.js asks).
const BOOST_BY = {};
for (const challenge of ANT_TRIALS) BOOST_BY[challenge.mastery.type] = challenge;
export function trialBoost(game, pays) {
  const by = BOOST_BY[pays];
  return by ? Math.pow(by.mastery.step, bestTrialLevel(game, by.id)) : 1;
}

export function masteryGarden(game) { return masteryOf(game, "garden"); }
export function masteryQueens(game) { return masteryOf(game, "queens"); }
export function masterySymbiont(game) { return masteryOf(game, "symbiont"); }
export function masteryColumn(game) { return masteryOf(game, "column"); }
export function masteryCrop(game) { return masteryOf(game, "crop"); }
export function masterySabre(game) { return masteryOf(game, "sabre"); }

export function masteryFood(game) {
  return masteryOf(game, "food");
}

export function masterySoldier(game) {
  return masteryOf(game, "soldier");
}

export function trialsWithMastery() {
  return CHALLENGES.filter(challenge => !!challenge.mastery);
}

// the lifetime count, which is what an achievement track has to read -- cleared
// levels live on the colony and a deeper reset would otherwise take a tier back
export function trialLevelsEver(game) {
  const stat = (game.stats && game.stats.challengeLevels) || 0;
  return Math.max(stat, challengeLevelsTotal(game));
}

// What this trial counts, read from the colony. The caller passes the live
// figures because this file cannot import ants.js -- ants.js imports it.
export function challengeProgress(game, values) {
  const challenge = activeChallenge(game);
  if (!challenge) return 0;
  const kind = challengeTarget(challenge, game).kind;
  if (kind === "raids") return game.raidsWon || 0;
  if (kind === "held") return atTheDoor(game).won;
  if (kind === "waves") return trialState(game).waves || 0;
  if (kind === "hunted") return Math.floor(((game.stats && game.stats.proteinEarned) || 0) - (trialState(game).from || 0));
  if (kind === "regions") return regionsNow(game);
  if (kind === "chains") return (values && values.chains) || 0;
  if (kind === "foodRate") return (values && values.foodRate) || 0;
  if (kind === "runFood") return (values && values.runFood) || 0;
  // what the ants can hold and no more: the food of a fight won lies there for a
  // moment, and used to clear the trial by itself
  if (kind === "banked") return values && values.holds > 0 ? Math.min(values.holds, game.food || 0) : game.food || 0;
  const pop = (values && values.population) || 0;
  return kind === "healthy" ? Math.floor(pop * (1 - blightShare(game))) : pop;
}

// Once a tick, for the nest the player is in. True on the tick the goal is met.
export function trialTick(game, values, dt) {
  if (!activeChallenge(game)) return false;
  blightTick(game, values.population, dt);
  const t = trialState(game);
  if (t.watch > 0) t.watch *= Math.pow(0.5, dt / trialFigures("k_watch").half);
  if (kindOn(game, "trail")) t.scent = Math.min(1, (t.scent || 0) + dt * (game.rallyTime > 0 ? 2 : 1) / at(trialFigures("k_trail").warm, attemptAt(game, "k_trail")));
  if (trialMet(game) || !reached(game, values)) return false;
  const ch = activeChallenge(game);
  if (testsLeft(game, ch)) {
    t.stage = trialStage(game, ch) + 1;
    t.won = t.lost = 0;
    return "stage";
  }
  t.met = true;
  return true;
}

export function challengeTargetMet(game, values) {
  return trialMet(game) || !testsLeft(game, activeChallenge(game)) && reached(game, values);
}

// what is asked for right now, which in a great trial may be one of three
function reached(game, values) {
  const challenge = activeChallenge(game);
  return !!challenge && !challengeFailed(game) && challengeProgress(game, values) >= challengeTargetAmount(game, challenge);
}
function testsLeft(game, ch) { return !!(ch && ch.stages) && trialStage(game, ch) < ch.stages.length - 1; }

// ------------------------------------------------------- the trials by ant
//
// One rule each. Every question is asked from where the thing it changes is
// worked out, and answers with "nothing" unless that trial is the one running.

const figure = (game, id, key) => at(trialFigures(id)[key], attemptAt(game, id));
export function kindOn(game, kind) {
  const ch = activeChallenge(game);
  return !!ch && ch.kind === kind;
}

// What the trial makes of an attacker, beside its own rule. Every creature on the
// map is measured by it too.
export function kindThreat(game) {
  const ch = activeChallenge(game);
  if (!ch || !trialFigures(ch.id).foes) return 1;
  const pack = ch.kind === "pack" ? Math.pow(trialFigures(ch.id).step, packAt(game)) : 1;
  const by = figure(game, ch.id, "foes") * foesLearned(game, ch.id) * pack;
  return ch.kind === "species" ? Math.max(1, by) : by;   // never weaker than outside the trial
}

// Attacks on the nest, counted since the trial began. A save from the middle of a
// siege has only what the colony has won and lost in all.
export function atTheDoor(game) {
  const t = trialState(game);
  if (t.won === undefined) { t.won = game.raidsWon || 0; t.lost = game.raidsLost || 0; }
  return t;
}

// An attack on the nest has been fought (raids.js).
export function doorFought(game, won, fight) {
  const ch = activeChallenge(game);
  if (!ch) return;
  const t = atTheDoor(game);
  if (won) t.won++; else t.lost++;
  if (fight) t.last = Object.assign({ won }, fight);
  // the second of the three tests begins its count again and does not end
  if (ch.stages && !won) t.won = t.lost = 0;
  if (ch.kind === "trail" && !won) t.scent = 0;
  if (ch.kind === "pack") {
    t.hits = (t.hits || 0) + 1;
    if (!won) t.broken = true;
    if (packAt(game) === 0) { if (!t.broken) t.waves = (t.waves || 0) + 1; t.broken = false; }
  }
}

// All at Once: how far into a pack the nest is, 0 in the quiet before one
export function packSize(game) { return figure(game, "k_pack", "pack"); }
export function packAt(game) { return (trialState(game).hits || 0) % packSize(game); }

// seconds to the next attack where a trial has a clock of its own, otherwise 0
export function trialClock(game) {
  if (kindOn(game, "pack")) return packAt(game) ? 2 : trialFigures("k_pack").quiet;
  if (kindOn(game, "watch")) return trialFigures("k_watch").every;
  return 0;
}

// from how many ants on these trials are found and can raise a soldier
export function trialFrom(game) {
  const ch = activeChallenge(game);
  return (ch && trialFigures(ch.id).from) || 0;
}

// Every Ant Counts, and Room to Grow: what the nest holds, or 0 for the usual
export function trialRoom(game) {
  if (kindOn(game, "lone")) return figure(game, "k_lone", "room");
  if (kindOn(game, "root")) return trialFigures("k_root").base + figure(game, "k_root", "each") * regionsNow(game);
  return 0;
}
export function eachFights(game) { return kindOn(game, "lone") ? trialFigures("k_lone").fight : 1; }
export function sentByHand(game) { return kindOn(game, "lone"); }

export function regionsNow(game) {
  const cells = game.hunt && game.hunt.cells;
  let n = 0;
  if (cells) for (const c of cells) if (c.held && !c.monster) n++;
  return n;
}

// One Road: what it makes of a forager's load
export function roadCarries(game) {
  if (!kindOn(game, "trail")) return 1;
  const f = trialFigures("k_trail"), n = game.ants.forager || 0;
  return Math.max(0.1, trialState(game).scent || 0) * Math.max(0.5, Math.min(f.most, n / f.crowd));
}

// What is left of every other source of food where a trial lives on one of them.
// null where no trial does.
export function otherFood(game) {
  return kindOn(game, "trail") ? 0 : kindOn(game, "herd") ? figure(game, "k_herd", "other") : null;
}

// Four Skies
export const SKIES = [
  { id: "fire", name: "Fire", does: "little comes in from outside" },
  { id: "water", name: "Water", does: "the mine is under water" },
  { id: "wind", name: "Wind", does: "the brood is cold and hardly develops" },
  { id: "stone", name: "Stone", does: "the queen hardly lays" }
];
export function skyNow(game) {
  const f = trialFigures("k_skies"), t = (game.runTime || 0) - f.calm;
  if (t < 0) return { sky: null, next: SKIES[0], left: -t };
  const i = Math.floor(t / f.lasts);
  return { sky: SKIES[i % 4], next: SKIES[(i + 1) % 4], left: f.lasts - t % f.lasts };
}
export function underSky(game, id) {
  if (!kindOn(game, "skies")) return 1;
  const now = skyNow(game).sky;
  return now && now.id === id ? figure(game, "k_skies", "left") : 1;
}

// One of Each
export function chainKinds(game) { return CHAIN.slice(0, figure(game, "k_chain", "kinds")); }

// The Watch Outside: what stands at the door, counted in soldiers, or null where
// the nest fights for itself
export function watchOutside(game) {
  return kindOn(game, "watch") ? (trialState(game).watch || 0) * trialFigures("k_watch").worth : null;
}
