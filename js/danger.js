// Danger: how hard this colony has it, one number for its whole life, picked at
// the landing. Level 0 is the ordinary game.
export function blankDanger() {
  return { level: 0 };
}

export function dangerLevel(game) {
  return (game.danger && game.danger.level) || 0;
}

export function cleanDanger(data) {
  const n = data && Math.floor(data.level);
  return { level: n > 0 && Number.isFinite(n) ? n : 0 };
}

// a queen has landed: `level` is what was picked for her colony
export function beginDanger(game, level) {
  game.danger = blankDanger();
}
