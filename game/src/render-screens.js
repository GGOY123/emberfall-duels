// Title, mulligan, win, loss, and help screens over the live table.
import { VIEW_W, VIEW_H, LAYOUT, PALETTE, handLayout } from './config.js';
import { drawCardFace, drawCardBack, elementShape, roundRect } from './render-cards.js';
import { CARD_BY_ID } from './cards.js';

function text(ctx, str, x, y, px, color = PALETTE.text, align = 'center', weight = 800) {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${px}px Georgia, serif`;
  ctx.fillText(str, x, y);
}
function dim(ctx, alpha = 0.72) {
  ctx.fillStyle = `rgba(3,8,11,${alpha})`;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}
export function drawButton(ctx, r, label, sub = '', hot = true) {
  roundRect(ctx, r.x, r.y, r.w, r.h, 16);
  const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  g.addColorStop(0, hot ? '#d98a2b' : '#33565c'); g.addColorStop(1, hot ? '#8a4d0e' : '#1a3237');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = PALETTE.goldBright; ctx.stroke();
  text(ctx, label, r.x + r.w / 2, r.y + r.h / 2 - (sub ? 11 : 0), 30, '#fff', 'center', 900);
  if (sub) text(ctx, sub, r.x + r.w / 2, r.y + r.h / 2 + 20, 16, 'rgba(255,255,255,.85)');
}

export function drawTitle(ctx, state, now) {
  dim(ctx, 0.55);
  elementShape(ctx, 'fire', 640, 108, 34);
  text(ctx, 'EMBERFALL', 640, 196, 96, PALETTE.goldBright, 'center', 900);
  text(ctx, 'D U E L S', 640, 262, 52, PALETTE.parchment, 'center', 900);
  text(ctx, 'A lane card duel against Sable, the rival duelist', 640, 312, 24, PALETTE.textDim);
  const showcase = ['blaze_stag', 'tide_koi', 'grove_bear', 'gale_hawk', 'obsidian_golem'];
  showcase.forEach((id, i) => {
    const bob = Math.sin(now * 0.002 + i * 1.3) * 6;
    drawCardFace(ctx, CARD_BY_ID[id], 640 + (i - 2) * 168, 428 + bob, 148, 196, { rot: (i - 2) * 0.045 });
  });
  drawButton(ctx, LAYOUT.buttons.play, 'PLAY THE DUEL', 'Enter');
  text(ctx, 'Play cards to 3 elemental lanes · chain combos · read Sable\'s plan and counter it', 640, 648, 19, PALETTE.textDim);
  text(ctx, 'First hero to 0 ♥ loses · H for rules', 640, 678, 17, 'rgba(185,201,193,.75)');
}

export function drawMulligan(ctx, state) {
  dim(ctx, 0.78);
  text(ctx, 'YOUR OPENING HAND', 640, 120, 52, PALETTE.goldBright, 'center', 900);
  text(ctx, 'Keep it, or redraw once. Sable plans face-up — build around her intent.', 640, 168, 21, PALETTE.textDim);
  const layout = handLayout(state.sides.player.hand.length, -1, { cx: 640, cy: 360, spacing: 176, w: 168, h: 232 });
  layout.forEach((pos, i) => drawCardFace(ctx, state.sides.player.hand[i], pos.cx, pos.cy, pos.w, pos.h, { rot: pos.rot }));
  drawButton(ctx, LAYOUT.buttons.mulliganKeep, 'KEEP HAND', 'Enter');
  drawButton(ctx, LAYOUT.buttons.mulliganRedraw, 'REDRAW ONCE', 'R', false);
}

function statsPanel(ctx, state) {
  const s = state.stats;
  const rows = [
    ['Turns', s.turns || state.round],
    ['Cards played', s.cardsPlayed],
    ['Damage dealt', s.damageDealt],
    ['Biggest chain', s.biggestChain ? `x${s.biggestChain}` : '—'],
    ['Triad Surges', s.triads],
    ['Your ♥ left', Math.max(0, state.sides.player.hp)],
  ];
  const r = { x: 440, y: 330, w: 400, h: 216 };
  roundRect(ctx, r.x, r.y, r.w, r.h, 16);
  ctx.fillStyle = PALETTE.panel; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = PALETTE.panelEdge; ctx.stroke();
  rows.forEach(([label, value], i) => {
    text(ctx, label, r.x + 36, r.y + 34 + i * 32, 20, PALETTE.textDim, 'left');
    text(ctx, `${value}`, r.x + r.w - 36, r.y + 34 + i * 32, 22, PALETTE.parchment, 'right', 900);
  });
}

export function drawEnd(ctx, state, won) {
  dim(ctx, 0.66);
  if (won) {
    elementShape(ctx, 'fire', 640, 96, 30);
    text(ctx, 'VICTORY!', 640, 178, 92, PALETTE.goldBright, 'center', 900);
    text(ctx, 'Sable\'s hero falls. The table is yours, Emberfall Duelist.', 640, 242, 24, PALETTE.parchment);
    text(ctx, `Sable ♥ 0  ·  You ♥ ${Math.max(0, state.sides.player.hp)}`, 640, 284, 22, PALETTE.tealGlow, 'center', 900);
  } else {
    elementShape(ctx, 'stone', 640, 96, 30);
    text(ctx, 'DEFEAT', 640, 178, 92, '#c9a6ff', 'center', 900);
    text(ctx, 'Sable takes the table this time. Shuffle up and counter her plan.', 640, 242, 24, PALETTE.parchment);
    text(ctx, `You ♥ 0  ·  Sable ♥ ${Math.max(0, state.sides.ai.hp)}`, 640, 284, 22, PALETTE.health, 'center', 900);
  }
  statsPanel(ctx, state);
  drawButton(ctx, LAYOUT.buttons.rematch, 'REMATCH', 'Enter');
}

export function drawHelp(ctx) {
  dim(ctx, 0.85);
  const r = { x: 290, y: 70, w: 700, h: 580 };
  roundRect(ctx, r.x, r.y, r.w, r.h, 18);
  ctx.fillStyle = PALETTE.panel; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = PALETTE.gold; ctx.stroke();
  text(ctx, 'HOW TO DUEL', 640, 116, 40, PALETTE.goldBright, 'center', 900);
  const lines = [
    'Each turn: energy grows by 1 (max 8), you draw 1 card.',
    'Click a hand card (or 1-6), then click a lane (or Q/W/E) to play it.',
    'END TURN (Space): your ready creatures attack their lane —',
    'the front enemy, Guards first, or Sable herself if the lane is empty.',
    'New creatures wait a turn unless they have Rush.',
    '',
    'CHAIN: play 2+ cards of one element in a turn — each gains +1/+1.',
    'TRIAD SURGE: fire + tide + grove on your board blasts Sable for 3.',
    'AFFINITY: a creature in its matching lane has +1 ⚔.',
    '',
    'Sable\'s next card is shown face-up in SABLE PLANS NEXT.',
    'Block that lane, save a Guard, or race her hero — your call.',
    'First hero to 0 ♥ loses. Empty deck = fatigue damage.',
    '',
    'H close · M mute · R restart',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 168 + i * 32, 20, PALETTE.text));
}
