import {
  upgradeCurrency,
  CASTES,
  casteCount,
  casteFoodPerSecond,
  EGG_TIME,
  eggCost,
  foodPerSecond,
  incubationTime,
  isUnlocked,
  layableCastes,
  naniticLifespan,
  slotsPerNanitic,
  nurseSpeed,
  nurseThrift,
  NANITIC_BROOD_SLOTS,
  population,
  UPGRADES,
  upgradeOwned,
  upgradeUnlocked } from "./ants.js";
import { boost } from "./boosts.js";
import { combatPerCaste, combatPerSoldier, huntBonus, nestFound } from "./raids.js";
import { galleryMult, neverLaid, rankOf, roomMults } from "./ants.js";
import { lifeDigs, linkRoom, lives, outsideLife, packPay } from "./lives.js";
import { hers, livingAs } from "./words.js";
import {
  buyUpgrade,
  automationOn,
  automationUnlocked,
  autoShedUnlocked,
  AUTOMATIONS,
  canExile,
  exile,
  exileUnlocked,
  game,
  markSeen,
  maxExilable,
  pendingByCaste,
  setQueenName,
  setSetting
} from "./game.js";
import { spriteFor } from "./sprites.js";
import { keepText } from "./keepers.js";
import { TENDED_GAIN, gardenBeds, tended } from "./humid.js";
import { aphidFood, aphidPlaces, herdersAtWork, excavatorMult, digMining, miningDiggers, minePlaces } from "./dig.js";
import { scoutReach } from "./hunt.js";
import { hiding, open } from "./reveal.js";
import { casteShares, outsidePay, preyPay, setCasteShares } from "./ways.js";

// Runs to 10^63. The ladder used to stop at Qi and fall back to exponential
// halfway through a long run, which reads as a different kind of number
// appearing out of nowhere. A player who prefers the exponential form can ask
// for it in Settings instead of being handed it unannounced.
const SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No",
  "Dc", "UDc", "DDc", "TDc", "QaDc", "QiDc", "SxDc", "SpDc", "OcDc", "NoDc", "Vg"];

// The inverse of fmt(): reads back the same suffixes it writes, so a player can
// type what the game showed them. Also takes plain digits, commas and
// scientific notation. Returns NaN on anything it cannot read, so the caller
// can leave a half-typed value alone rather than treating it as zero.
// the inverse of the list above, so a player can type back anything fmt() wrote
const SUFFIX_VALUE = {};
SUFFIXES.forEach((suffix, tier) => {
  if (suffix) SUFFIX_VALUE[suffix.toLowerCase()] = Math.pow(1000, tier);
});
// longest first, so "qidc" is not read as "qi" with "dc" left over
const SUFFIX_PATTERN = Object.keys(SUFFIX_VALUE)
  .sort((a, b) => b.length - a.length).join("|");

export function parseAmount(text) {
  const clean = String(text).trim().toLowerCase().replace(/[\s,]/g, "");
  if (!clean) return 0;
  const match = clean.match(new RegExp("^(\\d*\\.?\\d+(?:e[+-]?\\d+)?)(" + SUFFIX_PATTERN + ")?$"));
  if (!match) return NaN;
  const value = Number(match[1]);
  if (!isFinite(value)) return NaN;
  return value * (match[2] ? SUFFIX_VALUE[match[2]] : 1);
}

// The shortest suffixed form that reads back as exactly n. fmt() cannot be used
// for a field the player edits: it keeps three significant figures, so
// 9,999,999K comes back as 10.00B -- a different number -- and refusing the
// short form on that ground leaves a ten-digit string in a narrow box.
export function shortAmount(n) {
  if (!isFinite(n) || n < 1000) return String(n);
  for (let tier = SUFFIXES.length - 1; tier > 0; tier--) {
    const scaled = n / Math.pow(1000, tier);
    if (scaled < 1) continue;
    const text = String(scaled) + SUFFIXES[tier];
    if (parseAmount(text) === n) return text;
  }
  return String(n);
}

