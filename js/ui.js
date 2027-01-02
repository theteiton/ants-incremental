import { HAPLO_AUTO, HAPLO_TRIAL, matrilineAutoLevels, MATRILINE_JELLY_FLOOR, MATRILINE_JELLY_PER_LEVEL, sizeNeeded, sizeReached } from "./matriline.js";
import { speciesById } from "./species.js";
import { buildMatriline, renderMatriline } from "./matrilineui.js";
import { livingAs, ANT_WORDS, antBoth, bothWords, capital, inWords, hers, liveAs, pickNames, shownAnt, theAnt, withAn, word } from "./words.js";
import { becomes, tierOf } from "./tree.js";
import { buildLives, renderLives } from "./livesui.js";
import { lifeDigs, roomHow, scraps } from "./lives.js";
import { buildWays, renderWayNow, renderWays, sharesNote } from "./waysui.js";
import { buildWings as buildSelfFlights, renderWings as renderSelfFlights } from "./autoflightui.js";
import { buildDanger, raidDangerText, renderDanger } from "./dangerui.js";
import { dangerRule } from "./danger.js";
import {
  broodCapacity,
  CASTES,
  EGG_TIME,
  emergingCaste,
  SOLDIER_RANKS,
  RANK_IDS,
  rankOf,
  soldierCount,
  incubationTime,
  naniticLifespan,
  nextEggCaste,
  foundingGeneration,
  eggCost,
  foodPerSecond,
  isUnlocked,
  layableCastes,
  neverLaid,
  population,
  populationCap,
  rallyActive,
  RALLY_COOLDOWN,
  RALLY_DURATION,
  RALLY_MULT,
  runPeakCount,
  casteUnlockAt,
  wingYield,
  WING_FOOD,
  WING_STRIP_TIME,
  broodStage, broodFedShare,
  maxMarches, achievementSpawnBonus, achievementSpawnUnlocked, ACHIEVEMENT_SPAWN_RATE, ACHIEVEMENT_SPAWN_UNLOCK} from "./ants.js";
import { buildScore, jellyTally, paysText, renderScore } from "./scoreui.js";
import { sheet } from "./score.js";
import { jellyInHand } from "./royaltable.js";
import { setAway } from "./raids.js";
import { devOn, devScale, devAfterTick, mountDevPanel } from "./dev.js";
import { nests as nestList } from "./supercolony.js";
import { buildMoments, momentsSeen, renderMoments, renderNews } from "./momentsui.js";
import { announce, closeMoment, closeMoments, tellPast, defineMoment, momentState } from "./moments.js";
import { buildTrialStrip, renderTrialStrip, trialAsking, trialButtonText, trialConfirmed, trialDecides, trialDetail,
  trialGist, trialGoalRaised, trialGoalShort, trialListed, trialLost, trialPays, trialPaysShort, trialRaisedShort, trialRunning,
  trialSetsBack, trialShort } from "./trialcards.js";
import { AUTO, autoCan, autoLevels, autoMinutes, autoNext, autoOpen, autoRunning, autoState, startAuto, stopAuto, workAuto } from "./autotrial.js";
import { CHALLENGE_REWARD_STEP, challengeById, challengeTop, levelsToRepeat, openTrialLevels } from "./challenges.js";
import { buildSuper, renderSuper } from "./superpanel.js";
import { buildResets, flightNestsText, renderEndNotes, renderKin, renderTable, tableAffordable }
  from "./resetsui.js";
import { combatPerCaste, combatPower, homeDefence, huntRate, inHiding, nestFound, raidUnlockAt, HIDING_LOSS_STREAK,
  attackerPower, monsterPower, raidInterval, regionDefence, guardsPerRegion, proteinPerSecond, raidsSeen, raidsUnlocked, RAID_WARNING,
  combatPerRank, huntingSoldiers, VETERAN_SHARE, WIN_LOSS_SHARE,
  currentMonster, monsterById } from "./raids.js";
import {
  affordableEggs,
  affordableProtein,
  autoCaste,
  trainSoldiers,
  trainSpecialists,
  specialistTrainable,
  trainCost,
  trainLossChance,
  trainableCount,
  buyProtein,
  sellProtein,
  exchangeReady,
  proteinSaleValue,
  proteinPurchaseCost,
  foodPerProtein,
  EXCHANGE_RETURN,
  foodReserve,
  automationOn,
  automationUnlocked,
  broodSlots,
  destroyEggRange,
  promoteEggRange,
  broodSpace,
  tutorialStep,
  dismissTutorial,
  doAssistantStep,
  markAwaySeen,
  GENERIC,
  SPECIES_TARGET,
  currentSpecies,
  speciesFinished,
  speciesPoints,
  buyInstinct,
  affordableInstincts,
  matrilineReady,
  matrilineVisible,
  matrilineCount,
  matrilineJellyNeeded,
  matrilineTrialLevels,
  jellyBanked,
  buyPrestigeUpgrade,
  canLay,
  doFlight,
  awayStep,
  awayLater,
  awayPart,
  awayWork,
  holdWings,
  eggSecondsLeft,
  exportSave,
  game,
  hardReset,
  importSave,
  claimSave,
  lastAway,
  feedableEggs,
  holdsSave,
  layEggs,
  load,
  PRESTIGE_UNLOCK,
  flightGate,
  PRESTIGE_UPGRADES,
  prestigeUpgradeOwned,
  proteinUnlocked,
  flightAnts,
  flightReady,
  setSetting,
  markSeen,
  queenTitle,
  QUEEN_RESERVES,
  abandonChallenge,
  CHALLENGES,
  bestTrialLevel,
  masteryFood,
  masterySoldier,
  challengeTarget,
  challengeTargetAmount,
  targetKind,
  challengeCount,
  challengeFailed,
  challengeFailKind,
  siegeThreatScale,
  activeChallenge,
  challengeLevel,
  challengeLevelsTotal,
  challengeMastered,
  challengeMet,
  challengeReward,
  challengesUnlocked,
  completeChallenge,
  enterChallenge,
  trialElsewhere,
  raidCountdown,
  rallyReady,
  save,
  setNextCaste,
  shedWings,
  startRally,
  stripReady,
  stripWing,
  tick,
  researchClose,
  setEntrance,
  buildRoom,
  queenBound,
  layLimit,
  chronicleText,
  superReady, superProgress} from "./game.js";
import {
  buildAnts,
  buildExileDialog,
  buildSettings,
  fmt,
  fmtTime,
  parseAmount,
  paintNote,
  currentNote,
  shortAmount,
  renderAnts,
  renderInspector,
  renderSettings,
  setInspect,
  setText,
  setClass,
  setWidth,
  watch
} from "./panels.js";
import {
  affordableUpgrades,
  buildUpgrades,
  formulaSummary,
  renderUpgrades,
  upgradeBadge
} from "./upgrades.js";
import {
  buildAchievements,
  newTrackCount,
  renderAchievements,
  renderInstincts,
  setInstinctBuyer,
  seedSeenTracks
} from "./achievements.js";
import { drawSprite, spriteFor } from "./sprites.js";
import { buildEvents, closeEvent, eventsWaiting, renderEvents } from "./eventsui.js";
import { drawNest, nestShape } from "./nestmap.js";
import { buildNest, nestMarks, renderNest } from "./humidui.js";
import { buildMutants, renderMutants } from "./mutantui.js";
import { mountCombat, renderCombatNow, renderCombatOverview } from "./combatui.js";
import { buildAuto, buildBuildings, buildHalls, renderAuto, renderBuildings, renderHalls, buildingsWaiting } from "./buildui.js";
import { offerLands, pickedLand, renderLand, LAND_NAMES } from "./landingui.js";
import { mountWinter, renderWinter } from "./winterui.js";
import { colonySleeps, isWinter, winterGround, winterSurfaceMult } from "./winter.js";
import { buildQueens, inLine, noQueenText, queensWanted, renderQueens } from "./alatesui.js";
import { foundingQueens, queensFrom, queensReady } from "./alates.js";
import { roomSpaces, roomsCut, spacesFree, nextSpaceAt, nestFlooded, landExtraCrew, habitatOf } from "./landing.js";
import { buildForks, renderForks, wayText } from "./forksui.js";
import { deepProtein, deepWaiting, fishers, nextLayerWork } from "./forks.js";
import { FIRST_BUILDINGS, first, instinctsOpen } from "./firsthour.js";
import { casteShown, hiding, lineageShown, lookAround, met, newsOf, nextBelow, nextRoom, nextText, open, prestigeOpen } from "./reveal.js";
import { LIBRARY, LIBRARY_GROUPS, entryState, libraryCounts, libraryUnlocked,
  libraryNew, libraryUnread, UPDATES, latestVersion, updatesUnread } from "./library.js";
// Everything renderHunt and renderTrophies actually USE. fmtFactor threw on
// every frame, which killed render() before either panel wrote anything -- so
// the static headings showed and none of the live content did.
import { fmtFactor } from "./panels.js";
import { plansOpen, plansWaiting } from "./plans.js";
import { buildPlans, doorText, renderPlans } from "./plansui.js";
import { roomOpen, digState, digUnlocked, digBarred, diggers, digMining, mineMult, digSecondsLeft, digSpeed,
  stratumAt, ROOMS, wildFungusMult, digCapAdd, RELICS, LAYER_CM, roomCost, roomPayable,
  entranceClosed, closeResearchReady, closeResearchCost, minePlaces, miningDiggers, miningWorkers,
  shutInRate, layRate, queenEggs, roomFoodMult, roomCombatMult } from "./dig.js";
import { RAID_UNLOCK } from "./raids.js";
import { housedGuards, huntTerritory, offlineCapSeconds, SPECIALISTS } from "./ants.js";
import { territoryOpen, territory, reachable, targetPower, offence, patrolDefence,
  heldCount, nestsTaken, nextTarget, setTerritoryPick,
  territoryHuntMult, sprayCut, sortieWait, RIVAL_RAID_SECONDS, neighbours, touchesHome,
  BATTLE_SHOWN } from "./territory.js";
import { foeMet } from "./rival.js";
import { couldHold, retakeForce, pushAuto, setPushAuto } from "./homeground.js";
import { renderRival, mountRival, foeLine, foeCellText, foeMapKey, foeAim } from "./rivalui.js";
import { huntUnlocked, heldCells, occupied, cellAt, cellName, cellPower, guardOf, bossesLeft,
  marchReady, sendMarch, recallMarch, marchesOut, CELLS, SECTORS, RINGS, groundWon, circlesTaken,
  setGarrison, garrisonAvailable, garrisonedGuards, postedWorkers, marchShare, areaById, travelTime,
  canOccupyCell, dangerOf, DANGER, UNKNOWN, scouted, scoutReach, scoutsForRing } from "./hunt.js";
import { heightEdge, heightWord, NEST_FRACTION } from "./terrain.js";
import { LEVELS, levelOpen, levelCells, generateLevel, levelGeometry,
  kindOf, startRegion, innerShare } from "./worldmap.js";
import { doorstepRegions, regionsReady, regionAt, REGION_VIEW } from "./regions.js";
import { paintAtlas, composeAtlas, scaleWord, ATLAS_INK, DANGER_INK } from "./atlas.js";
import { BANDS, MONSTERS, topGradeFor, bandById, trophyKindAt,
  trophyGradeValue } from "./bestiary.js";
import { bandMonsters, bandHeld, bandComplete, bandMultiplier, trophyGrade,
  trophyKills, trophyCount, trophyEffects, trophyNextGrade,
  kindName } from "./trophies.js";

const el = id => document.getElementById(id);
const TABS = ["ants", "dig", "plans", "upgrades", "combat", "achievements", "prestige", "matriline", "supercolony", "challenges", "library", "settings"];
let activeTab = "ants";
const casteButtons = {};


// When combat is open, the Combat tab opens on the map -- until the player
// picks another sub-tab themselves, which is then respected for the session.
let combatTabChosen = false;

// -------------------------------------------------------------- steady boxes
//
// A line whose numbers grow and shrink pushes everything after it, many times a
// second when the clock runs fast. So each box of text on the open tab keeps
// the tallest it has been, and in a row the widest as well. A height nothing
// has needed for HOLD_MS is given back, a tab starts over when it is
// left, and everything does when the window changes size.
const HOLD_MS = 60000;
// rows that wrap: they hold their height too, though they hold boxes and not text
const WRAPS = ".land-strip, .panel-head, .upgrade-head, .mutant-head, .ant-head, " +
  ".lay-buttons, .tutorial, .hunt-controls, .train-row, .exchange-row, .study-acts, .nest-acts, .subtabs, .tabs, #casteChoice, .formula-parts";
// columns as wide as their number: the text beside them moves when they change
const COLUMNS = ".caste-count, .exile-cell, .rank-count, .rank-train, .formula-part i";
const steady = { boxes: new WeakMap(), list: [], groups: [], count: -1, next: 0, range: null };

// 0 not held, 1 held in height, 2 in width too; null while it cannot be told
function steadyKind(node) {
  if (/^(CANVAS|INPUT|SELECT|OPTION|TEXTAREA)$/.test(node.tagName) || node.closest("#inspector")) return 0;
  const style = getComputedStyle(node);
  if (style.display === "none" || !node.textContent.trim()) return null;
  if (style.display.startsWith("inline") || style.display === "contents" ||
      style.position === "absolute" || style.position === "fixed") return 0;
  if (node.matches(WRAPS)) return 1;
  if (node.matches(COLUMNS)) return 2;
  for (const child of node.children) {
    if (!/^(inline|none)/.test(getComputedStyle(child).display)) return 0;
  }
  const row = getComputedStyle(node.parentElement);
  return /flex/.test(row.display) && row.flexDirection === "row" && style.flexGrow === "0" ? 2 : 1;
}

// for what comes and goes all the time: once shown, its place is kept until the
// tab is left
function keepPlace(node, on) {
  if (on) setHidden(node, false);
  const seen = on ? "" : "hidden";
  if (node.style.visibility !== seen) node.style.visibility = seen;
}

function resetSteady(within) {
  for (const { node } of steady.list) {
    if (within && !within.contains(node)) continue;
    node.style.minHeight = node.style.minWidth = "";
    steady.boxes.delete(node);
  }
  steady.count = -1;
}

function naturalHeight(node) {
  steady.range.selectNodeContents(node);
  return steady.range.getBoundingClientRect().height;
}

function listSteady() {
  steady.groups = [...document.querySelectorAll("main > :not(.columns), .col.status, nav.tabs, " +
    "#tab-" + activeTab + ", .modal:not([hidden])")].map(root => ({ root, all: root.getElementsByTagName("*") }));
  steady.list = [];
  for (const { root, all } of steady.groups) {
    for (const node of [root, ...all]) {
      let box = steady.boxes.get(node);
      if (!box) {
        const kind = steadyKind(node);
        if (kind === null) continue;
        steady.boxes.set(node, box = { node, kind, w: 0, h: 0, pad: 0, at: 0, held: false });
      }
      if (box.kind) steady.list.push(box);
    }
  }
}

function holdSteady() {
  if (typeof document.createRange !== "function" || typeof getComputedStyle !== "function") return;
  if (!steady.range) steady.range = document.createRange();
  const now = performance.now();
  const count = steady.groups.reduce((n, g) => n + g.all.length, 0);
  const look = now >= steady.next;
  if (look || count !== steady.count) {
    listSteady();
    steady.count = steady.groups.reduce((n, g) => n + g.all.length, 0);
  }
  if (look) steady.next = now + 1000;
  // every size is read before any is written, so the page is laid out once
  const writes = [];
  for (const box of steady.list) {
    const { node } = box;
    const { width, height } = node.getBoundingClientRect();
    if (!width && !height) {
      if (box.held) writes.push([node, "minHeight", ""], [node, "minWidth", ""]);
      box.w = box.h = 0;
      box.held = false;
      continue;
    }
    if (height > box.h) { box.h = height; box.at = now; }
    else if (height < box.h - 0.5) {
      if (!box.held) box.pad = height - naturalHeight(node);
      box.held = true;
      box.at = now;
      writes.push([node, "minHeight", box.h + "px"]);
    } else if (look && box.held) {
      const needs = naturalHeight(node) + box.pad;
      if (needs > box.h - 1) box.at = now;
      else if (now - box.at > HOLD_MS) {
        box.h = needs;
        box.held = false;
        writes.push([node, "minHeight", ""]);
      }
    }
    if (box.kind < 2) continue;
    if (width > box.w) box.w = width;
    else if (width < box.w - 0.5) writes.push([node, "minWidth", box.w + "px"]);
  }
  for (const [node, side, size] of writes) node.style[side] = size;
}

function selectTab(name) {
  // a tab opens at its top: the page kept the last one's scroll, and a shorter
  // tab opened as an empty column
  if (name !== activeTab) {
    scrollToTab();
    resetSteady(el("tab-" + activeTab));
    setHidden(el("huntMarch"), true);
    setHidden(el("huntRecall"), true);
  }
  if (name !== "library") newPages = null;
  activeTab = name;
  momentsSeen(name);
  // the compact style shows the queen and the brood first only on the Ants tab
  document.documentElement.setAttribute("data-tab", name);
  if (name === "combat" && !combatTabChosen && huntUnlocked(game) && combatTab !== "hunt") {
    combatTab = "hunt";
    COMBAT_TABS.forEach(tab => { el("combatPanel-" + tab.id).hidden = tab.id !== "hunt"; });
    for (const button of el("combatTabs").children) {
      button.classList.toggle("active", button.dataset.tab === "hunt");
    }
  }
  TABS.forEach(tab => {
    el("tab-" + tab).hidden = tab !== name;
    el("tabButton-" + tab).classList.toggle("active", tab === name);
  });
  render();
}

// Back to the top of the page. Below the desk width the tab sits under the
// queen and the brood, or over them, so there it goes to the row of tabs.
function scrollToTab() {
  if (typeof window === "undefined" || typeof window.scrollTo !== "function") return;
  const nav = document.querySelector && document.querySelector("nav.tabs");
  const header = document.querySelector && document.querySelector("header");
  const at = nav && nav.getBoundingClientRect ? nav.getBoundingClientRect() : null;
  const stuck = !at || window.getComputedStyle(nav).position !== "static";
  const row = stuck ? 0 : at.top + window.scrollY - (header ? header.offsetHeight : 0) - 10;
  // only ever upwards: a tab picked from the top of the page leaves it alone
  if (window.scrollY > Math.max(0, row)) window.scrollTo(0, Math.max(0, row));
}

function buildTabs() {
  TABS.forEach(tab => {
    el("tabButton-" + tab).onclick = () => selectTab(tab);
  });
}

function buildCasteChoice() {
  const box = el("casteChoice");
  layableCastes().forEach(id => {
    const button = document.createElement("button");
    button.className = "caste-choice";
    button.onclick = () => {
      setNextCaste(id);
      render();
    };
    casteButtons[id] = button;
    box.appendChild(button);
  });
}

function layAmount() {
  return Math.max(1, Math.floor(game.settings.layAmount || 10));
}

function pendingCaste() {
  return nextEggCaste(game);
}

function applyTheme() {
  document.documentElement.setAttribute("data-theme", game.settings.theme || "dark");
}

// Whether the inspector follows the scroll, and which screen style is in use.
// Same pattern as the theme: one attribute on the root, and the CSS decides
// what it means. "Automatic" picks compact below COMPACT_BELOW pixels, which is
// where the desk rules of style.css begin: a window between the two had neither.
const COMPACT_BELOW = 1000;
function screenStyle() {
  const chosen = game.settings.screen || "auto";
  if (chosen === "desk" || chosen === "compact") return chosen;
  const width = (typeof window !== "undefined" && window.innerWidth) || 1400;
  return width < COMPACT_BELOW ? "compact" : "desk";
}

function applyLayout() {
  document.documentElement.setAttribute("data-inspector",
    game.settings.stickyInspector === false ? "static" : "sticky");
  document.documentElement.setAttribute("data-screen", screenStyle());
  document.documentElement.setAttribute("data-notation", game.settings.notation || "suffix");
  resetSteady();
}

function renderQueen() {
  if (!game.wingsShed) {
    el("queenTitle").textContent = queenTitle();
    el("queenText").textContent =
      "She has landed and will never fly again. Shedding her wings frees " +
      QUEEN_RESERVES + " units of body reserves — all she will ever have.";
    el("btnShed").hidden = false;
    return;
  }
  el("btnShed").hidden = true;
  el("queenTitle").textContent = queenTitle();
  if (game.emerged === 0) {
    el("queenText").textContent =
      (foundingQueens(game) > 1 ? foundingQueens(game) + " queens came down together, and their wing muscles are" : "Her wing muscles are") +
      " being metabolised into eggs. The first " + foundingGeneration(game) +
      " workers will emerge as undersized nanitics whatever caste is chosen — nothing else will feed this brood.";
  } else if (game.ants.nanitic > 0) {
    const span = naniticLifespan(game);
    const left = Math.max(0, span - (game.runTime || 0));
    el("queenText").textContent =
      "The first workers have emerged. Her reserves no longer matter; the colony feeds her now. " +
      (isFinite(span)
        // Long Burning: cleared once, the founders never age out again
        ? "The founding nanitics die of old age in " + fmtTime(left) + "."
        : "The founding nanitics will not die of old age — this line has burned before.");
  } else if (game.naniticsDied) {
    el("queenText").textContent =
      "The founding nanitics have died of old age. The colony they raised carries on without them.";
  } else {
    el("queenText").textContent =
      "The first workers have emerged. Her reserves no longer matter; the colony feeds her now.";
  }
}

// The four wings are the only thing to do before the first nanitics emerge, and
// nothing is buyable in that window -- the nanitic upgrades gate on nanitic
// count -- so the food banks and pays out the moment they hatch.
function renderWings() {
  const row = el("wingRow");
  const left = game.wings || 0;
  const stripping = (game.wingStrip || 0) > 0;
  row.hidden = !game.wingsShed || (left <= 0 && !stripping);
  if (row.hidden) return;
  el("btnStripWing").disabled = !stripReady();
  el("btnStripWing").textContent = left > 0 ? "Strip a wing" : "Stripping";
  const bar = el("wingBar");
  bar.hidden = !stripping;
  if (stripping) {
    bar.querySelector("i").style.width =
      (100 - (game.wingStrip / WING_STRIP_TIME) * 100).toFixed(1) + "%";
  }
  el("wingState").textContent = stripping
    ? fmt(wingYield(game)) + " food/s, " + Math.ceil(game.wingStrip) + "s left" +
      (left > 0 ? " · " + left + " still folded" : " · the last one")
    : left + (left === 1 ? " wing left" : " wings left") + " — " +
      fmt(WING_FOOD) + " food each, over " + WING_STRIP_TIME + "s.";
}

// What the colony is growing towards, all the way up rather than stopping at
// the flight. It used to end at 1,000 ants and say deeper milestones were being
// built for the beta, which stopped being true two layers ago.
function milestoneText() {
  const gate = flightGate(game), next = nextText(game, fmt);
  if (next) return next;
  const lineage = PRESTIGE_UPGRADES.filter(u => prestigeUpgradeOwned(game, u)).length;
  if (lineage < PRESTIGE_UPGRADES.length) {
    return (flightAnts() < gate ? "A flight from this nest needs " + fmt(gate) + " ants" + inLine() + ", and there are " + fmt(flightAnts()) + "."
      : queensReady(game) ? "The flight is open." : "The colony is large enough to fly, once a winged queen is raised on the Nuptial tab.") +
      " Next is the Royal Lineage — " + lineage + " of " +
      PRESTIGE_UPGRADES.length + " adaptations bought, and the last of them opens the Trials.";
  }
  // only before the first matriline: once a line has begun, the gate is for
  // the NEXT reset and the line in hand is what the player is working on
  if (!matrilineCount(game) && (!matrilineVisible(game) || !matrilineReady(game))) {
    const need = matrilineJellyNeeded(game);
    const have = jellyBanked(game);
    return "The lineage is complete. Next is the " + word("matriline") + ", at " + fmt(need) +
      " Royal Jelly gathered in all — " + fmt(have) + " so far. Every trial level the line " +
      "masters takes three off that figure.";
  }
  const line = currentSpecies(game);
  if (line === GENERIC) {
    return inWords("The Matriline is open. Begin one, and the line becomes a kind of its own.");
  }
  const ant = theAnt(line), points = speciesPoints(game, line);
  const finish = !speciesById(line) || speciesFinished(game, line) ? ""
    : " " + points + " of " + SPECIES_TARGET + " points towards finishing her.";
  const need = matrilineJellyNeeded(game), have = Math.min(need, jellyBanked(game));
  if (!becomes(line).length) return inWords("The line is " + ant + ", the last of her tree for now." + finish + " Another matriline asks for " + fmt(need) + " Royal Jelly (" + fmt(have) + " so far).");
  const size = sizeNeeded(game), best = sizeReached(game, 0);
  return "The line is " + ant + ", tier " + tierOf(line) + "." + finish + " Her next step asks for " + fmt(need) + " Royal Jelly (" + fmt(have) +
    " so far) and one flight by hand with " + fmt(size) + " ants" + (best >= size ? ", which she has had." : ".");
}

