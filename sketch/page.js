// The sketch pages. ?p=A-pc | A-phone | B-... | C-... | all | level | life, or nothing
// for the page that moves. It reads the game's own figures and no save.
import * as S from "./shape.js?v=22"; import * as I from "./ink.js?v=22";
import { AIR } from "../js/humid.js?v=21270102e"; import { ROOMS } from "../js/dig.js?v=21270102e"; import { buildingName } from "../js/buildings.js?v=21270102e";
const q = new URLSearchParams(location.search), which = q.get("p") || "", SEED = q.get("seed") || "k7", zoom = +(q.get("z") || 1), off = +(q.get("y") || 0);
const page = document.getElementById("page");

// [building, cm dug when it was begun, level young, grown, great]: one nest, three times
export const H = [["gallery",30,5,18,35],["scent",30,1,15,32],["brood",30,1,16,33],["royal",45,0,15,32],["garden",60,0,15,30],["aphids",70,0,15,32],["guard",90,0,15,31],["larder",100,0,13,30],["midden",120,0,12,29],["yard",130,0,12,29],["granary",150,0,13,30],["masons",170,0,12,29],
 ["cistern",230,0,0,9],["infirmary",260,0,0,9],["jars",290,0,0,12],["bastion",320,0,0,9],["vault",360,0,0,9],["stone",420,0,0,9],["habit",480,0,0,6],["founders",560,0,0,6],["captives",640,0,0,6]];
const L = {}, AGE = ["young", "grown", "great"]; AGE.forEach((st, i) => L[st] = H.filter(h => h[2 + i]).map(h => [h[0], h[2 + i], h[1]]));
export const P = { young: { cm: 60, ants: 104, faces: 3, title: "Young nest", say: "104 ants, 95 cm deep" }, grown: { cm: 180, ants: 4681, faces: 18, title: "Grown nest", say: "4,681 ants, 1.8 m deep" }, great: { cm: 1000, ants: 100725, faces: 35, title: "Great nest", say: "100,725 ants, 10 m deep" } };
// 27 ways below 2 m in a nest of 10 m: the last ones by name
export const WAYS = []; for (let i = 0; i < 27; i++) WAYS.push({ cm: 230 + i * 29.5, side: (i * 7 % 5) < 2 ? 1 : -1, small: i !== 26 && i !== 21 && i !== 17 && i !== 13, kind: ["stream", "cavern", "roots", "termites"][i % 4], name: ["Stream", "Held cavern", "Root hall", "Termites"][i % 4] });

export function nestAt(seed, d, st) {
  if (d !== "C" || st === "young") return S.build(seed, P[st].cm, d, L[st]);
  const lv = a => Object.fromEntries(L[a].map(x => [x[0], x[1]])), n = S.build(seed, 180, d, L.grown); S.swell(n, lv("grown"));
  if (st === "great") { S.deepen(n, 1000); for (const [k, l] of L.great) if (!n.rooms.some(r => r.k === k)) S.antsDig(n, k, l); S.swell(n, lv("great")); }
  return n;
}
const kept = {}; const nest = (d, st) => kept[d + st] || (kept[d + st] = nestAt(SEED, d, st));

// ------------------------------------------------------------------ figures
const num = n => n >= 1e12 ? (n / 1e12).toFixed(2) + "T" : n >= 1e9 ? (n / 1e9).toFixed(2) + "B" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : Math.round(n).toLocaleString("en");
const price = (k, n) => num(ROOMS[k].cost * Math.pow(2, n)) + " food";
export const pc = x => (Math.round(x * 1000) / 10) + "%";
export const metres = y => { const c = S.cmOf(y); return c < 100 ? Math.round(c) + " cm" : (c / 100).toFixed(1) + " m"; };
export const tone = f => f >= 0.8 ? "good" : f >= 1 / 3 ? "fair" : "poor";

function draw(n, width, o) {
  const V = I.view(n, width), c = document.createElement("canvas"), k = Math.max(1, window.devicePixelRatio || 1) * zoom;
  c.width = Math.round(V.width * k); c.height = Math.round(V.height * k); c.style.cssText = `display:block;width:${V.width}px;height:${V.height}px;border-radius:6px`;
  const x = c.getContext("2d"); x.scale(k, k); n.walk = null; I.paper(x, n, V, o); if (!o.still) I.crowd(x, n, V, o, o.now || 71234); c.V = V; return c;
}
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; };

