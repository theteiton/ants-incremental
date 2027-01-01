// Makes the line one of the ants with one press, for the suites that are about
// something else. The tree only lets her go a step at a time.
import * as G from "../js/game.js";

export function lineAs(id) {
  const earned = G.doMatrilineReset(G.game.matriline.species || "primordial");
  if (earned) G.becomeAnt(id);
  return earned;
}
