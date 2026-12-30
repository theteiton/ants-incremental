// Danger on the screen: the choice for the next colony, on the Nuptial tab and in
// the flight window, and the level of the colony being played. The rules are in
// danger.js; every figure here is asked from there.
//
// The two buttons stand above everything that changes with the level, so they
// stay under the finger while it is pressed up or down.
import { game, pickDanger, stepDangerDown } from "./game.js";
import { fmt, fmtFactor, setText } from "./panels.js";
import { DANGER, DANGER_RULES, dangerFoe, dangerLevel, dangerOpen, dangerPay, dangerReach, dangerTop, foeAt,
  payAt, ruleText, rulesAt } from "./danger.js";

const el = id => document.getElementById(id);
const hide = (node, value) => { if (node && node.hidden !== value) node.hidden = value; };

function make(parent, tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  parent.appendChild(node);
  return node;
}

// a list whose lines are made once and then only written to
function lines(list) {
  const rows = [];
  return texts => {
    while (rows.length < texts.length) rows.push(make(list, "li"));
    rows.forEach((row, i) => { hide(row, i >= texts.length); if (i < texts.length) setText(row, texts[i]); });
  };
}

const many = (n, word) => n + " " + word + (n === 1 ? "" : "s");
const ruleLine = r => r.name + ": " + ruleText(r);

// ------------------------------------------------------------ the next colony

const pickers = [];
const picked = () => Math.min(dangerReach(game), game.settings.next.danger || 0);

function buildPicker(box, redraw) {
  make(box, "h3", "", "Danger");
  const head = make(box, "div", "danger-pick");
  const less = make(head, "button", "", "−");
  const level = make(head, "b");
  const more = make(head, "button", "", "+");
  less.setAttribute("aria-label", "Less Danger");
  more.setAttribute("aria-label", "More Danger");
  const press = by => () => { pickDanger(picked() + by); redraw(); };
  less.onclick = press(-1);
  more.onclick = press(1);
  const most = make(box, "p");
  const sides = make(box, "div", "danger-sides");
  const cost = make(sides, "div"), pay = make(sides, "div");
  make(cost, "b", "", "What it costs");
  make(pay, "b", "", "What it pays");
  const p = { box, less, more, level, most, cost: lines(make(cost, "ul")), pay: lines(make(pay, "ul")), next: make(box, "p", "dim") };
  pickers.push(p);
}

function costLines(level) {
  if (!level) return ["Nothing: every enemy has its ordinary strength and no rule changes."];
  return ["Every enemy is " + fmtFactor(foeAt(level)) + " times as strong: at the nest, on the map, in the Territory and in the shaft."]
    .concat(rulesAt(level).map(ruleLine));
}

function payLines(level) {
  if (!level) return ["The colony score in full. No jelly and no upgrade needs more than Danger 0."];
  return ["Colony score × " + fmtFactor(payAt(level)) + ", and with it all jelly. Each of the first " + DANGER.row +
      " attacks on the nest won in a row brings a third of that.",
    "Strength counts beaten enemies as strong as they were, so the same fight is worth more.",
    "Food, protein and captives from them stay what they are at Danger 0."];
}

function mostText(level) {
  const top = dangerTop(game), reach = dangerReach(game);
  if (reach > top) return "Danger " + top + " is the highest open, and the flight of this colony opens " + reach + ": it has won " + DANGER.row + " attacks in a row.";
  return "Danger " + top + " is the highest open. " + (level < top
    ? "A lower level is cleared in the same way, and opens more only if its attacks were won by far."
    : "Clear it to open " + (top + 1) + ": win " + DANGER.row + " attacks on the nest in a row, then fly. If the closest of the " + DANGER.row +
      " was won by far, the flight opens one level for every × " + DANGER.foe + " of it, " + DANGER.opens + " at most.");
}

function nextText(level) {
  const rule = DANGER_RULES.find(r => r.level > level && Number.isFinite(r.level));
  return rule ? "At Danger " + rule.level + " another rule changes. " + ruleLine(rule) : "No further rule changes above this. Only the enemies grow.";
}

function renderPicker(p) {
  const level = picked();
  setText(p.level, "Danger " + level);
  p.less.disabled = level <= 0;
  p.more.disabled = level >= dangerReach(game);
  setText(p.most, mostText(level));
  p.cost(costLines(level));
  p.pay(payLines(level));
  setText(p.next, nextText(level));
}

// ------------------------------------------------------------ this colony

const now = {};

// "2 of 3 attacks in a row won", and what it is good for
export function rowText() {
  const d = game.danger, level = dangerLevel(game);
  const have = Math.min(DANGER.row, d.row.length);
  if (d.opens > 0) {
    return "Cleared: " + many(DANGER.row, "attack") + " in a row won. " + (d.opens > dangerTop(game)
      ? "The flight opens Danger " + d.opens + "." : "Danger " + d.opens + " is open already.");
  }
  return have + " of " + DANGER.row + " attacks on the nest in a row won. " +
    "None come while the nest hides, the entrance is closed or it is winter.";
}

export function paidText() {
  const level = dangerLevel(game), d = game.danger;
  if (!level) return "It is paid in full.";
  return "It is paid × " + fmtFactor(dangerPay(game)) + (d.best < DANGER.row
    ? " so far, and × " + fmtFactor(payAt(level)) + " with " + DANGER.row + " attacks in a row won." : ".");
}

function renderNow() {
  const level = dangerLevel(game);
  setText(now.level, "This colony lives at Danger " + level + (level ? ": enemies × " + fmtFactor(dangerFoe(game)) + "." : ".") +
    " " + (game.challenge ? "A trial always stands at 0." : paidText()));
  setText(now.row, game.challenge ? "" : rowText());
  setText(now.down, level ? "Step down to Danger " + (level - 1) : "Step down");
  now.down.disabled = !level;
  setText(now.note, level ? "A level can be stepped down at any time and never up again. The flight then pays for the lower one."
    : "The level is picked at the landing and can only go down after it.");
}

export function buildDanger(redraw) {
  const box = el("nextDanger");
  buildPicker(box, redraw);
  make(box, "h3", "", "The colony now");
  now.level = make(box, "p");
  now.row = make(box, "p");
  now.down = make(box, "button", "", "Step down");
  now.note = make(box, "p", "dim");
  now.down.onclick = () => { stepDangerDown(); redraw(); };
  buildPicker(el("modalDanger"), redraw);
}

export function renderDanger() {
  const open = dangerOpen(game);
  hide(el("nextDanger"), !open);
  hide(el("modalDanger"), !open);
  if (!open) return;
  hide(el("nextBox"), false);
  for (const p of pickers) renderPicker(p);
  renderNow();
}

// the line on the Combat tab under the attacker's figure
export function raidDangerText() {
  const level = dangerLevel(game);
  return level ? "Danger " + level + ": the attacker's strength above already holds the × " + fmtFactor(dangerFoe(game)) + "." : "";
}
