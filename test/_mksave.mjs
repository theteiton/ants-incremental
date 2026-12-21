import { seed, reset, play, game, S, grantAutomation } from "./harness.mjs";
const [,, secs, s, auto] = process.argv;
seed(+s || 7); reset(); if (auto==="1") grantAutomation();
play(+secs, { hand: true, step: 2 });
game.lastSave = Date.now();
const ants = Object.values(game.ants).reduce((a,b)=>a+b,0);
console.error("ants", ants, "hunt open", game.hunt && game.hunt.open, "cells", game.hunt && game.hunt.cells && game.hunt.cells.length, "land", game.hunt && game.hunt.land);
process.stdout.write(S.encodeSave(game));