function renderMilestone() {
  const box = el("queenMilestone");
  // inside a trial the strip at the top says what the colony is for
  // ...and what opens next is the little ant's to say, while she is there
  setHidden(box, !game.wingsShed || !!activeChallenge(game) || guideNext() !== "");
  if (box.hidden) return;
  setText(box, milestoneText());
}

function renderRally() {
  const state = el("rallyState");
  el("btnRally").disabled = !rallyReady();
  setText(el("btnRally"), "Rally the foragers");
  state.classList.toggle("live", rallyActive(game));
  if (rallyActive(game)) {
    state.textContent = "Her call is out — ×" + RALLY_MULT + " forager food for another " +
      Math.ceil(game.rallyTime) + "s, the colony on " + fmt(foodPerSecond(game)) + "/s.";
    state.textContent = hers(state.textContent);
  } else if (game.rallyCooldown > 0) {
    state.textContent = hers("The foragers are resting. She can call again in ") +
      Math.ceil(game.rallyCooldown) + "s.";
  } else {
    state.textContent = "She can drive them onto the trails: ×" + RALLY_MULT +
      hers(" forager food for ") + RALLY_DURATION + "s, then " + RALLY_COOLDOWN + "s to recover.";
  }
}

// A player wrote that laying felt slow, "at most 1 a second or something". It is
// a rule, and which one holds just then stood nowhere.
function layLimitText() {
  switch (layLimit()) {
    case "queen": return "Pace set by the queen: " + fmt(layRate(game) * 60) + " eggs a minute at most. " +
      (digUnlocked(game) ? "The royal chamber on the Dig tab and The queen on the Upgrades tab raise it." : "The queen on the Upgrades tab raises it.");
    case "brood": return "Pace set by the brood: every slot has an egg. A brood room holds more" + (open(game, "ant.nurse") ? ", and nurses hurry them." : ".");
    case "nest": return digBarred(game) ? "Pace set by the nest: it is full, and nothing here widens it."
      : "Pace set by the nest: it is full. " + (roomHow(game) || "The gallery makes room.");
    case "food": return "Pace set by food: the next egg waits for its price.";
    case "way": return "Laying waits: the food is kept for the building this way of living needs next.";
    case "last": return "The last brood: no more workers' eggs are laid.";
    default: return "Nothing holds the laying back.";
  }
}

function renderBrood() {
  el("broodPanel").hidden = !game.wingsShed;
  if (!game.wingsShed) return;

  const space = broodSpace();
  const emerging = pendingCaste();
  const queen = queenEggs(game);
  const queenText = isFinite(queen)
    ? " The queen lays " + fmt(layRate(game) * 60) + " a minute and has " + fmt(Math.floor(queen)) + " ready."
    : "";
  if (space > 0) {
    const cost = eggCost(game);
    el("eggCost").textContent = capital(withAn(CASTES[emerging].name.toLowerCase())) + " egg costs " +
      fmt(cost.amount) + " " + cost.resource + ". Chamber space: " + fmt(space) + "." + queenText;
  } else if (roomHow(game) && !digBarred(game)) {
    el("eggCost").textContent = hers("The nest is full at " + fmt(populationCap(game)) + ". " + roomHow(game));
  } else if (!digBarred(game) && digUnlocked(game)) {
    const cost = roomCost(game, "gallery");
    el("eggCost").textContent = "The nest is full at " + fmt(populationCap(game)) +
      hers(". The next level of the gallery, on the Dig tab, makes room. It costs ") + fmt(cost) + " food" +
      (roomPayable(game, "gallery") ? "." : ", and the colony has " + fmt(game.food) + ".");
  } else {
    el("eggCost").textContent = "The nest is full at " + fmt(populationCap(game)) +
      ". Nothing more can be laid until there is room.";
  }

  const ready = canLay();
  el("btnLay").disabled = !ready;
  el("btnLay").textContent = "Lay an egg (" + CASTES[emerging].name + ")";
  // the batch button lays whatever the field says, so a player laying hundreds
  // is not clicking a fixed x10 over and over
  const batch = layAmount();
  el("btnLayBatch").disabled = !ready || batch <= 0;
  el("btnLayBatch").textContent = "Lay ×" + fmt(batch);
  if (document.activeElement !== el("layAmount")) {
    el("layAmount").value = shortAmount(batch);
  }
  el("btnLayMax").disabled = !ready;
  el("btnLayMax").textContent = "Lay max (" + fmt(affordableEggs()) + ")";

  const offered = casteShown(game);
  layableCastes().forEach(id => {
    const button = casteButtons[id];
    const unlocked = isUnlocked(game, id);
    const gone = neverLaid(game, id) || !offered(id);
    setHidden(button, gone);
    if (gone) return;
    button.disabled = !unlocked;
    button.classList.toggle("selected", game.nextCaste === id);
    setText(button, unlocked
      ? CASTES[id].name
      : CASTES[id].name + " — " + (runPeakCount(game, "population") >= casteUnlockAt(game, id)
        ? "needs the " + ROOMS[CASTES[id].needs].name.toLowerCase() : id === "excavator" && first(game) ? FIRST_BUILDINGS + " buildings" : casteUnlockAt(game, id) + " ants"));
  });

  const autoRow = el("autoLayRow");
  autoRow.hidden = !automationUnlocked(game, "autoLay");
  if (!autoRow.hidden) {
    const on = automationOn("autoLay");
    el("autoLay").checked = on;
    el("autoLayLabel").textContent = on
      ? "Laying automatically — " + CASTES[autoCaste()].name.toLowerCase() +
        " eggs into every free slot" +
        (automationOn("autoRatio") ? ", chosen by your caste balance" : "")
      : "Lay eggs automatically — off, so food banks for upgrades";
  }
  setHidden(el("layLimit"), game.emerged === 0);
  setText(el("layLimit"), layLimitText());

  const reserveRow = el("foodReserveRow");
  reserveRow.hidden = !automationUnlocked(game, "foodReserve");
  if (!reserveRow.hidden && document.activeElement !== el("foodReserve")) {
    // settles to the canonical short form once the player leaves the field:
    // 1000k becomes 1M. shortAmount() never rounds, so nothing drifts.
    el("foodReserve").value = shortAmount(foodReserve());
  }

  const feedRow = el("feedBroodRow");
  feedRow.hidden = !proteinUnlocked();
  if (!feedRow.hidden) {
    const on = game.settings.feedBrood !== false;
    el("feedBrood").checked = on;
    el("feedBroodLabel").textContent = on
      ? "Feed the brood protein — enough for " + fmt(feedableEggs()) + (feedableEggs() === 1 ? " egg" : " eggs") + " to hatch twice as fast"
      : "Feed the brood protein — off, eggs cost food only";
  }

  const eggs = game.eggs;
  const slots = broodCapacity(game);
  const tended = Math.min(eggs.length, slots);
  const waiting = Math.max(0, eggs.length - slots);
  const period = incubationTime(game);

  if (eggs.length === 0) {
    el("eggSummary").textContent =
      "No eggs in the brood chamber. " + slots + " can be tended at once.";
  } else {
    let soonest = Infinity;
    for (let i = 0; i < tended; i++) soonest = Math.min(soonest, eggSecondsLeft(eggs[i], i));
    el("eggSummary").textContent =
      tended + " of " + slots + " brood slots working — " + (nestFlooded(game)
        ? "nothing hatches until the water drains" : colonySleeps(game) ? "nothing hatches until the thaw" : "next hatches in " + soonest.toFixed(1) + "s") +
      (waiting > 0 ? ", " + fmt(waiting) + " waiting for a slot" : "");
  }
  const detailsButton = el("btnBroodDetails");
  // stays put when the last egg hatches: at speed it came and went every frame
  detailsButton.disabled = eggs.length === 0;
  setText(detailsButton, "See details (" + fmt(eggs.length) + (eggs.length === 1 ? " egg" : " eggs") +
    (waiting > 0 ? ", " + fmt(waiting) + " waiting)" : ")"));
  if (!el("broodModal").hidden) updateBroodDialog();

  renderSlots(eggs, slots, tended);
  renderRally();
}

const SLOT_LIMIT = 5;
function renderSlots(eggs, slots, tended) {
  const box = el("eggSlots");
  const shown = Math.min(slots, SLOT_LIMIT);
  while (box.children.length < shown) {
    const row = document.createElement("div");
    row.className = "slot";
    row.innerHTML = '<span class="slot-caste"></span><span class="bar"><i></i></span>';
    box.appendChild(row);
  }
  while (box.children.length > shown) box.removeChild(box.lastChild);

  for (let i = 0; i < shown; i++) {
    const row = box.children[i];
    const egg = i < tended ? eggs[i] : null;
    row.classList.toggle("empty", !egg);
    row.querySelector(".slot-caste").textContent = egg
      ? broodLabel(game, egg, i)
      : "empty";
    row.querySelector(".bar i").style.width =
      egg ? Math.min(100, (egg.progress / EGG_TIME) * 100).toFixed(1) + "%" : "0%";
  }
  el("slotOverflow").hidden = slots <= SLOT_LIMIT;
  const more = Math.max(0, tended - SLOT_LIMIT);
  el("slotOverflow").textContent = slots > SLOT_LIMIT
    ? "and " + fmt(slots - SLOT_LIMIT) + (slots - SLOT_LIMIT === 1 ? " more slot" : " more slots") + " out of sight, " + (more ? fmt(more) + " of them with an egg" : "all empty")
    : "";
}

// Three numbers in the stats bar are all a player needs while a fight is
// coming: what they field, what is coming, and how long they have.
function renderCombatBar() {
  const active = raidsUnlocked(game);
  const hidden = inHiding(game);
  const left = raidCountdown(game);
  const found = active && nestFound(game);
  // who is at the gate, as on the Combat tab: a column that is out is not
  const defence = active ? homeDefence(game) : 0;
  const threat = active ? attackerPower(game) : 0;
  const soon = found && !hidden && !isWinter(game) && left <= RAID_WARNING;
  el("combatGroup").hidden = !active;
  if (!active) return;
  el("valFighters").textContent = fmt(defence);
  el("valThreat").textContent = fmt(threat);
  el("valRaidIn").textContent = challengeFailed(game) ? "trial lost"
    : !found ? "from " + fmt(raidUnlockAt(game)) + " ants" : hidden ? "gone to ground" : isWinter(game) ? "after winter" : fmtTime(left);
  el("readoutFighters").classList.toggle("losing", found && defence < threat);
  el("readoutRaidIn").classList.toggle("imminent", soon);
}

// Nothing in the game said which castes were fighting or for how much. The
// rows are pooled and updated in place, never rebuilt.

// ------------------------------------------------------------------- the Hunt
//
// The board is drawn rather than laid out, because thirty cells in five rings
// is a picture and not a list. Everything else about the panel is ordinary DOM,
// and every write goes through setText so a render that changes nothing writes
// nothing.
let huntPick = -1;
// which level of the world map is on screen (0 = the doorstep, the Hunt board)
// and which sector of it is picked; each level remembers its own pick
let mapLevel = 0;
const mapPicks = {};



// What a brood row says it is. The stage is the interesting part -- an egg, a
// larva and a pupa are different animals doing different things -- and only a
// larva has an appetite worth reporting.
function broodLabel(game, egg, i) {
  const stage = broodStage(egg);
  const caste = CASTES[emergingCaste(game, egg, i)].name;
  if (stage.id !== "larva") return caste + " · " + stage.name.toLowerCase();
  const share = broodFedShare(egg);
  const how = share >= 0.999 ? " ·fed" : share > 0 ? " ·feeding" : " ·hungry";
  return caste + " · larva" + how;
}


// The colony's own account of itself, newest first.
function renderChronicle() {
  const log = Array.isArray(game.chronicle) ? game.chronicle : [];
  setText(el("chronicleNote"), log.length
    ? "What this line remembers, newest first."
    : "Nothing worth remembering has happened yet.");
  fillRows(el("chronicleList"), log.slice(0, 40).map(e => ({
    pos: e.run >= 3600 ? (e.run / 3600).toFixed(1) + "h" : Math.round(e.run / 60) + "m",
    what: chronicleText(e),
    // explicitly null, or fillRows leaves the progress bar showing at an
    // undefined width -- which is the stray red bar these rows had
    progress: null,
    note: ""
  })));
}


// Until a daughter can walk out the Matriline tab names the supercolony as a
// goal; after that it has a tab of its own (superpanel.js).
function superOpen() {
  return superReady() || nestList(game).length > 0;
}

function renderNetworkGoal() {
  const away = superOpen() || hiding(game) && !matrilineCount(game);
  setHidden(el("networkBox"), away);
  if (away) return;
  const progress = superProgress();
  setText(el("networkNote"), "Opens with an ant of tier " + progress.need + (progress.have ? " (tier " + progress.have + " so far)" : "") +
    ". From then the line can send daughters out to nests of their own, each as an ant it has been, and every nest keeps running at once.");
}

// What each kind of ground tints the paper of the atlas.
const GROUND_COLOURS = {
  forage: [138, 122, 84], aphid: [96, 132, 72], seedbed: [176, 152, 88],
  carrion: [128, 84, 72], midden: [104, 92, 80], ridge: [140, 136, 128],
  loam: [92, 70, 52], seep: [72, 110, 118], default: [120, 110, 90]
};

// "Deep loam, low ground" and what the height does to a march there
function groundText(cell) {
  if (!cell) return "";
  const word = heightWord(cell);
  return areaById(cell.area).name + (word ? ", " + word : "");
}

function edgeText(cell) {
  const edge = heightEdge(cell, true);
  const pct = Math.round((edge - 1) * 100);
  if (pct === 0) return "the ground favours no one";
  return pct > 0 ? "uphill, +" + pct + "% to it" : "downhill, " + pct + "% to it";
}

// and the wider levels' ground
const WORLD_COLOURS = {
  litter: [122, 92, 60], grass: [128, 140, 78], stone: [140, 136, 128], tree: [86, 120, 66],
  roots: [98, 76, 56], puddle: [72, 110, 128],
  meadow: [132, 146, 82], edge: [80, 112, 68], hedge: [100, 118, 70], knoll: [146, 138, 120],
  bare: [150, 128, 96], stream: [70, 112, 134],
  woodland: [74, 108, 64], steppe: [168, 150, 96], farmland: [150, 136, 82], hills: [132, 122, 104],
  scrub: [140, 126, 86], river: [76, 118, 120],
  plain: [150, 150, 96], forest: [70, 104, 62], interior: [176, 146, 98], mountains: [130, 126, 124],
  delta: [92, 126, 112], islands: [120, 140, 110],
  default: [120, 110, 90]
};

// A locked level is shown under fog from the same seed, so the player can see
// the land waiting for them. Nothing is kept until it opens.
const previewCells = {};
function shownCells(index) {
  const kept = levelCells(game, index);
  if (kept) return { cells: kept, open: index !== 1 || groundWon(game) };
  const h = game.hunt;
  if (!h || !h.land) return { cells: [], open: false };
  const key = h.land + "|" + index;
  if (!previewCells[key]) previewCells[key] = generateLevel(h.land, index) || [];
  return { cells: previewCells[key], open: false };
}

function mapReach() {
  return runPeakCount(game, "population");
}

function buildMapLevels() {
  const bar = el("mapLevels");
  if (!bar || bar.children.length) return;
  LEVELS.forEach((level, i) => {
    if (level.closed) return;
    const button = document.createElement("button");
    button.dataset.level = String(i);
    button.onclick = () => { mapLevel = i; render(); };
    bar.appendChild(button);
  });
}

function renderMapLevels() {
  buildMapLevels();
  const bar = el("mapLevels");
  if (!bar) return;
  const reach = mapReach();
  for (const button of bar.children) {
    const i = Number(button.dataset.level);
    const level = LEVELS[i];
    const open = levelOpen(game, i, reach);
    setText(button, level.name + " · " + level.span);
    button.classList.toggle("active", i === mapLevel);
    button.classList.toggle("locked", !open);
  }
}

// ------------------------------------------------------------------ the atlas
//
// Every level is drawn as one sheet of an atlas: paper, contours and water
// from the land seed, the thirty sectors cut along the ground (regions.js), and
// the colony's ground, its neighbours and its fights inked over the top. The
// sheet is painted once per board and recoloured only when what is held
// changes; the marks on top are drawn every frame.

const atlasPapers = new Map();
let atlasSheet = { key: "", image: null };
const atlasAnchors = new Map();

// the regions of the level on screen, and the cells they stand for
function mapBoard(index) {
  const h = game.hunt;
  if (!h || !h.land) return null;
  if (index === 0) {
    if (!Array.isArray(h.cells) || !h.cells.length) return null;
    const key = h.land + "|doorstep|" + (h.tier || 0);
    return { key, cells: h.cells, open: true, geo: doorstepRegions(h.land, h.tier, RINGS, SECTORS) };
  }
  const shown = shownCells(index);
  const geo = levelGeometry(h.land, index);
  if (!geo) return null;
  return { key: h.land + "|" + LEVELS[index].id, cells: shown.cells, open: shown.open, geo };
}

// Where a region's marks go: its middle, unless the region curls round so far
// that its middle is somewhere else, and then the point it grew from.
function anchorsOf(board) {
  let list = atlasAnchors.get(board.key);
  if (list) return list;
  const { map, points } = board.geo;
  list = map.centres.map((c, i) => regionAt(map, c.x, c.y) === i ? c : points[i]);
  if (atlasAnchors.size > 12) atlasAnchors.clear();
  atlasAnchors.set(board.key, list);
  return list;
}

// On the Territory the map grows with the colony: the rings it has reached
// and one beyond, and anything next to what it holds. Wider levels are seen
// whole once open; a locked level is all fog.
function territorySeen(cells) {
  let reach = 2;
  for (const c of cells) if (c.held) reach = Math.max(reach, c.ring + 1);
  // the neighbour's region stays under fog until the colony stands next to it
  const met = foeMet(game);
  return cells.map(c => c.foe ? met : c.held || c.ring <= reach || touchesHome(c) ||
    (c.adj || []).some(j => cells[j] && cells[j].held));
}

function atlasStates(index, board) {
  const { cells, open } = board;
  if (!open) return cells.map(() => "fog");
  if (index === 0) return cells.map(c => c.monster ? "rival" : c.held ? "held" : "open");
  if (index !== 1) return cells.map(c => c.rival ? "rival" : "open");
  const seen = territorySeen(cells);
  return cells.map((c, i) => !seen[i] ? "fog" : c.held ? "held" : c.foe ? "foe" : c.rival ? "rival" : "open");
}

function atlasImage(index, board, states, pick) {
  if (typeof document === "undefined") return null;
  const ground = board.cells.map(c => c.kind || c.area).join(",");
  const paperKey = board.key + "|" + ground;
  const key = paperKey + "|" + states.join(",") + "|" + pick;
  if (atlasSheet.key === key) return atlasSheet.image;
  atlasSheet = { key, image: null };
  // anything missing -- an old browser, the test shim -- and the marks are
  // drawn on bare background
  try {
    const size = board.geo.map.size;
    const off = document.createElement("canvas");
    if (!off || !off.getContext) return null;
    off.width = size;
    off.height = size;
    const octx = off.getContext("2d");
    if (!octx || !octx.createImageData || !octx.putImageData) return null;
    let paper = atlasPapers.get(paperKey);
    if (!paper) {
      paper = paintAtlas(board.geo.map, board.geo.elev, label => {
        const cell = label >= 0 ? board.cells[label] : null;
        return cell ? (GROUND_COLOURS[cell.area] || WORLD_COLOURS[cell.kind] || GROUND_COLOURS.default) : null;
      });
      if (atlasPapers.size > 8) atlasPapers.clear();
      atlasPapers.set(paperKey, paper);
    }
    const img = octx.createImageData(size, size);
    img.data.set(composeAtlas(board.geo.map, paper, states, pick));
    octx.putImageData(img, 0, 0);
    atlasSheet.image = off;
  } catch (e) {
    atlasSheet.image = null;
  }
  return atlasSheet.image;
}

// The Doorstep for the Supercolony tab (superpanel.js), painted again only when it
// has changed. Returns where each region is, or null while there is no board.
function superMap(canvas) {
  const board = mapBoard(0);
  if (!board) return null;
  const image = atlasImage(0, board, atlasStates(0, board), -1);
  const key = image ? atlasSheet.key : "";
  if (canvas.boardKey !== key && canvas.getContext) {
    canvas.boardKey = key;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (image) ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  }
  return { cells: board.cells, at: anchorsOf(board), view: REGION_VIEW };
}

