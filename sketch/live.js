// The page that moves: look at a nest in each design, or build one room by room.
import * as S from "./shape.js?v=18"; import * as I from "./ink.js?v=18";
import { nestAt, metres, pc, P, WAYS, H, NAME, SAY, tone } from "./page.js?v=18";
import { ROOMS } from "../js/dig.js?v=20270102e"; import { buildingName } from "../js/buildings.js?v=20270102e";

const page = document.getElementById("page"), el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h !== undefined) e.innerHTML = h; return e; };
let design = "B", age = "grown", nest, V, still, lit = "", ghosts = [], chosen = -1, mine = false, step = 0, seed = "k7";
const seg = (list, now, act) => { const b = el("div", "seg"); for (const [id, name] of list) { const x = el("button", id === now() ? "on" : "", name); x.onclick = () => { act(id); [...b.children].forEach((c, i) => c.className = list[i][0] === now() ? "on" : ""); }; b.append(x); } return b; };
page.className = "live"; document.documentElement.style.overflowY = "scroll";
const cv = document.createElement("canvas"); cv.setAttribute("role", "button"); cv.setAttribute("aria-label", "The nest: tap a place or a room"); const list = el("div", "chips wide"), card = el("div", "nest-card"), ages = el("div"), say = el("p", "say"), speed = el("p", "dim small");
page.append(el("h1", "", "The shape of the nest: a sketch to try"), seg([["A", "A: the ants decide"], ["B", "B: you choose where"], ["C", "C: free ground"]], () => design, d => { design = d; mine ? begin() : load(); }), say, ages);
const frame = el("div", "frame"); frame.append(cv); page.append(frame, list, card, speed, el("p", "dim small", "Nothing here touches your save. Names, levels and the ground's gains are the game's own, places and shapes are a sketch."));

function size() { const w = Math.min(736, page.clientWidth - 24); V = I.view(nest, w); const k = Math.min(2, window.devicePixelRatio || 1); cv.width = V.width * k; cv.height = V.height * k; cv.style.width = V.width + "px"; cv.style.height = V.height + "px"; nest.walk = null; }
const opts = () => ({ faces: mine ? 2 + step * 1.4 : P[age].faces, ants: mine ? Math.round(60 * Math.pow(1.45, step)) : P[age].ants, lit, ghosts, deep: !mine && age === "great" ? WAYS : [] });
let drew = 0;
function redraw() { size(); still = document.createElement("canvas"); still.width = cv.width; still.height = cv.height; const x = still.getContext("2d"), t = performance.now(); x.scale(cv.width / V.width, cv.width / V.width); I.paper(x, nest, V, opts()); drew = performance.now() - t; words(); }
function load() { mine = false; lit = ""; ghosts = []; nest = nestAt(seed, design, age); head(); redraw(); }
function head() { say.textContent = SAY[design]; ages.replaceChildren(seg([["young", "Young"], ["grown", "Grown"], ["great", "Great"], ["mine", "Build one yourself"]], () => mine ? "mine" : age, a => { if (a === "mine") begin(); else { age = a; load(); } })); }