// what is asked and answered under the map
function choosing(d) {
  const n = nest(d, "young"), k = "garden", lv = 1; let g, card;
  const cost = price(k, 0), list = S.ends(n, k, lv, 5), mine = list[0];
  if (d === "A") {
    const late = nest(d, "grown").rooms.find(r => r.k === k), r = S.placesFor(n, k, lv).reduce((a, b) => Math.hypot(b.x - late.x, b.y - late.y) < Math.hypot(a.x - late.x, a.y - late.y) ? b : a);
    g = [Object.assign(r, { tone: tone(r.fit), chosen: true, big: "here", small: pc(S.pays(n, r)) + " a level" })];
    card = ["Fungus garden: the ants chose a place", `It will be dug ${metres(r.y)} down, where it is ${Math.round(S.dampAt(n, r))}% damp. Each level adds ${pc(S.pays(n, r))} to all food there.`, [`Build it · ${cost}`, "Cancel"]];
  } else if (d === "B") {
    list.sort((a, b) => a.y - b.y); const best = mine;
    g = list.map((r, i) => Object.assign(r, { tone: tone(r.fit), chosen: r === best, big: (i + 1) + " · +" + pc(S.pays(n, r)), small: Math.round(S.dampAt(n, r)) + "% damp" }));
    const i = list.indexOf(best) + 1;
    card = [`Fungus garden: choose one of ${list.length} places`, `Place ${i} is ${metres(best.y)} down and ${Math.round(S.dampAt(n, best))}% damp: each level adds ${pc(S.pays(n, best))} to all food. The tunnel goes on behind it.`, [`Dig it at ${i} · ${cost}`, "Cancel"]];
  } else {
    const r = mine;
    g = [Object.assign(r, { tone: tone(r.fit), chosen: true, hand: true, room: S.wants(k, 9), big: "+" + pc(S.pays(n, r)), small: Math.round(S.dampAt(n, r)) + "% damp" })];
    card = ["Fungus garden: lay it where you like", `Hold it and move it. Here it is ${Math.round(S.dampAt(n, r))}% damp: each level adds ${pc(S.pays(n, r))} to all food. It needs ground to grow into.`, [`Dig it here · ${cost}`, "Cancel"]];
  }
  return { ghosts: g, card };
}
function standing(d, st, k) {
  const n = nest(d, st), r = n.rooms.find(r => r.k === k), lv = r.level, pay = S.pays(n, r);
  const text = `${metres(r.y)} down, ${Math.round(S.dampAt(n, r))}% damp. Now: all food +${pc(pay * lv)}. Level ${lv + 1}: +${pc(pay * (lv + 1))}.` + (d === "C" && r.room < 0.97 ? ` It has ${Math.round(r.room * 100)}% of the ground it wants.` : "");
  return [`${buildingName(ROOMS[k], lv)}, level ${lv}`, text, [`Raise it · ${price(k, lv)}`, d === "A" ? "Close" : "Move it"]];
}
const cardBox = c => el("div", "nest-card", `<b>${c[0]}</b><span>${c[1]}</span><div class="nest-acts">${c[2].map((b, i) => `<button class="${i ? "" : "go"}">${b}</button>`).join("")}</div>`);
function chips(n, lit, wide) {
  return el("div", "chips" + (wide ? " wide" : ""), n.rooms.filter(r => ROOMS[r.k]).map(r => `<button class="${r.k === lit ? "on" : ""}">${I.TITLES[r.k]} <b>${r.level}</b></button>`).join(""));
}
function tab(d, st, width, phone) {
  const n = nest(d, st), box = el("div", "tabbox" + (phone ? " phone" : "")), p = P[st], ch = st === "young" ? choosing(d) : null, lit = st === "grown" ? "garden" : "";
  box.style.width = width + (phone ? 32 : 34) + "px";
  box.append(el("div", "head", `<b>${p.title}</b><span>${p.say}</span>`));
  box.append(draw(n, width, { faces: p.faces, ants: p.ants, lit, ghosts: ch ? ch.ghosts : [], deep: st === "great" ? WAYS : [] }));
  box.append(chips(n, lit, !phone));
  if (ch) box.append(cardBox(ch.card)); else if (lit) box.append(cardBox(standing(d, st, lit)));
  return box;
}
export const NAME = { A: "The ants decide", B: "You choose where the tunnel goes on", C: "Free ground" };
export const SAY = {
  A: "You pick what to build. The ants dig it beside their winding shafts, the way harvester ants do, and a second shaft opens as the nest fills.",
  B: "You pick what to build, then one of up to five places where the nest can go on. Each choice gives the next places, so no two nests look alike.",
  C: "You lay a room anywhere the ants can reach. It spreads with its level until it meets a stone, a tunnel or its neighbour."
};
const cap = (l, t, s) => el("div", "cap", `<span class="l">${l}</span><span class="t">${t}<small>${s}</small></span><span class="s">sketch</span>`);

function put(node, width) { page.style.width = width + "px"; page.style.zoom = zoom; page.style.marginTop = -off / zoom + "px"; page.append(...node); document.body.style.overflow = "hidden"; }

