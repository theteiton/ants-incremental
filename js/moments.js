import { monsterById } from "./bestiary.js";
import { RELICS } from "./dig.js";
import { challengeById, challengeFailed, challengeLevel, trialMet } from "./challenges.js";
import { antBoth, inWords, lifeSays } from "./words.js";
import { lifeFor } from "./lives.js";
import { antById } from "./tree.js";
import { newsOf } from "./reveal.js";
import { LEVELS } from "./worldmap.js";
import { heldCount, territory } from "./territory.js";

// What the game says out loud when something big happens. A moment is a short
// message in the corner of the page with a way to the tab it is about
// (momentsui.js draws it).
//
// To add one from another file:
//
//   import { announce, defineMoment } from "./moments.js";
//   defineMoment("firstFrost", { title: () => "The first frost", tab: "ants",
//     text: (m, fmt) => fmt(m.a) + " foragers stayed in the nest." });
//   ...
//   announce(game, "firstFrost", 40);
//
//   title(m, fmt)  one line, no full stop
//   text(m, fmt)   a sentence or two
//   tab            the tab its button opens
//   big            stays until it is closed or its tab is opened; the rest
//                  leave by themselves
//   go, act        another word for its button, and what it does in place of
//                  opening a tab. Such a one is about the page, so it is no news
//   stands         how many times longer than usual a small one stands
//   adds           a second one while the first still stands is counted into it:
//                  m.n goes up and the numbers in `a` add together
//   ofColony       about this colony's own ground or store, so a reset takes it
//
// `a` and `b` are kept in the save, so give numbers or short ids, never a
// sentence. A nest running in the background says nothing.
const KINDS = {};

export function defineMoment(kind, spec) {
  KINDS[kind] = spec;
}

export function momentKind(kind) {
  return KINDS[kind] || null;
}

export const MOMENTS_MAX = 8;
export const PAST_MAX = 40;

export function momentState(game) {
  if (!game.moments || typeof game.moments !== "object") game.moments = {};
  if (!Array.isArray(game.moments.list)) game.moments.list = [];
  if (!Array.isArray(game.moments.past)) game.moments.past = [];
  return game.moments;
}

export function announce(game, kind, a, b) {
  const spec = KINDS[kind];
  if (!spec) return null;
  const s = momentState(game);
  const standing = spec.adds && s.list.find(m => m.k === kind);
  if (standing) {
    standing.n = (standing.n || 1) + 1;
    if (typeof a === "number") standing.a = (standing.a || 0) + a;
    standing.id = s.next = (s.next || 0) + 1;
    keepPast(s, standing);
    return standing;
  }
  const m = { id: s.next = (s.next || 0) + 1, k: kind, n: 1 };
  if (a !== undefined) m.a = a;
  if (b !== undefined) m.b = b;
  s.list.push(m);
  if (!spec.act) keepPast(s, m);
  // the small ones make room first
  while (s.list.length > MOMENTS_MAX) {
    const small = s.list.findIndex(x => !(KINDS[x.k] || {}).big);
    s.list.splice(small >= 0 ? small : 0, 1);
  }
  return m;
}

// Told somewhere else on the page, and only kept for the News page.
export function tellPast(game, kind, a) {
  const s = momentState(game);
  keepPast(s, { id: s.next = (s.next || 0) + 1, k: kind, n: 1, a });
}

// What was told, for the News page of the Library. One that others are counted
// into has one entry.
function keepPast(s, m) {
  const last = m.n > 1 ? s.past.map(p => p.k).lastIndexOf(m.k) : -1;
  if (last >= 0) s.past.splice(last, 1);
  s.past.push(Object.assign({}, m, { t: Date.now() }));
  if (s.past.length > PAST_MAX) s.past.splice(0, s.past.length - PAST_MAX);
}

export function closeMoments(game, kind) {
  const s = momentState(game);
  s.list = s.list.filter(m => m.k !== kind);
}

export function closeMoment(game, id) {
  const s = momentState(game);
  s.list = s.list.filter(m => m.id !== id);
}

// A new colony stands on new ground: what the last one lost or took is no
// news to it, and its "Show me" would open a map without any of it.
export function forgetColonyMoments(game) {
  const s = momentState(game);
  s.list = s.list.filter(m => !(KINDS[m.k] || {}).ofColony);
}

