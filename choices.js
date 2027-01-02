// Sketch page for Teiton's choice. Not part of the game.
//   ?p=1 how strong, 2 something of her own, 3 the moment;  &y=N the N-th screenful
import { antName, antOther, groupName, traitName, pickNames, casteWordOf } from "./js/words.js";
import { lifeFor } from "./js/lives.js";
import { antById } from "./js/tree.js";
import { traitSays } from "./js/traits.js";
import { DATA } from "./choices-data.js";
pickNames("everyday");
const ask = new URLSearchParams(location.search), p = +ask.get("p") || 1, y = +ask.get("y") || 0;
const page = document.getElementById("page");

// ------------------------------------------------ her look, drawn for this page
const BASE = ["..a.........a..", "...a.......a...", "....hhhhhhh....", "...hhhhhhhhh...", "....hhhhhhh....", "..l..ttttt..l..", ".ll..ttttt..ll.", "..l..ttttt..l..", "...bbbbbbbbb...", "..bbbbbbbbbbb..", "...bbbbbbbbb..."];
const LOOK = {
  old: [{ a: "#6d221b", h: "#b8453a", t: "#a03a30", b: "#8e2f26" }, [[0, "....ggggggg...."], [1, "..a..ggggg..a.."]]],
  bulldog: [{ a: "#4a2a18", h: "#8a4a24", t: "#73401f", b: "#3a2418" }, [[0, "...dd.....dd..."], [1, "....dd...dd...."], [3, "..eehhhhhhhee.."]]],
  trapjaw: [{ a: "#3c1a12", h: "#a0442a", t: "#7d3422", b: "#3a1a14" }, [[0, "d.............d"], [1, "dd...........dd"], [2, ".dddhhhhhhhddd."], [3, "...hehhhhheh..."]]],
  pack: [{ a: "#2e120d", h: "#6a2a1e", t: "#54211a", b: "#3a1712" }, [[0, ".dd.........dd."], [1, "..dd.......dd.."]]],
  trail: [{ a: "#6d3a1b", h: "#b86a3a", t: "#a05a30", b: "#8e4a26" }, [[0, ".....sssss....."], [1, "..a...sss...a.."]]],
  keeper: [{ a: "#6b5520", h: "#c9a343", t: "#b08c36", b: "#9a7a2e" }, [[8, "...bbggbbgbb..."], [9, "..bbbgbbggbbb.."]]],
  light: [{ a: "#8a6a18", h: "#ecc95a", t: "#d9b23e", b: "#f2dc8a" }, [[0, ".o.a...o...a.o."], [1, "...a..ooo..a..."]]],
  fire: [{ a: "#7a1f10", h: "#d9502a", t: "#b83a1c", b: "#8a2412" }, [[0, "...o..oo..o...."], [1, "..aooooooooa..."], [9, "..bbobbobbobb.."]]],
  water: [{ a: "#244a5e", h: "#5f9ab8", t: "#46809e", b: "#3a6f8c" }, [[0, ".......w......."], [1, "..a...www...a.."], [9, "..bbwwbbbwwbb.."]]],
  stone: [{ a: "#4a463e", h: "#8d877a", t: "#777164", b: "#67625a" }, [[8, "...bkbbkbbkb..."], [9, "..kbbkbbkbbkb.."]]],
  rooted: [{ a: "#33461f", h: "#6b8a4e", t: "#55703c", b: "#476032" }, [[0, "..g..ggg...g..."], [1, "..gg..g...gg..."], [9, "..bgbbgbbgbbg.."]]],
  joined: [{ a: "#5a3a1c", h: "#9a6a3c", t: "#835830", b: "#6f4a28" }, [[5, "lll..ttttt..lll"], [6, "..llltttttlll.."], [7, "lll..ttttt..lll"]]],
  unburied: [{ a: "#7a705e", h: "#d8ceb8", t: "#bfb49c", b: "#a89d86" }, [[3, "...hkhhhhhkh..."], [6, ".ll..tktkt..ll."]]]
};
const PLUS = { g: "#7fa653", s: "#d9a441", e: "#efe0cf", o: "#f0a030", w: "#a9d8ea", k: "#33261a" };
function look(id, scale) {
  const [pal, over] = LOOK[id], rows = BASE.slice();
  for (const [i, row] of over) rows[i] = row;
  const c = document.createElement("canvas"), x = c.getContext("2d");
  c.width = 15 * scale; c.height = 11 * scale;
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === ".") return;
    x.fillStyle = PLUS[ch] || pal[ch] || pal.a;
    x.fillRect(i * scale, j * scale, scale, scale);
  }));
  c.style.width = c.width / 2 + "px";
  return c;
}
const art = (id, scale) => `<span data-look="${id}" data-scale="${scale}"></span>`;

// ------------------------------------------------------------------- pieces
const tj = antById("trapjaw"), life = lifeFor("trapjaw");
const head = (q, sub) => `<span class="sketch">sketch</span><h1 class="q">${q}</h1><p class="sub">${sub}</p>`;
const opt = (letter, title, body, note, pick) => `<div class="opt"><h3><b>${letter}</b>${title}${pick ? `<span class="pick">my pick</span>` : ""}</h3>${body}<p class="note">${note}</p></div>`;
const other = id => { const o = antOther(id); return `<span class="ant-other">${o.tag} · <i>${o.name}</i></span>`; };
function card(mark, rows, extra) {
  return `<div class="ant-card active"><span class="ant-head"><b>${antName("trapjaw")}</b><span class="ant-mark">${mark}</span></span>${other("trapjaw")}` +
    rows.map(r => `<span class="ant-gain"><b>${r[0]}</b><span class="ant-says">${r[1]}</span>${r[2] ? `<span class="ant-was">${r[2]}</span>` : ""}</span>`).join("") + (extra || "") + `</div>`;
}
const PAGES = { 1: strong, 2: own, 3: moment };
page.innerHTML = PAGES[p]();
for (const at of page.querySelectorAll("[data-look]")) at.replaceWith(look(at.dataset.look, +at.dataset.scale));
page.style.top = -y * 992 / 2.4 + "px";
document.title = "ready " + Math.ceil(page.getBoundingClientRect().height);