const [d, what] = which.split("-");
if (what === "pc") {
  const row = el("div", "two"), left = el("div", "stack");
  left.append(tab(d, "young", 736), tab(d, "grown", 736)); row.append(left, tab(d, "great", 736)); put([cap(d, NAME[d] + ", on a PC", SAY[d]), row], 1600);
} else if (what === "phone") {
  const row = el("div", "two"); for (const st of AGE) row.append(tab(d, st, 358, true)); put([cap(d, NAME[d] + ", on a phone", SAY[d]), row], 1226);
} else if (which === "all") {
  const row = el("div", "two"), now = el("div", "opt"); row.append(now);
  for (const d of "ABC") { const b = el("div", "opt"); b.append(el("h2", "", `<i>${d}</i> ${NAME[d]}`), draw(nest(d, "grown"), 358, { faces: 18, ants: 4681 }), el("p", "", SAY[d])); row.append(b); }
  put([cap("?", "Three ways to grow a nest, beside the map of today", "The same colony in each: 12 buildings, 4,681 ants, 1.8 m deep, as wide as a phone."), row], 1538);
  Promise.all([import("../js/nestmap.js?v=21270102e"), fetch("dev/saves/64-a-trait-that-grows.json").then(r => r.json())]).then(([m, j]) => {
    const g = j.game || j.state || j, h = m.nestShape(g, 358).height, c = document.createElement("canvas"); c.width = 358 * zoom; c.height = h * zoom; c.style.cssText = `display:block;width:358px;height:${h}px;border-radius:6px`;
    m.drawNest(c.getContext("2d"), g, c.width, c.height, 71234, zoom, () => ({})); now.append(el("h2", "", "<i>Now</i> Four fixed lines"), c, el("p", "", "48 boxes of one size, two on each side of a straight shaft."));
  });
}
if (which === "level") {
  const box = el("div", "lev"), one = (w, h, list) => { const c = document.createElement("canvas"), k = zoom; c.width = w * k; c.height = h * k; c.style.cssText = `display:block;width:${w}px;height:${h}px`; const x = c.getContext("2d"); x.scale(k, k); I.shelf(x, list, w, h, 9.4); return c; };
  const Z = 1.72, room = (k, level, x, y, say, sub) => ({ k, level, x, y, w: S.sizeOf(k)[0] * Z, h: S.sizeOf(k)[1] * Z, say, sub });
  const steps = [1, 4, 10, 19, 35];
  const row = (k, y) => steps.map((n, i) => room(k, n, 130 + i * 230, y, buildingName(ROOMS[k], n), "level " + n));
  box.append(el("h2", "", "A building shows its level: one bay more for every three levels, until its ground is full"), one(1180, 262, row("gallery", 92).concat(row("garden", 212))));
  const all = ["gallery", "brood", "garden", "aphids", "guard", "royal", "granary", "midden", "yard", "scent", "larder", "masons"], list = [];
  all.forEach((k, i) => list.push(room(k, 18, 120 + (i % 6) * 188, 98 + Math.floor(i / 6) * 118, ROOMS[k].name)));
  box.append(el("h2", "", "Each kind has its own size, here all at level 18"), one(1180, 242, list));
  const halls = ["cistern", "infirmary", "captives", "jars", "stone", "vault", "bastion", "habit", "founders"], NAMES = { cistern: "Deep Cistern", infirmary: "Infirmary", captives: "Captives' Quarter", jars: "Living Larder", stone: "Stone Halls", vault: "Warm Vault", bastion: "Bastion", habit: "Hall of Habits", founders: "Founders' Hall" };
  box.append(el("h2", "", "The nine unique buildings get a place in the nest too. Today they stand outside the map"), one(1180, 126, halls.map((k, i) => Object.assign(room(k, 12, 76 + i * 128.5, 96, NAMES[k]), { w: 112, h: 66 }))));
  put([cap("+", "How big a building is, and how you see its level", "For A and B. In C a room spreads instead, as far as the ground beside it allows. Real chambers grow bays at their edges too."), box], 1212);
} else if (which === "life") {
  const row = el("div", "two"), R3 = { 107: ["plant", "Overgrown ants", "The plant grows round them. Rooms are hollows in its flesh, and nobody digs.", { gallery: "Hollow Stem", garden: "Nectar Cups" }, 19],
    108: ["amber", "Sleepers", "Layers of old resin round the trunk. Each room is a bubble in it.", { gallery: "Resin", garden: "Gum Bed" }, 19], 109: ["chain", "The Joined", "The ants hold on to each other. Their rooms are the gaps between the bodies.", { garden: "Hanging Bed" }, 0] };
  const files = { 107: "107-overgrown", 108: "108-amber", 109: "109-joined" };
  Promise.all(Object.keys(R3).map(async id => { const j = await (await fetch("dev/saves/" + files[id] + ".json")).json(); return [id, j.game || j.state || j]; })).then(all => {
    for (const [id, g] of all) { const [skin, name, say, names, faces] = R3[id], list = g.dig.rooms.map(r => [r.k, g.dig[r.k]]), n = S.build("t" + id, 260, "B", list, undefined, S.HULL[skin]), ants = Object.values(g.ants).reduce((a, b) => a + b, 0);
      const b = el("div", "opt"); b.append(el("h2", "", name), draw(n, 358, { skin, names: Object.assign({}, I.TITLES, names), ants, faces }), el("p", "", say + ` Here ${ants.toLocaleString("en")} ants.` + (n.left.length ? " LEFT " + n.left : ""))); row.append(b); }
    put([cap("+", "Nests that nobody digs", "The same rooms and rules, in another body. Instead of depth, the size of the colony opens more of it."), row], 1160);
  });
}
if (!which) import("./live.js?v=22");
window.DONE = true;
