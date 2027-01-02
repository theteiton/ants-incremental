// Sketch page for Teiton's choice, second round. Not part of the game.
//   ?p=1 the whole loop, 2 before she can evolve, 3 the evolution, 4 the slots;  &y=N the N-th screenful
import { antName, antOther, traitName, trialWord, pickNames } from "./js/words.js";
import { antById } from "./js/tree.js";
import { traitSays } from "./js/traits.js";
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
const head = (q, sub) => `<span class="sketch">sketch</span><h1 class="q">${q}</h1><p class="sub">${sub}</p>`;
const other = id => { const o = antOther(id); return `<span class="ant-other">${o.tag} · <i>${o.name}</i></span>`; };
const bars = (rows, top, unit) => `<div class="bars wide">` + rows.map(r => `<span>${r[0]}</span><span class="${r[2] || ""}"><i style="width:${Math.round(r[1] / top * 190)}px"></i><b>${unit(r[1])}</b></span>`).join("") + `</div>`;

function loop() {
  const step = (n, h, t, pays, key) => `<div class="step${key ? " key" : ""}"><b class="n">${n}</b><div><h4>${h}</h4>${t}${pays ? `<span class="pays">${pays}</span>` : ""}</div></div>`;
  const down = `<div class="down">▼</div>`;
  const tier = [["1"], ["2"], ["3"], ["4", 1], ["5"], ["6"], ["7", 1], ["8"], ["9", 1], ["10"]];
  return head("The whole loop, around your system", "From one ant to the next. Steps 2, 3, 5 and 6 are new.") +
    `<div class="loop">` +
    step(1, "Fly", "Raise a colony to the size her tier asks for, and fly. Royal Jelly opens the trials, as today.") + down +
    step(2, "Clear other trials", "<b>3 clears</b> before the first evolution, then <b>3 more with every tier</b>. What you cleared before plays itself in seconds and counts.") + down +
    step(3, "The trial of her tier opens", "It stays shut until step 2 is done. Level 1 opens the Matriline and the evolution. You may stop there or go on.", "Every level pays evolution points: level 1 pays 1, level 5 pays 5", true) + down +
    step(4, "Evolve", "Choose who she becomes, as today.", "+ 1 trait slot, and every trait you hold rises a tier by itself") + down +
    step(5, "Choose 1 trait out of 3", "All three fit her kind and come at her tier. One is always her own.", "", true) + down +
    step(6, "Spend evolution points", "A point boosts what a trait does. It never changes the trait's tier.") +
    `</div><p class="again">↻ and again as the new ant, up to tier 10</p>
    <p class="h">Ten slots from evolving, five extra</p>
    <div class="tiers">${tier.map(t => `<div class="${t[1] ? "big" : ""}"><b>${t[0]}</b>+1${t[1] ? "<br>+1" : ""}</div>`).join("")}</div>
    <ul class="list"><li><b>Tiers 4, 7 and 9:</b> the big trial. Its level 5 gives an extra slot. At tier 7 the same level also gives the sixth sister nest you chose for the Supercolony.</li>
    <li><b>Two achievements:</b> 20 trial levels cleared, and a colony of 20,000 ants.</li></ul>`;
}

function gate() {
  const need = (ok, b, t, e) => `<div class="need${ok ? " done" : ""}"><i>${ok ? "✓" : "○"}</i><span><b>${b}</b>${t}</span><em>${e}</em></div>`;
  return head("Before she can evolve", "The Matriline page of a Bulldog ant, tier 3.") +
    `<div class="screen"><div class="art">${art("bulldog", 7)}<div><b class="ant-name">${antName("bulldog")}</b><span class="small">Tier 3. Three things, and she can become something else.</span></div></div>
    ${need(true, "Fly with 2,000 ants", "With one colony, by hand", "done")}
    ${need(true, "Clear other trials", "9 played by themselves, 3 by you", "12 of 12")}
    ${need(false, trialWord("k_lone"), "The trial of her tier. It opened with the 12th clear.", "<button>Enter</button>")}
    </div>
    <p class="note"><b>Which trial is it?</b> Sterile before the first evolution, The Blight for the Primordial ant, then the trial of her way of life. At tiers 4, 7 and 9 it is the big one. Tier 10 needs none.</p>
    <p class="h">The big trial of tier 4, ${trialWord("great4")}</p>
    <div class="screen"><div class="levels"><div class="on"><b>1</b>evolution opens<em>1 point</em></div><div><b>2</b>studies stay<em>2 points</em></div><div><b>3</b>adaptations stay<em>3 points</em></div><div><b>4</b>a trait level stays<em>4 points</em></div><div class="on"><b>5</b>extra slot<em>5 points</em></div></div>
    <p class="small" style="margin:8px 0 0">It has three levels today, and the first is too hard for a door: lost in 18 of 22 tries. Two easier levels go in front. Then the new level 1 takes about 16 minutes and was never lost in 16 tries.</p></div>
    <p class="h">How long until the first evolution?</p>
    <div class="screen">${bars([["Today, no trial needed", 99, "now"], ["After 3 other clears", 112, "best"], ["After 5 other clears", 135]], 135, n => n + " min")}</div>
    <p class="h">And until tier 6?</p>
    <div class="screen">${bars([["Today", 337, "now"], ["5 clears at every tier", DATA.five], ["3, then 3 more a tier", DATA.grow, "best"]], 400, n => (n / 60).toFixed(1) + " hours")}
    <p class="small" style="margin:8px 0 0">The same 5 at every tier would be free after the first time, because they play themselves. So the number grows.</p></div>
    <p class="small" style="margin:8px 2px 0">Measured with four simulated players each, without the extra levels for points.</p>`;
}

