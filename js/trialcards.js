import { carryOutSick, challengeCount, challengeMet, game, sickAnts } from "./game.js";
import {
  BARREN_SCALE, BLIGHT_CEILING, CALLOW_CROWDING, CALLOW_SCALE, CHALLENGE_MAX_LEVEL, CHALLENGE_REWARD_STEP,
  DULOSIS_CAPTURE, DULOSIS_SCALE, REPLETE_PER_ANT, REPLETE_SCALE, SIEGE_INTERVAL, SIEGE_LOSS_CAP, SIEGE_UNLOCK,
  STERILE_ALLOWANCE, TRIAL_GIVES_UP, TRIAL_KEEPS, activeChallenge, bestTrialLevel, blightLeft, blightRateAt,
  blightShare, callowCrowding, challengeAvailable, challengeDebuffAt, challengeFailKind, challengeFailed,
  challengeLevel, challengeMastered, challengeReward, challengeTargetAmount, goalRaisedBy, masteryCrop, masteryFood,
  masteryGarden, masterySabre, siegeThreatScaleAt, targetKind } from "./challenges.js";
import { foodCap, levelsOwned, linesWithMastery, population, populationCap } from "./ants.js";
import { haltedThreatAt, trialScaleAt } from "./trials.js";
import { layRate } from "./dig.js";
import { keeperOf } from "./keepers.js";
import { nomadCap } from "./matriline.js";
import { currentSpecies, speciesById } from "./species.js";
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
  repletes: L => "There is no granary. Each living ant holds " + fmt(REPLETE_PER_ANT * Math.pow(REPLETE_SCALE, top(L))) +
    " food on this attempt, and whatever is gathered beyond that is lost.",
  sealed: () => "Nothing can be dug. The nest holds " + fmt(sealedRoom()) + " ants on this attempt and will not widen.",
  barren: L => {
    const speed = Math.pow(BARREN_SCALE, top(L));
    return "Nurses hurry no egg at all" +
      (speed < 1 ? ", and every egg develops at × " + pct(speed) + " speed on this attempt." : ".");
  },
  siege: L => "Attacks from " + fmt(SIEGE_UNLOCK) + " ants on, one every " + SIEGE_INTERVAL + " seconds, at ×" +
    fmt(siegeThreatScaleAt(L)) + " strength on this attempt. A defeat costs up to " + pct(SIEGE_LOSS_CAP) +
    " of the colony, and the nest cannot go to ground.",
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
    fmt(haltedThreatAt(L)) + " stronger. A column cannot dig.",
  sp_myrmecocystus: L => "Each living ant holds " + pct(trialScaleAt("sp_myrmecocystus", L) * masteryCrop(game)) +
    " of the food she should on this attempt. Whatever is gathered beyond that is lost.",
  sp_polyergus: L => "On this attempt only " + pct(trialScaleAt("sp_polyergus", L)) + " of raids bring home the diggers " +
    "who make room for more, and the rest of the catch is " + pct(trialScaleAt("sp_polyergus", L) * masterySabre(game)) +
    " of the usual. Attacks come more often."
};

function columnRoom(level) {
  if (game.challenge === "sp_eciton") return populationCap(game);
  return Math.floor(nomadCap(game) * trialScaleAt("sp_eciton", level));
}

// What the player can do about it. One line each, and never the goal again.
const DECIDES = {
  drought: "Rallies, and food spent on what pays it back soonest.",
  blight: "When you carry out the sick. Each time costs at least 2 ants in 100, and waiting costs more.",
  dulosis: "Win every raid. The diggers each one brings make the only new room there is, and the workers need a free place to bring in food.",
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
  sp_polyergus: "Win every raid: the few diggers they bring make the only new room there is."
};

export function trialRule(challenge, level) {
  const rule = RULES[challenge.id];
  return rule ? rule(level) : challenge.debuff;
}

export function trialDecides(challenge) {
  return DECIDES[challenge.id] || "";
}

// what one level of each mastery is worth, in words a player can use
const PAYS = {
  food: s => "× " + s + " food",
  losses: s => pct(1 - s) + " fewer ants lost to anything",
  capture: s => "× " + s + " workers taken in a raid, for lines that take them",
  offline: s => "× " + s + " time away that still counts",
  cap: s => "× " + s + " room in the nest",
  brood: s => "× " + s + " brood slots",
  soldier: s => "× " + s + " soldier strength",
  upgrades: s => "every adaptation one level deeper and × " + s + " as strong",
  garden: s => "× " + s + " garden, for " + theAnt("atta"),
  queens: s => "× " + s + " of the many-queened nest's extra room, for " + theAnt("solenopsis"),
  symbiont: s => pct(1 - s) + " less protein to feed the brood",
  column: s => "× " + s + " ants in the column, for " + theAnt("eciton"),
  crop: s => "× " + s + " food held by each ant, for " + theAnt("myrmecocystus"),
  sabre: s => "× " + s + " workers taken in a raid, for lines that take them",
  nanitic: s => "founders × " + s + " better, and from the first level they never die of old age"
};