// the player is looking at the tab, so what pointed there has done its work
export function closeMomentsFor(game, tab) {
  const s = momentState(game);
  if (!s.list.length) return;
  s.list = s.list.filter(m => (KINDS[m.k] || {}).tab !== tab);
}

// ---------------------------------------------------------------- the moments

const times = (n, one, many) => n === 1 ? one : many;

// what has come into reach (reveal.js)
defineMoment("opened", { tab: "ants", title: () => "Something new",
  text: m => newsOf(String(m.a || "").split(",")).text.replace(/^New: /, "") });
defineMoment("trialMet", { big: true, tab: "challenges",
  title: m => trialName(m.a) + " is met",
  text: () => "The goal stays met. Claim the level on the Trials tab when you are ready." });
defineMoment("trialLost", { big: true, tab: "challenges",
  title: m => trialName(m.a) + " is lost",
  text: () => "This colony cannot meet the goal any more. Give it up on the Trials tab to try again." });
defineMoment("trialStage", { tab: "challenges",
  title: m => trialName(m.a) + ": one test passed",
  text: () => "The next one has begun, with the same colony." });
defineMoment("autoTrial", { tab: "challenges",
  title: m => m.a ? m.a + times(m.a, " trial level", " trial levels") + " cleared by themselves" : "The auto trial cleared nothing",
  text: m => m.b ? m.b + times(m.b, " trial needs", " trials need") + " more minutes than it had. The Trials tab says how far each came." : "Every level you knew is cleared again." });
defineMoment("species", { big: true, tab: "matriline",
  title: m => "Finished: " + antBoth(m.a),
  text: () => inWords("What she knows is kept by every line from now on, and a new line may begin with her.") });
defineMoment("newAnt", { big: true, tab: "matriline",
  title: m => antBoth(m.a),
  text: m => "The line has become her. " + antById(m.a).line + (lifeFor(m.a) ? " " + lifeSays(lifeFor(m.a)) : "") });
defineMoment("supercolony", { big: true, tab: "supercolony",
  title: () => "The Supercolony is open",
  text: () => "A daughter can walk out and found a second nest, as any ant the line has been. It runs beside this one." });
defineMoment("daughterPlace", { tab: "supercolony",
  title: () => "One more daughter can walk out",
  text: m => "The line can have " + m.a + " of them now." });
defineMoment("map", { ofColony: true, big: true, tab: "combat",
  title: m => "The " + levelName(m.a) + " is open",
  text: m => (m.a === "territory" ? "All the ground round the nest was held at once, so the army looks further out." :
    "The nest is big enough to see further out.") + " The new map is on the Hunt page." });
defineMoment("mapAgain", { ofColony: true, tab: "combat",
  title: m => "The " + levelName(m.a) + " is open again",
  text: () => "New land, and it is on the Hunt page." });
defineMoment("territoryFull", { ofColony: true, big: true, tab: "combat",
  title: () => "The whole Territory is yours",
  text: m => "All " + m.a + " sectors are held." });
defineMoment("boss", { ofColony: true, big: true, tab: "combat",
  title: m => (m.b && m.b.name) || "The boss is dead: " + monsterById(m.a).name,
  text: (m, fmt) => "The colony stripped it: +" + fmt(m.b.food) + " food and +" + fmt(m.b.protein) +
    " protein. Ground it guarded can be taken now." });
defineMoment("groundLost", { ofColony: true, adds: true, tab: "combat",
  title: m => m.n === 1 ? "A Doorstep region is lost" : m.n + " Doorstep regions are lost",
  text: (m, fmt) => "Something walked onto " + times(m.n, "it", "them") + (m.a > 0
    ? " and " + fmt(m.a) + times(m.a, " ant", " ants") + " posted there died."
    : ".") + " Guards posted on a region fight for it." });
defineMoment("selfFlight", { adds: true, tab: "prestige",
  title: () => "The queens flew by themselves",
  text: (m, fmt) => (m.n > 1 ? fmt(m.n) + " flights paid " : "The flight paid ") + fmt(m.a) + " jelly, and a new colony has begun." });
