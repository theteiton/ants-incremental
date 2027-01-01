import { game } from "./game.js";
import { closeMoment, closeMomentsFor, momentKind, momentState } from "./moments.js";
import { fmt, fmtTime, setText } from "./panels.js";

// The corner where the big moments are told (moments.js decides what is one).
// One stands at a time and long enough to be read: when another waits it stands
// readFor(), or else its whole time, and the next one follows. Only seconds in
// which the page is on screen and nothing covers it count, and none while the
// pointer is on it. A big one folds to its title, so that it covers little, and
// stays until it is closed or its tab is opened. All of them can be read again
// on the News page of the Library. On the compact screen, where they cover the
// end of the page, they stand shorter, and what the open tab shows is not told.

const STANDS_FOR = 20;
const COMPACT_STANDS_FOR = 12;
const readFor = chars => 4 + chars / 15;     // seconds for an unhurried reader
const root = document.documentElement;
const compact = () => root.getAttribute("data-screen") === "compact";
let box = null;
let openTab = () => {};
let shown = null;               // the card that stands, and its moment
const seen = new Map();         // seconds each moment has stood
let last = 0;

// one that later ones are counted into is the same card all along
const keyOf = m => (momentKind(m.k) || {}).adds ? m.k : m.id;

function build(m) {
  const spec = momentKind(m.k);
  const card = document.createElement("div");
  card.className = "moment" + (spec.big ? " big" : "");
  const title = document.createElement("b");
  const text = document.createElement("span");
  const go = document.createElement("button");
  const close = document.createElement("button");
  const ui = { card, title, text, m, key: keyOf(m), on: false };
  go.className = "moment-go";
  go.textContent = spec.go || "Show me";
  go.onclick = () => { closeMoment(game, ui.m.id); if (spec.act) spec.act(); else openTab(spec.tab); };
  close.className = "moment-close";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close this message");
  close.onclick = () => { closeMoment(game, ui.m.id); renderMoments(); };
  card.addEventListener("pointerenter", e => { ui.on = e.pointerType !== "touch"; });
  card.addEventListener("pointerleave", () => { ui.on = false; });
  card.appendChild(title);
  card.appendChild(close);
  card.appendChild(text);
  if (spec.tab || spec.act) card.appendChild(go);
  return ui;
}

const big = m => (momentKind(m.k) || {}).big === true;
const stood = m => seen.get(keyOf(m)) || 0;
const least = m => {
  const spec = momentKind(m.k);
  return readFor((spec.title(m, fmt) + spec.text(m, fmt)).length);
};
const whole = m => Math.max(least(m), compact() ? COMPACT_STANDS_FOR : STANDS_FOR) * (momentKind(m.k).stands || 1);

export function renderMoments() {
  if (!box) return;
  const now = Date.now(), dt = Math.min(0.25, (now - last) / 1000);
  last = now;
  const state = momentState(game);
  if (!state.list.length && !shown) return;
  // nothing runs out behind the report of what happened while away
  const covered = !document.getElementById("awayModal").hidden;
  const open = root.getAttribute("data-tab");
  for (const m of state.list.slice()) {
    if (!momentKind(m.k) || (compact() && !big(m) && momentKind(m.k).tab === open)) closeMoment(game, m.id);
  }
  let m = shown && momentState(game).list.find(x => keyOf(x) === shown.key);
  if (m) {
    // one more counted in: time to read it again
    if (m.id !== shown.m.id) seen.set(shown.key, Math.min(stood(m), whole(m) - least(m)));
    if (!covered && !shown.on) seen.set(shown.key, stood(m) + dt);
    const others = momentState(game).list.some(x => x !== m && !seen.has(keyOf(x)));
    if (stood(m) >= (others ? least(m) : whole(m)) && !(big(m) && !others)) {
      if (!big(m)) closeMoment(game, m.id);
      m = null;
    }
  }
  if (!m) {
    const list = momentState(game).list, fresh = list.filter(x => !seen.has(keyOf(x)));
    m = fresh.find(big) || fresh[0] || list[list.length - 1];
  }
  for (const key of seen.keys()) if (!momentState(game).list.some(x => keyOf(x) === key)) seen.delete(key);
  if (shown && (!m || shown.key !== keyOf(m))) { box.removeChild(shown.card); shown = null; }
  if (!m) return;
  if (!shown) {
    shown = build(m);
    box.appendChild(shown.card);
    if (!seen.has(shown.key)) seen.set(shown.key, 0);
  }
  shown.m = m;
  const spec = momentKind(m.k);
  shown.card.classList.toggle("folded", big(m) && stood(m) >= whole(m));
  setText(shown.title, spec.title(m, fmt));
  // what is told may be about another colony than the one on the page
  shown.title.plain = shown.text.plain = true;
  setText(shown.text, spec.text(m, fmt));
}

export function momentsSeen(tab) {
  closeMomentsFor(game, tab);
}

// What was told, newest first, for whoever missed it.
export function renderNews() {
  const past = momentState(game).past || [], list = document.getElementById("newsList");
  setText(document.getElementById("newsIntro"), past.length
    ? "What the messages in the corner said, newest first."
    : "Nothing yet. What the messages in the corner say is kept here.");
  const now = Date.now();
  while (list.children.length > past.length) list.removeChild(list.lastChild);
  past.slice().reverse().forEach((m, i) => {
    let row = list.children[i];
    if (!row) {
      row = document.createElement("li");
      for (const tag of ["b", "i", "span"]) row.appendChild(document.createElement(tag));
      list.appendChild(row);
    }
    const spec = momentKind(m.k);
    setText(row.children[0], spec ? spec.title(m, fmt) : "");
    setText(row.children[1], now - m.t < 60000 ? "just now" : fmtTime(Math.floor((now - m.t) / 60000) * 60) + " ago");
    setText(row.children[2], spec ? spec.text(m, fmt) : "");
  });
}

export function buildMoments(selectTab) {
  box = document.getElementById("moments");
  openTab = selectTab;
}