// ---- room by room
function begin() { mine = true; step = 0; lit = ""; seed = "t" + Math.floor(Math.random() * 1e6).toString(36); nest = S.newNest(seed, 30, design); head(); offer(); }
function offer() {
  ghosts = []; chosen = -1; const next = H[step];
  if (next) {
    if (next[1] > nest.deepCm) S.deepen(nest, next[1]);
    if (design === "A") { if (nest.rooms.length === 5) S.openSecond(nest); let all = S.placesFor(nest, next[0], 3); if (!all.length) { S.openSecond(nest); all = S.placesFor(nest, next[0], 3); } const fair = all.filter(r => r.fit >= 1 / 3).sort((a, b) => a.y + a.way.cost - b.y - b.way.cost); ghosts = (fair.length ? fair : all).slice(0, 1); chosen = 0; }
    else { ghosts = design === "B" ? S.ends(nest, next[0], 3, 5) : S.placesFor(nest, next[0], 3).slice(0, 1); chosen = 0; }
    mark();
  }
  redraw();
}
function mark() { const k = H[step][0], air = ROOMS[k]; ghosts.forEach((g, i) => { g.tone = tone(g.fit); g.chosen = i === chosen; g.hand = design === "C"; if (g.hand) g.room = S.wants(k, 9); const gain = air ? gainOf(g) : ""; g.big = design === "B" ? (i + 1) + " · " + gain : gain || "here"; g.small = Math.round(S.dampAt(nest, g)) + "% damp"; }); }
const WHAT = { gallery: "food", garden: "food", brood: "faster eggs", royal: "cheaper eggs", guard: "strength", aphids: "honeydew", larder: "protein", midden: "from every building's ground", masons: "cheaper buildings", scent: "from a rally", yard: "faster learning", granary: "of work while away" };
const gainOf = g => { const p = S.pays(nest, g); return g.k === "granary" ? "+" + Math.round(p * 60) + " min" : "+" + pc(p); };
function dig() {
  S.dig(nest, ghosts[chosen], H[step][2] || 3); step++;
  for (const r of nest.rooms) r.level += 1; if (design === "C") S.swell(nest, {});
  offer();
}
function words() {
  card.classList.toggle("busy", mine || !!lit);
  list.replaceChildren(...nest.rooms.map(r => { const b = el("button", r.k === lit ? "on" : "", `${I.TITLES[r.k]} <b>${r.level}</b>`); b.onclick = () => { lit = lit === r.k ? "" : r.k; redraw(); }; return b; }));
  const acts = el("div", "nest-acts"), g = ghosts[chosen], name = k => ROOMS[k] ? ROOMS[k].name : { cistern: "Deep Cistern", infirmary: "Infirmary", captives: "Captives' Quarter", jars: "Living Larder", stone: "Stone Halls", vault: "Warm Vault", bastion: "Bastion", habit: "Hall of Habits", founders: "Founders' Hall" }[k];
  const btn = (t, f, go) => { const b = el("button", go ? "go" : "", t); b.onclick = f; acts.append(b); };
  if (mine && H[step] && g) {
    const n = nest.rooms.length + 1;
    card.replaceChildren(el("b", "", `${n} of ${H.length}: ${name(H[step][0])}`), el("span", "", (design === "A" ? "The ants dig it where the ring is. " : design === "B" ? `Tap one of the ${ghosts.length} places. ` : "Tap the ground where you want it. ") + `Here: ${metres(g.y)} down, ${Math.round(S.dampAt(nest, g))}% damp` + (ROOMS[H[step][0]] ? `, each level ${gainOf(g)} ${WHAT[g.k]}.` : ".")), acts);
    btn("Dig it here", dig, true); btn("Start again", begin);
  } else if (mine) { card.replaceChildren(el("b", "", H[step] ? "No place is free" : "Every building stands"), el("span", "", "Start again for other ground."), acts); btn("Start again", begin, true); }
  else {
    const r = nest.rooms.find(r => r.k === lit);
    if (r) { const lv = r.level; card.replaceChildren(el("b", "", `${ROOMS[r.k] ? buildingName(ROOMS[r.k], lv) : name(r.k)}, level ${lv}`), el("span", "", `${metres(r.y)} down, ${Math.round(S.dampAt(nest, r))}% damp.` + (ROOMS[r.k] ? ` ${ROOMS[r.k].short} Here each level gives ${gainOf(r)} ${WHAT[r.k]}.` : " A unique building, opened by its trial.") + (r.room < 0.97 ? ` It has ${Math.round(r.room * 100)}% of the ground it wants.` : ""))); }
    else card.replaceChildren(el("b", "", P[age].title + ": " + P[age].say), el("span", "", "Tap a room, or its name below the map."));
  }
}
cv.onclick = e => {
  const b = cv.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
  if (mine) {
    if (design === "B") { let best = -1, far = 60; ghosts.forEach((g, i) => { const q = Math.hypot(V.x(g.x) - x, V.y(g.y - g.h / 2) - y); if (q < far) { far = q; best = i; } }); if (best >= 0) { chosen = best; mark(); redraw(); } }
    else if (design === "C" && H[step]) { const X = x / V.sx, Y = (y - I.SKYH) / V.sy, g = S.placeNear(nest, H[step][0], 3, X, Y); if (g) { ghosts = [g]; chosen = 0; mark(); redraw(); } }
    return;
  }
  const hit = I.onScreen(nest, V).find(r => Math.abs(r.x - x) < r.w / 2 + 4 && y > r.y - r.h - 4 && y < r.y + 20); lit = hit && hit.k !== lit ? hit.k : ""; redraw();
};
let frames = 0, spent = 0, last = performance.now();
function loop(now) { if (still) { const x = cv.getContext("2d"), t = performance.now(), k = cv.width / V.width; x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(still, 0, 0); x.scale(k, k); I.crowd(x, nest, V, opts(), now); spent += performance.now() - t; frames++;
  if (now - last > 2000) { speed.textContent = `Drawing on this screen: ${drew.toFixed(0)} ms when something changes, ${(spent / frames).toFixed(1)} ms for each picture of the ants, ${Math.round(frames / (now - last) * 1000)} pictures a second.`; frames = spent = 0; last = now; } } requestAnimationFrame(loop); }
addEventListener("resize", () => { if (nest) redraw(); });
load(); requestAnimationFrame(loop);
window.SKETCH = { begin, dig, load, set: (d, a) => { design = d; age = a; load(); } };
