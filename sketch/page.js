import * as S from "./shape.js?v=11"; import * as I from "./ink.js?v=11";
const q = new URLSearchParams(location.search);
// [building, metres dug when it was begun, level young, grown, great]: one nest, three times
const H = [["gallery",30,5,18,35],["scent",30,1,15,32],["brood",30,1,16,33],["royal",45,0,15,32],["aphids",60,0,15,32],["garden",75,0,15,30],["guard",90,0,15,31],["larder",100,0,13,30],["midden",120,0,12,29],["yard",130,0,12,29],["granary",150,0,13,30],["masons",170,0,12,29],
 ["cistern",230,0,0,9],["infirmary",260,0,0,9],["jars",290,0,0,12],["bastion",320,0,0,9],["vault",360,0,0,9],["stone",420,0,0,9],["habit",480,0,0,6],["founders",560,0,0,6],["captives",640,0,0,6]];
const L = {}; ["young","grown","great"].forEach((st, i) => L[st] = H.filter(h => h[2 + i]).map(h => [h[0], h[2 + i], h[1]]));
// the same nest at three ages
function nestAt(seed, d, st) {
  if (d !== "C" || st === "young") return S.build(seed, P[st][0], d, L[st]);
  const lv = a => Object.fromEntries(L[a].map(x => [x[0], x[1]])), n = S.build(seed, 180, d, L.grown); S.swell(n, lv("grown"));
  if (st === "great") { S.deepen(n, 1000); n.left = []; for (const [k, l] of L.great) if (!n.rooms.some(r => r.k === k) && !S.antsDig(n, k, l)) n.left.push(k); S.swell(n, lv("great")); }
  return n;
}
const P = { young: [30,104,3], grown: [180,4681,18], great: [1000,100725,35] };
const page = document.getElementById("page");
page.style.cssText = "display:flex;gap:16px;align-items:flex-start;padding:8px";
for (const st of (q.get("st") || "young,grown,great").split(",")) {
  const n = nestAt(q.get("seed") || "k7", q.get("d") || "B", st), V = I.view(n, +(q.get("w") || 358)), c = document.createElement("canvas"), k = 1.5;
  c.width = V.width * k; c.height = V.height * k; c.style.cssText = `width:${V.width}px;height:${V.height}px`; const x = c.getContext("2d"); x.scale(k, k);
  const t0 = performance.now(); I.paper(x, n, V, { faces: P[st][2], ants: P[st][1] }); I.crowd(x, n, V, { faces: P[st][2], ants: P[st][1] }, 12345); console.log(st, performance.now() - t0, n.left); page.append(c);
}
