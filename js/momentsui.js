import { game } from "./game.js";
import { closeMoment, closeMomentsFor, momentKind, momentState } from "./moments.js";
import { fmt, setText } from "./panels.js";

// The corner where the big moments are told (moments.js decides what is one).
// One stands at a time, the newest; the one before it comes back when it is
// gone. A small one leaves after a while; a big one folds to its title, so that
// it covers little, and stays until it is closed or its tab is opened. On the
// compact screen they stand half as long, and what the open tab shows is not
// told in passing.

const STANDS_FOR = 12000;
const COMPACT_STANDS_FOR = 6000;
const root = document.documentElement;
const compact = () => root.getAttribute("data-screen") === "compact";
const cards = new Map();
let box = null;
let openTab = () => {};

function build(m) {
  const spec = momentKind(m.k);
  const card = document.createElement("div");
  card.className = "moment" + (spec.big ? " big" : "");
  const title = document.createElement("b");
  const text = document.createElement("span");
  const go = document.createElement("button");
  const close = document.createElement("button");
  go.className = "moment-go";
  go.textContent = "Show me";
  go.onclick = () => { closeMoment(game, m.id); openTab(spec.tab); };
  close.className = "moment-close";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close this message");
  close.onclick = () => { closeMoment(game, m.id); renderMoments(); };
  card.appendChild(title);
  card.appendChild(close);
  card.appendChild(text);
  if (spec.tab) card.appendChild(go);
  return { card, title, text, since: Date.now() };
}

export function renderMoments() {
  if (!box) return;
  const list = momentState(game).list;
  if (!list.length && !cards.size) return;
  // nothing runs out behind the report of what happened while away
  const covered = !document.getElementById("awayModal").hidden;
  const now = Date.now();
  const small = compact();
  const stands = small ? COMPACT_STANDS_FOR : STANDS_FOR;
  const open = root.getAttribute("data-tab");
  // a small one that waited behind another for its whole time is no news any more
  const top = list[list.length - 1], first = top && cards.get(top.id);
  const late = !!first && !covered && now - first.since > stands * (momentKind(top.k).stands || 1);
  for (const m of list.slice()) {
    const spec = momentKind(m.k);
    const ui = cards.get(m.id);
    if (!spec || (small && !spec.big && spec.tab === open) ||
        (ui && !spec.big && !covered && now - ui.since > stands * (spec.stands || 1)) || (late && !ui && !spec.big)) closeMoment(game, m.id);
    else if (ui && covered) ui.since = now;
  }
  const show = momentState(game).list.slice(-1);
  for (const [id, ui] of cards) {
    if (show.some(m => m.id === id)) continue;
    box.removeChild(ui.card);
    cards.delete(id);
  }
  for (const m of show) {
    if (!cards.has(m.id)) {
      const ui = build(m);
      cards.set(m.id, ui);
      box.appendChild(ui.card);
    }
    const ui = cards.get(m.id);
    const spec = momentKind(m.k);
    ui.card.classList.toggle("folded", spec.big === true && now - ui.since > stands);
    setText(ui.title, spec.title(m, fmt));
    setText(ui.text, spec.text(m, fmt));
  }
}

export function momentsSeen(tab) {
  closeMomentsFor(game, tab);
}

export function buildMoments(selectTab) {
  box = document.getElementById("moments");
  openTab = selectTab;
}