const BOLD = { heavy: ["Heavy Bodies", "Strength +50%, and every ant brings 15% more.", "Eggs cost 25% more."] };
function evolve() {
  const path = ["primordial", "dawn", "bulldog", "trapjaw"];
  const tc = (id, tag, on, hers) => `<div class="tcard${on ? " on" : ""}"><div class="top"><b>${traitName(id)} 4</b><span class="${hers ? "hers" : ""}">${tag}</span></div>${traitSays(id, 4)}</div>`;
  return head("She evolves, and you choose", "The whole screen, once. Nothing goes on until a trait is picked.") +
    `<div class="become"><div class="box"><span class="small">The line has become her</span><h2>${antName("trapjaw")}</h2>${other("trapjaw")}
    <div class="pair"><span class="was">${art("bulldog", 8)}</span><span style="font-size:22px">→</span>${art("trapjaw", 13)}</div>
    <p class="h" style="margin-top:6px">Your fourth slot. Pick one.</p>
    <div class="cards">${tc("trigger", "her own", false, true)}${tc("smallsisters", "ants who hunt alone", true)}
    <div class="tcard"><div class="top"><b>${BOLD.heavy[0]} 4</b><span>bold: a gain and a price</span></div><span class="plus">+ ${BOLD.heavy[1]}</span><span class="minus">− ${BOLD.heavy[2]}</span></div></div>
    <p class="h" style="margin-bottom:0">These rose with her</p><div class="rise" style="justify-content:center"><span>${traitName("scythe")} 3 → 4</span><span>${traitName("oldhands")} 3 → 4</span><span>${traitName("carriedhome")} 3 → 4</span></div>
    <div style="margin-top:12px"><button>Take ${traitName("smallsisters")}</button></div></div></div>
    <p class="h">Is the choice felt? Tier 6 with nine slots, after an hour</p>
    <div class="screen">${bars([["Today, traits come by themselves", DATA.picks.today, "now"], ["Picked at random", DATA.picks.rand], ["Picked for fighting", DATA.picks.fight], ["Picked for growth", DATA.picks.grow], ["Growth, and 45 points", DATA.picks.points, "best"]], DATA.picks.points, n => "+" + n + "% ants")}
    <p class="small" style="margin:8px 0 0">Fighting picks bring ${DATA.picks.def} times the strength at the door, growth picks ${DATA.picks.defGrow} times. 45 points is nearly all there are up to tier 6. Level 1 alone pays 1 a tier. Simulated, 12 ants on 3 maps.</p></div>`;
}

function slots() {
  const s = (id, t, pips, cost, says) => `<div class="slot"><span><b>${id === "heavy" ? "Plunder" : traitName(id)} ${t}</b></span><span class="pips">${"●".repeat(pips) + "○".repeat(5 - pips)}</span><span>${id === "heavy" ? "Three times the spoils, but twice the soldiers lost." : says || traitSays(id, t)}</span><span>${cost ? `<button>Boost · ${cost}</button>` : `<small>full</small>`}</span></div>`;
  return head("Her traits, in slots", "The same page for every ant. This line is at tier 6.") +
    `<div class="screen"><div class="pts"><b>7</b> evolution points<span>Each boost: 20% stronger, five at most</span></div>
    ${s("smallsisters", 6, 3, 4, "Eggs cost 33% less food, 22% without the boosts.")}${s("kepttrail", 6, 2, 3, "From 300 foragers on, each brings 56% more, 40% without the boosts.")}${s("scythe", 6, 0, 1)}${s("oldhands", 6, 0, 1)}${s("heavy", 6, 1, 2)}${s("endosymbiont", 6, 0, 1)}
    <p class="h" style="margin:12px 0 0">Extra slots</p>
    <div class="slot open"><span><b>Free slot</b><br>20 trial levels cleared. Choose from every trait you were shown and did not take.</span><button>Choose</button></div>
    <div class="slot shut"><span>${trialWord("great4")}, level 5</span><small>3 of 5</small></div>
    <div class="slot shut"><span>A colony of 20,000 ants</span><small>best so far 11,400</small></div>
    <div class="slot shut"><span>The big trials of tiers 7 and 9, level 5</span><small>later</small></div></div>
    <p class="h">What goes and what stays</p>
    <ul class="list"><li><b>Evolving:</b> nothing is lost. Every trait and every boost goes along.</li>
    <li><b>A new line from tier 1:</b> the ten slots and the points begin again. Extra slots stay open for good.</li>
    <li><b>A save that has evolved already:</b> it keeps all its traits, at the tier of its ant and never weaker than now. Evolutions that gave the same trait twice become free slots, and all may be chosen anew once.</li></ul>`;
}

import { DATA } from "./evolution-data.js";
page.innerHTML = { 1: loop, 2: gate, 3: evolve, 4: slots }[p]();
for (const at of page.querySelectorAll("[data-look]")) at.replaceWith(look(at.dataset.look, +at.dataset.scale));
page.style.top = -y * 992 / 2.4 + "px";
document.title = "ready " + Math.ceil(page.getBoundingClientRect().height);