function strong() {
  const D = DATA.strong, top = Math.max(...D.bars.map(b => b[1]));
  return head("1. How strong is a step?", D.sub) +
    `<div class="screen"><div class="bars">` + D.bars.map((b, i) => `<span>${b[0]}</span><span class="${i ? "" : "now"}"><i style="width:${Math.round(b[1] / top * 190)}px"></i><b>+${b[1]}%</b></span>`).join("") +
    `</div><p class="small" style="margin:8px 0 0">${D.under}</p></div>` +
    opt("A", "Every trait 2.5 times as strong", card("big step", [["Trigger Hairs 1", D.a[0]], ["Old Hands 1 → 2", D.a[1], D.a[2]]]), D.a[3], D.pick === "A") +
    opt("B", "Three times, while you play her", card("big step", [["Trigger Hairs 1, hers: × 3", D.b[0], D.b[1]], ["Old Hands 1 → 2", traitSays("oldhands", 2)]]), D.b[2], D.pick === "B") +
    opt("C", "Small steps, big jumps at 4, 7, 10", card("tier 4: a jump", [["Trigger Hairs 3", D.c[0], "An ordinary step gives one level. This gives three."], ["Old Hands 1 → 2", traitSays("oldhands", 2)]]), D.c[1], D.pick === "C");
}

function own() {
  const D = DATA.own;
  const habit = (h, on) => `<div class="habit${on ? " on" : ""}"><b>${h[0]}</b><span class="plus">+ ${h[1]}</span><span class="minus">− ${h[2]}</span><span class="small">${h[3]}</span></div>`;
  return head("2. What does she do that no other ant does?", D.sub) +
    opt("A", "Two habits, and you pick one", `<div class="screen"><div class="art">${art("trapjaw", 6)}<div><b class="ant-name">${antName("trapjaw")}</b><span class="small">How will she live? It holds until the next flight, then you may pick again.</span></div></div>
      <div class="two" style="margin-top:8px">${habit(D.habits[0], true)}${habit(D.habits[1])}</div>
      <p class="small" style="margin:8px 0 0">${D.others}</p></div>`, D.a, D.pick === "A") +
    opt("B", "Her Firstborn, one ant you place", `<div class="screen"><div class="art">${art("trapjaw", 7)}<div><b class="ant-name">Amber-Jaw, the Firstborn</b><span class="small">She hatches in every colony. You say where she stands.</span></div></div>
      <div class="posts">${D.posts.map((q, i) => `<div class="${i === 3 ? "on" : ""}"><b>${q[0]}</b>${q[1]}</div>`).join("")}</div></div>`, D.b, D.pick === "B") +
    opt("C", "A rule of her own at tiers 4, 7, 10", `<div class="screen rules">${D.rules.map(r => `<div>${art(r[0], 6)}<span><b>${r[1]}</b>${r[2]}</span></div>`).join("")}</div>`, D.c, D.pick === "C");
}

function moment() {
  const D = DATA.moment, path = ["primordial", "dawn", "bulldog", "trapjaw"];
  const row = (id, name, role, effect, n) => `<li class="caste-row"><span class="caste-art">${art(id, 6)}</span><span class="caste-body"><span class="caste-name">${name}</span><span class="caste-role">${role}</span><span class="caste-effect">${effect}</span></span><span class="caste-count"><span class="caste-held">${n}</span></span></li>`;
  return head("3. What do you see when she becomes a new ant?", D.sub) +
    opt("A", "The whole screen, once", `<div class="become"><div class="box"><span class="small">The line has become her</span><h2>${antName("trapjaw")}</h2>${other("trapjaw")}
      <div class="pair"><span class="was">${art("bulldog", 8)}</span><span style="font-size:22px">→</span>${art("trapjaw", 14)}</div><i class="small" style="font-size:14px">${tj.line}</i>
      <ul>${D.gains.map(g => `<li><b>${g[0]}</b> ${g[1]}</li>`).join("")}</ul>
      <ol class="ant-path">${Array.from({ length: 10 }, (_, i) => `<li class="${i < 3 ? "been" : i === 3 ? "here" : ""}">${path[i] ? antName(path[i]).replace(" ant", "") : i + 1}</li>`).join("")}</ol>
      <div style="margin-top:12px"><button>Found her first colony</button></div></div></div>`, D.a, true) +
    opt("B", "A slip that counts what she gave", `<div class="slip"><b>First colony as ${antName("trapjaw")}</b>${D.slip.map(s => `<div class="row"><span>${s[0]}</span><em>${s[1]}</em></div>`).join("")}</div>`, D.b, D.pick === "B") +
    opt("C", "Every ant on the page looks like her", `<div class="screen"><ul>${row("trapjaw", casteWordOf(life, "forager", "Forager"), "Hunts alone, and twice as well once she is old and practised.", D.worker, D.count)}</ul>
      <div class="zoo">${D.zoo.map(z => `<span>${art(z[0], 6)}${z[1]}</span>`).join("")}</div></div>`, D.c, true);
}
