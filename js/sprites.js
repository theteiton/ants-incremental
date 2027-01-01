const PALETTES = {
  nanitic: { d: "#7d5f55", h: "#8d6d62", t: "#7d5f55", b: "#6d5149", a: "#5d443d" },
  forager: { d: "#8e2f26", h: "#b8453a", t: "#a03a30", b: "#8e2f26", a: "#6d221b" },
  mutant: { d: "#a3332a", h: "#d1503f", t: "#bb4335", b: "#a3332a", a: "#7d251d" },
  excavator: { d: "#7a3b2a", h: "#964a34", t: "#85402e", b: "#6d3425", a: "#552718" },
  digger: { d: "#6a4a32", h: "#86603f", t: "#765338", b: "#5e422c", a: "#46301f" },
  scout: { d: "#8a5a26", h: "#ad7433", t: "#99652b", b: "#7d5122", a: "#5e3c18" },
  herder: { d: "#7c6a2e", h: "#a08a3e", t: "#8c7835", b: "#6f5f29", a: "#52461e" },
  gardener: { d: "#4f6a3a", h: "#6b8a4e", t: "#5b7843", b: "#475f34", a: "#334626" },
  nurse: { d: "#a85449", h: "#c2645a", t: "#b25a4f", b: "#a04c42", a: "#7d3a32" },
  soldier: { d: "#6b241c", h: "#8a2f24", t: "#772a20", b: "#63211a", a: "#4a1710" },
  queen: { d: "#a83b30", h: "#d4544a", t: "#bd453a", b: "#9c352b", a: "#7a281f" },
  // The soldier grades. Placeholder colouring on the soldier's own body until
  // the art is drawn by hand -- they should read as one lineage getting darker
  // and heavier, not as three unrelated ants.
  major: { d: "#5c1e17", h: "#7a281e", t: "#69231a", b: "#551b14", a: "#3f120c" },
  supermajor: { d: "#4a1712", h: "#652018", t: "#571b15", b: "#451410", a: "#330d08" },
  guard: { d: "#3a110d", h: "#521913", t: "#461510", b: "#360f0b", a: "#260805" },
  // the specialists, placeholder colouring on the soldier's body like the grades
  patroller: { d: "#5e3a1c", h: "#7a4c24", t: "#6a4220", b: "#55341a", a: "#3e2410" },
  raider: { d: "#6b2a3c", h: "#8a344c", t: "#772e43", b: "#632738", a: "#4a1a28" },
  sprayer: { d: "#5a5a1c", h: "#767624", t: "#666620", b: "#52521a", a: "#3c3c10" }
};

// the grades share the soldier's silhouette for now
const BODY_ALIAS = { digger: "excavator", herder: "nurse", gardener: "forager", scout: "soldier", major: "soldier", supermajor: "soldier", guard: "soldier",
  patroller: "soldier", raider: "soldier", sprayer: "soldier" };

const EXTRA = {
  g: "#7fa653",
  e: "#efe0cf",
  s: "#d9a441"
};

const BODIES = {
  nanitic: [
    "...............",
    ".....a...a.....",
    "......hhh......",
    ".....hhhhh.....",
    "......hhh......",
    "...l..ttt..l...",
    "..ll..ttt..ll..",
    "...l..ttt..l...",
    ".....bbbbb.....",
    "......bbb......",
    "..............."
  ],
  forager: [
    "....ggggggg....",
    "..a..ggggg..a..",
    "...ahhhhhhha...",
    "...hhhhhhhhh...",
    "....hhhhhhh....",
    "..l..ttttt..l..",
    ".ll..ttttt..ll.",
    "..l..ttttt..l..",
    "....bbbbbbb....",
    "...bbbbbbbbb...",
    "....bbbbbbb...."
  ],
  mutant: [
    "...ggggggggg...",
    "..a.ggggggg.a..",
    "..ahhhhhhhhha..",
    "..hhhhhhhhhhh..",
    "...hhhhhhhhh...",
    ".l...ttttt...l.",
    "lll..ttttt..lll",
    ".l...ttttt...l.",
    "...bbbbbbbbb...",
    "..bbbbbbbbbbb..",
    "...bbbbbbbbb..."
  ],
  excavator: [
    "..a.........a..",
    ".dd.........dd.",
    "..dhhhhhhhhhd..",
    "...hhhhhhhhh...",
    "....hhhhhhh....",
    "..l..ttttt..l..",
    ".ll..ttttt..ll.",
    "..l..ttttt..l..",
    "....bbbbbbb....",
    "...bbbbbbbbb...",
    "....bbbbbbb...."
  ],
  nurse: [
    "..a.........a..",
    "...a.......a...",
    "....hhhhhhh....",
    "...hhhhhhhhh...",
    "....hhhhhhh....",
    "..l..ttttt..l..",
    ".ll..ttttt.eee.",
    "..l..ttttt.eee.",
    "....bbbbbbb.e..",
    "...bbbbbbbbb...",
    "....bbbbbbb...."
  ],
  soldier: [
    ".dd.........dd.",
    "..dd.......dd..",
    "...hhhhhhhhh...",
    "..hhhhhhhhhhh..",
    "...hhhhhhhhh...",
    "..l..ttttt..l..",
    ".ll..ttttt..ll.",
    "..l..ttttt..l..",
    "...bbbbbbbbb...",
    "..bbbbbbbbbbb..",
    "...bbbbbbbbb..."
  ],
  queen: [
    "..a...sss...a..",
    "...a.sssss.a...",
    "....hhhhhhh....",
    "...hhhhhhhhh...",
    "....hhhhhhh....",
    "..l..ttttt..l..",
    ".ll..ttttt..ll.",
    "..l..ttttt..l..",
    "...bbbbbbbbb...",
    "..bbbbbbbbbbb..",
    "...bbbbbbbbb..."
  ]
};

function colorFor(ch, palette) {
  if (ch === ".") return null;
  if (EXTRA[ch]) return EXTRA[ch];
  return palette[ch] || palette.d;
}

export function drawSprite(canvas, casteId, scale) {
  const rows = BODIES[casteId] || BODIES[BODY_ALIAS[casteId]] || BODIES.forager;
  const palette = PALETTES[casteId] || PALETTES.forager;
  const width = rows[0].length;
  const height = rows.length;
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let y = 0; y < height; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const color = colorFor(row[x], palette);
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x * scale, y * scale, scale, scale);
    }
  }
}

export function spriteFor(casteId, scale) {
  const canvas = document.createElement("canvas");
  canvas.className = "sprite";
  drawSprite(canvas, casteId, scale || 3);
  // a browser short of memory may empty a canvas and say so; a player had a list
  // of ants with no ants in it
  if (canvas.addEventListener) canvas.addEventListener("contextrestored", () => drawSprite(canvas, casteId, scale || 3));
  return canvas;
}