// A player can ask for the exponential form outright rather than meeting it
// only when the suffixes run out.
export function scientificNotation() {
  return game.settings && game.settings.notation === "scientific";
}

export function fmt(n) {
  if (!isFinite(n)) return "0";
  if (n < 0) return "-" + fmt(-n);
  if (n < 10) return (Math.round(n * 10) / 10).toString();
  if (scientificNotation() && n >= 1000) return n.toExponential(2);
  if (n < 1000) return Math.floor(n).toString();
  let tier = Math.floor(Math.log10(n) / 3);
  let scaled = n / Math.pow(1000, tier);
  if (scaled >= 999.5) {
    tier++;
    scaled /= 1000;
  }
  if (tier >= SUFFIXES.length) return n.toExponential(2);
  const digits = scaled < 10 ? 2 : scaled < 100 ? 1 : 0;
  return scaled.toFixed(digits) + SUFFIXES[tier];
}

// factors in a formula need their real value, not fmt()'s three significant
// figures — a 1.25 multiplier must never read as 1.3
export function fmtFactor(n) {
  if (!isFinite(n)) return "0";
  if (Math.abs(n) >= 1000) return fmt(n);
  if (n !== 0 && Math.abs(n) < 0.1) return String(Math.round(n * 1000) / 1000);
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

export function fmtTime(seconds) {
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (hours > 0) return hours + "h " + minutes + "m";
  if (minutes > 0) return minutes + "m " + (total % 60) + "s";
  return total + "s";
}

const el = id => document.getElementById(id);

let lastInspected = null;

// A note is plain text built by whoever owns the thing being inspected. Rather
// than teach every caller about markup, the renderer reads the ALL-CAPS section
// headers it already writes and tones the lines beneath them: what it costs you
// reads as a cost, what you get reads as a gain.
const NOTE_TONES = {
  "WHILE IT RUNS": "cost",
  "WHAT IT TAKES": "cost",
  "WHAT COMES WITH YOU": "keep",
  "TO CLEAR IT": "goal",
  "IF YOU CLEAR IT": "reward",
  "WHAT CLEARING PAYS": "reward",
  "NEXT": "goal"
};

function isHeading(line) {
  const bare = line.trim();
  return bare.length > 0 && bare === bare.toUpperCase() && /[A-Z]/.test(bare);
}

// pooled: the inspector redraws every frame, and rebuilding nodes under the
// cursor is what broke clicking on the upgrade cards
function paintNote(box, text) {
  const lines = String(text || "").split("\n").filter(line => line.trim() !== "");
  while (box.children.length > lines.length) box.removeChild(box.lastChild);
  while (box.children.length < lines.length) {
    const line = document.createElement("span");
    line.className = "note-line";
    box.appendChild(line);
  }
  let tone = "plain";
  lines.forEach((raw, i) => {
    const node = box.children[i];
    const head = isHeading(raw);
    if (head) tone = NOTE_TONES[raw.trim()] || "plain";
    node.textContent = raw;
    node.className = "note-line" + (head ? " note-head" : "") + " note-" + tone;
  });
}

export function setInspect(entry) {
  lastInspected = entry;
  renderInspector();
}

// a screen with a finger and no pointer: nothing to hover with and no E to press
export function touchOnly() {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" &&
    window.matchMedia("(hover: none)").matches;
}

export function renderInspector() {
  const box = el("inspector");
  if (!box) return;
  const entry = lastInspected;
  if (!entry) {
    const blankHint = el("inspectHint");
    if (blankHint) blankHint.hidden = true;
    el("inspectTitle").textContent = touchOnly() ? "Tap anything" : "Point at anything";
    el("inspectBody").textContent = touchOnly()
      ? "Tap an ant, an upgrade or an achievement and what it does appears here."
      : "Hover an ant, an upgrade or an achievement and what it does appears here.";
    el("inspectNote").textContent = "";
    return;
  }
  const say = entry.plain ? text => text : hers;
  el("inspectTitle").textContent = say(entry.title || "");
  el("inspectBody").textContent = say(typeof entry.body === "function" ? entry.body() : entry.body || "");
  const note = say(typeof entry.note === "function" ? entry.note() : entry.note || "");
  lastNoteText = note;
  paintNote(el("inspectNote"), note);
  el("inspectNote").className = entry.warn ? "inspect-note warn" : "inspect-note";
  // tied to the inspector rather than the frame loop, so the hint appears the
  // instant something is pointed at
  const hint = el("inspectHint");
  if (hint) {
    hint.hidden = false;
    setText(hint, touchOnly() ? "Tap here to read it in full" : "Press E to read it in full");
  }
}

// The note as WRITTEN, not as rendered. paintNote splits it into one span per
// line, so reading the container back with textContent returns every line run
// together with nothing between them -- which is exactly how the full-size
// view lost all of its line breaks.
let lastNoteText = "";

export function currentNote() {
  return lastNoteText;
}

export { paintNote };

// A render that runs every frame must not write a value that has not changed.
// The Achievements tab set the className of all 317 pips and about forty text
// nodes on every single frame, whether or not any of them differed -- and in a
// browser each of those is a style invalidation, which is what made buying an
// instinct feel like it stuck. Skipping the unchanged ones is free.
export function setText(node, value) {
  if (!node) return;
  const raw = String(value), as = livingAs();
  if (node.__raw === raw && node.__as === as) return;
  node.__raw = raw;
  node.__as = as;
  const text = ownWords(node) ? raw : hers(raw);
  if (node.__text === text) return;
  node.__text = text;
  node.textContent = text;
}
// The Library, the achievements and the settings speak of every colony the line has
// had, so they keep the words that hold for all of them.
// So does a line marked `plain`, which is about these words themselves.
const ownWords = node => node.plain || !!(node.closest && node.closest("[data-plain]"));

export function setClass(node, value) {
  if (!node) return;
  if (node.__cls === value) return;
  node.__cls = value;
  node.className = value;
}

export function setWidth(node, value) {
  if (!node) return;
  if (node.__w === value) return;
  node.__w = value;
  node.style.width = value;
}

export function watch(element, entry) {
  element.addEventListener("mouseenter", () => setInspect(entry));
  element.addEventListener("focus", () => setInspect(entry));
}


const casteRows = {};
let onColonyChange = () => {};

export function buildAnts(onChange) {
  onColonyChange = onChange || onColonyChange;
  const list = el("casteList");
  Object.keys(CASTES).forEach(id => {
    const row = document.createElement("li");
    row.className = "caste-row";

    const exileCell = document.createElement("div");
    exileCell.className = "exile-cell";
    const exileButton = document.createElement("button");
    exileButton.className = "exile-button";
    exileButton.textContent = "Exile";
    exileButton.title = "Send ants of this caste away permanently";
    exileButton.onclick = () => openExileDialog(id);
    exileCell.appendChild(exileButton);
    // nanitics cannot be exiled -- they leave on their own, so the cell that
    // would hold their exile button counts down to it instead
    const lifespan = document.createElement("span");
    lifespan.className = "caste-lifespan";
    exileCell.appendChild(lifespan);

    const art = document.createElement("div");
    art.className = "caste-art";
    art.appendChild(spriteFor(id, 3));

    const body = document.createElement("div");
    body.className = "caste-body";
    body.innerHTML =
      '<span class="caste-name"></span>' +
      '<span class="caste-role"></span>' +
      '<span class="caste-effect"></span>';

    const count = document.createElement("div");
    count.className = "caste-count";
    count.innerHTML = '<b class="caste-held"></b><span class="caste-pending"></span>';

    row.append(art, body, count, exileCell);
    list.appendChild(row);

    watch(row, {
      get title() { return CASTES[id].name; },
      body: () => CASTES[id].role,
      note: () => casteEffectText(id) || "None in the colony yet."
    });
    casteRows[id] = {
      row,
      exileCell,
      exileButton,
      name: body.querySelector(".caste-name"),
      role: body.querySelector(".caste-role"),
      effect: body.querySelector(".caste-effect"),
      lifespan,
      held: count.querySelector(".caste-held"),
      pending: count.querySelector(".caste-pending")
    };
  });
}

function casteEffectText(id) {
  const held = game.ants[id];
  const fight = combatPerCaste(game, id);
  const armed = held > 0 && fight > 0 ? " · " + fmt(held * fight) + " fighting strength" : "";
  if (id === "excavator") {
    return held > 0 ? "they make buildings " + Math.round(100 * (1 - excavatorMult(game))) + "% cheaper" + armed : "";
  }
  if (id === "scout") {
    if (held <= 0) return "";
    return fmt(held * fight) + " fighting strength (" + fmt(fight) + " each) · the Doorstep seen out to ring " + scoutReach(game);
  }
  if (id === "digger") {
    if (held <= 0) return "";
    if (lives(game, "joined")) return "room for " + fmt(linkRoom(game) * boost(game, "mine") * galleryMult(game) * roomMults(game)) + " ants in all" + armed;
    const face = miningDiggers(game);
    if (!lifeDigs(game)) return fmt(digMining(game)) + "/s total · " + fmt(face) + " of " + fmt(held) + " at work (" + fmt(minePlaces(game)) + " places)" + armed;
    return "mining " + fmt(digMining(game)) + "/s total · " + fmt(face) + " of " + fmt(held) +
      " at a face (" + fmt(minePlaces(game)) + " places)" + armed;
  }
  if (id === "herder") {
    if (held <= 0) return "";
    return fmt(herdersAtWork(game)) + " of " + fmt(held) + " at an aphid (" + fmt(aphidPlaces(game)) + " places) · honeydew " + fmt(aphidFood(game)) + "/s in all" + armed;
  }
  if (id === "gardener") {
    if (held <= 0) return "";
    return fmt(Math.min(held, gardenBeds(game))) + " of " + fmt(gardenBeds(game)) + " beds tended · the garden pays " + Math.round(100 * TENDED_GAIN * tended(game)) + "% more" + armed;
  }
  if (id === "nanitic") {
    if (held <= 0) return "";
    const each = casteFoodPerSecond(game, id);
    return fmt(each * held) + "/s total (" + fmt(each) + " each, fading) · +" +
      fmt(held * slotsPerNanitic(game)) + " brood slots";
  }
  if (id === "nurse") {
    return held > 0
      ? "eggs develop " + Math.round(100 * (nurseSpeed(game) - 1)) + "% faster and cost " +
        Math.round(100 * (1 - nurseThrift(game))) + "% less" + armed
      : "";
  }
  if (rankOf(id)) {
    if (held <= 0) return "";
    const each = combatPerCaste(game, id);
    const rank = rankOf(id);
    return fmt(held * each) + " fighting strength (" + fmt(each) + " each)" +
      (rank.hunt > 0 ? " · hunts at " + fmt(rank.hunt * 100) + "%" : " · never hunts") +
      (lives(game, "pack") && rank.hunt > 0 ? " · brings " + fmt(packPay(game, !nestFound(game)) * rank.hunt * casteFoodPerSecond(game, "forager")) + " food a second each" : "") +
      (game.way === "hunt" && rank.hunt > 0 ? " · brings " + fmt(preyPay(game, huntBonus(game)) * rank.hunt * casteFoodPerSecond(game, "forager")) + " food a second each" : "");
  }
  const each = casteFoodPerSecond(game, id) * (id === "forager" ? outsidePay(game) * outsideLife(game, !nestFound(game)) : 1);
  // a specialist gathers nothing: what she is worth is her strength
  if (held > 0 && each === 0) return armed.replace(/^ · /, "");
  return held > 0 ? fmt(each * held) + "/s total (" + fmt(each) + " each)" + armed : "";
}

export function renderAnts() {
  const pending = pendingByCaste();
  Object.keys(CASTES).forEach(id => {
    const ui = casteRows[id];
    const held = game.ants[id];
    const coming = pending[id] || 0;
    // the mutants have a window of their own (mutantui.js)
    ui.row.hidden = id === "mutant" || held === 0 && coming === 0 && (!CASTES[id].layable || !isUnlocked(game, id));
    ui.name.textContent = CASTES[id].name;
    ui.role.textContent = CASTES[id].role;
    ui.effect.textContent = hers(casteEffectText(id));
    ui.held.textContent = fmt(held);
    ui.pending.textContent = coming > 0 ? "+" + fmt(coming) + " pending" : "";

    // the founders can outlive their own lifespan once Long Burning is held, and
    // fmtTime(Infinity) is not a thing anyone wants to read
    const span = id === "nanitic" && held > 0 ? naniticLifespan(game) : 0;
    const dying = isFinite(span) ? Math.max(0, span - (game.runTime || 0)) : Infinity;
    ui.lifespan.hidden = !(dying > 0);
    ui.lifespan.textContent = !isFinite(dying) ? "no longer ages"
      : dying > 0 ? fmtTime(dying) + " left" : "";

    const allowed = maxExilable(id);
    // the cell stays on every row so the sprites and counts line up; only the
    // button goes for castes that cannot be exiled at all, and the nanitics'
    // countdown keeps the cell whether exiling is on or not
    ui.exileCell.hidden = !(exileUnlocked() && game.settings.exileEnabled) && dying <= 0;
    ui.exileButton.hidden = !CASTES[id].layable ||
      !(exileUnlocked() && game.settings.exileEnabled);
    ui.exileButton.disabled = allowed <= 0;
    ui.exileButton.title = allowed > 0
      ? "Exile up to " + fmt(allowed) + " " + CASTES[id].name
      : "None can be exiled without stranding the colony above its cap";
  });
}

// ------------------------------------------------------------ exile dialog
let exileCaste = null;

export function buildExileDialog() {
  el("exileCancel").onclick = closeExileDialog;
  el("exileConfirm").onclick = () => {
    const amount = Number(el("exileAmount").value);
    if (exileCaste && amount > 0) {
      exile(exileCaste, amount);
      onColonyChange();
    }
    closeExileDialog();
  };
  el("exileAmount").oninput = updateExileDialog;
  [1, 10, 100].forEach(n => {
    const button = document.createElement("button");
    button.className = "chip";
    button.textContent = "+" + n;
    button.onclick = () => {
      el("exileAmount").value = String(Math.min(maxExilable(exileCaste), Number(el("exileAmount").value) + n));
      updateExileDialog();
    };
    el("exileQuick").appendChild(button);
  });
  const maxButton = document.createElement("button");
  maxButton.className = "chip";
  maxButton.textContent = "Max";
  maxButton.onclick = () => {
    el("exileAmount").value = String(maxExilable(exileCaste));
    updateExileDialog();
  };
  el("exileQuick").appendChild(maxButton);
}

function openExileDialog(casteId) {
  if (!canExile(casteId)) return;
  exileCaste = casteId;
  el("exileAmount").value = "1";
  el("exileAmount").max = String(maxExilable(casteId));
  updateExileDialog();
  el("exileModal").hidden = false;
}

function closeExileDialog() {
  exileCaste = null;
  el("exileModal").hidden = true;
}

function updateExileDialog() {
  if (!exileCaste) return;
  const allowed = maxExilable(exileCaste);
  const input = el("exileAmount");
  let amount = Math.floor(Number(input.value) || 0);
  amount = Math.max(0, Math.min(allowed, amount));
  input.value = String(amount);

  el("exileTitle").textContent = "Exile " + CASTES[exileCaste].name;
  el("exileDetail").textContent =
    "Send " + fmt(amount) + " of " + fmt(game.ants[exileCaste]) + " away. They leave for good and refund nothing." +
    " The next " + CASTES[exileCaste].name.toLowerCase() + " egg gets cheaper.";
  el("exileConfirm").disabled = amount <= 0;
}

// ------------------------------------------------------------ upgrades tab
// ------------------------------------------------------------ settings tab
export function buildSettings(handlers) {
  el("setExile").onchange = event => {
    setSetting("exileEnabled", event.target.checked);
    handlers.refresh();
  };

  el("setTheme").onchange = event => {
    setSetting("theme", event.target.value);
    handlers.applyTheme();
  };
  el("setNames").onchange = event => {
    setSetting("names", event.target.value);
    handlers.refresh();
  };
  el("setNotation").onchange = event => {
    setSetting("notation", event.target.value);
    handlers.applyLayout();
    handlers.refresh();
  };
  // The panel following the scroll is what makes hover-to-inspect work without
  // moving the mouse, but it also means a panel that never leaves the screen.
  // Asked for as a choice rather than a default either way.
  el("setAssistant").onchange = event => {
    setSetting("tutorial", event.target.checked);
    handlers.refresh();
  };
  el("setAwayReport").onchange = event => {
    setSetting("awayReport", event.target.checked);
    handlers.refresh();
  };
  el("setHideAhead").onchange = event => {
    setSetting("hideAhead", event.target.checked);
    handlers.applyLayout();
  };
  el("setScreen").onchange = event => {
    setSetting("screen", event.target.value);
    handlers.applyLayout();
  };
  el("setStickyInspector").onchange = event => {
    setSetting("stickyInspector", event.target.checked);
    handlers.applyLayout();
  };
  el("setQueenName").oninput = event => {
    setQueenName(event.target.value);
    handlers.refresh();
  };
  buildAutomation(handlers);
  el("btnExport").onclick = handlers.exportSave;
  el("btnImport").onclick = handlers.importSave;
  el("btnReset").onclick = handlers.reset;
}

const automationRows = {};
const ratioRows = {};

function buildAutomation(handlers) {
  AUTOMATIONS.filter(entry => !entry.inBrood).forEach(entry => {
    const row = document.createElement("label");
    row.className = "toggle row-toggle";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.onchange = event => {
      setSetting(entry.key, event.target.checked);
      handlers.refresh();
    };
    const text = document.createElement("span");
    row.append(box, text);
    watch(row, { title: entry.name, body: entry.note,
      note: () => automationOn(entry.key) ? "Running." : "Switched off — you are doing this by hand." });
    automationRows[entry.key] = { row, box, text };
    el("automationList").appendChild(row);
  });

  layableCastes().forEach(id => {
    const field = document.createElement("label");
    field.className = "ratio-field";
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.max = "100";
    input.oninput = () => {
      const ratios = Object.assign({}, casteShares(game));
      ratios[id] = Math.max(0, Math.min(100, Math.floor(Number(input.value) || 0)));
      setCasteShares(game, ratios);
      handlers.refresh();
    };
    const label = document.createElement("span");
    field.append(input, label);
    ratioRows[id] = { field, input, label };
    el("ratioList").appendChild(field);
  });
}

function renderAutomation() {
  let any = false;
  AUTOMATIONS.filter(entry => !entry.inBrood).forEach(entry => {
    const ui = automationRows[entry.key];
    const unlocked = entry.key === "autoShed" ? autoShedUnlocked() : automationUnlocked(game, entry.key);
    ui.row.hidden = !unlocked;
    if (unlocked) any = true;
    ui.box.checked = game.settings[entry.key] !== false;
    ui.text.textContent = entry.name + " — " + entry.note + " " + keepText(game, entry.key);
  });
  el("automationSection").hidden = !any;
  el("ratioRow").hidden = !automationUnlocked(game, "autoRatio");
  const ratios = casteShares(game);
  layableCastes().forEach(id => {
    const ui = ratioRows[id];
    const gone = neverLaid(game, id) || !open(game, "ant." + id);
    if (ui.field.hidden !== gone) ui.field.hidden = gone;
    setText(ui.label, CASTES[id].name + " %");
    if (document.activeElement !== ui.input) ui.input.value = String(ratios[id] || 0);
    ui.field.classList.toggle("locked", !isUnlocked(game, id));
  });
}

export function renderSettings() {
  renderAutomation();
  el("setExile").checked = !!game.settings.exileEnabled;
  el("setTheme").value = game.settings.theme || "dark";
  const screen = game.settings.screen || "auto";
  el("setScreen").value = screen;
  el("screenNote").textContent = screen === "auto"
    ? "Compact on a phone or a narrow window, the desk layout on anything wider."
    : screen === "compact"
      ? "One column and a menu along the bottom, whatever the size of the screen."
      : "The menu down the left, the tab in the middle and the colony on the right, once the window is wide enough for all three.";
  el("namesField").hidden = el("namesNote").hidden = !open(game, "tab.matriline");
  el("setNames").value = game.settings.names || "";
  el("namesNote").textContent = game.settings.names === "legacy"
    ? "The scientific names stand large, the everyday ones small beside them."
    : game.settings.names === "everyday"
      ? "The everyday names stand large, the scientific ones small beside them."
      : "Every ant and every trait of a matriline has two names. Pick which one you want to read.";
  el("setNotation").value = game.settings.notation || "suffix";
  const assistant = game.settings.tutorial !== false;
  el("setAssistant").checked = assistant;
  el("assistantNote").textContent = assistant
    ? "She names the next thing worth doing, and offers to do it where it is one safe click. She never exiles, destroys, flies or resets anything."
    : "Off. Nothing will suggest anything.";
  const report = game.settings.awayReport !== false;
  el("setAwayReport").checked = report;
  el("awayReportNote").textContent = report
    ? "A window on your return, for absences over five minutes, showing what the colony did."
    : "Off. The line under the header still says what was gathered.";
  el("setHideAhead").checked = hiding(game);
  el("hideAheadNote").textContent = hiding(game)
    ? "Ants, adaptations, achievements, buildings and the rest come into view as the colony gets to them. The next one of each kind stays in sight, with what opens it. Whatever this line has reached once is never hidden again."
    : "Off. Everything is listed from the start, with what opens it.";
  const sticky = game.settings.stickyInspector !== false;
  el("setStickyInspector").checked = sticky;
  el("stickyInspectorNote").textContent = sticky
    ? "It follows you down the page, so what you point at is always readable without scrolling. Press E to open it full size."
    : "It stays put in the column. Scrolling away from it means scrolling back to read it — press E to open it full size instead.";
  if (document.activeElement !== el("setQueenName")) el("setQueenName").value = game.queenName || "";
  const exiling = exileUnlocked() || !hiding(game), exileRow = el("setExile").parentElement;
  if (exileRow) exileRow.hidden = !exiling;
  el("exileStatus").hidden = !exiling;
  el("exileStatus").textContent = exileUnlocked()
    ? "Unlocked — exile controls appear on the Ants tab."
    : "Locked until your first forager emerges.";
  el("statRunTime").textContent = fmtTime(game.runTime || 0);
  el("statPlaytime").textContent = fmtTime(game.stats.playtime);
  el("statHatched").textContent = fmt(game.stats.eggsHatched);
  el("statExiled").textContent = fmt(game.stats.exiled);
  el("statCancelled").textContent = fmt(game.stats.eggsCancelled || 0);
  el("statFood").textContent = fmt(game.stats.foodEarned);
  el("statPeak").textContent = fmt(Math.max(game.peakPopulation, population(game)));
  const best = game.best || {};
  el("statBestRun").textContent = fmt(best.population || 0);
  el("statBestJelly").textContent = fmt(best.jelly || 0) + " royal jelly";
  el("statBest1000").textContent = best.timeTo1000 ? fmtTime(best.timeTo1000) : "not yet";
  el("statRaids").textContent =
    fmt((game.stats.raidsWonTotal || 0)) + " won all time (" + game.raidsWon + " this colony)";
  const p = game.prestige || {};
  el("statFlights").textContent = fmt(p.flightsTaken || 0);
  el("statJelly").textContent = fmt(p.royalJellyTotal || 0);
  // figures of what this line has not come to yet
  for (const [id, gate] of [["statRaids", "tab.combat"], ["statFlights", "tab.prestige"], ["statJelly", "tab.prestige"],
    ["statBestJelly", "tab.prestige"], ["statBest1000", "tab.prestige"]]) {
    const row = el(id).parentElement;
    if (row) row.hidden = !open(game, gate);
  }
}