// two blades crossed: a fight under way, or one just fought
function drawSwords(ctx, x, y, r, colour) {
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    ctx.lineWidth = Math.max(1.5, r * 0.22);
    ctx.beginPath();
    ctx.moveTo(x - r * side, y + r);
    ctx.lineTo(x + r * side, y - r);
    ctx.stroke();
    // the guard, across the blade near its hilt
    const gx = x - r * side * 0.55, gy = y + r * 0.55;
    ctx.lineWidth = Math.max(1, r * 0.16);
    ctx.beginPath();
    ctx.moveTo(gx - r * 0.3, gy - r * 0.3 * side);
    ctx.lineTo(gx + r * 0.3, gy + r * 0.3 * side);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArrow(ctx, from, to, r, colour) {
  const dx = to.x - from.x, dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  if (len < r * 2) return;
  const ux = dx / len, uy = dy / len;
  const end = { x: to.x - ux * r * 1.2, y: to.y - uy * r * 1.2 };
  ctx.save();
  ctx.strokeStyle = colour;
  ctx.fillStyle = colour;
  ctx.lineWidth = Math.max(1.5, r * 0.2);
  if (ctx.setLineDash) ctx.setLineDash([r * 0.6, r * 0.45]);
  ctx.beginPath();
  ctx.moveTo(from.x + ux * r, from.y + uy * r);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
  if (ctx.setLineDash) ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(end.x + ux * r * 0.9, end.y + uy * r * 0.9);
  ctx.lineTo(end.x - uy * r * 0.55, end.y + ux * r * 0.55);
  ctx.lineTo(end.x + uy * r * 0.55, end.y - ux * r * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function atlasLabel(ctx, text, x, y, px, colour, weight) {
  ctx.font = (weight || "") + " " + Math.round(px) + "px Georgia, 'Times New Roman', serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // a paper halo, so a name reads over a contour or a border
  ctx.lineWidth = Math.max(2, px * 0.28);
  ctx.strokeStyle = ATLAS_INK.paper;
  ctx.lineJoin = "round";
  if (ctx.strokeText) ctx.strokeText(text, x, y);
  ctx.fillStyle = colour;
  ctx.fillText(text, x, y);
}

// How hard each creature on the Doorstep would be to march on today, as the
// marks show it and the panel words it.
function cellDanger(cell) {
  if (!cell || !cell.monster) return null;
  if (!scouted(game, cell)) return UNKNOWN;
  return dangerOf(cellPower(game, cell, monsterPower(game)) * heightEdge(cell, true), combatPower(game));
}

// snow over the sheet: a white wash, and flakes that lie where they fell
function snow(ctx, size) {
  ctx.save();
  ctx.fillStyle = "rgba(246,250,253,0.5)";
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  let s = 7;
  const next = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) {
    ctx.beginPath();
    ctx.arc(next() * size, next() * size, size * (0.0012 + next() * 0.0022), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAtlas(ctx, size, index) {
  const board = mapBoard(index);
  if (!board) return;
  const level = LEVELS[index];
  const { cells, open } = board;
  const pick = index === 0 ? huntPick : open ? (mapPicks[index] ?? -1) : -1;
  const states = atlasStates(index, board);
  const image = atlasImage(index, board, states, pick);
  if (image && ctx.drawImage) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if ("imageSmoothingQuality" in ctx) ctx.imageSmoothingQuality = "high";
    ctx.drawImage(image, 0, 0, size, size);
    ctx.restore();
  }
  if (index < 2 && isWinter(game)) snow(ctx, size);
  const scale = size / 2 / REGION_VIEW;
  const at = p => ({ x: size / 2 + p.x * scale, y: size / 2 + p.y * scale });
  const anchors = anchorsOf(board).map(at);
  const mark = Math.max(5, size * 0.016);
  const px = Math.max(10, size * 0.024);
  // names of the ground only on a big sheet: on a phone they crowd the marks
  const wide = size >= 800;
  const nest = { x: size / 2, y: size / 2 };

  // the nest, or on a wider level the level below it
  ctx.beginPath();
  const inner = (index === 0 ? NEST_FRACTION * 0.9 : innerShare(index)) * scale;
  ctx.arc(nest.x, nest.y, inner, 0, Math.PI * 2);
  ctx.strokeStyle = ATLAS_INK.held;
  ctx.lineWidth = Math.max(1.5, size * 0.004);
  ctx.stroke();
  atlasLabel(ctx, index === 0 ? "nest" : LEVELS[index - 1].name.toLowerCase(), nest.x, index === 0 ? nest.y : nest.y + inner + px, px,
    ATLAS_INK.ink, "italic");

  // the names of the ground, where there is room to print them
  if (wide && open) {
    cells.forEach((c, i) => {
      if (states[i] === "fog" || c.rival || c.monster || c.seat) return;
      const name = index === 0 ? areaById(c.area).name : (kindOf(index, c.kind) || {}).name;
      if (name) atlasLabel(ctx, name, anchors[i].x, anchors[i].y, px * 0.7, ATLAS_INK.ink, "italic");
    });
  }

  if (index === 0) {
    // what lives on the doorstep, who stands guard, and the columns out
    cells.forEach((c, i) => {
      const a = anchors[i];
      if (c.monster) {
        // the colour says how hard, and the shape says it again for anyone
        // who cannot tell the colours apart: hollow is beatable, a second
        // ring round it is deadly
        const danger = cellDanger(c);
        const r = danger.id === "easy" ? mark * 0.85 : mark;
        ctx.beginPath();
        ctx.arc(a.x, a.y, r, 0, Math.PI * 2);
        ctx.fillStyle = DANGER_INK[danger.id];
        ctx.fill();
        ctx.strokeStyle = ATLAS_INK.ink;
        ctx.lineWidth = danger.id === "easy" ? 2.5 : 1.5;
        ctx.stroke();
        if (danger.id === "deadly") {
          ctx.beginPath();
          ctx.arc(a.x, a.y, mark * 1.55, 0, Math.PI * 2);
          ctx.strokeStyle = DANGER_INK.deadly;
          ctx.lineWidth = Math.max(2, mark * 0.3);
          ctx.stroke();
        }
        // a boss stands inside a diamond: it does not move, and it guards
        // the ground round it
        if (c.boss) {
          const d = mark * 2.2;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y - d);
          ctx.lineTo(a.x + d, a.y);
          ctx.lineTo(a.x, a.y + d);
          ctx.lineTo(a.x - d, a.y);
          ctx.closePath();
          ctx.strokeStyle = ATLAS_INK.ink;
          ctx.lineWidth = Math.max(1.5, mark * 0.25);
          ctx.stroke();
        }
      }
      if (c.guard > 0) {
        ctx.beginPath();
        ctx.arc(a.x + mark * 1.4, a.y - mark * 0.8, mark * 0.45, 0, Math.PI * 2);
        ctx.fillStyle = ATLAS_INK.ink;
        ctx.fill();
      }
    });
    for (const m of marchesOut(game)) {
      const cell = cells[m.cell];
      const a = anchors[m.cell];
      if (!cell || !a) continue;
      const trip = Math.max(1, travelTime(cell, game));
      const t = m.out > 0 ? 1 - m.out / trip : Math.max(0, m.home / trip);
      ctx.save();
      ctx.strokeStyle = ATLAS_INK.ink;
      ctx.lineWidth = Math.max(1, size * 0.003);
      if (ctx.setLineDash) ctx.setLineDash([mark * 0.5, mark * 0.5]);
      ctx.beginPath();
      ctx.moveTo(nest.x, nest.y);
      ctx.lineTo(a.x, a.y);
      ctx.stroke();
      ctx.restore();
      ctx.beginPath();
      ctx.arc(nest.x + (a.x - nest.x) * t, nest.y + (a.y - nest.y) * t, mark * 0.5, 0, Math.PI * 2);
      ctx.fillStyle = ATLAS_INK.held;
      ctx.fill();
      if (m.out > 0 && cell.monster) drawSwords(ctx, a.x, a.y - mark * 2.2, mark, ATLAS_INK.ink);
    }
  } else if (open) {
    // rival colonies, the nests taken from them, and on the Territory where
    // the next push goes and where the last fights were
    cells.forEach((c, i) => {
      if (states[i] === "fog") return;
      const a = anchors[i];
      if (c.rival) {
        ctx.beginPath();
        ctx.arc(a.x, a.y, mark, 0, Math.PI * 2);
        ctx.fillStyle = ATLAS_INK.rival;
        ctx.fill();
        ctx.strokeStyle = ATLAS_INK.ink;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        if (size >= 480) atlasLabel(ctx, shownAnt(c.rival), a.x, a.y + mark * 2, px * 0.8, ATLAS_INK.rival, "bold");
      } else if (c.seat) {
        ctx.beginPath();
        ctx.arc(a.x, a.y, mark * 1.25, 0, Math.PI * 2);
        ctx.fillStyle = ATLAS_INK.foe;
        ctx.fill();
        ctx.strokeStyle = ATLAS_INK.ink;
        ctx.lineWidth = 2;
        ctx.stroke();
        atlasLabel(ctx, territory(game).foe.name, a.x, a.y + mark * 2.4, px, ATLAS_INK.foe, "bold");
      } else if (c.taken) {
        ctx.beginPath();
        ctx.arc(a.x, a.y, mark, 0, Math.PI * 2);
        ctx.strokeStyle = ATLAS_INK.held;
        ctx.lineWidth = 2.5;
        ctx.stroke();
      }
    });
    if (index === 1 && territoryOpen(game)) {
      const t = territory(game);
      const next = t.auto !== false ? nextTarget(game) : -1;
      if (next >= 0 && anchors[next]) {
        // from the held ground next to it, or from the nest
        let from = nest, best = Infinity;
        for (const j of neighbours(cells[next])) {
          if (!cells[j] || !cells[j].held) continue;
          const d = Math.hypot(anchors[j].x - anchors[next].x, anchors[j].y - anchors[next].y);
          if (d < best) { best = d; from = anchors[j]; }
        }
        drawArrow(ctx, from, anchors[next], mark, ATLAS_INK.ink);
      }
      const aim = foeAim(game);
      if (aim && anchors[aim.from] && anchors[aim.to]) drawArrow(ctx, anchors[aim.from], anchors[aim.to], mark * 1.2, ATLAS_INK.foe);
      const now = Number.isFinite(t.clock) ? t.clock : 0;
      for (const event of t.log || []) {
        if (!Number.isFinite(event.at) || now - event.at > BATTLE_SHOWN || event.kind === "foe-came") continue;   // meeting her is no fight
        const a = anchors[event.cell];
        if (a) drawSwords(ctx, a.x + mark * 1.6, a.y - mark * 1.6, mark,
          event.won ? ATLAS_INK.ink : ATLAS_INK.rival);
      }
    }
  }

  // the scale and north, as on any sheet of an atlas
  // a round length, about a fifth of the way across
  const across = level.radius * 2;
  const step = Math.pow(10, Math.floor(Math.log10(across / 5)));
  const half = [5, 2, 1].map(k => k * step).find(v => v <= across / 5) || step;
  const bar = (half / across) * 2 * scale;
  const bx = size * 0.05, by = size * 0.95;
  ctx.fillStyle = ATLAS_INK.ink;
  ctx.fillRect(bx, by - 3, bar, 3);
  ctx.fillRect(bx, by - 8, 2, 8);
  ctx.fillRect(bx + bar - 2, by - 8, 2, 8);
  atlasLabel(ctx, scaleWord(half), bx + bar / 2, by - px * 0.9, px * 0.8, ATLAS_INK.ink);
  const nx = size * 0.94, ny = size * 0.07;
  ctx.beginPath();
  ctx.moveTo(nx, ny - mark * 1.4);
  ctx.lineTo(nx + mark * 0.6, ny + mark * 0.6);
  ctx.lineTo(nx, ny + mark * 0.2);
  ctx.lineTo(nx - mark * 0.6, ny + mark * 0.6);
  ctx.closePath();
  ctx.fillStyle = ATLAS_INK.ink;
  ctx.fill();
  atlasLabel(ctx, "N", nx, ny + mark * 1.6, px * 0.8, ATLAS_INK.ink, "bold");

  if (!open) {
    atlasLabel(ctx, level.name + (index === 1 ? " opens when all of the Doorstep is held" : " opens at " + fmt(level.unlockAt) + " ants"), size / 2, size * 0.06,
      px * 1.1, ATLAS_INK.ink, "bold");
  }
}

// which sector a click landed in, read off the same regions the sheet shows
function atlasCellAt(x, y, size) {
  const board = mapBoard(mapLevel);
  if (!board || !board.open) return -1;
  const scale = size / 2 / REGION_VIEW;
  const i = regionAt(board.geo.map, (x - size / 2) / scale, (y - size / 2) / scale);
  // ground under fog is unknown: tapping it shows nothing, rather than what is there
  return i >= 0 && atlasStates(mapLevel, board)[i] === "fog" ? -1 : i;
}

// The canvas is drawn at the size it is shown, so a full-width map on a phone
// or a large screen stays sharp instead of stretching a 320px picture.
function mapPixels(canvas) {
  const shown = canvas.clientWidth || 0;
  const ratio = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
  return Math.max(320, Math.min(1400, Math.round(shown * ratio) || 320));
}

// What the sheet on screen depends on. render() runs every frame, and a 1000px
// sheet with its lettering repainted sixty times a second for no change is a
// phone's battery spent on nothing; it is redrawn when this key changes.
let mapDrawn = "";
function mapKey(full) {
  const h = game.hunt || {};
  const parts = [mapLevel, full, game.settings.theme, huntPick, mapPicks[mapLevel] ?? -1,
    h.land, h.tier, levelOpen(game, mapLevel, mapReach()), isWinter(game)];
  const cells = mapLevel === 0 ? h.cells : levelCells(game, mapLevel);
  if (cells) parts.push(cells.map(c => (c.held ? 1 : 0) + (c.monster ? 2 : 0) + (c.rival ? 4 : 0) +
    (c.taken ? 8 : 0) + (c.foe ? 16 : 0) + (c.seat ? 32 : 0) + "." + (c.guard || 0) +
    (mapLevel === 0 && c.monster ? DANGER.indexOf(cellDanger(c)) : "")).join(""));
  if (mapLevel === 0) {
    // a column's dot moves about a pixel per 1/400 of its trip
    for (const m of marchesOut(game)) parts.push(m.cell + ":" + Math.round(m.out * 4) + ":" + Math.round(m.home * 4));
  } else if (mapLevel === 1 && territoryOpen(game)) {
    const t = territory(game);
    parts.push(t.auto !== false ? nextTarget(game) : -1, foeMapKey(game));
    const now = Number.isFinite(t.clock) ? t.clock : 0;
    parts.push((t.log || []).filter(e => Number.isFinite(e.at) && now - e.at <= BATTLE_SHOWN)
      .map(e => e.cell + (e.won ? "w" : "l")).join(","));
  }
  return parts.join("|");
}

function drawHuntMap() {
  const canvas = el("huntMap");
  if (!canvas || !canvas.getContext) return;
  const full = mapPixels(canvas);
  const key = mapKey(full);
  if (key === mapDrawn && canvas.width === full) return;
  mapDrawn = key;
  if (canvas.width !== full) canvas.width = full;
  if (canvas.height !== full) canvas.height = full;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, full, full);
  drawAtlas(ctx, full, mapLevel);
}

// what the hint and summary say on a wider level: read-only in this phase
function renderWorldInfo() {
  const level = LEVELS[mapLevel];
  const shown = shownCells(mapLevel);
  setHidden(el("huntControls"), true);
  setHidden(el("huntGarrison"), true);
  setHidden(el("territoryControls"), true);
  setHidden(el("territoryLog"), true);
  const fought = mapLevel === 1 && shown.open && territoryOpen(game);
  renderRival(game, fought);
  if (fought) { renderTerritory(shown.cells); return; }
  if (!shown.open) {
    setText(el("huntSummary"), level.name + ", " + level.span + " each way from the nest. " + level.note);
    setText(el("huntHint"), mapLevel === 1
      ? "It opens when the colony holds all the ground round the nest: " + heldCells(game).length + " of the " + CELLS +
        " regions on the Doorstep so far. The army takes them one at a time."
      : "It opens when the nest reaches " + fmt(level.unlockAt) + " ants. " + fmt(mapReach()) + " so far.");
    return;
  }
  const rivals = shown.cells.filter(c => c.rival).length;
  setText(el("huntSummary"), level.name + ", " + level.span + " each way from the nest. " + level.note +
    (rivals ? " " + rivals + (rivals === 1 ? " rival colony" : " rival colonies") + " in sight." : ""));
  const pick = mapPicks[mapLevel] ?? -1;
  const cell = pick >= 0 ? shown.cells[pick] : null;
  if (!cell) {
    setText(el("huntHint"), "Tap a sector to see what is there. The colony fights on the Doorstep for now.");
    return;
  }
  const kind = kindOf(mapLevel, cell.kind);
  const word = heightWord(cell);
  setText(el("huntHint"), (kind ? kind.name : cell.kind) + (word ? ", " + word : "") + ". " +
    (kind ? kind.note : "") +
    (cell.rival ? " " + capital(withAn(shownAnt(cell.rival))) + " colony holds it." : ""));
}

// what a boss is, or which boss stands over this one
function guardText(cell) {
  if (!cell || !cell.monster) return "";
  if (cell.boss) return " A boss: it never leaves this ground, and everything next to it fights harder while it lives.";
  const boss = guardOf(game, cell);
  return boss ? " " + (boss.name || "The " + cellName(boss)) + " guards this ground, so it fights harder here." : "";
}

// how the creatures on the Doorstep stand against the army, counted
function dangerSummary() {
  const count = {};
  for (const c of occupied(game)) {
    const d = cellDanger(c);
    count[d.id] = (count[d.id] || 0) + 1;
  }
  const parts = DANGER.concat([UNKNOWN]).filter(d => count[d.id]).map(d => count[d.id] + " " + d.name);
  if (!parts.length) return "";
  const bosses = bossesLeft(game);
  const reach = scoutReach(game);
  return "Out there now: " + parts.join(", ") + ". The near rings hold the weaker ones. " +
    (reach <= 1 ? "Only ring 1 can be seen from the nest; " + scoutsForRing(2, game) + " scouts would see ring 2."
      : "Your scouts see out to ring " + reach + "; " + fmt(scoutsForRing(reach + 1, game)) + " would see ring " + (reach + 1) + ".") +
    (bosses ? " " + (bosses === 1
      ? "A boss holds the ground in the diamond and never moves."
      : bosses + " bosses hold the ground in the diamonds and never move.") : "");
}

// The Territory, the one wider level that is fought over (territory.js). The
// colony pushes and defends on its own; all the player chooses is where next.
function territoryLine(event) {
  if (!event) return "";
  const cells = territory(game).cells;
  const cell = cells[event.cell];
  const kind = cell ? kindOf(1, cell.kind) : null;
  const where = (kind ? kind.name : "a sector") + " at ring " + (cell ? cell.ring : "?");
  const dead = Object.values(event.dead || {}).reduce((n, v) => n + v, 0);
  if (event.kind.startsWith("foe-")) return foeLine(game, event);
  if (event.kind === "sortie") {
    return "Took " + where + (event.foe ? " from " + event.foe : "") + (event.rival ? " and the " + shownAnt(event.rival) + " nest in it" : "") +
      (event.captured > 0 ? ", " + fmt(event.captured) + " brood carried home" : "") +
      (dead > 0 ? ", " + fmt(dead) + " lost" : ", nobody lost") + ".";
  }
  return (event.won ? "Patrollers held " : "Lost ") + where + " to the " + shownAnt(event.rival) +
    " colony" + (dead > 0 ? ", " + fmt(dead) + " Patrollers lost" : "") + ".";
}

function renderTerritory(cells) {
  const t = territory(game);
  const held = heldCount(game);
  const nests = nestsTaken(game);
  const seen = territorySeen(cells);
  const rivals = cells.filter((c, i) => c.rival && seen[i]).length;
  setText(el("huntSummary"), "Territory, 30 m each way from the nest. " + held + " of " + cells.length + " sectors held" +
    (nests ? ", " + nests + (nests === 1 ? " rival nest" : " rival nests") + " taken" : "") +
    (rivals ? ", " + rivals + (rivals === 1 ? " rival nest" : " rival nests") +
      (nests ? " still standing in sight" : " in sight") : "") +
    ". Hunting ×" + fmtFactor(territoryHuntMult(game)) + ".");
  const pick = mapPicks[1] ?? -1;
  const cell = pick >= 0 ? cells[pick] : null;
  const strength = offence(game);
  const cut = sprayCut(game);
  let hint;
  if (!cell) {
    const next = t.auto !== false ? nextTarget(game) : -1;
    hint = t.auto === false
      ? "The colony is holding what it has. Tick the box to let it push outward again."
      : next < 0
        ? cells.some((c, i) => c.foe && reachable(game, i))
          ? "Every sector the colony can reach is held, or belongs to " + t.foe.name + "."
          : "Every sector the colony can reach is held."
        : "The next push, every " + Math.round(sortieWait(game) / 60 * 10) / 10 + " minutes, goes where the arrow points" +
          (strength >= targetPower(game, cells[next]) ? "." : ", once the column is strong enough. It needs " +
            fmt(targetPower(game, cells[next])) + " and has " + fmt(strength) + ".");
    hint += " Tap a sector to choose where it goes instead. Neighbours push back every " +
      Math.round(RIVAL_RAID_SECONDS / 60) + " minutes, against Patrollers worth " + fmt(patrolDefence(game)) + ".";
  } else {
    const kind = kindOf(1, cell.kind);
    const word = heightWord(cell);
    hint = (kind ? kind.name : cell.kind) + (word ? ", " + word : "") + ". " + (kind ? kind.note : "");
    if (cell.held) {
      hint += cell.taken ? " Taken from " + withAn(shownAnt(cell.taken)) + " colony; it is the colony's now." : " The colony holds it.";
    } else {
      if (cell.rival) hint += " " + capital(withAn(shownAnt(cell.rival))) + " colony holds it.";
      hint += foeCellText(game, cell);
      hint += reachable(game, pick)
        ? " Taking it needs " + fmt(targetPower(game, cell)) + (cut > 0 ? " after the Sprayers" : "") +
          "; the column has " + fmt(strength) + "."
        : " Out of reach: take a sector next to it first.";
    }
  }
  setText(el("huntHint"), hint);
  const canPick = cell && !cell.held && reachable(game, pick);
  setHidden(el("territoryControls"), false);
  setHidden(el("territoryPick"), !canPick);
  setText(el("territoryPick"), t.pick === pick && canPick ? "Pushing here next" : "Push here next");
  setText(el("territoryTarget"), "");
  el("territoryAuto").checked = t.auto !== false;
  const log = (t.log || []).slice(0, 3).map(territoryLine).filter(Boolean);
  setHidden(el("territoryLog"), !log.length);
  if (log.length) setText(el("territoryLog"), log.join(" "));
}

function renderHunt() {
  const open = huntUnlocked(game);
  setHidden(el("huntLocked"), open);
  setHidden(el("huntBoard"), !open);
  if (!open) {
    setText(el("huntLocked"), "The ground beyond the nest is not yet the colony's concern. " +
      "It opens at " + fmt(RAID_UNLOCK) + " ants.");
    return;
  }
  const h = game.hunt;
  const held = heldCells(game).length;
  const there = occupied(game).length;
  const start = startRegion(h.land);
  const circles = circlesTaken(game);
  setText(el("huntSummary"),
    (isWinter(game) ? "It is winter, and everything out there is asleep. " : "") +
    (start ? "The nest stands in " + start.name.toLowerCase() + ". " : "") +
    held + " of " + CELLS + " regions held, " + LEVELS[0].span + " each way" +
    (circles > 0 ? ", " + circles + (circles === 1 ? " circle" : " circles") + " taken for good" : "") +
    " — ground is worth ×" + fmtFactor(huntTerritory(game)) + " food" + (dangerRule(game, "poor") ? ", as the regions held give nothing at this Danger" : "") + ". " +
    there + (there === 1 ? " thing is" : " things are") + " out there.");

  renderMapLevels();
  drawHuntMap();
  setHidden(el("dangerKey"), mapLevel !== 0);
  if (mapLevel > 0) { renderWorldInfo(); return; }
  // the same switch as on the Territory: the army takes its own ground by itself
  setHidden(el("territoryControls"), false);
  setHidden(el("territoryPick"), true);
  setHidden(el("territoryLog"), true);
  setText(el("territoryTarget"), groundWon(game) ? "" : "Hold all " + CELLS + " and the Territory opens.");
  el("territoryAuto").checked = pushAuto(game);
  setHidden(el("huntHint"), false);

  const cell = huntPick >= 0 ? cellAt(game, huntPick) : null;
  // nothing marches out of a nest whose entrance is closed (dig.js)
  // empty ground is walked onto once the circle's residents are gone
  const empty = cell && !cell.monster && !cell.held && canOccupyCell(game, cell);
  const canSend = !entranceClosed(game) && !colonySleeps(game) && population(game) > 0 && marchReady(game, maxMarches(game)) && cell && (cell.monster || empty);
  setHidden(el("huntControls"), !canSend);
  if (canSend) {
    const going = Math.min(1 - marchShare(game), Number(el("huntShare").value) || 0.5), now = homeDefence(game);
    const stays = now * (1 - going / Math.max(0.01, 1 - marchShare(game)));
    setText(el("huntStays"), !raidsUnlocked(game) ? "" : "Leaves " + fmt(stays) + " of " + fmt(now) + " at the nest. The next attack is " + fmt(attackerPower(game)) +
      " strong, in " + fmtTime(Math.max(0, raidCountdown())) + (stays < attackerPower(game) ? ", and would get in." : "."));
  }
  // the controls used to go without a word when the only column was out by itself
  const allOut = !canSend && cell && (cell.monster || empty) && !entranceClosed(game) && !colonySleeps(game) && population(game) > 0 && !marchReady(game, maxMarches(game));
  setText(el("huntWhy"), !allOut ? "" : (maxMarches(game) === 1 ? "The colony can have one column out, and it is out now." : "All " + maxMarches(game) + " columns are out.") +
    (pushAuto(game) && marchesOut(game).some(m => m.auto) ? " It was sent by itself: untick \"push outward on its own\" to keep it for yourself, or wait until it is home." : " Wait until it is home, or call it back.") +
    (maxMarches(game) < 4 ? " War Parties in Adaptations allows more at once." : ""));
  if (canSend && empty) {
    setText(el("huntTarget"), "Empty " + groundText(cell).toLowerCase() + " at ring " + cell.ring +
      ", nothing on it. A column of any size takes it by walking there.");
  } else if (canSend) {
    setText(el("huntTarget"), cellName(cell) + " at ring " + cell.ring +
      " on " + groundText(cell).toLowerCase() + " (" + edgeText(cell) + ")" +
      (scouted(game, cell)
        ? ", strength " + fmt(cellPower(game, cell, monsterPower(game)) * heightEdge(cell, true)) +
          " against your " + fmt(combatPower(game)) + ": " + cellDanger(cell).name + "."
        : ": strength unknown. " + fmt(scoutsForRing(cell.ring, game)) + " scouts would reach ring " + cell.ring + ".") +
      guardText(cell));
  }
  // Posting a Guard is the other half of the board. A held region answers its
  // own door with the Guards and workers posted there, half the army at home and
  // every Patroller; if it falls, those posted there fall with it.
  const canGarrison = cell && cell.held && !cell.monster;
  const free = garrisonAvailable(game);
  setHidden(el("huntGarrison"), !canGarrison);
  if (canGarrison) {
    const housed = housedGuards(game);
    const help = (housed > 0 ? " The " + fmt(housed) + " soldiers of the guard chamber keep watch over all held ground, " +
      String(Math.round(guardsPerRegion(game) * 10) / 10) + " to a region, and come together where something walks in." : " A guard chamber would keep watch over it.") +
      " With half the rest of the army and every Patroller that is " + fmt(regionDefence(game, cell)) + " in all.";
    const workers = postedWorkers(game);
    const crew = fmt(workers) + (workers === 1 ? " worker" : " workers") + " posted here";
    setText(el("huntGarrisonState"), entranceClosed(game)
      ? "The entrance is closed and the workers of this region are inside. Whatever walks in takes it" +
        (cell.guard > 0 ? ", and the " + cell.guard + (cell.guard === 1 ? " Guard" : " Guards") + " posted here with it." : ", and no ant dies for it.")
      : cell.guard > 0
      ? cell.guard + (cell.guard === 1 ? " Guard" : " Guards") + " and " + crew +
        " hold this region. If it falls, they all die with it." + help
      : free > 0
        ? "Only " + crew + ". If something takes it, they die with it. " + free + " Guard" +
          (free === 1 ? "" : "s") + " free to post here." + help
        : "Only " + crew + ". If something takes it, they die with it. No Guard is free: train one in Units." + help);
    if (!(cell.guard > 0) && winterGround(game).includes(huntPick)) {
      setText(el("huntGarrisonState"), habitatOf(game) === "farmland"
        ? "Taken this winter. It pays at the thaw, and the colony stays on it."
        : couldHold(game, cell) ? "Taken this winter. It pays at the thaw, and the colony is strong enough to stay on it."
        : "Taken this winter. It pays at the thaw, and then the " + crew + " walk home, because they could not hold it in spring. A Guard posted here would keep it." +
          (free > 0 ? "" : " No Guard is free: train one in Units."));
    }
    setHidden(el("huntPost"), free <= 0);
    setHidden(el("huntUnpost"), !cell.guard);
  }

  setText(el("huntHint"), cell
    ? (groundText(cell) + ". " + (cell.monster ? ((canSend ? "" : cellName(cell) + ", ring " + cell.ring + ", " + cellDanger(cell).name + ".") + guardText(cell)).trim() : cell.held
        ? (cell.nest ? "Held. Nest " + cell.nest + " lives here." : cell.wait ? "Lost, but still watched. What took it comes back in " + fmtTime(cell.watch) + " and has to win once more. Until then it pays as before." : "Held. Nothing to fight here.")
        : guardOf(game, cell)
          ? "Empty ground, but " + (guardOf(game, cell).name || "the " + cellName(guardOf(game, cell))) + " guards it: it cannot be taken while the boss lives."
          : "Empty ground — nothing holds it.") +
        (cell.lost && !cell.held ? " It was the colony's until it fell. Half the army at home, less the guards, and the Patrollers take it back once they are strong enough: together they are worth " +
          fmt(retakeForce(game)) + "." : "")).trim()
    : (entranceClosed(game)
      ? "The entrance is closed, so nothing marches out. Open it in the Dig tab to send the army. "
      : colonySleeps(game) ? "The colony sleeps until the thaw, so nothing marches out. "
      : "Pick a cell to choose where to send the army. ") + dangerSummary());

  // War Parties buys more than one column, so this is a list now. Each says
  // where it is and what it took with it; the last line says what is left at
  // the gate, which is the number the decision actually turns on.
  const out = marchesOut(game);
  const max = maxMarches(game);
  keepPlace(el("huntMarch"), out.length > 0);
  keepPlace(el("huntRecall"), out.some(m => m.home <= 0));
  if (out.length) {
    const lines = out.map(m => {
      const target = cellAt(game, m.cell);
      const who = Math.round(m.share * 100) + "%";
      if (m.home > 0) return who + " marching home, " + Math.ceil(m.home) + "s";
      if (m.out > 0) {
        return who + " on the road to " +
          (target ? cellName(target) || "empty ground" : "the field") +
          ", " + Math.ceil(m.out) + "s out";
      }
      return who + " fighting at " + (target ? cellName(target) || "empty ground" : "the field");
    });
    const home = Math.round((1 - marchShare(game)) * 100);
    lines.push(out.length + " of " + max + " column" + (max === 1 ? "" : "s") +
      " in the field. " + home + "% of your strength is at the gate.");
    setText(el("huntMarch"), lines.join(" · "));
  }
}

// --------------------------------------------------------------- the trophies
// Every grade pays a DIFFERENT kind, so the note is a ladder rather than a
// number. It lists EVERY grade the creature can give, held or not, because a
// trophy you have not taken is the one you most need to know the value of --
// the wall is a catalogue of what is out there as much as a record of what you
// have beaten.
function trophyNote(m) {
  const grade = trophyGrade(game, m.id);
  const top = topGradeFor(m);
  const band = bandById(m.band);
  const mult = bandMultiplier(game, m.band);
  const kills = trophyKills(game, m.id);
  const lines = [];

  lines.push((m.trophy ? m.trophy.name : m.name) + " — from a " + m.name + ".");
  lines.push("Band: " + band.name + ". Deepest grade it can ever give: " + top + ".");
  lines.push(grade > 0
    ? "You hold it at grade " + grade + " of " + top + ", from " + kills +
      (kills === 1 ? " kill." : " kills.")
    : "Not taken. Beat one and it is yours at grade 1, whatever it was wearing.");

  lines.push("", "WHAT EACH GRADE GIVES");
  for (let g = 1; g <= top; g++) {
    const kind = trophyKindAt(m, g);
    if (!kind) continue;
    const value = trophyGradeValue(m, g) * mult;
    lines.push((g <= grade ? "◆ " : "◇ ") + "grade " + g + " — +" +
      (100 * value).toFixed(1) + "% " + kindName(kind) +
      (g <= grade ? "" : "  (not yet)"));
  }
  lines.push("Grades stack: holding grade " + top + " pays every line above.");

  if (grade < top) {
    lines.push("", "HOW TO RAISE IT",
      "Beat one wearing a deeper word — a Great, a Gravid, an Ancient — or simply " +
      "beat enough of them. Luck can slow a grade down; it can never block one.");
  }

  lines.push("", "BAND — " + band.name,
    "Multiplies every figure above by ×" + fmtFactor(mult) +
    ", rising to ×" + fmtFactor(band.complete) + " with all " +
    bandMonsters(m.band).length + " of the band taken. " +
    bandHeld(game, m.band) + " so far.");
  return lines.join("\n");
}

let trophyRows = null;

function buildTrophies() {
  const host = el("trophyBands");
  if (!host || trophyRows) return;
  trophyRows = {};
  for (const band of BANDS) {
    const box = document.createElement("div");
    box.className = "trophy-band";
    const head = document.createElement("h2");
    head.textContent = band.name;
    const note = document.createElement("p");
    note.className = "dim";
    note.textContent = band.note;
    const state = document.createElement("p");
    state.className = "trophy-state";
    const grid = document.createElement("div");
    grid.className = "trophy-grid";
    box.appendChild(head);
    box.appendChild(note);
    box.appendChild(state);
    box.appendChild(grid);
    host.appendChild(box);
    const cards = {};
    for (const m of bandMonsters(band.id)) {
      const card = document.createElement("div");
      card.className = "trophy";
      const name = document.createElement("b");
      const pips = document.createElement("span");
      pips.className = "trophy-pips";
      const gives = document.createElement("span");
      gives.className = "trophy-gives";
      card.appendChild(name);
      card.appendChild(pips);
      card.appendChild(gives);
      // title and body are plain values; only note may be a function -- a
      // function here is printed as its own source, which is what "() => m.name"
      // was doing in the inspector
      watch(card, { title: m.name, body: m.note, note: () => trophyNote(m) });
      grid.appendChild(card);
      cards[m.id] = { card, name, pips, gives };
    }
    trophyRows[band.id] = { box, state, cards };
  }
}

function renderTrophies() {
  buildTrophies();
  if (!trophyRows) return;
  setText(el("trophyIntro"),
    trophyCount(game) + " of " + MONSTERS.length + " taken. What a colony beats, it keeps — " +
    "and what it wore when you beat it decides how good the trophy is, so the deep " +
    "ground is where the best of them are." + (hiding(game) ? " Each comes onto the wall when it is taken." : ""));
  for (const band of BANDS) {
    const row = trophyRows[band.id];
    const all = bandMonsters(band.id);
    const have = bandHeld(game, band.id);
    const done = bandComplete(game, band.id);
    setHidden(row.box, hiding(game) && !have);
    setText(row.state, have + " of " + all.length + (done ? " — complete" : "") +
      "   ·   the band multiplies what its trophies give by ×" +
      fmtFactor(bandMultiplier(game, band.id)) +
      (done ? "" : ", ×" + fmtFactor(band.complete) + " when it is finished"));
    for (const m of all) {
      const ui = row.cards[m.id];
      const grade = trophyGrade(game, m.id);
      const kills = trophyKills(game, m.id);
      setHidden(ui.card, hiding(game) && !(grade > 0));
      setClass(ui.card, "trophy" + (grade > 0 ? " held" : ""));
      setText(ui.name, grade > 0 ? (m.trophy ? m.trophy.name : m.name) : "— — —");
      const top = topGradeFor(m);
      let pips = "";
      for (let i = 1; i <= top; i++) pips += i <= grade ? "\u25c6" : "\u25c7";
      setText(ui.pips, grade > 0 ? pips + "  " + kills + (kills === 1 ? " kill" : " kills") : "");
      // what it is actually giving, which is the whole reason to hold one
      const effects = trophyEffects(game, m.id);
      setText(ui.gives, effects.length
        ? effects.map(e => "+" + (100 * e.value).toFixed(1) + "% " + kindName(e.kind)).join(", ")
        : "");
    }
  }
}

function renderFighters() {
  const list = el("combatList");
  const rows = [];
  for (const id of Object.keys(CASTES)) {
    const each = combatPerCaste(game, id);
    const held = game.ants[id];
    if (each <= 0 || held <= 0) continue;
    rows.push({ name: CASTES[id].name, held, each, total: held * each });
  }
  rows.sort((a, b) => b.total - a.total);
  while (list.children.length > rows.length) list.removeChild(list.lastChild);
  while (list.children.length < rows.length) {
    const li = document.createElement("li");
    li.className = "fighter-row";
    li.innerHTML = "<b></b><span></span><i></i>";
    list.appendChild(li);
  }
  rows.forEach((r, i) => {
    const li = list.children[i];
    li.querySelector("b").textContent = r.name;
    li.querySelector("span").textContent = fmt(r.held) + " × " + fmt(r.each) + " each";
    li.querySelector("i").textContent = fmt(r.total);
  });
  const none = el("combatNone");
  none.hidden = rows.length > 0;
  if (rows.length === 0) {
    none.textContent = "Nobody is there to fight yet. Every ant fights from the day it hatches, and soldiers hardest.";
  }
}

function exchangeAmount() {
  const n = parseAmount(el("exchangeAmount").value);
  return isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function renderExchange() {
  const panel = el("exchangePanel");
  panel.hidden = !exchangeReady(game);
  if (panel.hidden) return;
  const rate = foodPerProtein(game);
  el("exchangeRate").textContent =
    "One protein is worth " + fmt(rate) + " food at what the colony earns right now. " +
    "The pit keeps a cut both ways — you get " + Math.round(EXCHANGE_RETURN * 100) +
    "% of that trading either direction, so there is nothing to be made going round in a circle.";
  const n = exchangeAmount();
  const canSell = n > 0 && n <= Math.floor(game.protein);
  const cost = n > 0 ? proteinPurchaseCost(game, n) : 0;
  const canBuy = n > 0 && cost <= game.food;
  el("btnSellProtein").disabled = !canSell;
  el("btnBuyProtein").disabled = !canBuy;
  el("exchangePreview").textContent = n <= 0
    ? "Type how much protein to trade."
    : fmt(n) + " protein sells for " + fmt(proteinSaleValue(game, n)) + " food" +
      (canSell ? "" : " (you have " + fmt(game.protein) + ")") +
      " · buying " + fmt(n) + " costs " + fmt(cost) + " food" +
      (canBuy ? "" : " (you can afford " + fmt(affordableProtein()) + ")");
}

// Combat became three things -- the fight, the army, and the pit -- so it takes
// the same sub-tab shape Upgrades, Achievements and Settings already use rather
// than growing into one long column.
const COMBAT_TABS = [
  { id: "overview", name: "Overview" },
  { id: "units", name: "Units" },
  { id: "hunt", name: "Hunt" },
  { id: "trophies", name: "Trophies" },
  { id: "trade", name: "Trade" }
];
let combatTab = "overview";

function selectCombatTab(name) {
  combatTab = name;
  COMBAT_TABS.forEach(tab => {
    el("combatPanel-" + tab.id).hidden = tab.id !== name;
  });
  for (const button of el("combatTabs").children) {
    button.classList.toggle("active", button.dataset.tab === name);
  }
  render();
}

// The sub-tabs of a page that have something on them. One that is left open when it
// goes (the setting was switched back on) gives way to the first.
function showSubTabs(bar, on, active, select) {
  let first = null;
  for (const button of el(bar).children) {
    const show = on(button.dataset.tab);
    setHidden(button, !show);
    if (show && first === null) first = button.dataset.tab;
    if (!show && button.dataset.tab === active) active = null;
  }
  if (active === null && first !== null) select(first);
}

function buildCombatTabs() {
  COMBAT_TABS.forEach(tab => {
    const button = document.createElement("button");
    button.textContent = tab.name;
    button.dataset.tab = tab.id;
    button.onclick = () => { combatTabChosen = true; selectCombatTab(tab.id); };
    el("combatTabs").appendChild(button);
  });
  selectCombatTab("overview");
}

// The Units menu is bought with a trial, not with a resource: Endless Siege
// demands soldiers, so surviving it is what teaches the colony to make better
// ones. Until then the menu says so plainly rather than being hidden.
function unitsUnlocked() {
  return bestTrialLevel(game, "siege") > 0;
}

const rankRows = {};

function buildRanks() {
  const list = el("rankList");
  SOLDIER_RANKS.forEach((rank, index) => {
    const row = document.createElement("div");
    row.className = "rank-row";

    const art = document.createElement("div");
    art.className = "caste-art";
    art.appendChild(spriteFor(rank.id, 3));

    const body = document.createElement("div");
    body.innerHTML = '<span class="rank-name"></span><span class="rank-role"></span>' +
      '<span class="rank-stat"></span>';

    const count = document.createElement("div");
    count.className = "rank-count";

    const train = document.createElement("div");
    train.className = "rank-train";
    const button = document.createElement("button");
    const note = document.createElement("span");
    note.className = "dim";
    train.append(button, note);
    // the promotion this row offers is INTO the next rank, so the last row has none
    button.onclick = () => {
      const result = trainSoldiers(index, trainAmount());
      if (result) lastTraining = Object.assign({ rank: SOLDIER_RANKS[index + 1].id }, result);
      render();
    };

    row.append(art, body, count, train);
    watch(row, {
      title: CASTES[rank.id].name,
      body: CASTES[rank.id].role,
      note: () => rankNote(rank, index)
    });
    rankRows[rank.id] = { row, button, note,
      name: body.querySelector(".rank-name"),
      role: body.querySelector(".rank-role"),
      stat: body.querySelector(".rank-stat"),
      count };
    list.appendChild(row);
  });
}

function rankNote(rank, index) {
  const held = game.ants[rank.id] || 0;
  const lines = [fmt(held) + " in the colony, " + fmt(combatPerRank(game, rank.id)) +
    " strength each — " + fmt(held * combatPerRank(game, rank.id)) + " in total."];
  lines.push(rank.hunt > 0
    ? "Hunts at " + fmt(rank.hunt * 100) + "% of a plain soldier's rate."
    : "Never hunts. She holds the tunnel and nothing else.");
  const next = SOLDIER_RANKS[index + 1];
  if (!next) {
    lines.push("", "The highest grade there is. Nothing promotes out of here.");
    return lines.join("\n");
  }
  lines.push("", "TRAINING INTO " + CASTES[next.id].name.toUpperCase(),
    "  · " + fmt(next.cost) + " protein each",
    "  · " + Math.round(next.loss * 100) + "% of them do not survive it",
    "  · " + fmt(next.power) + "× a plain soldier at the gate, hunting at " +
      (next.hunt > 0 ? fmt(next.hunt * 100) + "%" : "nothing"),
    "  · you can afford to train " + fmt(trainableCount(index)) + " right now");
  return lines.join("\n");
}

function trainAmount() {
  const n = parseAmount(el("trainAmount").value);
  return isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

let lastTraining = null;

// The specialists open with the Territory, not with the Siege: they are jobs
// for the wider map, so a colony can have them before it has any grades.
const specialistRows = {};

function specialistAmount() {
  const n = parseAmount(el("specialistAmount").value);
  return isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

function specialistStat(job) {
  const parts = [];
  if (job.march > 0) parts.push(fmt(job.march) + "× on a push");
  if (job.patrol > 0) parts.push(fmt(job.patrol) + "× holding ground");
  parts.push(fmt(job.gate) + "× at the gate");
  parts.push(job.hunt > 0 ? "hunts at " + fmt(job.hunt * 100) + "%" : "never hunts");
  return parts.join(" · ");
}

function buildSpecialists() {
  const list = el("specialistList");
  SPECIALISTS.forEach(job => {
    const row = document.createElement("div");
    row.className = "rank-row";
    const art = document.createElement("div");
    art.className = "caste-art";
    art.appendChild(spriteFor(job.id, 3));
    const body = document.createElement("div");
    body.innerHTML = '<span class="rank-name"></span><span class="rank-role"></span>' +
      '<span class="rank-stat"></span>';
    const count = document.createElement("div");
    count.className = "rank-count";
    const train = document.createElement("div");
    train.className = "rank-train";
    const button = document.createElement("button");
    const note = document.createElement("span");
    note.className = "dim";
    train.append(button, note);
    button.onclick = () => { trainSpecialists(job.id, specialistAmount()); render(); };
    row.append(art, body, count, train);
    watch(row, { title: CASTES[job.id].name, body: CASTES[job.id].role,
      note: () => fmt(game.ants[job.id] || 0) + " in the colony. In plain soldiers she is worth " +
        specialistStat(job) + ". Trained from a plain soldier for " + fmt(job.cost) +
        " protein; nobody dies of it." });
    specialistRows[job.id] = { row, button, note, count,
      name: body.querySelector(".rank-name"), role: body.querySelector(".rank-role"),
      stat: body.querySelector(".rank-stat") };
    list.appendChild(row);
  });
}

function renderSpecialists() {
  const open = huntUnlocked(game);
  el("specialistBody").hidden = !open;
  if (!open) return false;
  el("specialistIntro").textContent =
    "Field jobs, trained from plain soldiers. Raiders and Sprayers lead each push and Raiders " +
    "bring rival brood home; Patrollers hold taken ground on both maps and take back what falls. Too many Raiders leave the nest's own door weak.";
  const n = specialistAmount();
  for (const job of SPECIALISTS) {
    const ui = specialistRows[job.id];
    const held = game.ants[job.id] || 0;
    setText(ui.name, CASTES[job.id].name);
    setText(ui.role, CASTES[job.id].role);
    setText(ui.stat, specialistStat(job));
    setText(ui.count, fmt(held));
    ui.row.classList.toggle("locked", held <= 0);
    const can = Math.min(n, specialistTrainable(job.id));
    ui.button.disabled = can <= 0;
    setText(ui.button, "Train " + fmt(can) + " → " + CASTES[job.id].name);
    setText(ui.note, fmt(job.cost) + " protein each");
  }
  el("specialistNote").textContent = "Protein banked: " + fmt(game.protein) + ". " +
    fmt(game.ants.soldier || 0) + " plain soldiers to train from.";
  return true;
}

function renderUnits() {
  const open = unitsUnlocked();
  const jobs = renderSpecialists();
  el("unitsLocked").hidden = open || jobs && hiding(game) && !met(game, "tab.challenges");
  el("unitsBody").hidden = !open;
  if (!open) {
    el("unitsLocked").textContent =
      "Locked. Clear one level of Endless Siege on the Trials tab to open soldier grades." +
      (jobs ? " The specialists below are another matter: they opened with combat."
        : " The specialists open sooner, with combat.");
    return;
  }
  el("unitsIntro").textContent =
    "Each grade fights harder and hunts worse, so an army of guards brings home no protein. " +
    "Surviving a raid promotes " + Math.round(VETERAN_SHARE * 100) + "% of the rank and file to " +
    "Majors; every grade above that is bought here, paid for in ants.";

  const n = trainAmount();
  SOLDIER_RANKS.forEach((rank, index) => {
    const ui = rankRows[rank.id];
    const held = game.ants[rank.id] || 0;
    const next = SOLDIER_RANKS[index + 1];
    setText(ui.name, CASTES[rank.id].name);
    setText(ui.role, CASTES[rank.id].role);
    setText(ui.stat, fmt(combatPerRank(game, rank.id)) + " each" +
      (rank.hunt > 0 ? " · hunts at " + fmt(rank.hunt * 100) + "%" : " · never hunts"));
    setText(ui.count, fmt(held));
    ui.row.classList.toggle("locked", held <= 0);

    ui.button.hidden = !next;
    ui.note.hidden = !next;
    if (!next) return;
    const can = Math.min(n, trainableCount(index));
    ui.button.disabled = can <= 0;
    setText(ui.button, "Train " + fmt(can) + " → " + CASTES[next.id].name);
    setText(ui.note, fmt(next.cost) + " protein each · " +
      Math.round(next.loss * 100) + "% die");
  });

  const record = [];
  if (lastTraining) {
    record.push("Last training: " + fmt(lastTraining.trained) + " became " +
      CASTES[lastTraining.rank].name + "s" +
      (lastTraining.lost > 0 ? ", " + fmt(lastTraining.lost) + " did not survive it" : ", none lost") +
      " — " + fmt(lastTraining.spent) + " protein.");
  }
  record.push(fmt(game.stats.trained || 0) + " promoted in this matriline, " +
    fmt(game.stats.trainingDeaths || 0) + " lost to it.");
  el("trainRecord").textContent = record.join(" ");
  el("trainNote").textContent = "Protein banked: " + fmt(game.protein) +
    ". Hunting brings home " + fmt(huntRate(game)) + "/s from " +
    fmt(huntingSoldiers(game)) + " effective hunters of " + fmt(soldierCount(game)) + " bodies.";
}

// The library is written once and updated in place, like every other list that
// redraws each frame -- rebuilding nodes under the cursor is what broke clicking
// on the upgrade cards.
const libraryRows = {};

function buildLibrary() {
  const list = el("libraryList");
  LIBRARY_GROUPS.forEach(group => {
    const section = document.createElement("section");
    section.className = "library-group";
    const head = document.createElement("h2");
    head.textContent = group.name;
    section.appendChild(head);
    LIBRARY.filter(entry => entry.group === group.id).forEach(entry => {
      const row = document.createElement("div");
      row.className = "library-entry";
      row.innerHTML = '<div class="library-term"><b></b><span class="library-new" hidden>new</span></div><span class="library-text"></span>' +
        '<span class="library-more" hidden></span>';
      watch(row, { title: entry.ant ? antBoth(entry.ant) : entry.term, body: entry.ant ? entry.behind : entry.short,
        note: () => entryState(game, entry) >= 2
          ? entry.full
          : "The colony knows of this but has not done it yet. Do it once and it is written up in full." });
      libraryRows[entry.id] = { row, section, term: row.querySelector("b"),
        mark: row.querySelector(".library-new"),
        text: row.querySelector(".library-text"),
        more: row.querySelector(".library-more") };
      section.appendChild(row);
    });
    list.appendChild(section);
  });
}

// Library holds two things you read rather than press: what the words mean, and
// what has changed since you were last here.
// One page per category rather than one scroll through all of them. At 38
// entries the single list already needed scrolling to reach the group you
// wanted, and it only grows.
const LIBRARY_TABS = [{ id: "new", name: "New" }].concat(LIBRARY_GROUPS.map(g => ({ id: g.id, name: g.name })))
  .concat([{ id: "news", name: "News" }, { id: "updates", name: "What changed" }]);
let libraryTab = LIBRARY_GROUPS[0].id;
// The pages met since the Library was last open. They keep their mark for as long as
// it stays open this time, and stand together on the page New.
let newPages = null;
function openLibrary() {
  const before = game.seen.library || 0;
  if (!newPages) {
    // everything is new to somebody who has never been here, so nothing is marked
    newPages = new Set(before ? libraryNew(game) : []);
    if (newPages.size) selectLibraryTab("new"); else if (libraryTab === "new") selectLibraryTab(LIBRARY_GROUPS[0].id);
  } else if (before) libraryNew(game).forEach(id => newPages.add(id));
  markSeen("library", libraryCounts(game).known);
}

function selectLibraryTab(name) {
  libraryTab = name;
  el("libraryPanel-terms").hidden = name === "updates" || name === "news";
  el("libraryPanel-updates").hidden = name !== "updates";
  el("libraryPanel-news").hidden = name !== "news";
  for (const button of el("libraryTabs").children) {
    button.classList.toggle("active", button.dataset.tab === name);
  }
  if (name === "updates") markSeen("updates", latestVersion());
  render();
}

// Sub-tab bars were plain buttons, so there was nowhere for a dot to go -- and
// a player had no way to see that a track had moved or that an instinct had
// become affordable without opening each page.
function markSubTab(bar, id, count) {
  const node = el(bar);
  if (!node) return;
  for (const button of node.children) {
    if (button.dataset.tab !== id) continue;
    const badge = button.children[0];
    if (!badge) continue;
    badge.hidden = !(count > 0);
    setText(badge, count > 0 ? (count > 99 ? "99+" : String(count)) : "");
  }
}

function buildLibraryTabs() {
  LIBRARY_TABS.forEach(tab => {
    const button = document.createElement("button");
    button.textContent = tab.name;
    button.dataset.tab = tab.id;
    button.onclick = () => selectLibraryTab(tab.id);
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.hidden = true;
    button.appendChild(badge);
    el("libraryTabs").appendChild(button);
  });
  selectLibraryTab(LIBRARY_GROUPS[0].id);
}

function buildUpdates() {
  const list = el("updatesList");
  UPDATES.forEach((entry, index) => {
    const box = document.createElement("section");
    box.className = "update" + (index === 0 ? " newest" : "");
    const head = document.createElement("div");
    head.className = "update-head";
    head.innerHTML = '<b></b><span class="update-version"></span>';
    head.querySelector("b").textContent = entry.name;
    head.querySelector(".update-version").textContent = entry.version;
    box.appendChild(head);
    const changes = document.createElement("ul");
    changes.className = "update-changes";
    entry.changes.forEach(line => {
      const item = document.createElement("li");
      item.textContent = line;
      changes.appendChild(item);
    });
    box.appendChild(changes);
    list.appendChild(box);
  });
}

function renderUpdates() {
  el("updatesIntro").textContent =
    "What has changed, newest first. The colony you are running is on " +
    latestVersion() + ".";
}

function renderLibraryTabs() {
  const known = {};
  for (const e of LIBRARY) if (!known[e.group] && entryState(game, e) >= 1) known[e.group] = true;
  showSubTabs("libraryTabs", tab => tab === "new" ? !!newPages && newPages.size > 0 : !hiding(game) || tab === "updates" || (tab === "news" ? (momentState(game).past || []).length > 0 : !!known[tab]),
    libraryTab, selectLibraryTab);
  markSubTab("libraryTabs", "new", newPages ? newPages.size : 0);
  markSubTab("libraryTabs", "updates", updatesUnread(game) ? 1 : 0);
}

function renderLibrary() {
  const counts = libraryCounts(game);
  el("libraryTally").textContent = counts.known + " of " + counts.total + " entries";
  el("libraryHint").textContent = counts.expanded + " written up in full" +
    (counts.known > counts.expanded
      ? " — the rest fill in as the colony does them" : "");
  LIBRARY_GROUPS.forEach(group => {
    let shown = 0;
    const onThisPage = group.id === libraryTab;
    LIBRARY.filter(e => e.group === group.id).forEach(entry => {
      const ui = libraryRows[entry.id];
      const at = entryState(game, entry);
      const isNew = !!newPages && newPages.has(entry.id), here = at >= 1 && (libraryTab === "new" ? isNew : onThisPage);
      ui.row.hidden = !here;
      if (here) shown++;
      ui.mark.hidden = !isNew;
      ui.row.classList.toggle("full", at >= 2);
      setText(ui.term, entry.ant ? antBoth(entry.ant) : entry.both ? bothWords(entry.both) : entry.term);
      setText(ui.text, entry.ant && at >= 2 ? ANT_WORDS[entry.ant][3] + " · tier " + tierOf(entry.ant) + " · " + entry.behind : entry.short);
      ui.more.hidden = at < 2;
      if (at >= 2) setText(ui.more, entry.full);
    });
    const any = LIBRARY.find(e => e.group === group.id);
    if (any) libraryRows[any.id].section.hidden = shown === 0;
  });
  // a page with nothing discovered on it yet says so, rather than being blank
  const here = LIBRARY.filter(e => e.group === libraryTab && entryState(game, e) >= 1).length;
  el("libraryEmpty").hidden = here > 0 || libraryTab === "new";
}

function renderRaid() {
  const active = raidsUnlocked(game);
  el("tabButton-combat").hidden = !active;
  if (!active || activeTab !== "combat") return;
  showSubTabs("combatTabs", tab => tab === "trade" ? open(game, "trade") : tab === "trophies" ? !hiding(game) || trophyCount(game) > 0 : true,
    combatTab, selectCombatTab);
  renderUnits();
  renderExchange();
  el("tradeLocked").hidden = !el("exchangePanel").hidden;
  if (!el("tradeLocked").hidden) {
    el("tradeLocked").textContent =
      "The rendering pit opens once the colony is hunting and raiding — it prices protein " +
      "against what the colony earns right now, and with nothing coming in there is no price.";
  }
  el("combatTally").textContent = fmt(game.raidsWon || 0) +
    ((game.raidsWon || 0) === 1 ? " raid won" : " raids won");
  renderCombatNow();
  if (combatTab !== "overview") return;
  renderCombatOverview();

  el("combatRecord").textContent = (game.raidsLost || 0) > 0
    ? fmt(game.raidsLost) + " lost" : "none lost";

  const hidden = inHiding(game);
  const left = raidCountdown(game);
  const defence = combatPower(game);
  const threat = attackerPower(game);
  const atGate = homeDefence(game);
  el("raidDefence").textContent = fmt(atGate);
  el("raidThreat").textContent = fmt(threat);
  el("raidDefence").classList.toggle("losing", atGate < threat);
  const danger = raidDangerText();
  setHidden(el("raidDanger"), !danger);
  setText(el("raidDanger"), danger);

  // the nest used to be attacked by a number
  const coming = currentMonster(game);
  el("raidMonsterName").textContent = hidden ? "Next attacker" : coming.name;
  el("raidMonsterNote").hidden = hidden;
  el("raidMonsterNote").textContent = coming.note;

  const winter = isWinter(game);
  const found = nestFound(game);
  const soon = found && !hidden && !winter && left <= RAID_WARNING;
  el("tab-combat").classList.toggle("imminent", soon);
  el("tab-combat").classList.toggle("hiding", hidden);
  // a lost trial is not waiting for anything; the timer is frozen, so saying
  // "next attack in 1m 30s" for ever would be a straight lie
  const lostRun = challengeFailed(game);
  const beaten = hidden && game.ants.soldier > 0;
  el("raidCountdown").textContent = lostRun
    ? "The siege is over. The line broke and the trial is lost — nothing more is coming. " +
      "Give it up on the Trials tab to found a fresh colony."
    : hidden
    ? beaten
      ? "The nest is shut. After " + HIDING_LOSS_STREAK +
        " straight defeats the colony has gone to ground — nothing is coming while it stays that way."
      : "The nest is shut. With no soldiers left the colony has gone to ground — nothing is coming while it stays that way."
    : !found ? "This nest is too young to be found. The first attack comes " + fmtTime(raidInterval(game)) + " after it has " +
      fmt(raidUnlockAt(game)) + " ants, when it can lay soldiers."
    : winter ? "Nothing attacks in winter. The next attack comes " + fmtTime(left) + " after the thaw."
    // the line over the tab counts down (combatui.js)
    : "";
  setHidden(el("raidCountdown"), !el("raidCountdown").textContent);

  const notice = el("raidNotice");
  const armed = (game.upgrades && game.upgrades.combat_forager || 0) > 0;
  notice.hidden = raidsSeen(game) === 0 || armed;
  if (!notice.hidden) {
    notice.textContent =
      "The colony has been attacked. Every ant fights, but a worker is worth little until you teach her — " +
      "the Combat upgrades on the Upgrades tab arm your foragers, diggers and nurses. " +
      "Soldiers hunt between attacks and come home when one is close.";
  }

  if (lostRun) {
    el("raidReport").textContent =
      "The colony still stands, but the trial does not. Nothing it does now counts towards it.";
    return;
  }
  if (hidden) {
    el("raidReport").textContent = beaten
      ? "Foraging is half what it was — the workers keep to cover and will not range far. " +
        "Raise an army that can hold " + fmt(threat) + " and the nest opens again; " +
        "you field " + fmt(defence) + " now."
      : "Foraging is half what it was — the workers keep to cover and will not range far. " +
        "Lay a soldier and the colony opens up again; the next attack is a full " + fmtTime(raidInterval(game)) + " away. " +
        "Every ant fights, and the Combat adaptations make foragers, excavators and nurses better at it — " +
        "but only a soldier keeps the nest open. With none of them the colony shuts regardless of " +
        "how much strength the rest of it has.";
    const took = tookText(game.lastRaid && game.lastRaid.took);
    if (took) el("raidReport").textContent += " The attack broke in." + took;
    return;
  }

  if (!found) { el("raidReport").textContent = ""; return; }
  // how the last ones went stands in the list below (combatui.js); what is said
  // here is what they took along when they broke in
  const last = game.lastRaid;
  el("raidReport").textContent = !last ? defence >= threat ? "Your soldiers can hold this one."
      : "Your soldiers cannot hold this one. Lay more, or the colony will lose ants."
    : last.took ? "The last attack broke in." + tookText(last.took) : "";
}

// what an attack that broke in took along, beside the ants it killed (raids.js)
function tookText(took) {
  if (!took) return "";
  const queens = took.ready + took.growing;
  return " It took " + fmt(took.food) + " food" + (queens ? " and " + queens + (took.ready ? " winged queen" : " growing queen") + (queens > 1 ? "s" : "") : "") + ".";
}

function affordablePrestigeUpgrades() {
  const p = game.prestige || { royalJelly: 0 };
  let ready = 0;
  for (const upgrade of PRESTIGE_UPGRADES) {
    if (!prestigeUpgradeOwned(game, upgrade) && p.royalJelly >= upgrade.cost) ready++;
  }
  return ready;
}

// A small ant stands in the box and says the next thing worth doing. Where that
// thing is one safe click she offers to make it -- a shortcut for a click you
// were going to make, never an action taken on your behalf, and never anything
// irreversible.
let assistantAnt = null;

// What she says stands for SAYS_FOR, though its reason comes and goes with every
// egg, and the box keeps its place for a minute after the last word. It stands
// over the brood, so each time it went the whole column moved. A press shows
// the next step at once.
const SAYS_FOR = 8000;
const EMPTY_FOR = 60000;
let said = null;

// What opens next stands over her hints all the time, and what has just opened
// takes their place once, long enough to be read.
const NEWS_FOR = 15000;
let news = null;
function guideNext() {
  return game.settings.tutorial === false || !game.wingsShed || activeChallenge(game) ? "" : nextText(game, fmt);
}

function endNews() {
  game.seen.fresh = [];
  news = null;
}

// what is new, or null
function newsStep(now) {
  const fresh = game.seen.fresh || [];
  // before the first egg there is one thing to do, and she says that
  if (!fresh.length || !game.wingsShed) { news = null; return null; }
  if (!news || news.n !== fresh.length) {
    const told = newsOf(fresh.slice(news ? news.n : 0));
    if (told.text) tellPast(game, "opened", fresh.slice(news ? news.n : 0).join(","));
    news = { n: fresh.length, until: now + NEWS_FOR };
  }
  const told = newsOf(fresh);
  if (game.settings.tutorial === false || !told.text || now >= news.until) { endNews(); return null; }
  const pick = told.ants.find(id => isUnlocked(game, id));
  return { id: "new", text: told.text,
    act: told.tab ? () => selectTab(told.tab) : pick && !automationOn("autoLay") ? () => setNextCaste(pick) : null,
    label: told.tab ? "Show me" : pick ? "Pick " + CASTES[pick].name : null };
}

let shownStep = null;
function renderTutorial() {
  const now = Date.now(), box = el("tutorialBox"), next = guideNext();
  if (game.settings.tutorial === false) said = null;
  const fresh = newsStep(now);
  let step = fresh || tutorialStep();
  const key = step && step.id;
  if (fresh) said = { id: key, since: now, seen: now };
  else if (said && key === said.id) said.seen = now;
  else if (step && (!said || !said.id || said.id === "new" || now - said.since >= SAYS_FOR && now - said.seen >= SAYS_FOR / 4)) said = { id: key, since: now, seen: now };
  else {
    if (said && said.id && (said.id === "new" || now - said.seen >= SAYS_FOR)) { said.id = null; said.left = now; }
    if (said && !said.id && now - said.left >= EMPTY_FOR) said = null;
    step = null;
  }
  shownStep = step;
  setHidden(box, !said && !next);
  setHidden(el("tutorialNext"), !next);
  setText(el("tutorialNext"), next);
  setHidden(el("tutorialStep"), !said);
  const seen = said && said.id ? "" : "hidden";
  if (el("tutorialStep").style.visibility !== seen) el("tutorialStep").style.visibility = seen;
  if (!assistantAnt && (step || next)) {
    assistantAnt = spriteFor("forager", 2);
    el("tutorialAnt").appendChild(assistantAnt);
  }
  if (!step) return;
  el("tutorialText").plain = step.id === "new";
  setText(el("tutorialText"), step.text);
  const button = el("tutorialDo");
  setHidden(button, !step.act);
  if (step.act) setText(button, step.label);
  setText(el("tutorialSkip"), step.id === "new" ? "Got it" : "Dismiss");
}

// a colony that had not begun has nothing to report
function awayNothing(away) {
  return !(away.food >= 1) && !(away.protein > 0.5) && !(away.hatched > 0) && !away.won && !away.lost &&
    !(away.flights && away.flights.length);
}

// Told in the corner, where it leaves by itself and nothing on the page moves for
// it. It was a line over the whole page that stood there until the next reset.
defineMoment("away", { stands: 1.5,
  title: m => "While you were away, " + fmtTime(m.a.seconds),
  text: m => {
    const { food, protein, hatched, won, lost, flights } = m.a, bits = ["+" + fmt(food) + " food"];
    if (protein > 0.5) bits.push("+" + fmt(protein) + " protein");
    if (hatched > 0) bits.push(fmt(hatched) + " hatched");
    if (won > 0) bits.push(won + (won === 1 ? " fight won" : " fights won"));
    if (lost > 0) bits.push(lost + " lost");
    if (flights > 0) bits.push(flights + (flights === 1 ? " flight" : " flights"));
    return bits.join(", ") + ".";
  } });

// once for each time away, on the first frame after it
function renderAway() {
  const away = lastAway;
  if (!away || away.seen) return;
  if (awayNothing(away)) { markAwaySeen(); return; }
  for (const m of momentState(game).list.filter(m => m.k === "away")) closeMoment(game, m.id);
  announce(game, "away", { seconds: away.seconds, food: away.food, protein: away.protein, hatched: away.hatched,
    won: away.won, lost: away.lost, flights: (away.flights || []).length });
  openAwayReport(away);
}

// Every factor on its own line under the total it feeds, named by its kind --
// upgrades, achievements, trials, lineage -- with the individual sources
// nested underneath. Short labels keep the columns narrow enough for three.
//
// Pooled and updated in place, never rebuilt: this redraws every frame while
// Settings is open, and a node detached mid-click never receives it. Expanding
// binds to mousedown for the same reason.
const openFactors = new Set();

function renderFormulas() {
  const box = el("formulaList");
  const rows = formulaSummary(game);
  while (box.children.length > rows.length) box.removeChild(box.lastChild);
  while (box.children.length < rows.length) {
    const row = document.createElement("div");
    row.className = "formula-row";
    row.innerHTML = '<div class="formula-head"><b></b><span class="formula-total"></span></div>' +
      '<div class="formula-parts"></div>';
    box.appendChild(row);
  }
  rows.forEach((entry, i) => {
    const row = box.children[i];
    row.querySelector("b").textContent = entry.name;
    row.querySelector(".formula-total").textContent = entry.shape.total;

    // flatten parent factors and any expanded children into one list of lines
    const lines = [];
    entry.shape.rows.forEach(part => {
      const key = entry.name + "/" + part.label;
      const has = part.children.length > 0;
      const open = has && openFactors.has(key);
      lines.push({ key, label: (has ? (open ? "▾ " : "▸ ") : "") + part.label,
                   value: part.value, child: false, toggles: has });
      if (open) part.children.forEach(c =>
        lines.push({ key: "", label: c.label, value: c.value, child: true, toggles: false }));
    });

    const parts = row.querySelector(".formula-parts");
    while (parts.children.length > lines.length) parts.removeChild(parts.lastChild);
    while (parts.children.length < lines.length) {
      const line = document.createElement("div");
      line.className = "formula-part";
      line.innerHTML = "<span></span><i></i>";
      line.addEventListener("mousedown", () => {
        const k = line.dataset.key;
        if (!k) return;
        if (openFactors.has(k)) openFactors.delete(k); else openFactors.add(k);
        resetSteady(row);
        render();
      });
      parts.appendChild(line);
    }
    lines.forEach((line, j) => {
      const node = parts.children[j];
      node.dataset.key = line.toggles ? line.key : "";
      node.classList.toggle("child", line.child);
      node.classList.toggle("expandable", line.toggles);
      node.querySelector("span").textContent = line.label;
      node.querySelector("i").textContent = line.value;
    });
  });
}

// one place decides what a tab dot says, so they cannot drift apart
function setBadge(id, count) {
  const node = el(id);
  if (!node) return;
  node.hidden = !(count > 0);
  setText(node, count > 0 ? (count > 99 ? "99+" : String(count)) : "");
}

function renderBadges() {
  const upgrades = upgradeBadge();
  const achievements = newTrackCount(game);
  const prestige = affordablePrestigeUpgrades();
  // The counts were computed and then thrown away -- a bare dot says something
  // is there, a number says how much, and it costs no more room now that the
  // digit sits inside the dot rather than beside it.
  const unread = libraryUnread(game) + (updatesUnread(game) ? 1 : 0);
  const matriline = matrilineVisible(game) && !matrilineCount(game) && matrilineReady(game) ? 1 : 0;
  setBadge("badge-dig", activeTab === "dig" ? 0 : deepWaiting(game) + buildingsWaiting(game));
  setBadge("badge-plans", activeTab === "plans" ? 0 : plansWaiting(game));
  setBadge("badge-ants", eventsWaiting());
  setBadge("badge-upgrades", activeTab === "upgrades" ? 0 : upgrades);
  setBadge("badge-achievements", activeTab === "achievements" ? 0 : achievements);
  setBadge("badge-prestige", activeTab === "prestige" ? 0 : prestige + queensWanted() + tableAffordable());
  // A first colony opened on "Library 12" before the queen had done anything.
  // The entries are still there; the count waits for the first workers.
  const settled = game.emerged > 0 || (game.prestige && game.prestige.flightsTaken || 0) > 0;
  setBadge("badge-library", activeTab === "library" || !settled ? 0 : unread);
  setBadge("badge-matriline", activeTab === "matriline" ? 0 : matriline);
  setBadge("badge-challenges", game.challenge && challengeMet() ? 1 : 0);
}

const prestigeCards = {};

function buildPrestige(onChange) {
  buildScore(render);
  buildWays(render);
  buildLives(render);
  buildDanger(render);
  buildSelfFlights(render);
  const list = el("prestigeUpgradeList");
  PRESTIGE_UPGRADES.forEach(upgrade => {
    const card = document.createElement("button");
    card.className = "upgrade prestige";
    card.innerHTML =
      '<span class="upgrade-head"><b></b><span class="upgrade-cost"></span></span>' +
      '<span class="upgrade-desc"></span>';
    card.querySelector("b").textContent = upgrade.name;
    card.querySelector(".upgrade-desc").textContent = upgrade.desc;
    card.onclick = () => {
      if (buyPrestigeUpgrade(upgrade.id)) (onChange || render)();
    };
    watch(card, {
      title: upgrade.name,
      body: upgrade.desc,
      note: () => {
        if (prestigeUpgradeOwned(game, upgrade)) return "Already bought.";
        return "Costs " + upgrade.cost + " Royal Jelly.";
      }
    });
    prestigeCards[upgrade.id] = {
      card,
      cost: card.querySelector(".upgrade-cost")
    };
    list.appendChild(card);
  });

  buildQueens();
  el("btnFlight").onclick = () => {
    if (!flightReady()) return;
    const result = sheet(game);
    el("flightModalDetail").textContent =
      "Disperse your colony of " + fmt(population(game)) + " ants to take flight into the summer air. " +
      (game.since ? fmt(flightAnts()) + " of them were raised in this line, and she is paid for those. " : "") +
      "Its colony score is " + fmt(result.score) + ", and it pays " + paysText(result) + "." + flightNestsText() + " " +
      "Achievements and peak records stay for good. The Royal Lineage stays until a new matriline.";
    offerLands();
    holdWings(true);
    el("flightModal").hidden = false;
  };
  el("flightCancel").onclick = () => {
    el("flightModal").hidden = true;
    holdWings(false);
  };
  el("flightConfirm").onclick = () => {
    if (!pickedLand()) return;
    el("flightModal").hidden = true;
    holdWings(false);
    doFlight(pickedLand());
    selectTab("ants");
    render();
  };
}

function renderPrestige() {
  const p = game.prestige || { royalJelly: 0, royalJellyTotal: 0, flightsTaken: 0 };
  setText(el("prestigeJellyTally"), jellyTally());
  el("prestigeFlightTally").textContent = (p.flightsTaken || 0) + (p.flightsTaken === 1 ? " flight taken (" : " flights taken (") + fmt(p.royalJellyTotal || 0) + " total earned)";

  const pop = flightAnts();
  const ready = flightReady();
  el("btnFlight").disabled = !ready;
  renderQueens();
  renderScore();
  renderWays();
  renderDanger();
  renderSelfFlights();
  // the gate, not the flat figure: a species with a hard ceiling is held to half
  // of it, and a tab saying 1,000 while the button unlocks at 700 is worse than
  // no number at all
  const gate = flightGate(game);
  el("flightYield").textContent = ready
    ? "Colony is mature (" + fmt(pop) + " / " + fmt(gate) + " ants" + inLine() + "). A flight now pays " + paysText(sheet(game)) + "."
    : activeChallenge(game)
      ? "The queen cannot fly out of a trial. Claim or abandon " +
        activeChallenge(game).name + " on the Trials tab first."
      : noQueenText() || "Colony needs " + fmt(gate) + " ants" + inLine() + " to take flight (currently " + fmt(pop) + ")." +
        (game.since ? " The ones who stood here before the matriline do not count." : "");

  // the tree is finite, and running out of it should read as the edge of what
  // is built rather than as something broken
  const owned = PRESTIGE_UPGRADES.filter(u => prestigeUpgradeOwned(game, u)).length;
  const complete = owned === PRESTIGE_UPGRADES.length;
  el("prestigeOwnedTally").textContent =
    owned + " / " + PRESTIGE_UPGRADES.length + " adaptations" +
    (complete ? "" : " (" + (PRESTIGE_UPGRADES.length - owned) + " left)");
  el("lineageDone").hidden = !complete;
  if (complete) {
    el("lineageDone").textContent =
      "The lineage is complete — all " + PRESTIGE_UPGRADES.length +
      " adaptations are hers. The Trials tab is open: her daughters can now establish colonies " +
      "under conditions that should kill them, and every level cleared strengthens every colony " +
      "founded afterwards. " +
      "Jelly now goes to the royal table, above.";
  }
  renderTable();

  const inSight = lineageShown(game), beyond = PRESTIGE_UPGRADES.filter(u => !inSight(u)).length;
  setHidden(el("lineageAhead"), !beyond);
  setText(el("lineageAhead"), fmt(beyond) + (beyond === 1 ? " more comes" : " more come") + " into view as you gather Royal Jelly.");
  PRESTIGE_UPGRADES.forEach(upgrade => {
    const ui = prestigeCards[upgrade.id];
    if (!ui) return;
    setHidden(ui.card, !inSight(upgrade));
    const isOwned = prestigeUpgradeOwned(game, upgrade);
    ui.card.classList.toggle("owned", isOwned);
    ui.card.disabled = isOwned || p.royalJelly < upgrade.cost;
    setText(ui.cost, isOwned ? "owned" : upgrade.cost + " Royal Jelly");
    ui.cost.classList.toggle("affordable", !isOwned && p.royalJelly >= upgrade.cost);
    ui.cost.classList.toggle("owned-tag", isOwned);
  });
}

const challengeCards = {};
const goalWhy = challenge => { const why = trialGoalRaised(challenge); return why ? " The goal is " + why + "." : ""; };

const pct = value => fmt(value * 100) + "%";

function listNames(names) {
  if (names.length <= 1) return names[0] || "";
  return names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
}

// A trial is a colony you found on purpose under conditions that should kill
// it. Entering and abandoning both cost the colony, so both arm on the button
// itself -- confirm() returns false inside a blocked embed, which is what made
// the erase button look dead.
// Three kinds of trial, each under its own line. The one being played comes first.
const TRIAL_GROUPS = [
  { id: "great", name: "Great trials", says: "Each one sets back every level of the others, and pays something nothing else does." },
  { id: "ant", name: "Made for her", says: "Only for the way of life she has evolved into. Every tier opens one more level." },
  { id: "core", name: "Core trials", says: "For every line, whoever she is." }
];
const groupOf = challenge => challenge.group || (challenge.species ? "ant" : "core");
const groupHeads = {};

function buildChallenges() {
  const list = el("challengeList");
  for (const group of TRIAL_GROUPS) {
    const head = document.createElement("div");
    head.className = "trial-group";
    head.innerHTML = "<b></b><span></span>";
    head.querySelector("b").textContent = group.name;
    head.querySelector("span").textContent = group.says;
    groupHeads[group.id] = head;
    list.appendChild(head);
    CHALLENGES.filter(challenge => groupOf(challenge) === group.id).forEach(challenge => buildTrialCard(list, challenge));
  }
  el("autoAll").onclick = () => {
    if (autoRunning()) stopAuto(); else startAuto(autoCan(game).map(c => c.id));
    render();
  };
}

// One row a trial, and one open at a time: the one being played, or the one the
// player opened last, or the first that can be entered.
let trialOpen = null, trialPlayed = null;

function buildTrialCard(list, challenge) {
  const card = document.createElement("div");
  card.className = "challenge";
  card.innerHTML =
    '<button class="challenge-row"><b></b><span class="challenge-dots"></span><i class="challenge-fold"></i>' +
    '<span class="challenge-gist"></span><span class="challenge-target"></span></button>' +
    '<div class="challenge-open">' +
    '<span class="challenge-rule"></span>' +
    '<span class="challenge-hint"></span>' +
    '<span class="challenge-raised"></span>' +
    '<span class="challenge-resets"></span>' +
    '<span class="challenge-reward"></span>' +
    '<div class="challenge-do"></div>' +
    '<div class="challenge-more" hidden></div></div>';

  const row = card.querySelector(".challenge-row"), more = card.querySelector(".challenge-more");
  row.onclick = () => { trialOpen = trialOpen === challenge.id ? "" : challenge.id; more.hidden = true; render(); };
  const button = document.createElement("button");
  button.className = "challenge-enter";
  button.onclick = () => {
    if (!challenge.open) return;
    const running = activeChallenge(game);
    const mine = !!running && running.id === challenge.id;
    if (!trialConfirmed(button, render)) { render(); return; }
    if (mine && challengeMet()) completeChallenge();
    else if (mine) abandonChallenge(); else { stopAuto(); enterChallenge(challenge.id); }
    render();
  };
  const auto = document.createElement("button");
  auto.className = "challenge-auto";
  auto.onclick = () => { startAuto([challenge.id]); render(); };
  const all = document.createElement("button");
  all.className = "challenge-all";
  all.onclick = () => { more.hidden = !more.hidden; render(); };
  card.querySelector(".challenge-do").append(button, auto, all);

  watch(row, {
    get title() { return challenge.name; },
    body: challenge.flavour,
    note: () => trialDetail(challenge),
    warn: false
  });

  challengeCards[challenge.id] = {
    card, row, button, auto, all, more,
    name: card.querySelector("b"),
    dots: card.querySelector(".challenge-dots"),
    gist: card.querySelector(".challenge-gist"),
    target: card.querySelector(".challenge-target"),
    body: card.querySelector(".challenge-open"),
    rule: card.querySelector(".challenge-rule"),
    hint: card.querySelector(".challenge-hint"),
    raised: card.querySelector(".challenge-raised"),
    resets: card.querySelector(".challenge-resets"),
    reward: card.querySelector(".challenge-reward")
  };
  list.appendChild(card);
}

// The auto trial: what it can play, what it is playing, and how the last went.
function renderAutoTrial() {
  const open = autoOpen(game), state = autoState(), on = autoRunning(), can = open ? autoLevels(game) : 0;
  const levels = n => n + (n === 1 ? " level" : " levels");
  const track = autoNext(game), minutes = autoMinutes(game);
  let title = "Auto trial", line;
  if (!open) line = "Opens with the first new matriline. From then on a level you have cleared before can be played by itself in a few seconds.";
  else if (on) {
    const now = state.now, ch = challengeById(now.id);
    title = ch.name + ", level " + now.level;
    line = fmtTime(now.t) + " of " + state.minutes + " minutes played · " + fmt(now.count) + " of " + fmt(now.goal) + " " + targetKind(ch).noun +
      " · " + state.done.length + " of " + levels(state.levels) + " cleared";
  } else if (game.challenge || trialElsewhere()) line = "Waits until the trial being played is over.";
  else if (state && state.over) {
    const short = state.short.filter(x => !x.off);
    title = state.done.length ? levels(state.done.length) + " cleared" : "No level cleared";
    line = short.length ? "Not in " + state.minutes + " minutes: " + listNames(short.slice(0, 3).map(x => challengeById(x.id).name + " " + x.level +
        (x.lost ? " (lost)" : x.stage ? " (test " + (x.stage + 1) + ")" : " (" + pct(Math.min(0.99, Math.floor(100 * x.count / Math.max(1, x.goal)) / 100)) + ")"))
        .concat(short.length > 3 ? [(short.length - 3) + " more"] : [])) + ". Play them by hand, or come back with more minutes." : state.stopped ? "Stopped. What was cleared stays cleared."
      : "Every level you knew is cleared again.";
  } else line = can ? levels(can) + " you have cleared before can be played again by themselves: " + minutes + " minutes of each in about " +
      AUTO.seconds + " seconds. The colony on the page goes on as it is."
    : "No level to play again. A new kind of ant, or a great trial, sets levels back.";
  setText(el("autoTitle"), title);
  setText(el("autoLine"), line);
  setText(el("autoMore"), open ? minutes + " minutes now. One more at " + fmt(track) + " levels cleared by hand." : "");
  const fill = on ? Math.min(1, Math.max(state.now.t / (state.minutes * 60), 0)) : 0;
  el("autoFill").style.width = (100 * fill).toFixed(1) + "%";
  setText(el("autoAll"), on ? "Stop" : can === 1 ? "Play 1 level" : can ? "Play all " + can + " levels" : "Play all");
  el("autoAll").disabled = !on && !can;
  keepPlace(el("autoAll"), open);
}

// What a trial does for a matriline still to come, on both tabs: a player asked
// whether to clear them first, and the answer stood only in the Library.
function trialsBefore() {
  const n = matrilineTrialLevels(game), auto = matrilineAutoLevels(game), each = HAPLO_TRIAL * 100;
  return inWords("Trials before a new matriline: each level this line clears adds ") + each + inWords("% to the Haplotype it pays") +
    (autoOpen(game) ? ", or " + HAPLO_AUTO * 100 + "% if it played itself" : "") +
    " (" + (n || auto ? "+" + fmt(n * each + auto * HAPLO_AUTO * 100) + "% now" : "none yet") + ")" +
    (matrilineJellyNeeded(game) > MATRILINE_JELLY_FLOOR ? " and lowers the Royal Jelly it needs by " + MATRILINE_JELLY_PER_LEVEL : "") +
    ". What a trial teaches is kept for good.";
}

function renderChallenges() {
  renderEndNotes();
  const running = activeChallenge(game);
  const levels = challengeLevelsTotal(game);
  const met = challengeMet();
  el("challengeTally").textContent = levels + (levels === 1 ? " level cleared" : " levels cleared");
  const soldierMastery = masterySoldier(game);
  // what the levels taught stays when a new kind of ant or a great trial sets the levels back
  el("challengeReward").textContent = levels > 0 || masteryFood(game) > 1 || soldierMastery > 1
    ? "× " + fmt(challengeReward(game) * masteryFood(game)) + " food in every colony — × " +
      fmt(challengeReward(game)) + " from levels cleared, × " + fmt(masteryFood(game)) +
      " from Deep Cisterns" +
      (soldierMastery > 1 ? " — and × " + fmt(soldierMastery) + " soldier strength from Hardened Line" : "")
    : "no reward held yet";
  el("challengeIntro").textContent = running ? "" :
    "A trial founds a new colony under conditions that should kill it. What it pays is kept for good by every " +
    "species. Each level cleared also pays this line × " + CHALLENGE_REWARD_STEP + " food, until a great trial or a new kind of ant." +
    (currentSpecies(game) !== GENERIC ? ""
      : " From tier 2 on there is a trial made for the kind of ant you have become, and a great trial opens at tier 4.");
  setText(el("trialsBefore"), running || !matrilineVisible(game) ? "" : trialsBefore());

  const note = el("challengeRunning");
  note.hidden = !running;
  if (running) {
    const rk = targetKind(running, game);
    const rt = { amount: challengeTargetAmount(game, running) };
    const lost = challengeFailed(game);
    setText(note, lost
      ? running.name + " — " + trialLost(running)
      : met
      ? running.name + " is met — " + fmt(challengeCount()) + " of " + fmt(rt.amount) + " " +
        rk.noun + ". It stays met. Claim it to bank the level and found a fresh colony."
      : running.name + ", attempt " + (challengeLevel(game, running.id) + 1) +
        " — " + trialRunning(running, challengeLevel(game, running.id)) + ", " +
        fmt(challengeCount()) + " of " + fmt(rt.amount) + " " + rk.noun + "." + goalWhy(running) + " " +
        "Abandoning founds a fresh colony and pays nothing.");
    note.classList.toggle("met", met && !challengeFailed(game));
    note.classList.toggle("failed", challengeFailed(game));
  }

  const shown = {}, playing = autoRunning(), wait = (!!running || !!trialElsewhere() || playing);
  const listed = CHALLENGES.filter(trialListed), toEnter = c => c.open && !challengeMastered(game, c.id) && challengeLevel(game, c.id) < openTrialLevels(game, c);
  // entering one opens its row; what the player opens after that stays open
  if ((running ? running.id : null) !== trialPlayed) { trialPlayed = running ? running.id : null; if (running) trialOpen = running.id; }
  if (trialOpen === null || (trialOpen && !listed.some(c => c.id === trialOpen))) trialOpen = (listed.find(toEnter) || { id: null }).id;
  CHALLENGES.forEach(challenge => {
    const ui = challengeCards[challenge.id];
    setHidden(ui.card, !listed.includes(challenge));
    if (ui.card.hidden) return;
    const level = challengeLevel(game, challenge.id), top = challengeTop(challenge), open = openTrialLevels(game, challenge);
    const mine = !!running && running.id === challenge.id, unfolded = trialOpen === challenge.id;
    // the one being played stands above every heading
    if (!mine) shown[groupOf(challenge)] = (shown[groupOf(challenge)] || 0) + 1;
    setText(ui.name, challenge.name);
    ui.card.classList.toggle("locked", !challenge.open);
    ui.card.classList.toggle("running", mine);
    ui.card.classList.toggle("great", challenge.group === "great");
    ui.card.classList.toggle("failed", mine && challengeFailed(game));
    ui.card.classList.toggle("unfolded", unfolded);
    const mastered = challengeMastered(game, challenge.id), done = !mastered && level >= open, live = challenge.open && !mastered && !done;
    ui.card.classList.toggle("mastered", mastered || done);
    ui.row.setAttribute("aria-expanded", unfolded ? "true" : "false");
    setText(ui.dots, "●".repeat(level) + "○".repeat(Math.max(0, open - level)) + "·".repeat(Math.max(0, top - Math.max(level, open))));
    const cleared = level + " of " + top + " levels cleared" + (open < top && !done ? ", " + open + " open" : "");
    if (ui.dots.title !== cleared) { ui.dots.title = cleared; ui.dots.setAttribute("aria-label", cleared); }
    setText(ui.gist, trialGist(challenge));
    setText(ui.target, !challenge.open ? "not open yet" : mastered ? "mastered" : done ? "level " + (open + 1) + " at the next tier"
      : mine ? fmt(challengeCount()) + " of " + trialGoalShort(challenge) : trialGoalShort(challenge));
    setHidden(ui.body, !unfolded);
    if (!unfolded) return;
    setText(ui.rule, !challenge.open ? challenge.plan
      : mastered ? "Every level survived. Nothing here is left to prove."
      : done ? "Every level open to her is cleared. Level " + (open + 1) + " opens one tier up."
      : trialShort(challenge, level));
    setText(ui.hint, live ? "What decides it: " + trialDecides(challenge) : "");
    setText(ui.raised, live ? trialRaisedShort(challenge) : "");
    setText(ui.resets, live && !mine ? trialSetsBack(challenge) : "");
    setText(ui.reward, live ? trialPaysShort(challenge) : challenge.open ? trialPays(challenge) : "");
    setHidden(ui.button, !live);
    ui.button.disabled = !live || (!!running && !mine) || (!mine && !!trialElsewhere());
    ui.button.classList.toggle("danger", mine && !met);
    setText(ui.button, trialButtonText(mine, met, trialAsking(ui.button), challenge));
    const known = autoOpen(game) && live && !mine ? levelsToRepeat(game, challenge) : 0;
    setHidden(ui.auto, !known);
    ui.auto.disabled = wait;
    setText(ui.auto, "Play " + known + " known");
    ui.auto.title = "Plays the " + (known === 1 ? "level" : "levels") + " you have cleared before by " + (known === 1 ? "itself" : "themselves");
    setText(ui.all, ui.more.hidden ? "All the details" : "Fewer details");
    if (!ui.more.hidden) setText(ui.more, challenge.flavour + "\n\n" + trialDetail(challenge));
  });
  for (const group of TRIAL_GROUPS) setHidden(groupHeads[group.id], !shown[group.id]);
  renderAutoTrial();
}

// Settings was one 2,282px column of everything. Same sub-tab pattern as
// Achievements and Upgrades, so each thing has a place.
const SETTINGS_TABS = [
  { id: "colony", name: "Colony" },
  { id: "automation", name: "Automation" },
  { id: "formulas", name: "Formulas" },
  { id: "record", name: "Record" },
  { id: "save", name: "Save" }
];
let settingsTab = "colony";

function selectSettingsTab(name) {
  settingsTab = name;
  SETTINGS_TABS.forEach(tab => {
    el("settingsPanel-" + tab.id).hidden = tab.id !== name;
  });
  for (const button of el("settingsTabs").children) {
    button.classList.toggle("active", button.dataset.tab === name);
  }
  render();
}

function buildSettingsTabs() {
  SETTINGS_TABS.forEach(tab => {
    const button = document.createElement("button");
    button.textContent = tab.name;
    button.dataset.tab = tab.id;
    button.onclick = () => selectSettingsTab(tab.id);
    el("settingsTabs").appendChild(button);
  });
  selectSettingsTab("colony");
}

// The stats bar is the one thing drawn on every frame whichever tab is open,
// and it was writing all twelve of its values and eight hidden flags whether or
// not any of them had changed -- the exact fault fixed everywhere else last
// release, left in the busiest place in the game.
function setHidden(node, value) {
  if (!node || node.__hid === value) return;
  node.__hid = value;
  node.hidden = value;
}

function render() {
  pickNames(game.settings.names);
  liveAs(game.life);
  lookAround(game);
  const reserves = el("readoutReserves");
  setHidden(reserves, game.emerged > 0);
  // Before the wings are shed there is no food, no brood and no population to
  // read: six zeros across the top made the first screen look busier than the
  // single button it actually offers. They appear with the first click.
  const founding = !game.wingsShed;
  setHidden(el("readoutFood"), founding);
  setHidden(el("readoutRate"), founding);
  setHidden(el("colonyGroup"), founding);
  setText(reserves.querySelector("[data-value]"), fmt(game.reserves));
  setText(el("valFood"), fmt(game.food));
  setText(el("valRate"), fmt(foodPerSecond(game)) + "/s");
  setText(el("valPop"), fmt(population(game)) + " / " + fmt(populationCap(game)));
  setText(el("valEggs"), fmt(game.eggs.length));
  const proteinRow = el("readoutProtein");
  const noProtein = !raidsUnlocked(game) && game.protein <= 0;
  setHidden(proteinRow, noProtein);
  setText(el("valProtein"), fmt(game.protein));
  setHidden(el("readoutProteinRate"), noProtein);
  setText(el("valProteinRate"), fmt((entranceClosed(game) ? 0 : isWinter(game) ? huntRate(game) * winterSurfaceMult(game) : proteinPerSecond(game)) + deepProtein(game)) + "/s");

  const p = game.prestige || {};
  setHidden(el("readoutRoyalJelly"), !prestigeOpen(game) && !(jellyInHand(game) > 0));
  setText(el("valRoyalJelly"), fmt(jellyInHand(game)));

  setText(el("valTime"), fmtTime(game.runTime || 0));
  // the line of queens, shown only once there is more than one of them --
  // before the first flight it would just repeat the colony age
  const flown = (game.prestige && game.prestige.flightsTaken || 0) > 0;
  setHidden(el("readoutMatriline"), !flown);
  if (flown) setText(el("valMatriline"), fmtTime(game.stats.playtime));

  // a line that has flown builds from its first food on, long before the ants that open the tab
  setHidden(el("tabButton-dig"), !digUnlocked(game) && !((game.stats.flightsEver || 0) > 0));
  setHidden(el("tabButton-upgrades"), !open(game, "tab.upgrades"));
  setHidden(el("tabButton-achievements"), !open(game, "tab.achievements"));
  setHidden(el("tabButton-plans"), !plansOpen(game));
  setHidden(el("tabButton-prestige"), !prestigeOpen(game));
  setHidden(el("tabButton-matriline"), !matrilineVisible(game));
  setText(el("matTabName"), word("matriline"));
  setHidden(el("tabButton-supercolony"), !superOpen());
  setHidden(el("tabButton-challenges"), !challengesUnlocked(game));
  setHidden(el("tabButton-library"), !libraryUnlocked(game));
  setHidden(el("takeover"), holdsSave());
  renderAway();
  closeAwayInTime();
  renderTutorial();
  renderEvents();
  renderBadges();
  renderInspector();
  renderQueen();
  renderLand();
  renderTrialStrip();
  renderMoments();
  renderWinter();
  renderWings();
  // the call is to the foragers, so it waits for the first of them -- on the
  // opening screen it sat beside Shed her wings as a second, useless red button
  setHidden(el("rallyRow"), !game.wingsShed || game.emerged === 0);
  renderMilestone();
  renderBrood();
  renderCombatBar();
  renderRaid();
  if (activeTab === "ants") { renderAnts(); renderLives(); renderWayNow(); renderMutants(game); }
  else if (activeTab === "dig") renderDig();
  else if (activeTab === "plans") renderPlans();
  else if (activeTab === "upgrades") renderUpgrades();
  else if (activeTab === "achievements") {
    renderAchievements(game);
    renderInstincts(game);
    // a sub-tab can say that something is waiting on it, which is the whole
    // point of a dot -- a track that moved, or an instinct you can now afford
    markSubTab("achievementTabs", "tracks", newTrackCount(game));
    markSubTab("achievementTabs", "instincts", instinctsOpen(game) ? affordableInstincts(game) : 0);
  }
  else if (activeTab === "combat") {
    renderFighters();
    if (combatTab === "hunt") renderHunt();
    else if (combatTab === "trophies") renderTrophies();
  }
  else if (activeTab === "prestige") renderPrestige();
  else if (activeTab === "matriline") { renderMatriline(trialsBefore()); renderNetworkGoal(); }
  else if (activeTab === "supercolony") { renderSuper(); renderKin(); }
  else if (activeTab === "challenges") renderChallenges();
  else if (activeTab === "library") {
    // marked here rather than inside renderLibrary(), which only runs on the
    // terms sub-tab -- a player who left it on What changed never cleared the
    // dot at all, and it read as a badge that never goes away
    openLibrary();
    renderLibraryTabs();
    // libraryTab holds a GROUP id now, never "terms" -- checking for the old
    // value meant renderLibrary() never ran and pressing a category did nothing
    if (libraryTab === "updates") renderUpdates(); else if (libraryTab === "news") renderNews(); else renderLibrary();
  }
  else if (activeTab === "settings") {
    showSubTabs("settingsTabs", tab => tab !== "automation" || open(game, "tab.prestige"), settingsTab, selectSettingsTab);
    renderSettings();
    sharesNote();
    if (settingsTab === "formulas") renderFormulas();
    if (settingsTab === "record") renderChronicle();
    const unlocked = !el("automationSection").hidden;
    el("automationLocked").hidden = unlocked;
  }
}

// ---------------------------------------------------------- the shaft
//
// dig.js keeps the model. Everything here is read from it; the only write is the
// share, through game.js. The lists are rebuilt only when what they show changes.

function fmtDepth(cm) {
  return cm < 100 ? cm + " cm" : (cm / 100).toFixed(cm % 100 ? 1 : 0) + " m";
}

function fillList(node, lines) {
  const key = livingAs() + lines.join("\n");
  if (node.__key === key) return;
  node.__key = key;
  node.textContent = "";
  for (const text of lines) {
    const li = document.createElement("li");
    li.textContent = hers(text);
    node.appendChild(li);
  }
}

function buildDig() {
  buildBuildings(el("roomList"), render);
  buildHalls(el("hallList"), render);
  buildAuto(el, render);
  el("entranceResearch").onclick = () => { researchClose(); render(); };
  el("entranceToggle").onclick = () => { setEntrance(!entranceClosed(game)); render(); };
}

// in the hills a building also needs a space in the rock for every storey
function renderRock(barred) {
  const rock = !barred && isFinite(roomSpaces(game));
  setHidden(el("roomSpaces"), !rock);
  if (!rock) return;
  const free = spacesFree(game);
  setText(el("roomSpaces"), "The rock has " + roomSpaces(game) + " spaces and " + roomsCut(game) +
    (roomsCut(game) === 1 ? " is" : " are") + " used" + (free < 1 ? ", so nothing more fits" : ". You decide what the free " +
    (free === 1 ? "one becomes" : fmt(free) + " become")) +
    ". A building takes one more with every third level. The next space opens at " + fmtDepth(nextSpaceAt(game) * LAYER_CM) + ".");
}

// The nest picture moves, so it is redrawn while the Dig tab is open, at
// about twenty frames a second rather than every frame.
let nestDrawnAt = 0;
function drawNestMap() {
  const canvas = el("nestMap");
  if (!canvas || !canvas.getContext) return;
  const now = Date.now();
  if (now - nestDrawnAt < 50) return;
  nestDrawnAt = now;
  const ratio = (typeof window !== "undefined" && window.devicePixelRatio) || 1;
  const wide = canvas.clientWidth || 320;
  const w = Math.max(240, Math.min(1440, Math.round(wide * ratio)));
  const tall = nestShape(game, wide).height;
  const h = Math.round(tall * w / wide);
  if (canvas.__tall !== tall) { canvas.__tall = tall; canvas.style.height = tall + "px"; }
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  drawNest(canvas.getContext("2d"), game, w, h, now, w / wide, nestMarks(game));
}

function renderDig() {
  drawNestMap();
  renderNest(game, el("nestMap").clientWidth || 320);
  const d = digState(game);
  const cm = d.depth * LAYER_CM;
  setHidden(el("digIntro"), (game.stats.deepestDig || 0) > 0 || (game.stats.flightsEver || 0) > 0);
  const shaft = lifeDigs(game), source = shaft || roomOpen(game, "workings");
  setText(el("digDepth"), !shaft ? "Nobody digs here" : d.depth > 0 ? fmtDepth(cm) + " down" : "At the surface");
  setHidden(el("shaftHead"), !source);
  setHidden(el("digCrew"), !source);
  setHidden(el("digProgress").parentElement, !shaft);
  setText(el("shaftHead"), shaft ? "The shaft" : ROOMS.workings.name);
  setText(el("digStratum"), !shaft ? "" : (wayText(game, "") ? "Below the forks" : stratumAt(d.depth).name + " below") +
    ((game.stats.deepestDig || 0) > cm ? " · deepest ever " + fmtDepth(game.stats.deepestDig) : ""));
  const barred = digBarred(game);
  setHidden(el("digBarred"), !barred);
  if (barred) setText(el("digBarred"), barred);
  const n = diggers(game);
  const atFace = miningDiggers(game);
  const workers = miningWorkers(game);
  const fish = Math.min(n - atFace, fishers(game));
  let crewText;
  if (n <= 0 && workers <= 0) crewText = "No diggers yet. Pick Digger in the brood to lay some.";
  else {
    crewText = fmt(atFace) + " of " + fmt(n) + (shaft ? " diggers at a face" : " diggers at work") +
      (workers > 0 ? " and " + fmt(workers) + " foragers mining at " + Math.round(shutInRate(game) * 100) + "% of their rate" : "") +
      ", " + fmt(digMining(game)) + "/s in all. " + fmt(minePlaces(game)) + (shaft ? " places at the working faces" : " places") +
      (fish > 0 ? "; " + fmt(fish) + " more fish the stream below" : "") +
      (n > atFace + fish ? "; the other " + fmt(n - atFace - fish) + " diggers wait for room." : ".");
  }
  if (!barred && nestFlooded(game)) crewText = "The lower rooms are under water. Nothing hatches and nobody mines or digs until it drains, in " + fmtTime(game.landing.wet) + ".";
  else if (!barred && colonySleeps(game)) crewText += " The colony sleeps, so they work at half their rate until the thaw.";
  else if (!barred && shaft && n <= 0 && landExtraCrew(game) > 0) crewText += " Until then the excavators cut the rock, slowly.";
  setText(el("digCrew"), crewText);
  const need = nextLayerWork(game);
  setWidth(el("digProgress"), Math.min(100, 100 * d.work / need).toFixed(1) + "%");
  let next;
  if (barred) next = "";
  else if (d.blocked > 0) next = "The shaft is held below. Digging starts again in " + fmtTime(d.blocked) + ".";
  else if (digSpeed(game) <= 0) next = "";
  else {
    const wait = digSecondsLeft(game);
    next = "Next " + LAYER_CM + " cm " + (wait < 1 ? "in a moment." : "in about " + fmtTime(wait) + ".");
  }
  setText(el("digNext"), wayText(game, next));
  const below = nextBelow(game), room = nextRoom(game, fmt);
  setHidden(el("digAhead"), !below);
  setText(el("digAhead"), below);
  setHidden(el("roomAhead"), !room);
  setText(el("roomAhead"), room);
  renderForks(game);
  renderRock(barred);
  renderAuto(game);
  renderBuildings(game);
  renderHalls(game, el("hallBox"));
  const closed = entranceClosed(game), knowsDoor = open(game, "close");
  setHidden(el("entranceHead"), !knowsDoor);
  setHidden(el("entranceText"), !knowsDoor);
  setHidden(el("entranceControls"), !knowsDoor);
  let entrance;
  if (!d.research) {
    entrance = closeResearchReady(game)
      ? "The colony can learn to close the entrance from inside: no attack finds the nest and nothing marches out, but nothing is gathered outside, so the foragers work below instead. Costs " + fmt(closeResearchCost(game)) + " food" +
        (game.food < closeResearchCost(game) ? "; switching off laying for a moment banks it." : ".")
      : (shaft ? "From 1 m down" : "From about 260 ants on") + " the colony can learn to close the entrance from inside.";
  } else {
    entrance = doorText() ? doorText() : closed
      ? "Closed. No attack finds the nest and nothing marches or pushes out. " +
        (scraps(game) ? "Nothing comes in from outside, so the colony lives on what crawls into the nest, " + Math.round(scraps(game) * 100) + "% of the usual." : "Nothing comes in from outside; the foragers mine in any free places.") + " Held ground outside still fights for itself."
      : "Open. The colony knows how to close it whenever it wants.";
  }
  setText(el("entranceText"), entrance);
  setHidden(el("entranceResearch"), !!d.research || !closeResearchReady(game));
  el("entranceResearch").disabled = game.food < closeResearchCost(game);
  setHidden(el("entranceToggle"), !d.research);
  setText(el("entranceToggle"), closed ? "Open the entrance" : "Close the entrance");
  const effects = [];
  if (d.fungus > 0) effects.push("Wild fungus: food ×" + wildFungusMult(game).toFixed(2));
  if (d.spring > 0) effects.push("Water seep: the brood develops 25% faster for " + fmtTime(d.spring));
  if (digCapAdd(game) > 0) effects.push("Empty chambers: room for " + fmt(digCapAdd(game)) + " more ants");
  for (const r of RELICS) if (d.relics.indexOf(r.id) >= 0) effects.push(r.name + ": " + r.text.split(". ").slice(1).join(". "));
  setHidden(el("digEffectsHead"), !effects.length);
  fillList(el("digEffects"), effects);
  setHidden(el("digLogHead"), !d.log.length);
  fillList(el("digLog"), d.log.map(x => fmtDepth(x.depth) + ": " +
    x.text.replace("{n}", fmt(x.n || 0)).replace("{f}", fmt(x.f || 0))));
}

// ------------------------------------------------------- the away report
//
// The colony kept working while nobody was watching, and the one-line note that
// used to say so could not say the thing that matters most: how much of the
// absence actually counted. Away for thirty hours against an eight hour cap is
// twenty-two hours the colony did not work, and the line read "while you were
// away -- 8h" as though that were the whole story.
//
// The catch-up itself is NOT animated. load() applies it in one pass before any
// of this runs, so the colony is already in its final state and what is animated
// is only the reveal -- the clock sweeping the absence and the figures counting
// up to numbers that are already true. Deferring the real ticks across frames
// would let the player lay an egg halfway through and land somewhere the instant
// path never would.
const AWAY_MODAL_MIN = 300;        // five minutes; a tab-switch should not nag
const AWAY_SWEEP_MS = 1600;
const AWAY_STANDS = 60;            // seconds nobody touches it before the window closes by itself
const AWAY_FLIGHTS = 8;            // the newest of the flights by themselves, one line each
const awayRows = [];
let awayAnim = null;

function buildAwayReport() {
  const list = el("awayRows");
  // twelve, because the flights, the ground, the trophies, the plan and the winters added rows of their own
  for (let i = 0; i < 12; i++) {
    const row = document.createElement("div");
    row.className = "away-row";
    row.innerHTML = '<span class="away-label"></span><b class="away-value"></b>';
    list.appendChild(row);
    awayRows.push({ row, label: row.querySelector(".away-label"), value: row.querySelector(".away-value") });
  }
  el("awayClose").onclick = closeAwayReport;
  el("awaySkip").onclick = () => { finishAwaySweep(); };
  for (const what of ["pointermove", "pointerdown", "wheel", "keydown", "touchmove"]) el("awayModal").addEventListener(what, () => { awayLeft = AWAY_STANDS; }, { passive: true });
  el("awayModal").onclick = event => {
    if (event.target === el("awayModal")) closeAwayReport();
  };
}

function awayFigures(away) {
  const rows = [];
  rows.push(["Food gathered", () => "+" + fmt(away.food)]);
  if (away.protein > 0.5) rows.push(["Protein rendered", () => "+" + fmt(away.protein)]);
  if (away.hatched > 0) rows.push(["Ants hatched", () => fmt(away.hatched)]);
  const grew = away.popAfter - away.popBefore;
  if (grew !== 0) {
    rows.push(["The colony", () => fmt(away.popBefore) + " \u2192 " + fmt(away.popAfter) +
      " ants (" + (grew > 0 ? "+" : "") + fmt(grew) + ")"]);
  }
  const flights = away.flights || [];
  if (flights.length) {
    rows.push(["Flights by themselves", () => flights.length + ", for " + fmt(flights.reduce((n, f) => n + f.jelly, 0)) + " jelly"]);
  }
  if (away.won > 0 || away.lost > 0) {
    rows.push(["Fights", () => away.won + " won, " + away.lost + " lost" +
      (away.lost > 0 ? " — a loss costs ants" : "")]);
  }
  // What the ground did. An absence is when territory is most likely to be
  // lost, and the report said nothing about it at all.
  if (away.onMap) {
    const moved = (away.heldAfter || 0) - (away.heldBefore || 0);
    if (moved !== 0 || away.heldAfter > 0) {
      rows.push(["Ground held", () => fmt(away.heldBefore || 0) + " → " + fmt(away.heldAfter || 0) +
        " of " + CELLS + (moved < 0 ? " — the frontier was pushed back" : moved > 0 ? " — gained" : "")]);
    }
    if (away.tiers > 0) {
      rows.push(["Circles taken", () => "+" + away.tiers + ", for good"]);
    }
    if ((away.sectorsBefore || 0) !== (away.sectorsAfter || 0)) {
      rows.push(["Territory", () => away.sectorsBefore + " → " + away.sectorsAfter + " sectors"]);
    }
  }
  const plan = awayPlan(away.plan);
  if (plan) rows.push(["The plan", () => plan]);
  if (away.winters > 0 || away.slept > 0) {
    rows.push(["Winters", () => away.winters + " passed" +
      (away.slept >= 60 ? ", asleep for " + fmtTime(away.slept) + " in all" : ", awake throughout")]);
  }
  if (away.trophies > 0) rows.push(["Trophies taken", () => "+" + away.trophies]);
  return rows.slice(0, awayRows.length);
}

// what was carried out of the orders left, and how often the door was shut
function awayPlan(did) {
  if (!did) return "";
  const said = (n, one, many) => n > 0 ? [fmt(n) + " " + (n === 1 ? one : many)] : [];
  return [].concat(said(did.rooms, "building level", "building levels"), said(did.studies, "study finished", "studies finished"),
    said(did.ways, "fork taken", "forks taken"), said(did.places, "place settled", "places settled"),
    did.shut > 0 ? ["entrance shut " + (did.shut === 1 ? "once" : fmt(did.shut) + " times")] : []).join(", ");
}

function openAwayReport(away) {
  if (!away || away.seen) return;
  markAwaySeen();
  if (game.settings.awayReport === false || away.seconds < AWAY_MODAL_MIN) return;
  const figures = awayFigures(away);
  el("awaySpan").textContent = "The colony worked for " + fmtTime(away.seconds) +
    (away.capped ? " of the " + fmtTime(away.requested) + " you were gone." : ".");
  el("awayCapNote").hidden = !away.capped;
  if (away.capped) {
    el("awayCapNote").textContent = "The nest can only carry on for " + fmtTime(away.cap) +
      " unwatched, so " + fmtTime(away.requested - away.seconds) + " of that went unworked. " +
      "Crop Reserve, Full Crop and Long shifts all lengthen it.";
  }
  el("awayBottleneck").textContent = away.hiding
    ? (game.ants.soldier > 0
      ? "She went to ground while you were gone \u2014 after " + HIDING_LOSS_STREAK +
        " straight defeats, so nothing is attacking and foraging is halved."
      : "She went to ground while you were gone \u2014 there are no soldiers, so nothing is attacking and foraging is halved.")
    : "";
  awayRows.forEach((ui, i) => {
    const figure = figures[i];
    ui.row.hidden = !figure;
    if (figure) { ui.label.textContent = figure[0]; ui.value.textContent = ""; }
  });
  const flights = (away.flights || []).slice(-AWAY_FLIGHTS).reverse();
  const list = el("awayFlights");
  list.hidden = !flights.length;
  list.replaceChildren(...flights.map(f => {
    const row = document.createElement("li");
    row.textContent = "Score " + fmt(f.score) + ", " + fmt(f.jelly) + " jelly with " + f.queens + (f.queens === 1 ? " queen" : " queens") +
      " after " + fmtTime(f.minutes * 60) + (LAND_NAMES[f.to] ? ". On to the " + LAND_NAMES[f.to] : "") + ".";
    return row;
  }).concat(away.flights && away.flights.length > flights.length ? [Object.assign(document.createElement("li"),
    { textContent: "and " + (away.flights.length - flights.length) + " before them." })] : []));
  el("awayModal").hidden = false;
  awayLeft = AWAY_STANDS;
  awaySeenAt = Date.now();
  startAwaySweep(away, figures);
}

// Counted in frames, which a page in the background does not get: the window is
// still there for whoever comes back to it later.
let awayLeft = 0, awaySeenAt = 0;
function closeAwayInTime() {
  if (el("awayModal").hidden) return;
  const now = Date.now();
  awayLeft -= Math.min(1, (now - awaySeenAt) / 1000);
  awaySeenAt = now;
  if (awayLeft <= 0) closeAwayReport();
  else setText(el("awayCloses"), "Closes by itself in " + Math.ceil(awayLeft) + " s");
}

function startAwaySweep(away, figures) {
  const began = (typeof performance !== "undefined" ? performance.now() : Date.now());
  awayAnim = { away, figures, began, done: false };
  el("awaySkip").hidden = false;
  stepAwaySweep();
}

// eased so it rushes through the middle of the absence and settles at the end,
// which is what "time speeding up" actually feels like
function stepAwaySweep() {
  if (!awayAnim || awayAnim.done) return;
  const now = (typeof performance !== "undefined" ? performance.now() : Date.now());
  const t = Math.min(1, (now - awayAnim.began) / AWAY_SWEEP_MS);
  const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  paintAwaySweep(eased);
  if (t >= 1) { finishAwaySweep(); return; }
  requestAnimationFrame(stepAwaySweep);
}

function paintAwaySweep(share) {
  const away = awayAnim.away;
  el("awayBar").style.width = (share * 100).toFixed(1) + "%";
  el("awayClock").textContent = fmtTime(away.seconds * share);
  awayAnim.figures.forEach((figure, i) => {
    const ui = awayRows[i];
    if (!ui) return;
    // the last row of each is a string rather than a number, so the sweep only
    // scales the ones that count
    ui.value.textContent = share >= 1 ? figure[1]() : partialFigure(figure, share);
  });
}

function partialFigure(figure, share) {
  const full = figure[1]();
  // count up anything that is a single figure; leave composed lines to the end
  const single = /^\+?[\d.]+[KMBTQSOND]*$/.test(full.replace(/,/g, ""));
  if (!single) return full;
  const sign = full.startsWith("+") ? "+" : "";
  const value = parseAmount(full.replace(/^\+/, ""));
  return Number.isFinite(value) ? sign + fmt(value * share) : full;
}

function finishAwaySweep() {
  if (!awayAnim) return;
  awayAnim.done = true;
  paintAwaySweep(1);
  el("awaySkip").hidden = true;
  awayAnim = null;
}

function closeAwayReport() {
  finishAwaySweep();
  el("awayModal").hidden = true;
  // read here, so the corner does not say it again; the News page keeps it
  closeMoments(game, "away");
}

// --------------------------------------------------- the brood chamber window

// The queue is strict FIFO and it is laid in batches, so a 600-egg queue is a
// handful of runs rather than 600 rows. Selecting a run selects the whole
// batch: its first egg when taking everything behind it, its last when taking
// everything ahead, so either direction destroys the batch you pointed at.
//
// The selection is held as "which run", not as an index, because eggs hatch
// while the window is open and raw indices would slide onto different eggs
// underneath the player.
let broodPick = null;   // { list: "tended" | "waiting", index }
// how many queued batches the window lists at once. The queue is FIFO, so the
// front is what a player is deciding about; beyond this it is a count.
const WAITING_RUN_LIMIT = 40;

function broodScope() {
  return game.settings.broodScope === "all" ? "all" : "waiting";
}

function broodDirection() {
  return game.settings.broodDirection === "forward" ? "forward" : "back";
}

function tendedCount() {
  return Math.min(game.eggs.length, broodCapacity(game));
}

// Stops as soon as it has one more run than the window will list. Walking all
// 208,000 eggs every frame to build 2,080 runs and then showing 40 of them was
// most of what made the window unopenable at that size -- capping the rows cut
// it from 68ms a frame to 26, and stopping the walk cuts it to under one.
function waitingRuns(limit) {
  const runs = [];
  const stopAt = limit ? limit + 1 : Infinity;
  for (let i = tendedCount(); i < game.eggs.length; i++) {
    const caste = emergingCaste(game, game.eggs[i], i);
    const last = runs[runs.length - 1];
    if (last && last.caste === caste) { last.to = i; continue; }
    if (runs.length >= stopAt) break;
    runs.push({ caste, from: i, to: i });
  }
  return runs;
}

// How many eggs at most, counted outward from the egg that was picked. Empty,
// zero or unreadable means no limit, which is what the window did before this
// existed -- runs were the unit, so a 400-egg batch went whole or not at all and
// trimming a queue to length was impossible.
//
// It counts from the PICK rather than from the end of the range, because the
// pick is the thing the player is pointing at: reaching backwards takes the
// picked egg and the next n behind it, reaching forwards takes the picked egg
// and the n ahead of it.
function broodLimit() {
  const raw = el("broodLimit").value.trim();
  if (!raw) return 0;
  const n = parseAmount(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
}

// the stretch of the queue the current scope allows to be taken
function broodRegion() {
  return { first: broodScope() === "all" ? 0 : tendedCount(), last: game.eggs.length - 1 };
}

function resolvePick() {
  if (!broodPick) return null;
  if (broodPick.list === "tended") {
    return broodPick.index < tendedCount() ? { from: broodPick.index, to: broodPick.index } : null;
  }
  // only ever as far as the row that was picked, which can never be past the
  // window's limit -- this runs every frame while the dialog is open
  const run = waitingRuns(broodPick.index + 1)[broodPick.index];
  return run ? { from: run.from, to: run.to } : null;
}

function broodRange() {
  const pick = resolvePick();
  const region = broodRegion();
  if (!pick || region.last < region.first) return null;
  if (pick.to < region.first) return null;   // a tended egg while the scope protects them
  let from = broodDirection() === "back" ? Math.max(pick.from, region.first) : region.first;
  let to = broodDirection() === "back" ? region.last : Math.min(pick.to, region.last);
  if (to < from) return null;
  // trim to the limit, from the picked end -- so "at most 10" reaching back
  // takes the picked egg and nine behind it, not ten from the far end
  const limit = broodLimit();
  if (limit > 0 && to - from + 1 > limit) {
    if (broodDirection() === "back") to = from + limit - 1;
    else from = to - limit + 1;
  }
  return to >= from ? { from, to } : null;
}

// Counted at most four times a second: the queue can be hundreds of thousands
// long and this runs every frame the window is open.
let tallied = { key: "", at: 0, text: "" };
function casteTally(from, to) {
  const key = from + "|" + to + "|" + game.eggs.length;
  if (tallied.key === key && Date.now() - tallied.at < 250) return tallied.text;
  const counts = {};
  for (let i = from; i <= to; i++) {
    const caste = emergingCaste(game, game.eggs[i], i);
    counts[caste] = (counts[caste] || 0) + 1;
  }
  const text = Object.keys(counts)
    .map(id => fmt(counts[id]) + " " + CASTES[id].name.toLowerCase())
    .join(", ");
  tallied = { key, at: Date.now(), text };
  return text;
}

// Rows are pooled and updated in place rather than rebuilt. A node detached
// between mousedown and mouseup never receives its click -- the bug the upgrade
// cards had -- and this list redraws every frame while the window is open.
// Selection binds on mousedown for the same reason.
function fillRows(box, rows) {
  while (box.children.length < rows.length) {
    const row = document.createElement("button");
    row.className = "brood-row";
    row.innerHTML = '<span class="brood-pos"></span><span class="brood-what"></span>' +
      '<span class="bar"><i></i></span><span class="brood-note"></span>';
    row.addEventListener("mousedown", () => {
      broodPick = { list: row.dataset.list, index: Number(row.dataset.index) };
      updateBroodDialog();
    });
    box.appendChild(row);
  }
  while (box.children.length > rows.length) box.removeChild(box.lastChild);
  rows.forEach((data, i) => {
    const row = box.children[i];
    row.dataset.list = data.list;
    row.dataset.index = String(data.index);
    row.disabled = !!data.locked;
    row.classList.toggle("picked", !!data.picked);
    row.classList.toggle("doomed", !!data.doomed);
    row.querySelector(".brood-pos").textContent = data.pos;
    row.querySelector(".brood-what").textContent = data.what;
    row.querySelector(".bar").hidden = data.progress === null;
    if (data.progress !== null) row.querySelector(".bar i").style.width = data.progress + "%";
    row.querySelector(".brood-note").textContent = data.note;
  });
}

function updateBroodDialog() {
  const eggs = game.eggs;
  const tended = tendedCount();
  const waiting = eggs.length - tended;
  const range = broodRange();
  const doomed = i => !!range && i >= range.from && i <= range.to;
  const period = incubationTime(game);

  el("broodSummary").textContent = eggs.length === 0
    ? "The brood chamber is empty."
    : fmt(eggs.length) + " eggs — " + fmt(tended) + " tended in " + broodCapacity(game) +
      " slots" + (waiting > 0 ? ", " + fmt(waiting) + " waiting behind them." : ".");

  const lockTended = broodScope() !== "all";
  el("broodTendedHead").textContent = "Tended — " + fmt(tended) + " developing" +
    (lockTended ? ", protected" : "");
  fillRows(el("broodTendedList"), eggs.slice(0, tended).map((egg, i) => ({
    list: "tended", index: i, locked: lockTended,
    picked: !!broodPick && broodPick.list === "tended" && broodPick.index === i,
    doomed: doomed(i),
    pos: "#" + (i + 1),
    what: broodLabel(game, egg, i),
    progress: Math.min(100, (egg.progress / EGG_TIME) * 100).toFixed(1),
    note: nestFlooded(game) ? "under water" : colonySleeps(game) ? "asleep" : eggSecondsLeft(egg, i).toFixed(0) + "s"
  })));

  // This window redraws every frame, and a queue built out of many small
  // batches is many runs: measured at 208,006 eggs in 2,080 batches it built
  // 2,078 rows and cost 68ms a frame, which is four frames' budget for one
  // panel and is why the details could not be opened at that size. Only the
  // front of the queue is listed -- it is strict FIFO, so the front is the part
  // that matters, and the rest is a count.
  const allRuns = waitingRuns(WAITING_RUN_LIMIT);
  const more = allRuns.length > WAITING_RUN_LIMIT;
  const runs = more ? allRuns.slice(0, WAITING_RUN_LIMIT) : allRuns;
  el("broodWaitingHead").textContent = "Waiting — " + fmt(waiting) +
    (more ? " — the first " + runs.length + " batches of it"
          : allRuns.length > 1 ? " in " + allRuns.length + " batches" : "");
  el("broodWaitingEmpty").hidden = allRuns.length > 0;
  fillRows(el("broodWaitingList"), runs.map((run, i) => ({
    list: "waiting", index: i, locked: false,
    picked: !!broodPick && broodPick.list === "waiting" && broodPick.index === i,
    doomed: doomed(run.from),
    pos: run.from === run.to ? "#" + (run.from + 1) : "#" + (run.from + 1) + "–#" + (run.to + 1),
    what: fmt(run.to - run.from + 1) + " × " + CASTES[run.caste].name,
    progress: null,
    note: ""
  })));

  el("broodScope").value = broodScope();
  el("broodDirection").value = broodDirection();
  if (document.activeElement !== el("broodLimit")) {
    el("broodLimit").value = game.settings.broodLimit || "";
  }

  const count = range ? range.to - range.from + 1 : 0;
  el("broodPlan").textContent = range
    ? "Destroy " + fmt(count) + " of " + fmt(eggs.length) + " eggs — " +
      casteTally(range.from, range.to) + ". Nothing is refunded."
    : "Pick an egg or a batch above to choose what goes.";

  // a part-grown egg is incubation already paid for, so say so plainly
  const hit = range ? Math.max(0, Math.min(range.to, tended - 1) - range.from + 1) : 0;
  const warn = el("broodWarn");
  warn.hidden = hit <= 0;
  if (hit > 0) {
    let best = 0;
    for (let i = range.from; i <= Math.min(range.to, tended - 1); i++) {
      best = Math.max(best, eggs[i].progress / EGG_TIME);
    }
    warn.textContent = fmt(hit) + (hit === 1 ? " of them is tended" : " of them are tended") +
      ", the furthest " + Math.round(best * 100) + "% grown. That incubation is lost.";
  }
  el("broodConfirm").disabled = !range;
  // promoting takes the picked batch alone, whichever way the destroy direction
  // is pointing -- the two are different questions
  const promotePick = resolvePick();
  const frontAt = tendedCount();
  const canPromote = !!promotePick && promotePick.from > frontAt;
  el("broodPromote").disabled = !canPromote;
  el("broodPromote").textContent = canPromote
    ? "Move these " + fmt(promotePick.to - promotePick.from + 1) + " to the front"
    : promotePick && promotePick.from <= frontAt ? "Already at the front" : "Move to the front";
}

function openBroodDialog() {
  if (game.eggs.length === 0) return;
  // opens on the eggs waiting for a slot, which is what the old button did
  const runs = waitingRuns(1);
  broodPick = runs.length ? { list: "waiting", index: 0 } : { list: "tended", index: 0 };
  updateBroodDialog();
  el("broodModal").hidden = false;
}

el("trainAmount").oninput = () => render();
el("btnSellProtein").onclick = () => { sellProtein(exchangeAmount()); render(); };
el("btnBuyProtein").onclick = () => { buyProtein(exchangeAmount()); render(); };
el("exchangeAmount").oninput = () => render();

el("btnBroodDetails").onclick = openBroodDialog;
el("broodClose").onclick = () => { el("broodModal").hidden = true; };
el("broodScope").onchange = event => {
  setSetting("broodScope", event.target.value);
  if (event.target.value !== "all" && broodPick && broodPick.list === "tended") broodPick = null;
  updateBroodDialog();
};
el("broodDirection").onchange = event => {
  setSetting("broodDirection", event.target.value);
  updateBroodDialog();
};
el("huntMap").onclick = event => {
  const canvas = el("huntMap");
  const box = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : { left: 0, top: 0, width: 320, height: 320 };
  const full = canvas.width || 320;
  const scale = box.width ? full / box.width : 1;
  const picked = atlasCellAt((event.clientX - box.left) * scale, (event.clientY - box.top) * scale, full);
  if (mapLevel > 0) mapPicks[mapLevel] = picked;
  else huntPick = picked;
  render();
};
// The map can take the whole window: on a phone it otherwise sits under the
// queen and the brood, a long scroll down.
function setMapFull(on) {
  const board = el("huntBoard");
  board.classList.toggle("map-full", on);
  el("mapFull").setAttribute("aria-pressed", on ? "true" : "false");
  setText(el("mapFull"), on ? "Close" : "Full screen");
  if (document.body && document.body.classList) document.body.classList.toggle("map-open", on);
  // what was as wide as the page is as wide as the window now
  resetSteady();
  render();
}
el("mapFull").onclick = () => setMapFull(!el("huntBoard").classList.contains("map-full"));
el("huntSend").onclick = () => {
  const share = Number(el("huntShare").value) || 0.5;
  sendMarch(game, huntPick, share, maxMarches(game));
  render();
};
el("huntRecall").onclick = () => { recallMarch(game); render(); };   // all of them
mountRival(game, render);
mountCombat(game, render, place => {
  if (place === "upgrades") { setSetting("upgradeFilter", "combat"); selectTab("upgrades"); return; }
  combatTabChosen = true;
  if (place === "hunt") mapLevel = 0;
  selectCombatTab(place);
});
mountWinter(render, () => { mapLevel = 0; selectTab("combat"); selectCombatTab("hunt"); }, resetSteady);
el("territoryPick").onclick = () => {
  const pick = mapPicks[1] ?? -1;
  if (pick >= 0) setTerritoryPick(game, pick);
  render();
};
el("territoryAuto").onchange = event => { setPushAuto(game, event.target.checked); render(); };
buildSuper(() => render(), superMap);
el("huntPost").onclick = () => {
  const cell = huntPick >= 0 ? cellAt(game, huntPick) : null;
  if (cell) setGarrison(game, huntPick, (cell.guard || 0) + 1);
  render();
};
el("huntUnpost").onclick = () => {
  const cell = huntPick >= 0 ? cellAt(game, huntPick) : null;
  if (cell) setGarrison(game, huntPick, Math.max(0, (cell.guard || 0) - 1));
  render();
};

el("broodLimit").oninput = event => {
  setSetting("broodLimit", event.target.value.trim());
  updateBroodDialog();
};
el("tutorialSkip").onclick = () => { if (shownStep && shownStep.id === "new") endNews(); else dismissTutorial(); render(); };
el("tutorialDo").onclick = () => {
  if (shownStep && shownStep.id === "new") { const act = shownStep.act; endNews(); if (act) act(); }
  else if (said && said.id) doAssistantStep(said.id);
  render();
};
// after a press anywhere the next step need not wait for the last
document.addEventListener("click", () => { if (said) said.since = said.seen = 0; }, true);

el("broodPromote").onclick = () => {
  const pick = resolvePick();
  if (pick) promoteEggRange(pick.from, pick.to);
  broodPick = null;
  updateBroodDialog();
  render();
};

el("broodConfirm").onclick = () => {
  const range = broodRange();
  if (range) destroyEggRange(range.from, range.to);
  broodPick = null;
  el("broodModal").hidden = true;
  render();
};

// A finished colony's save code runs to tens of thousands of characters -- a
// 2,400-ant nest with a full brood queue measured over 12,000, and past 60,000
// with a long queue. window.prompt() cannot carry that: browsers truncate the
// default value, a single-line box cannot be selected reliably, it is hopeless
// on a phone, and a sandboxed iframe without allow-modals returns null outright,
// which is what breaks it inside an itch.io embed.
function setSaveStatus(text, bad) {
  el("saveStatus").textContent = text || "";
  el("saveStatus").classList.toggle("bad", !!bad);
}

function openSaveDialog(mode) {
  const box = el("saveCode");
  const exporting = mode === "export";
  el("saveTitle").textContent = exporting ? "Your save code" : "Load a save code";
  el("saveHelp").textContent = exporting
    ? "Select all of it and copy. Keep it somewhere safe — it is the whole colony."
    : "Paste a save code here. It replaces the colony you have now, which cannot be undone.";
  el("saveCopy").hidden = !exporting;
  el("saveLoad").hidden = exporting;
  box.value = exporting ? exportSave() : "";
  box.readOnly = exporting;
  setSaveStatus(exporting ? box.value.length.toLocaleString() + " characters" : "");
  el("saveModal").hidden = false;
  box.focus();
  if (exporting) box.select();
}

el("saveClose").onclick = () => { el("saveModal").hidden = true; };
el("saveCopy").onclick = () => {
  const box = el("saveCode");
  box.select();
  const done = () => setSaveStatus("Copied — " + box.value.length.toLocaleString() + " characters.");
  // clipboard access needs a secure context and is not granted in every embed
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(box.value).then(done, () => {
      setSaveStatus("Could not copy for you — it is selected, press Ctrl+C.", true);
    });
  } else {
    setSaveStatus("It is selected — press Ctrl+C to copy.", true);
  }
};
el("saveLoad").onclick = () => {
  const text = el("saveCode").value.trim();
  if (!text) return setSaveStatus("Paste a save code first.", true);
  if (importSave(text)) {
    el("saveModal").hidden = true;
    render();
  } else {
    setSaveStatus("That is not a valid save code. Check nothing was cut off when you copied it.", true);
  }
};

el("btnTakeOver").onclick = () => {
  // claim without saving: this tab is the stale one, the other holds the real progress
  claimSave();
  window.location.reload();
};

el("autoLay").onchange = event => {
  setSetting("autoLay", event.target.checked);
  render();
};

el("foodReserve").oninput = event => {
  const amount = parseAmount(event.target.value);
  // half-typed values like "1." or "25q" are left alone rather than snapped to
  // zero under the player's cursor
  if (!isFinite(amount)) return;
  setSetting("foodReserve", Math.max(0, Math.floor(amount)));
  render();
};

el("feedBrood").onchange = event => {
  setSetting("feedBrood", event.target.checked);
  render();
};

el("btnShed").onclick = () => {
  shedWings();
  render();
};
el("btnStripWing").onclick = () => {
  stripWing();
  render();
};
el("btnRally").onclick = () => {
  startRally();
  render();
};
el("btnLay").onclick = () => {
  layEggs(1);
  render();
};
el("btnLayBatch").onclick = () => {
  layEggs(layAmount());
  render();
};
el("layAmount").oninput = event => {
  const amount = parseAmount(event.target.value);
  // a half-typed "1." is left alone rather than snapped to zero under the cursor
  if (!isFinite(amount)) return;
  setSetting("layAmount", Math.max(1, Math.floor(amount)));
  render();
};
el("btnLayMax").onclick = () => {
  layEggs(affordableEggs());
  render();
};

// Nothing in the stats bar or the left column explained itself -- the inspector
// only ever answered for things on the right.
function buildReadoutHelp() {
  const help = [
    ["readoutReserves", "Reserves", "What the queen's own body is worth.",
      () => "She sheds her wings for a fixed pool and it never regenerates. Eggs cost 20 each until the first worker emerges, after which reserves stop mattering for good."],
    ["valFood", "Food", "Everything the colony has gathered and not yet spent.",
      () => "Eggs cost food once the founding generation is out. " + fmt(game.food) + " banked, earning " + fmt(foodPerSecond(game)) + " a second."],
    ["valRate", "Food per second", "What the whole colony brings home.",
      () => "Every caste's output multiplied by everything that scales it. Settings has the full breakdown under Formulas."],
    ["valProtein", "Protein", "Meat off the things that attack the nest.",
      () => "Spent on the Combat adaptations, and on feeding the brood so eggs develop twice as fast. " + fmt(game.protein) + " banked."],
    ["valProteinRate", "Protein per second", "Hunting, plus each raid's share.",
      () => "Soldiers hunt between attacks and come home when one is close. Raids pay their protein in a lump, counted here across the " + fmtTime(raidInterval(game)) + " between them."],
    ["valPop", "Population", "Every ant alive, against the room the nest has.",
      () => "The gallery on the Dig tab is the room. Raise it when the nest is full; excavators make it cheaper."],
    ["valEggs", "Eggs incubating", "Everything laid and not yet hatched.",
      () => "Only the tended ones develop; the rest queue behind them. See details in the brood panel."],
    ["valFighters", "Fighters", "What the colony can field.",
      () => "Every ant fights, soldiers hardest. The Combat adaptations make the other castes better at it. The Combat tab breaks it down by caste."],
    ["valThreat", "Next attacker", "How strong the next monster is.",
      () => {
        const m = currentMonster(game);
        return m.name + ". " + m.note +
          "\n\nStrength scales with the largest this colony has been, and grows with every raid you win.";
      }],
    ["valRaidIn", "Attack in", "Time until the next monster arrives.",
      () => "Soldiers hunt while it is far off and come home in the last thirty seconds. With no soldiers at all the colony goes to ground and nothing comes."],
    ["valRoyalJelly", "Royal Jelly", "What a nuptial flight pays.",
      () => "Spent on the Royal Lineage, which survives every flight."],
    ["valTime", "Colony age", "How long this colony has stood.",
      () => "It resets with every nuptial flight. The founding nanitics measure their lives against it."],
    ["valMatriline", "Matriline", "Every colony in the line, added up.",
      () => "This one never resets. It is the whole line of queens, not the nest standing now."]
  ];
  for (const [id, title, body, note] of help) {
    const node = el(id);
    if (node) watch(node.closest(".readout") || node, { title, body, note, warn: false });
  }
  watch(el("queenPanel"), {
    title: "The queen", body: "One queen to a colony, once its first workers are grown.",
    note: () => game.wingsShed
      ? "She will never fly again. Everything the colony becomes comes out of her."
      : "She has landed and shed nothing yet. The first click is hers.",
    warn: false });
  watch(el("broodPanel"), {
    title: "The brood", body: "Eggs develop here, a few at a time.",
    note: () => broodCapacity(game) + " tended at once, " +
      fmt(Math.max(0, game.eggs.length - broodCapacity(game))) + " waiting behind them. " +
      "The brood room on the Dig tab holds more, and every living founder tends some. Nurses make each egg faster.",
    warn: false });
}

// E opens whatever the inspector is currently showing, at full size, without
// the player having to move the mouse off the thing they are reading about.
function openInspectModal() {
  if (!el("inspectTitle").textContent || el("inspectHint").hidden) return;
  el("inspectModalTitle").textContent = el("inspectTitle").textContent;
  el("inspectModalBody").textContent = el("inspectBody").textContent;
  paintNote(el("inspectModalNote"), currentNote());
  el("inspectModalNote").className = el("inspectNote").className;
  el("inspectModal").hidden = false;
}

el("inspectModalClose").onclick = () => { el("inspectModal").hidden = true; };
el("inspectModal").onclick = event => {
  if (event.target === el("inspectModal")) el("inspectModal").hidden = true;
};
el("inspector").onclick = openInspectModal;
document.addEventListener("keydown", event => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || "");
  if (typing || event.ctrlKey || event.metaKey || event.altKey) return;
  const key = event.key.toLowerCase();
  if (key === "e") { event.preventDefault(); openInspectModal(); }
  else if (key === "escape") {
    if (!el("awayModal").hidden) closeAwayReport();
    else if (closeEvent()) return;
    else if (el("huntBoard").classList.contains("map-full") && el("inspectModal").hidden) setMapFull(false);
    else el("inspectModal").hidden = true;
  }
});

buildReadoutHelp();
buildTabs();
buildDig();
buildForks(render);
buildPlans(render);
buildNest(render);
buildEvents(render);
buildTrialStrip(selectTab, render);
buildMoments(selectTab);
buildCasteChoice();
buildAnts(render);
buildMutants(render);
el("autoRank").onchange = event => { setSetting("autoRank", event.target.checked); render(); };
buildExileDialog();
buildUpgrades(render);
buildAchievements(game);
buildPrestige(render);
buildChallenges();
buildLibrary();
buildUpdates();
buildMatriline(render);
buildResets(render);
buildAwayReport();
setInstinctBuyer(id => { if (buyInstinct(id)) render(); });
buildLibraryTabs();
buildCombatTabs();
buildRanks();
buildSpecialists();
buildSettingsTabs();
buildSettings({
  refresh: render,
  applyTheme: () => {
    applyTheme();
    render();
  },
  applyLayout: () => {
    applyLayout();
    render();
  },
  exportSave: () => openSaveDialog("export"),
  importSave: () => openSaveDialog("import"),
  reset: () => {
    // confirm() is blocked in a sandboxed embed and returns false there, which
    // makes the button look dead. Two deliberate clicks work everywhere.
    const button = el("btnReset"), now = Date.now(), asked = Number(button.dataset.armed) || 0;
    // the second half of a double click is no answer
    if (asked && now - asked < 700) return;
    if (!asked) {
      button.dataset.armed = String(now);
      button.textContent = "Really erase it? This cannot be undone";
      setTimeout(() => {
        if (Number(button.dataset.armed) !== now) return;
        button.dataset.armed = "";
        button.textContent = "Erase colony";
      }, 8000);
      return;
    }
    button.dataset.armed = "";
    button.textContent = "Erase colony";
    hardReset();
    render();
  }
});

drawSprite(el("queenSprite"), "queen", 4);
load(true);
claimSave();
applyTheme();
applyLayout();
document.documentElement.setAttribute("data-tab", activeTab);
// the desk menu sticks just under the header, however tall the header is
{
  const header = document.querySelector && document.querySelector("header");
  if (header && typeof ResizeObserver !== "undefined") {
    const root = document.documentElement;
    // Compact: the header lies over the page, and once the page is scrolled only
    // its first row stays. The page keeps the room of the whole header at its
    // top, so nothing under it moves when the other rows go.
    const measure = () => {
      root.style.setProperty("--header-h", header.offsetHeight + "px");
      if (!root.hasAttribute("data-scrolled")) root.style.setProperty("--header-full", header.offsetHeight + "px");
    };
    new ResizeObserver(measure).observe(header);
    window.addEventListener("scroll", () => {
      const on = root.hasAttribute("data-scrolled");
      if (!on && window.scrollY > 60) root.setAttribute("data-scrolled", "");
      else if (on && window.scrollY < 20) root.removeAttribute("data-scrolled");
    }, { passive: true });
  }
  // ...and the placing card just above the menu a small screen keeps at its foot
  const menu = document.querySelector && document.querySelector("nav.tabs");
  if (menu && typeof ResizeObserver !== "undefined") {
    new ResizeObserver(() => document.documentElement.style.setProperty("--menu-h",
      menu.offsetHeight + "px")).observe(menu);
  }
}
// an automatic screen style follows the window as it is resized or turned
if (typeof window !== "undefined" && window.addEventListener) {
  window.addEventListener("resize", () => {
    if ((game.settings.screen || "auto") === "auto") applyLayout();
    else resetSteady();
  });
}
// Working out a board's regions takes about a third of a second, and it used
// to happen at the moment it was needed: a level opening. It is done here
// instead, one board at a time while the browser has nothing else to do: this
// circle and the next level of the map.
function warmRegions() {
  const h = game.hunt;
  if (h && h.open && h.land) {
    const tier = h.tier || 0;
    if (!regionsReady(h.land + "|doorstep|" + tier)) { doorstepRegions(h.land, tier, RINGS, SECTORS); return; }
    const next = LEVELS.findIndex((level, i) => i > 0 && !level.closed && !levelCells(game, i));
    if (next > 0 && !regionsReady(h.land + "|" + LEVELS[next].id)) { shownCells(next); return; }
  }
}
function scheduleWarm() {
  const run = () => { try { warmRegions(); } catch (e) { /* a later pass tries again */ } scheduleWarm(); };
  if (typeof window === "undefined") return;
  if (typeof window.requestIdleCallback === "function") {
    window.setTimeout(() => window.requestIdleCallback(run, { timeout: 5000 }), 4000);
  } else {
    window.setTimeout(run, 4000);
  }
}
scheduleWarm();

markSeen("upgrades", affordableUpgrades());
seedSeenTracks(game);
selectTab("ants");

let lastFrame = Date.now(), lastRun = 0;
// Everything since it last ran, however long the page went without a frame.
function catchUp() {
  const now = Date.now();
  const elapsed = Math.min(Math.max(0, (now - lastFrame) / 1000) * devScale(), offlineCapSeconds(game));
  lastFrame = now;
  if (awayPart() || devScale() === 1 && awayLater(elapsed)) return;
  const step = Math.max(devScale() > 1 ? 1 : 0.25, elapsed / 600);
  // a page nobody can see is a closed page to whatever attacks (raids.js plunder)
  setAway(!!document.hidden || elapsed > 60 * devScale());
  for (let done = 0, dt; done < elapsed; done += dt) {
    dt = Math.min(awayStep(step), elapsed - done);
    tick(dt);
    devAfterTick(game, dt);
  }
  setAway(false);
}
// A long time away with automatic flights in it, a piece in every frame, with how
// far it has come over everything else (game.js awayWork).
function workAway() {
  const part = awayPart();
  const box = el("workModal");
  if (!part) { if (!box.hidden) box.hidden = true; return false; }
  box.hidden = false;
  el("workBar").style.width = (part.done / part.of * 100).toFixed(1) + "%";
  setText(el("workText"), fmtTime(part.done) + " of " + fmtTime(part.of) + ", " + part.flights + (part.flights === 1 ? " flight" : " flights") + " so far.");
  if (!awayWork(40)) return true;
  box.hidden = true;
  // lastFrame stays where the job began: what passed since then is still owed
  markSeen("upgrades", affordableUpgrades());
  seedSeenTracks(game);
  return false;
}
let autoAt = 0;
// A few milliseconds of every frame for a trial that plays itself, and the rest
// for the page and the colony on it.
function playAuto() {
  const now = performance.now(), waited = Math.min(0.1, (now - autoAt) / 1000);
  autoAt = now;
  if (!autoRunning() || workAuto(8, waited) || activeTab === "challenges") return;
  const did = autoState();
  if (did.done.length || did.short.length) announce(game, "autoTrial", did.done.length, did.short.length);
}

function frame() {
  if (workAway()) { requestAnimationFrame(frame); return; }
  catchUp();
  playAuto();
  render();
  // a new colony, a trial or another nest: the heights the last one needed go with it
  if (game.runTime < lastRun) { resetSteady(); said = null; }
  lastRun = game.runTime;
  holdSteady();
  requestAnimationFrame(frame);
}
said = null;      // the page was drawn once before the save was read
requestAnimationFrame(frame);

// A page in the background gets no frames, and a save stamps the time it is
// written. Saving alone would tell the next load that nothing was missed, and
// a page closed in the background lost every hour it had been there.
function saveNow() {
  if (awayPart()) return;
  catchUp();
  save();
}
setInterval(saveNow, 10000);
window.addEventListener("beforeunload", saveNow);
if (devOn()) mountDevPanel({ game, save, tick, lastAway });


// Pages keeps index.html for about ten minutes, so a player who comes back just
// after a deploy can get yesterday's page, and with it a mix of old and new
// files. On load the page asks for the current index.html and, if its version
// tag is newer than the one running, reloads once.
//
// A page left open never asked, and ran for days on the version it began with. It
// asks again every quarter of an hour. In the background it saves and reloads;
// in front of a player it says so and leaves the moment to them.
const VERSION_EVERY = 15 * 60000;
defineMoment("newVersion", { big: true, title: () => "A new version is out",
  text: () => "Load it when it suits you. The colony is saved first.",
  go: "Load it", act: () => loadVersion() });
let waiting = "";
function loadVersion() {
  sessionStorage.setItem("reloadedFor", waiting);
  saveNow();
  location.reload();
}
function versionOut(tag) {
  if (waiting === tag) return;
  waiting = tag;
  if (!inHand()) loadVersion();
  else announce(game, "newVersion");
}
// somebody looks at the page, or a window with something typed or copied is open
const inHand = () => !document.hidden || !!document.querySelector(".modal:not([hidden])");
document.addEventListener("visibilitychange", () => {
  if (waiting && !inHand()) loadVersion();
});

function checkVersion(again) {
  try {
    const running = new URL(import.meta.url).searchParams.get("v");
    if (!running || typeof fetch !== "function" || !window.sessionStorage) return;
    fetch(location.pathname, { cache: "reload" })
      .then(r => (r.ok ? r.text() : ""))
      .then(html => {
        const found = /js\/ui\.js\?v=([\w.-]+)/.exec(html);
        if (!found || found[1] === running) return;
        if (again === true) { versionOut(found[1]); return; }
        if (sessionStorage.getItem("reloadedFor") === found[1]) return;
        sessionStorage.setItem("reloadedFor", found[1]);
        location.reload();
      })
      .catch(() => {});
  } catch (e) { /* no check is better than no game */ }
}
closeMoments(game, "newVersion");
checkVersion();
setInterval(() => checkVersion(true), VERSION_EVERY);
