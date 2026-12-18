// Keyboard + mouse picking: hand cards, lanes, buttons.
import { LAYOUT, CARD_W, CARD_H, handLayout, lanePanelRect, pointInRect } from './config.js';

export function handIndexAt(state, x, y) {
  const layout = handLayout(state.sides.player.hand.length, state.selected);
  for (let i = layout.length - 1; i >= 0; i--) {
    const p = layout[i];
    if (Math.abs(x - p.cx) <= CARD_W / 2 && Math.abs(y - p.cy) <= CARD_H / 2) return i;
  }
  return -1;
}

export function laneAt(x, y) {
  for (let lane = 0; lane < 3; lane++) {
    if (pointInRect(x, y, lanePanelRect(lane))) return lane;
  }
  return -1;
}

export function buttonAt(state, x, y) {
  const b = LAYOUT.buttons;
  if (state.screen === 'title' && pointInRect(x, y, b.play)) return 'play';
  if (state.screen === 'mulligan') {
    if (pointInRect(x, y, b.mulliganKeep)) return 'keep';
    if (pointInRect(x, y, b.mulliganRedraw)) return 'redraw';
  }
  if ((state.screen === 'win' || state.screen === 'loss') && pointInRect(x, y, b.rematch)) return 'rematch';
  if (state.screen === 'duel' && pointInRect(x, y, LAYOUT.endTurn)) return 'endTurn';
  return null;
}