// the automation this trial's first level keeps (keepers.js)
function keeps(challenge, held) {
  const k = keeperOf(challenge.id);
  if (!k) return "";
  return held > 0 ? " It keeps " + k.name + " running through every reset."
    : " The first level also keeps " + k.name + " running through every reset, a new matriline and a crossing included.";
}

export function trialPays(challenge) {
  const m = challenge.mastery;
  const words = PAYS[m.type] ? PAYS[m.type](m.step) : m.desc;
  const deeper = m.type === "upgrades" ? [] : linesWithMastery(m.type).map(l => l.name);
  const level = challengeLevel(game, challenge.id);
  const held = bestTrialLevel(game, challenge.id);
  return "Pays " + m.name + ": " + words + (deeper.length ? ", and " + listNames(deeper) + " one level deeper" : "") +
    ". Kept for good by every species." + keeps(challenge, held) +
    (held > level ? " An earlier line already holds " + held + (held === 1 ? " level" : " levels") +
      " of it, so it pays again from attempt " + (held + 1) + "." : "") +
    " Each level also pays this line × " + CHALLENGE_REWARD_STEP + " food" +
    (speciesById(currentSpecies(game)) ? " and 2 points towards finishing " + theAnt(currentSpecies(game)) : "") + ".";
}

// where this attempt stands, for the line at the top of the tab and the strip
export function trialRunning(challenge, level) {
  if (challenge.id === "drought") return "food at × " + pct(challengeDebuffAt(level));
  if (challenge.id === "blight") return pct(blightShare(game)) + " of the colony sick";
  if (challenge.id === "dulosis") return "only soldiers are laid";
  if (challenge.id === "siege") return "attackers at ×" + fmt(siegeThreatScaleAt(level)) + " strength";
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

export function trialGoalText(challenge) {
  const kind = targetKind(challenge);
  return kind.gerund + " " + fmt(challengeTargetAmount(game, challenge)) + " " + kind.noun;
}

// "60K, × 32 for your 5 Drought levels": a player met a goal of 1.9M where the
// first attempt had asked for 60K and could not tell what it was made of
export function trialGoalRaised(challenge) {
  const up = goalRaisedBy(game, challenge);
  if (!up) return "";
  const why = up.parts.map(p => (up.parts.length > 1 ? "× " + fmt(p.by) + " for " : "for ") +
    (p.own ? "the " + p.held + (p.held === 1 ? " level" : " levels") + " an earlier line cleared here"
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
    return "Mastered — all " + CHALLENGE_MAX_LEVEL + " levels cleared.\n\n" + trialPays(challenge);
  }
  const lines = ["Attempt " + (level + 1) + " of " + CHALLENGE_MAX_LEVEL + " — cleared " + level +
    (level === 1 ? " level so far." : " levels so far."), "", "WHILE IT RUNS", "  · " + trialRule(challenge, level)];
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
  const kind = targetKind(challenge);
  lines.push("  · " + kind.verb + " " + fmt(challengeTargetAmount(game, challenge)) + " " + kind.noun + " " + kind.of +
    (mine ? " — you have " + fmt(challengeCount()) : "") + ". Once met it stays met until you claim it.");
  const raised = trialGoalRaised(challenge);
  lines.push("  · " + (raised ? "The goal is " + raised + "." : "A line that has learned more from the other trials is asked for more."));
  lines.push("", "IF YOU CLEAR IT", "  · " + trialPays(challenge));
  lines.push("  · The trials bonus goes from × " + fmt(challengeReward(game)) + " to × " +
    fmt(challengeReward(game) * CHALLENGE_REWARD_STEP) + " food, for this line.");
  if (level + 1 >= CHALLENGE_MAX_LEVEL) lines.push("  · That is the last level: the trial would be mastered.");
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

export function trialButtonText(mine, met, asking) {
  if (mine && met) return asking ? "Claim it and leave " + standing() + " behind?" : "Claim the trial";
  if (mine) {
    const lost = challengeFailed(game);
    return asking ? "Really leave " + standing() + " behind?" : lost ? "Give it up" : "Abandon";
  }
  return asking ? "Leave " + standing() + " behind and begin?" : "Enter";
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
  const kind = targetKind(running);
  let line = lost ? challengeFailKind(running).lost
    : met ? "Met. Claim it on the Trials tab when you are ready."
    : fmt(challengeCount()) + " of " + fmt(challengeTargetAmount(game, running)) + " " + kind.noun + " · " +
      trialRunning(running, level);
  const sick = running.id === "blight" && !lost ? sickAnts() : 0;
  if (sick && !met) line += ", falls at " + pct(BLIGHT_CEILING) + " in about " + fmtTime(blightLeft(game));
  setText(document.getElementById("trialLine"), line + (/[.!]$/.test(line) ? "" : "."));
  const act = document.getElementById("trialDo");
  act.hidden = !(sick || met || lost);
  setText(act, sick && !met ? "Carry out " + fmt(sick) + " sick" : "Open the Trials");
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
    if (running && running.id === "blight" && !challengeMet() && !challengeFailed(game)) { carryOutSick(); redraw(); }
    else openTrials();
  };
}
