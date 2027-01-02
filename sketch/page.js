import * as S from "./shape.js?v=8"; import * as I from "./ink.js?v=8";
const q = new URLSearchParams(location.search);
const L = { young: [["gallery",5],["scent",1],["brood",1]], grown: [["gallery",18],["brood",16],["royal",15],["guard",15],["scent",15],["aphids",15],["larder",13],["garden",15],["granary",13],["midden",12],["yard",12],["masons",12]] };
L.great = [["gallery",35],["brood",33],["royal",32],["guard",31],["scent",32],["aphids",32],["larder",30],["garden",30],["granary",30],["midden",29],["yard",29],["masons",29],["cistern",9],["infirmary",9],["jars",12],["bastion",9],["vault",9],["stone",9],["habit",6],["founders",6],["captives",6]];
const P = { young: [30,104,3], grown: [180,4681,18], great: [1000,100725,35] };
const page = document.getElementById("page");
page.style.cssText = "display:flex;gap:16px;align-items:flex-start;padding:8px";
for (const st of (q.get("st") || "young,grown,great").split(",")) {
  const n = S.build(q.get("seed") || "k7", P[st][0], q.get("d") || "B", L[st]), V = I.view(n, +(q.get("w") || 358)), c = document.createElement("canvas"), k = 1.5;
  c.width = V.width * k; c.height = V.height * k; c.style.cssText = `width:${V.width}px;height:${V.height}px`; const x = c.getContext("2d"); x.scale(k, k);
  const t0 = performance.now(); I.paper(x, n, V, { faces: P[st][2], ants: P[st][1] }); I.crowd(x, n, V, { faces: P[st][2], ants: P[st][1] }, 12345); console.log(st, performance.now() - t0, n.left); page.append(c);
}