defineMoment("queenTaken", { ofColony: true, adds: true, tab: "prestige",
  title: m => m.a === 1 ? "A winged queen is lost" : m.a + " winged queens are lost",
  text: m => "An attack broke into the nest and took " + times(m.a, "her", "them") + ", with a quarter of the food in the store. " +
    "It never happens while the page is closed." });
defineMoment("relic", { big: true, tab: "dig",
  title: m => "The diggers found something old: " + relic(m.a).name.toLowerCase(),
  text: m => relic(m.a).text });
defineMoment("chamber", { ofColony: true, adds: true, tab: "dig",
  title: m => m.n === 1 ? "The shaft broke into an empty chamber" : "The shaft broke into " + m.n + " empty chambers",
  text: (m, fmt) => "Room for " + fmt(m.a) + " more ants." });

function trialName(id) {
  const c = challengeById(id);
  return c ? c.name : "The trial";
}
function levelName(id) {
  const l = LEVELS.find(x => x.id === id);
  return l ? l.name : "map";
}
function relic(id) {
  return RELICS.find(r => r.id === id) || RELICS[0];
}

// --------------------------------------------------------- noticing them
//
// Read once a tick for the nest the player is in. Each check compares what is
// with what was seen last, so nothing has to remember to call it. The first
// look at a colony only takes stock: a save from before this file has done
// things long ago that are no news.
export function momentsTick(game, now) {
  const s = momentState(game);
  const d = game.dig || {};
  const finished = (game.matriline && game.matriline.finished) || [];
  const world = (game.hunt && game.hunt.world) || {};
  const open = LEVELS.slice(1).map(l => l.id).filter(id => world[id]);
  const relics = Array.isArray(d.relics) ? d.relics : [];
  const t = territory(game);
  const full = t && Array.isArray(t.cells) && heldCount(game) === t.cells.length;
  const attempt = game.challenge ? game.challenge + (challengeLevel(game, game.challenge) + 1) : null;
  const nest = (game.seat && game.seat.no) || 0;
  const first = !s.seen;
  if (first) s.seen = { finished: finished.slice(), super: !!now.superReady, maps: open.slice(), met: null, lost: null };
  const seen = s.seen;
  // another nest has its own shaft and its own map, and neither is news
  if (first || seen.nest !== nest) {
    Object.assign(seen, { nest, relics: relics.slice(), room: d.chambers || 0, open: open.slice() });
    if (full) t.saidFull = true;
    if (first && attempt && trialMet(game)) seen.met = attempt;
    return;
  }
  // what is told of an attempt goes with it, also when the next begins at once
  if ((seen.met && seen.met !== attempt) || (seen.lost && seen.lost !== attempt)) {
    seen.met = seen.lost = null;
    s.list = s.list.filter(m => m.k !== "trialMet" && m.k !== "trialLost");
  }
  if (attempt) {
    if (seen.met !== attempt && trialMet(game)) { seen.met = attempt; announce(game, "trialMet", game.challenge); }
    if (seen.lost !== attempt && challengeFailed(game)) { seen.lost = attempt; announce(game, "trialLost", game.challenge); }
  }
  for (const id of finished) if (seen.finished.indexOf(id) < 0) { seen.finished.push(id); announce(game, "species", id); }
  const places = now.places || 0;
  if (!seen.super && now.superReady) { seen.super = true; announce(game, "supercolony"); }
  else if (places > (seen.places === undefined ? places : seen.places)) announce(game, "daughterPlace", places);
  seen.places = places;
  for (const id of open) {
    if (seen.open.indexOf(id) >= 0) continue;
    if (seen.maps.indexOf(id) < 0) { seen.maps.push(id); announce(game, "map", id); }
    else announce(game, "mapAgain", id);
  }
  seen.open = open.length === seen.open.length ? seen.open : open;
  if (full && !t.saidFull) { t.saidFull = true; announce(game, "territoryFull", t.cells.length); }
  for (const id of relics) if (seen.relics.indexOf(id) < 0) announce(game, "relic", id);
  if (relics.length !== seen.relics.length) seen.relics = relics.slice();
  if ((d.chambers || 0) > seen.room) announce(game, "chamber", d.chambers - seen.room);
  seen.room = d.chambers || 0;
}
