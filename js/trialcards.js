import { carryOutSick, challengeCount, challengeMet, game, raidCountdown, sendWatch, sickAnts, watchSize } from "./game.js";
import {
  BARREN_SCALE, BLIGHT_CEILING, CALLOW_CROWDING, CALLOW_SCALE, CHALLENGE_MAX_LEVEL, CHALLENGE_REWARD_STEP,
  DULOSIS_CAPTURE, DULOSIS_SCALE, SIEGE_INTERVAL, SIEGE_UNLOCK,
  STERILE_ALLOWANCE, TRIAL_GIVES_UP, TRIAL_KEEPS, activeChallenge, bestTrialLevel, blightLeft, blightRateAt,
  blightShare, callowCrowding, challengeAvailable, challengeDebuffAt, challengeFailKind, challengeFailed,
  challengeById, challengeLevel, challengeLevelsTotal, challengeMastered, challengeReward, challengeTargetAmount, challengeTop,
  chainKinds, facing, goalRaisedBy, kindOn, levelsToRepeat, masteryCrop, masteryFood, masteryGarden, masterySabre, openTrialLevels,
  levelsLeft, packAt, packSize, repleteHolds, siegeThreatScaleAt, skyNow, targetKind, trialRoom, trialStage, trialState } from "./challenges.js";
import { CASTES, foodCap, levelsOwned, linesWithMastery, population, populationCap } from "./ants.js";
import { attackerPower, homeDefence, monsterById, raidsUnlocked } from "./raids.js";
import { marchShare, marchesOut } from "./hunt.js";
import { AUTO, autoMinutes, autoOpen } from "./autotrial.js";
import { CHAIN, at, haltedThreatAt, trialFigures, trialScaleAt } from "./trials.js";
import { layRate } from "./dig.js";
import { keeperOf } from "./keepers.js";
import { nomadCap } from "./matriline.js";
import { currentSpecies, speciesById } from "./species.js";
import { lifeFor } from "./lives.js";
import { theAnt } from "./words.js";
import { fmt, fmtTime, setText } from "./panels.js";

// What the trials say: the rule of each with this attempt's own figures, what
// decides it, what clearing pays, and the strip over every tab while one runs.
// Every number is read from where the rule reads it, so a card cannot promise
// a handicap that is not there.

const pct = value => fmt(value * 100) + "%";
const top = level => Math.min(level, CHALLENGE_MAX_LEVEL - 1);

function listNames(names) {
  if (names.length <= 1) return names[0] || "";
  return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

// How many ants a sealed nest holds on this attempt: the colony as it would be
// founded, with no excavators, no ground held and nothing dug.
function sealedRoom() {
  if (game.challenge === "sealed") return populationCap(game);
  const ants = {};
  for (const id in game.ants) ants[id] = 0;
  return populationCap(Object.assign({}, game, { challenge: "sealed", ants, hunt: null, dig: null, traits: [], seat: null }));
}

const RULES = {
  drought: L => {
    const learned = challengeReward(game) * masteryFood(game);
    return "All food × " + pct(challengeDebuffAt(L)) + " on this attempt." + (learned > 1
      ? " With what the trials have taught the line that comes to × " + pct(challengeDebuffAt(L) * learned) + "." : "");
  },
  blight: L => "A sickness spreads. A sick ant gathers nothing and does not count, and daughters raised by sick " +
    "nurses hatch sick. Left alone it takes " + pct(BLIGHT_CEILING) + " of the colony in about " +
    fmtTime(Math.log(BLIGHT_CEILING / (1 - BLIGHT_CEILING) * 49) / blightRateAt(L)) +
    " on this attempt.",
  dulosis: L => "The queen lays nothing but soldiers. Every worker is taken in a raid you win: up to " +
    pct(DULOSIS_CAPTURE * Math.pow(DULOSIS_SCALE, top(L))) + " of the colony each time, and never more than the " +
    "nest has room for. Attacks come more often than usual.",
  repletes: L => "There is no granary. Each living ant holds " + fmt(repleteHolds(game, L)) +
    " food on this attempt, and whatever is gathered beyond that is lost.",
  sealed: () => "Nothing can be dug. The nest holds " + fmt(sealedRoom()) + " ants on this attempt and will not widen.",
  barren: L => {
    const speed = Math.pow(BARREN_SCALE, top(L));
    return "Nurses hurry no egg at all" +
      (speed < 1 ? ", and every egg develops at × " + pct(speed) + " speed on this attempt." : ".");
  },
  siege: L => "Attacks from " + fmt(SIEGE_UNLOCK) + " ants on, one every " + SIEGE_INTERVAL + " seconds, at ×" +
    fmt(siegeThreatScaleAt(L)) + " strength on this attempt and more for a line that has learned to fight. The nest cannot go to ground.",
  sterile: L => {
    const allowed = STERILE_ALLOWANCE[top(L)];
    return (allowed > 0 ? "The colony may hold only " + allowed + " bought adaptation levels on this attempt."
      : "No bought adaptation takes hold at all on this attempt.") +
      " Nest Memory does not run here, so every adaptation is yours to choose. Rooms do not count as levels.";
  },
  callow: L => "Every egg hatches as a founder, whatever you lay, and founders fade as the queen's reserves run out. " +
    "Each one makes all the others fade " + pct(CALLOW_CROWDING * Math.pow(CALLOW_SCALE, top(L))) +
    " faster and gather less on this attempt.",
  sp_atta: L => "The garden turns over " + pct(trialScaleAt("sp_atta", L) * masteryGarden(game)) +
    " of the leaves it should on this attempt. Leaves beyond that rot.",
  sp_solenopsis: L => "One queen lays for the whole nest" + (L > 0 ? ", at × " + pct(trialScaleAt("sp_solenopsis", L)) +
    " speed on this attempt" : "") + ". Royal chambers cannot be built and the extra room of a many-queened nest is gone.",
  sp_camponotus: L => "A larva that gets no protein develops at × " + pct(trialScaleAt("sp_camponotus", L)) +
    " speed on this attempt, and feeding one costs × " + fmt(1 / trialScaleAt("sp_camponotus", L)) + " the protein.",
  sp_eciton: L => "The column holds " + fmt(columnRoom(L)) + " ants on this attempt, and what comes for it is ×" +
    fmt(haltedThreatAt(L)) + " stronger, and more for a line that has learned to fight. A column cannot dig.",
  sp_myrmecocystus: L => "Each living ant holds " + pct(trialScaleAt("sp_myrmecocystus", L) * masteryCrop(game)) +
    " of the food she should on this attempt. Whatever is gathered beyond that is lost.",
  sp_polyergus: L => "On this attempt only " + pct(trialScaleAt("sp_polyergus", L)) + " of raids bring home the diggers " +
    "who make room for more, and the rest of the catch is " + pct(trialScaleAt("sp_polyergus", L) * masterySabre(game)) +
    " of the usual. Attacks come more often.",
  k_lone: L => "The nest holds " + fig("k_lone", "room", L) + " ants on this attempt, mutants aside, and each fights like " +
    trialFigures("k_lone").fight + ". Columns go out only when you send them: pick a region on the Combat tab.",
  k_pack: L => fmtTime(trialFigures("k_pack").quiet) + " of quiet, then " + fig("k_pack", "pack", L) + " attacks, 2 seconds apart, each " +
    pct(trialFigures("k_pack").step - 1) + " stronger than the one before. A pack counts only if none of them gets through.",
  k_trail: L => "Food comes from the foragers on one road and from nowhere else. The road is at its best after " +
    fmtTime(fig("k_trail", "warm", L)) + ", and " + fmt(trialFigures("k_trail").crowd * trialFigures("k_trail").most) + " foragers on it bring " +
    trialFigures("k_trail").most + " times as much each. An attack that gets in wipes it out.",
  k_herd: L => "The colony lives on aphids. Anything else it gathers counts " + pct(fig("k_herd", "other", L)) +
    " on this attempt, and a herd gives nothing without a soldier beside it.",
  k_skies: L => { const f = trialFigures("k_skies"), left = fig("k_skies", "left", L);
    return "After " + fmtTime(f.calm) + " four skies take turns, " + f.lasts + " seconds each. Each leaves " + (left ? pct(left) : "nothing") +
      " of one thing: fire of the food from outside, water of the mine, wind of the hatching speed, stone of the laying."; },
  k_root: L => "The bare nest holds " + trialFigures("k_root").base + " ants, and every region held gives room for " + fig("k_root", "each", L) +
    " more on this attempt. Nothing you build does.",
  k_chain: L => "Only whole chains count: one each of " + listNames(CHAIN.slice(0, fig("k_chain", "kinds", L)).map(id => CASTES[id].name.toLowerCase())) +
    ". All of them can be laid from " + trialFigures("k_chain").from + " ants on.",
  k_watch: () => { const f = trialFigures("k_watch");
    return "Nobody in the nest fights at the door. Send ants outside: each is worth " + f.worth + " soldiers there, never comes back in, and half of them are gone after " +
      fmtTime(f.half) + ". An attack every " + f.every + " seconds."; },
  great4: L => "One colony goes through " + listNames(challengeById("great4").stages.map(id => challengeById(id).name)) +
    ", in that order, each as on attempt " + (trialFigures("great4").from + L + 1) + ". An attack that gets in starts the count of the second again and does not end the trial."
};
const fig = (id, key, level) => at(trialFigures(id)[key], level);

function columnRoom(level) {
  if (game.challenge === "sp_eciton") return populationCap(game);
  return Math.floor(nomadCap(game) * trialScaleAt("sp_eciton", level));
}

// What the player can do about it. One line each, and never the goal again.
const DECIDES = {
  drought: "Rallies, and food spent on what pays it back soonest.",
  blight: "When you carry out the sick. Each time costs at least 2 ants in 100, and waiting costs more.",
  dulosis: "Win every raid, and keep room free: every worker comes from one, and none is taken whom the nest cannot hold.",
  repletes: "The goal is food standing in the nest, so stop laying and building once the ants can hold it.",
  sealed: "Who gets the places. Big foragers are rare and worth many places, so sending common ants away leaves room for more tries.",
  barren: "Brood rooms and hatching speed. Food is not what is short.",
  siege: "The share of soldiers, set in Settings under Automation. The usual 8% holds the first few attacks only.",
  sterile: "Which adaptations you hold. Nothing gives a level back.",
  callow: "When to stop laying. Past a point every new founder costs more than she brings, and automatic laying does not know it.",
  sp_atta: "Nurses widen the garden. More foragers only bring more leaves to rot.",
  sp_solenopsis: "What each egg becomes. There are never enough of them.",
  sp_camponotus: "Soldiers hunt protein, so the brood grows as fast as they can feed it.",
  sp_eciton: "The share of soldiers in a column that cannot grow.",
  sp_myrmecocystus: "The goal is food standing in the nest, so stop laying and building once the ants can hold it.",
  sp_polyergus: "Win every raid: the few diggers they bring make the only new room there is.",
  k_lone: "Who gets the few places, and which region each column goes for. Winning fights brings the protein.",
  k_pack: "An army that is whole when the pack comes. Nobody should be out with a column by then.",
  k_trail: "Foragers, and just enough soldiers that the road is never lost. A rally makes it twice as fast.",
  k_herd: "Herders for every place, a soldier for each of them, and buildings that give more places.",
  k_skies: "Having two kinds of food, and eggs laid before the stone comes.",
  k_root: "Soldiers first. Every region they take is room for more of them.",
  k_chain: "When to stop growing. Raise a crowd of foragers first, then set equal shares in Settings under Automation.",
  k_watch: "How many to send, and when. Too early and they have faded, too many and nobody is left to lay for.",
  great4: "The same colony has to grow on little food, hold the nest, and then hold its food."
};

export function trialRule(challenge, level) {
  const rule = RULES[challenge.id];
  return rule ? rule(level) : challenge.debuff;
}

export function trialDecides(challenge) {
  // nearly all of a pack are soldiers, and the next one is soon dearer than what they can hold
  const pack = challenge.id === "great4" && (lifeFor(currentSpecies(game)) || {}).g === "pack";
  return (DECIDES[challenge.id] || "") + (pack ? " A pack lays every kind for the last test, not only soldiers: what one more costs rises with her own kind." : "");
}

// The row of the list: a few words while it is closed, a line once it is open. The
// whole of it stays in trialDetail. A trial that has no entry here says the first
// sentence of its rule, so a new one shows up without being added.
const IN_SHORT = {
  drought: ["little food", L => "All food is cut to " + pct(challengeDebuffAt(L)) + "."],
  blight: ["a sickness spreads", () => "Sick ants gather nothing and do not count. At " + pct(BLIGHT_CEILING) + " sick the trial is lost."],
  dulosis: ["only soldiers hatch", () => "Nobody lays workers. You take them in every raid you win."],
  repletes: ["no granary", L => "Each ant holds " + fmt(repleteHolds(game, L)) + " food. The rest is lost."],
  sealed: ["no digging", () => "The nest holds " + fmt(sealedRoom()) + " ants and never gets wider."],
  barren: ["nurses are no help", L => "Nurses hurry no egg" + (L > 0 ? ", and every egg develops at × " + pct(Math.pow(BARREN_SCALE, top(L))) + " speed." : ".")],
  siege: ["one attack after another", () => "An attack every " + SIEGE_INTERVAL + " seconds. Lose one and the trial is over, also while you are away."],
  sterile: ["few adaptations", L => "Only " + (STERILE_ALLOWANCE[top(L)] || "no") + " adaptation levels in all."],
  callow: ["only founders hatch", () => "Whatever you lay hatches as a founder, and founders fade faster the more there are."],
  sp_atta: ["most leaves rot", L => "The garden uses " + pct(trialScaleAt("sp_atta", L) * masteryGarden(game)) + " of the leaves it should."],
  sp_solenopsis: ["one queen lays", L => "One queen lays for the whole nest" + (L > 0 ? ", at × " + pct(trialScaleAt("sp_solenopsis", L)) + " speed" : "") + ". No royal chambers."],
  sp_camponotus: ["no protein, slow brood", L => "A larva without protein develops at × " + pct(trialScaleAt("sp_camponotus", L)) + " speed."],
  sp_eciton: ["the column stands still", L => "The column holds " + fmt(columnRoom(L)) + " ants, and what attacks it is stronger. Lose one attack and the trial is over."],
  sp_myrmecocystus: ["the jars leak", L => "Each ant holds " + pct(trialScaleAt("sp_myrmecocystus", L) * masteryCrop(game)) + " of the food she should. The rest is lost."],
  sp_polyergus: ["hardly any diggers", L => "Only " + pct(trialScaleAt("sp_polyergus", L)) + " of raids bring home diggers, and only they make room."],
  k_lone: ["few ants, each a fighter", L => "The nest holds " + fig("k_lone", "room", L) + " ants, and each fights like " + trialFigures("k_lone").fight + ". You send every column yourself."],
  k_pack: ["attacks come in packs", L => fmtTime(trialFigures("k_pack").quiet) + " of quiet, then " + fig("k_pack", "pack", L) + " attacks in a row. All of them have to be beaten."],
  k_trail: ["food from one road", () => "Food comes from one road only. A lost attack wipes the road out."],
  k_herd: ["a life on aphids", L => "Food that is not from aphids counts " + pct(fig("k_herd", "other", L)) + ". Every herd needs a soldier."],
  k_skies: ["four skies take turns", () => "Every " + trialFigures("k_skies").lasts + " seconds the next sky takes one thing away: food, the mine, hatching or laying."],
  k_root: ["room from regions only", L => "Room for " + trialFigures("k_root").base + " ants, and " + fig("k_root", "each", L) + " more for every region you hold."],
  k_chain: ["whole chains count", L => "A chain is one each of " + listNames(CHAIN.slice(0, fig("k_chain", "kinds", L)).map(id => CASTES[id].name.toLowerCase())) + "."],
  k_watch: ["the fight is outside", () => "Nobody in the nest fights. Ants you send outside do, and half of them are gone after " + fmtTime(trialFigures("k_watch").half) + "."],
  great4: ["three trials in a row", () => listNames(challengeById("great4").stages.map(id => challengeById(id).name)) + ", one after the other with the same colony."]
};
const firstOf = text => text.split(/(?<=\.) /)[0];

export function trialGist(challenge) {
  return IN_SHORT[challenge.id] ? IN_SHORT[challenge.id][0] : firstOf(challenge.debuff).replace(/\.$/, "").toLowerCase();
}

export function trialShort(challenge, level) {
  return IN_SHORT[challenge.id] ? IN_SHORT[challenge.id][1](level) : firstOf(trialRule(challenge, level));
}

export function trialGoalShort(challenge) {
  if (challenge.stages && game.challenge !== challenge.id) return "pass all " + challenge.stages.length;
  const kind = targetKind(challenge, game);
  return fmt(challengeTargetAmount(game, challenge)) + " " + (kind.short || kind.noun);
}

// what the next level pays, and the automation that the first one keeps
export function trialPaysShort(challenge) {
  const level = challengeLevel(game, challenge.id), held = bestTrialLevel(game, challenge.id);
  if (challenge.gives) {
    const gives = challenge.gives[Math.min(level, challenge.gives.length - 1)];
    return held > level ? "Level " + (level + 1) + " is yours already: " + gives.charAt(0).toLowerCase() + gives.slice(1) + "."
      : "Level " + (level + 1) + " pays: " + gives.charAt(0).toLowerCase() + gives.slice(1) + ".";
  }
  const m = challenge.mastery, k = keeperOf(challenge.id);
  return "Pays " + (PAYS[m.type] ? PAYS[m.type](m.step) : m.desc) + ", for good." +
    (held > level ? " You hold " + held + (held === 1 ? " level" : " levels") + " of it, so it grows again from level " + (held + 1) + "."
      : k && !held ? " Also keeps " + k.name + " running through every reset." : "");
}

export function trialRaisedShort(challenge) {
  const up = goalRaisedBy(game, challenge);
  return !up || up.again ? "" : "The goal is × " + fmt(up.by) + " for what your line has learned.";
}

// what one level of each mastery is worth, in words a player can use
// 1.15 - 1 is a hair under 0.15, and a figure is cut and not rounded
const share = n => pct(Math.round(n * 1e6) / 1e6);
const PAYS = {
  food: s => "× " + s + " food",
  losses: s => share(1 - s) + " fewer ants lost to anything",
  capture: s => "× " + s + " workers taken in a raid, for lines that take them",
  offline: s => "× " + s + " time away that still counts",
  cap: s => "× " + s + " room in the nest",
  brood: s => "× " + s + " brood slots",
  soldier: s => "× " + s + " soldier strength",
  upgrades: s => "every adaptation one level deeper and × " + s + " as strong",
  garden: s => "× " + s + " garden, for " + theAnt("atta"),
  queens: s => "× " + s + " of the many-queened nest's extra room, for " + theAnt("solenopsis"),
  symbiont: s => share(1 - s) + " less protein to feed the brood",
  column: s => "× " + s + " ants in the column, for " + theAnt("eciton"),
  crop: s => "× " + s + " food held by each ant, for " + theAnt("myrmecocystus"),
  sabre: s => "× " + s + " workers taken in a raid, for lines that take them",
  field: s => "columns fight " + share(s - 1) + " harder",
  rally: s => "a rally brings " + share(s - 1) + " more",
  march: s => "columns walk " + share(s - 1) + " faster",
  aphid: s => share(s - 1) + " more honeydew",
  mine: s => share(s - 1) + " more from the mine",
  gallery: s => "galleries hold " + share(s - 1) + " more",
  build: s => "buildings cost " + share(1 - 1 / s) + " less",
  gate: s => "the nest defends itself " + share(s - 1) + " harder",
  nanitic: s => "founders × " + s + " better, and from the first level they never die of old age"
};

// the automation this trial's first level keeps (keepers.js)
function keeps(challenge, held) {
  const k = keeperOf(challenge.id);
  if (!k) return "";
  return held > 0 ? " It keeps " + k.name + " running through every reset."
    : " The first level also keeps " + k.name + " running through every reset, a new matriline and a crossing included.";
}

// `full` adds what holds for every trial, which the page says once above the cards.
export function trialPays(challenge, full) {
  if (challenge.gives) {
    const done = bestTrialLevel(game, challenge.id);
    return "Pays, for good and for every line: " + challenge.gives.map((text, i) => "level " + (i + 1) + (i < done ? " (yours)" : "") + ", " +
      text.charAt(0).toLowerCase() + text.slice(1)).join("; ") + ".";
  }
  const m = challenge.mastery;
  const words = PAYS[m.type] ? PAYS[m.type](m.step) : m.desc;
  const deeper = m.type === "upgrades" ? [] : linesWithMastery(m.type).map(l => l.name);
  const level = challengeLevel(game, challenge.id);
  const held = bestTrialLevel(game, challenge.id);
  return "Pays " + m.name + ": " + words + (deeper.length ? ", and " + listNames(deeper) + " one level deeper" : "") +
    "." + (full ? " Kept for good by every species." : "") + keeps(challenge, held) +
    (held > level ? " You hold " + held + (held === 1 ? " level" : " levels") +
      " of it already, so it grows again from attempt " + (held + 1) + "." : "") +
    (full ? " Each level also pays this line × " + CHALLENGE_REWARD_STEP + " food, until a great trial or a new kind of ant" +
      (speciesById(currentSpecies(game)) ? ", and by hand 2 points towards finishing " + theAnt(currentSpecies(game)) : "") + "." : "");
}

// What entering a great trial takes and what it leaves, in this line's own figures.
export function trialSetsBack(challenge) {
  if (challenge.group !== "great") return "";
  const levels = challengeLevelsTotal(game);
  return (levels ? "Entering sets back the " + levels + (levels === 1 ? " level" : " levels") + " this line has cleared in the other trials, and their × " +
      fmt(challengeReward(game)) + " food."
    : "Entering sets back every level a line has cleared in the other trials. This one has none now.") +
    " What they taught you, achievements and automations stay." +
    (autoOpen(game) ? " Known levels can play themselves again afterwards." : "");
}

// the nest against the next attack, and who is missing from it
function fightLine() {
  if (!raidsUnlocked(game)) return "";
  const out = marchesOut(game).length ? marchShare(game) : 0, home = homeDefence(game), foe = attackerPower(game);
  return "home " + fmt(home) + (out > 0 ? " (" + pct(Math.round(out * 100) / 100) + " of the army is out)" : "") + ", next attack " + fmt(foe) + " in " + fmtTime(Math.max(0, raidCountdown()));
}

// why it was lost, where one attack decided it
export function trialLost(challenge) {
  const last = trialState(game).last, kind = challengeFailKind(challenge);
  if (challenge.fail !== "raidLost" || !last || last.won) return kind.lost;
  return "Lost to the " + (last.m && monsterById(last.m) ? monsterById(last.m).name : "attacker") + ": " + fmt(last.home) + " at home against " + fmt(last.foe) +
    (last.out > 0 ? ", with " + pct(Math.round(last.out * 100) / 100) + " of the army out in columns" : "") + ". Give the trial up to try again.";
}

const FOUGHT = ["siege", "pack", "trail", "watch"];
// where this attempt stands, for the line at the top of the tab and the strip
export function trialRunning(challenge, level) {
  if (challenge.stages) {
    const now = facing(game, challenge), by = trialFigures(challenge.id).from + level;
    return "test " + (trialStage(game, challenge) + 1) + " of " + challenge.stages.length + ", " + now.name + ": " + trialRunning(now, by);
  }
  const line = standsAt(challenge, level);
  const fight = FOUGHT.includes(challenge.kind) || challenge.id === "sp_eciton" ? fightLine() : "";
  return [line, fight].filter(Boolean).join(" · ");
}

function standsAt(challenge, level) {
  const t = trialState(game);
  if (challenge.id === "k_lone") return fmt(Math.max(0, trialRoom(game) - population(game))) + " places free · " +
    (marchesOut(game).length ? "a column is out" : "no column is out");
  if (challenge.id === "k_pack") return packAt(game) ? "attack " + (packAt(game) + 1) + " of " + packSize(game) + (t.broken ? ", one got in" : "") : "quiet before the pack";
  if (challenge.id === "k_trail") return "the road is at " + pct(Math.round(100 * (t.scent || 0)) / 100);
  if (challenge.id === "k_herd") return fmt(game.ants.herder || 0) + " herders";
  if (challenge.id === "k_skies") {
    const now = skyNow(game);
    return (now.sky ? now.sky.name + ": " + now.sky.does + ", " : "a clear sky, ") + now.next.name.toLowerCase() + " in " + fmtTime(now.left);
  }
  if (challenge.id === "k_root") return "room for " + fmt(populationCap(game)) + " ants";
  if (challenge.id === "k_chain") return "fewest: " + fewest();
  if (challenge.id === "k_watch") return fmt(Math.floor(t.watch || 0)) + " outside";
  if (challenge.id === "drought") return "food at × " + pct(challengeDebuffAt(level));
  if (challenge.id === "blight") return pct(blightShare(game)) + " of the colony sick";
  if (challenge.id === "dulosis") return "only soldiers are laid";
  if (challenge.id === "siege") return "";
  if (challenge.id === "barren") return "the brood at × " + pct(Math.pow(BARREN_SCALE, top(level))) + " speed";
  if (challenge.id === "sealed") return "the nest sealed at " + fmt(populationCap(game)) + " ants";
  if (challenge.id === "sterile") {
    return levelsOwned(game) + " of " + STERILE_ALLOWANCE[top(level)] + " adaptation levels used";
  }
  if (challenge.id === "callow") return "founders fading " + fmt(callowCrowding(game, game.ants.nanitic)) + " times as fast for the crowd";
  if (challenge.id === "repletes" || challenge.id === "sp_myrmecocystus") return "room for " + fmt(foodCap(game)) + " food";
  if (challenge.id === "sp_atta") return "the garden at × " + pct(trialScaleAt(challenge.id, level) * masteryGarden(game));
  if (challenge.id === "sp_solenopsis") return "the queen lays " + fmt(layRate(game) * 60) + " eggs a minute";
  if (challenge.id === "sp_camponotus") return "unfed larvae at × " + pct(trialScaleAt(challenge.id, level)) + " speed";
  if (challenge.id === "sp_eciton") return "the column holds " + fmt(populationCap(game)) + " ants";
  if (challenge.id === "sp_polyergus") return fmt(Math.max(0, populationCap(game) - population(game))) + " places free for captured workers";
  return "";
}

function fewest() {
  const have = id => id === "soldier" ? game.ants.soldier + game.ants.major + game.ants.supermajor : game.ants[id] || 0;
  const id = chainKinds(game).reduce((a, b) => have(b) < have(a) ? b : a);
  return fmt(have(id)) + " " + CASTES[id].name.toLowerCase() + (have(id) === 1 ? "" : "s");
}

export function trialGoalText(challenge) {
  if (challenge.stages && game.challenge !== challenge.id) return "passing all three with the same colony";
  const kind = targetKind(challenge, game);
  return kind.gerund + " " + fmt(challengeTargetAmount(game, challenge)) + " " + kind.noun;
}

// "60K, × 32 for your 5 Drought levels": a player met a goal of 1.9M where the
// first attempt had asked for 60K and could not tell what it was made of
export function trialGoalRaised(challenge) {
  const up = goalRaisedBy(game, challenge);
  if (!up) return "";
  if (up.again) return "what it was when you first cleared it, or less";
  const why = up.parts.map(p => (up.parts.length > 1 ? "× " + fmt(p.by) + " for " : "for ") +
    (p.clears ? "the food of this line's " + p.held + " cleared " + (p.held === 1 ? "level" : "levels") : p.own ? "the " + p.held + (p.held === 1 ? " level" : " levels") + " an earlier line cleared here"
      : "your " + p.held + " " + p.challenge.name + (p.held === 1 ? " level" : " levels")));
  return fmt(up.base) + ", × " + fmt(up.by) + (up.parts.length > 1 ? ": " : " ") + listNames(why);
}

// everything a trial changes, stated as numbers, for the panel beside the card
export function trialDetail(challenge) {
  const level = challengeLevel(game, challenge.id);
  const running = activeChallenge(game);
  const mine = !!running && running.id === challenge.id;
  if (!challenge.open) return "Not playable yet.\n\n" + challenge.plan;
  if (challengeMastered(game, challenge.id)) {
    return "Mastered. All " + challengeTop(challenge) + " levels cleared.\n\n" + trialPays(challenge, true);
  }
  const lines = ["Attempt " + (level + 1) + " of " + challengeTop(challenge) + " — cleared " + level +
    (level === 1 ? " level so far." : " levels so far."), "", "WHILE IT RUNS", "  · " + trialRule(challenge, level)];
  if (challenge.group === "great" && !mine) lines.splice(1, 0, "", "WHAT ENTERING SETS BACK", "  · " + trialSetsBack(challenge));
  if (challenge.id === "siege") {
    lines.push("  · Soldiers can be laid from " + fmt(SIEGE_UNLOCK) + " ants too, or nothing could be raised in time.");
  }
  const failRule = challengeFailKind(challenge);
  if (failRule) lines.push("  · " + failRule.rule);
  TRIAL_GIVES_UP.forEach(line => lines.push("  · " + line));
  lines.push("", "WHAT DECIDES IT", "  · " + trialDecides(challenge));
  lines.push("", "WHAT COMES WITH YOU");
  TRIAL_KEEPS.forEach(line => lines.push("  · " + line));
  lines.push("", "TO CLEAR IT");
  const kind = targetKind(challenge, game);
  if (challenge.stages && !mine) challenge.stages.forEach((id, i) => {
    const asks = challengeTargetAmount(Object.assign({}, game, { challenges: levelsLeft(game), challenge: challenge.id, trial: { stage: i } }), challenge), k = targetKind(challengeById(id));
    lines.push("  · " + challengeById(id).name + ": " + k.verb.toLowerCase() + " " + fmt(asks) + " " + k.noun +
      (id === "repletes" ? ", or " + trialFigures(challenge.id).hold + " times what its ants can hold when this test begins" : "") + ".");
  });
  else lines.push("  · " + kind.verb + " " + fmt(challengeTargetAmount(game, challenge)) + " " + kind.noun + " " + kind.of +
    (mine ? " — you have " + fmt(challengeCount()) : "") + ". Once met it stays met until you claim it.");
  const raised = trialGoalRaised(challenge);
  lines.push("  · " + (raised ? "The goal is " + raised + "." : "A line that has learned more from the other trials is asked for more."));
  if (levelsToRepeat(game, challenge) > 0 && autoOpen(game)) lines.push("  · A level cleared before can also be played by itself: " +
    autoMinutes(game) + " minutes of it in about " + AUTO.seconds + " seconds.");
  lines.push("", "IF YOU CLEAR IT", "  · " + trialPays(challenge, true));
  if (challenge.group !== "great") lines.push("  · The trials bonus goes from × " + fmt(challengeReward(game)) + " to × " +
    fmt(challengeReward(game) * CHALLENGE_REWARD_STEP) + " food, for this line.");
  if (level + 1 >= challengeTop(challenge)) lines.push("  · That is the last level: the trial would be mastered.");
  return lines.join("\n");
}

// ------------------------------------------------------------------- the button
//
// Entering, giving up and claiming all end the colony that is standing, so each
// asks once more on the button itself, says what goes, and does not take the
// second half of a double click for an answer.
const ASK_FOR = 8000;
const ASK_AFTER = 700;

function standing() {
  const n = Math.floor(population(game));
  return n > 0 ? fmt(n) + (n === 1 ? " ant" : " ants") : "this nest";
}

export function trialButtonText(mine, met, asking, challenge) {
  if (mine && met) return asking ? "Claim it and leave " + standing() + " behind?" : "Claim the trial";
  if (mine) {
    const lost = challengeFailed(game);
    return asking ? "Really leave " + standing() + " behind?" : lost ? "Give it up" : "Abandon";
  }
  const levels = challenge && challenge.group === "great" ? challengeLevelsTotal(game) : 0;
  return asking ? "Leave " + standing() + (levels ? " and " + levels + " trial " + (levels === 1 ? "level" : "levels") : "") + " behind and begin?" : "Enter";
}

// the nest a question was asked in: walking over to a sister takes it back
const askedHere = button => button.dataset.askedIn === String((game.seat && game.seat.no) || 1);

// true when this press is the answer to the question on the button
export function trialConfirmed(button, redraw) {
  const asked = askedHere(button) && Number(button.dataset.asked) || 0;
  const now = Date.now();
  if (asked && now - asked < ASK_AFTER) return false;
  if (asked && now - asked < ASK_FOR) { button.dataset.asked = ""; return true; }
  button.dataset.asked = String(now);
  button.dataset.askedIn = String((game.seat && game.seat.no) || 1);
  setTimeout(() => {
    if (Number(button.dataset.asked) === now) { button.dataset.asked = ""; redraw(); }
  }, ASK_FOR);
  return false;
}

export function trialAsking(button) {
  return !!button.dataset.asked && askedHere(button);
}

// which cards the list shows: a species' own trial is hers alone
export function trialListed(challenge) {
  // one by ant is also shown where the line has come through all that is open to it
  if (challenge.branches || challenge.tier) return openTrialLevels(game, challenge) > 0 || game.challenge === challenge.id;
  return challengeAvailable(game, challenge) || game.challenge === challenge.id;
}

// ------------------------------------------------------------------ the strip
let openTrials = () => {};
let redraw = () => {};

export function renderTrialStrip() {
  const box = document.getElementById("trialStrip");
  const running = activeChallenge(game);
  box.hidden = !running;
  if (!running) return;
  const level = challengeLevel(game, running.id);
  const met = challengeMet();
  const lost = challengeFailed(game);
  setText(document.getElementById("trialName"), running.name + ", attempt " + (level + 1));
  const kind = targetKind(running, game);
  let line = lost ? trialLost(running)
    : met ? "Met. Claim it on the Trials tab when you are ready."
    : fmt(challengeCount()) + " of " + fmt(challengeTargetAmount(game, running)) + " " + kind.noun + " · " +
      trialRunning(running, level);
  const sick = running.id === "blight" && !lost ? sickAnts() : 0;
  if (sick && !met) line += ", falls at " + pct(BLIGHT_CEILING) + " in about " + fmtTime(blightLeft(game));
  setText(document.getElementById("trialLine"), line + (/[.!]$/.test(line) ? "" : "."));
  const act = document.getElementById("trialDo"), watch = kindOn(game, "watch") && !met && !lost ? watchSize() : 0;
  act.hidden = !(sick || watch || met || lost);
  setText(act, watch ? "Send " + fmt(watch) + " outside" : sick && !met ? "Carry out " + fmt(sick) + " sick" : "Open the Trials");
  box.classList.toggle("due", met || lost);
  const share = lost ? 0 : met ? 1 : Math.max(0, Math.min(1, challengeCount() / challengeTargetAmount(game, running)));
  const width = (100 * share).toFixed(1) + "%", fill = document.getElementById("trialFill");
  if (fill.style.width !== width) fill.style.width = width;
}

export function buildTrialStrip(selectTab, render) {
  openTrials = () => selectTab("challenges");
  redraw = render;
  document.getElementById("trialDo").onclick = () => {
    const running = activeChallenge(game);
    const going = running && !challengeMet() && !challengeFailed(game);
    if (going && running.id === "blight") { carryOutSick(); redraw(); }
    else if (going && running.id === "k_watch") { sendWatch(); redraw(); }
    else openTrials();
  };
}
