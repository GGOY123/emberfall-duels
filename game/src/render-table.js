// The duel table: felt, lanes, hero medallions, hands, intent, combo/log rail.
import { VIEW_W, VIEW_H, LAYOUT, LANES, ELEMENTS, PALETTE, CARD_W, CARD_H, slotRect, lanePanelRect, handLayout } from './config.js';
import { drawCardFace, drawCardBack, elementShape, roundRect } from './render-cards.js';
import { effectiveAttack } from './rules.js';
import { drawEmbers } from './anim.js';

function panel(ctx, r, fill = PALETTE.panel) {
  roundRect(ctx, r.x, r.y, r.w, r.h, 14);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = PALETTE.panelEdge; ctx.stroke();
}
function text(ctx, str, x, y, px, color = PALETTE.text, align = 'left', weight = 800) {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${px}px Georgia, serif`;
  ctx.fillText(str, x, y);
}

export function drawTableBase(ctx, now) {
  const g = ctx.createRadialGradient(500, 360, 120, 500, 360, 780);
  g.addColorStop(0, PALETTE.feltLight); g.addColorStop(0.55, PALETTE.felt); g.addColorStop(1, PALETTE.bgDeep);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = PALETTE.bgTeal; ctx.fillRect(LAYOUT.railX, 0, 280, VIEW_H);
  ctx.strokeStyle = PALETTE.goldDim; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(LAYOUT.railX, 0); ctx.lineTo(LAYOUT.railX, VIEW_H); ctx.stroke();
  // candle glows
  for (const [x, y] of [[40, 40], [960, 40], [40, 680], [960, 680]]) {
    const cg = ctx.createRadialGradient(x, y, 4, x, y, 150);
    cg.addColorStop(0, 'rgba(255,170,70,.34)'); cg.addColorStop(1, 'rgba(255,170,70,0)');
    ctx.fillStyle = cg; ctx.fillRect(x - 150, y - 150, 300, 300);
  }
  drawEmbers(ctx, now);
}

function heroMedallion(ctx, x, y, r, foe) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  const g = ctx.createLinearGradient(x, y - r, x, y + r);
  if (foe) { g.addColorStop(0, '#5b2a6e'); g.addColorStop(1, '#24102f'); }
  else { g.addColorStop(0, '#7a3a14'); g.addColorStop(1, '#33180a'); }
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 4; ctx.strokeStyle = PALETTE.gold; ctx.stroke();
  ctx.clip();
  // hooded duelist silhouette
  ctx.fillStyle = foe ? '#c9a6ff' : '#ffb37a';
  ctx.beginPath(); ctx.arc(x, y - r * 0.18, r * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = foe ? '#3a1d4d' : '#4d2410';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.62, y + r);
  ctx.quadraticCurveTo(x, y - r * 0.05, x + r * 0.62, y + r);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = foe ? '#24102f' : '#2a1408';
  ctx.beginPath(); ctx.arc(x, y - r * 0.42, r * 0.44, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.restore();
  elementShape(ctx, foe ? 'stone' : 'fire', x + r * 0.72, y + r * 0.72, r * 0.3);
}

function hpBar(ctx, x, y, w, hp, max = 24) {
  roundRect(ctx, x, y, w, 22, 10);
  ctx.fillStyle = PALETTE.healthDim; ctx.fill();
  const frac = Math.max(0, hp / max);
  if (frac > 0) {
    roundRect(ctx, x, y, Math.max(22, w * frac), 22, 10);
    ctx.fillStyle = hp <= 7 ? '#ff2e43' : PALETTE.health; ctx.fill();
  }
  ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.6)';
  roundRect(ctx, x, y, w, 22, 10); ctx.stroke();
  text(ctx, `♥ ${hp} / ${max}`, x + w / 2, y + 12, 17, '#fff', 'center', 900);
}

function energyGems(ctx, x, y, energy, maxEnergy) {
  for (let i = 0; i < 8; i++) {
    const cx = x + i * 26;
    ctx.save(); ctx.translate(cx, y); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = i < energy ? '#58e3d2' : i < maxEnergy ? 'rgba(88,227,210,.25)' : 'rgba(255,255,255,.10)';
    ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 1.5;
    ctx.fillRect(-8, -8, 16, 16); ctx.strokeRect(-8, -8, 16, 16);
    ctx.restore();
  }
  text(ctx, `⚡ ${energy}/${maxEnergy}`, x + 8 * 26 + 6, y + 1, 19, PALETTE.tealGlow, 'left', 900);
}

export function drawHeroes(ctx, state) {
  const ai = state.sides.ai, pl = state.sides.player;
  // Sable HUD
  panel(ctx, LAYOUT.sableHud);
  heroMedallion(ctx, 62, 62, 44, true);
  text(ctx, 'SABLE', 122, 34, 30, '#e3ccff', 'left', 900);
  text(ctx, 'Rival Duelist', 122, 62, 16, PALETTE.textDim);
  hpBar(ctx, 122, 84, 162, ai.hp);
  text(ctx, `Deck ${ai.deck.length}`, 122, 122, 16, PALETTE.textDim);
  // Sable hand backs
  const backs = LAYOUT.sableBacks;
  ai.hand.forEach((_, i) => {
    const cx = backs.x + 34 + i * 38;
    drawCardBack(ctx, cx, backs.y + 45, 62, 88, (i - (ai.hand.length - 1) / 2) * 0.05);
  });
  text(ctx, `Sable's hand: ${ai.hand.length}`, backs.x + backs.w / 2, backs.y + 104, 16, PALETTE.textDim, 'center');
  // Intent
  panel(ctx, LAYOUT.sableIntent, 'rgba(43,18,54,.88)');
  text(ctx, 'SABLE PLANS NEXT — counter it!', LAYOUT.sableIntent.x + 16, 30, 19, '#e3ccff', 'left', 900);
  if (state.intent) {
    const card = ai.hand.find((c) => c.uid === state.intent.uid);
    if (card) {
      drawCardFace(ctx, card, LAYOUT.sableIntent.x + 78, 84, 86, 100, { mini: true });
      const lane = LANES[state.intent.lane];
      text(ctx, card.name, LAYOUT.sableIntent.x + 140, 56, 24, PALETTE.parchment, 'left', 900);
      elementShape(ctx, lane.element, LAYOUT.sableIntent.x + 152, 92, 13);
      text(ctx, `to ${lane.name.toUpperCase()} LANE`, LAYOUT.sableIntent.x + 176, 93, 21, ELEMENTS[lane.element].light, 'left', 900);
      text(ctx, 'Block that lane or race her hero.', LAYOUT.sableIntent.x + 140, 120, 16, PALETTE.textDim);
    }
  } else {
    text(ctx, 'No plan yet — she draws first.', LAYOUT.sableIntent.x + 16, 76, 19, PALETTE.textDim);
  }
  // Player HUD
  panel(ctx, LAYOUT.playerHud);
  heroMedallion(ctx, 66, 566, 46, false);
  text(ctx, 'YOU', 128, 536, 30, PALETTE.goldBright, 'left', 900);
  text(ctx, 'Emberfall Duelist', 128, 564, 16, PALETTE.textDim);
  hpBar(ctx, 24, 626, 248, pl.hp);
  energyGems(ctx, 36, 668, pl.energy, pl.maxEnergy);
  text(ctx, `Deck ${pl.deck.length}`, 238, 694, 16, PALETTE.textDim, 'right');
}

export function drawLanes(ctx, state, now, hoverLane = -1) {
  for (let lane = 0; lane < 3; lane++) {
    const r = lanePanelRect(lane);
    const el = ELEMENTS[LANES[lane].element];
    const selected = state.selected >= 0;
    roundRect(ctx, r.x, r.y, r.w, r.h, 16);
    ctx.fillStyle = hoverLane === lane && selected ? 'rgba(88,227,210,.14)' : 'rgba(6,24,27,.55)';
    ctx.fill();
    ctx.lineWidth = selected ? 3.5 : 2;
    ctx.strokeStyle = selected ? el.color : 'rgba(228,180,90,.4)';
    ctx.stroke();
    elementShape(ctx, LANES[lane].element, r.x + 30, r.y + 24, 15);
    text(ctx, `${LANES[lane].name.toUpperCase()} LANE`, r.x + 54, r.y + 25, 19, el.light, 'left', 900);
    text(ctx, '+1 ATK', r.x + r.w - 14, r.y + 25, 15, PALETTE.textDim, 'right');
    // centre clash strip
    ctx.fillStyle = 'rgba(228,180,90,.16)';
    ctx.fillRect(r.x + 10, LAYOUT.centerStripY, r.w - 20, 30);
    text(ctx, '— CLASH —', r.x + r.w / 2, LAYOUT.centerStripY + 16, 17, PALETTE.gold, 'center', 900);
    for (const side of ['ai', 'player']) {
      state.sides[side].lanes[lane].forEach((creature, i) => {
        const s = slotRect(side, lane, i);
        const pop = creature.bornAt ? Math.min(1, (now - creature.bornAt) / 260) : 1;
        const scale = 0.7 + 0.3 * pop;
        drawCardFace(ctx, creature, s.x + s.w / 2, s.y + s.h / 2, s.w * scale, s.h * scale, {
          mini: true, atk: effectiveAttack(creature), hp: creature.health,
          maxHp: creature.maxHealth, chain: creature.chainBuff,
        });
      });
      // empty slot ghosts
      for (let i = state.sides[side].lanes[lane].length; i < 3; i++) {
        const s = slotRect(side, lane, i);
        roundRect(ctx, s.x, s.y, s.w, s.h, 10);
        ctx.strokeStyle = 'rgba(246,237,216,.14)'; ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }
}

export function drawHand(ctx, state) {
  const pl = state.sides.player;
  const layout = handLayout(pl.hand.length, state.selected);
  layout.forEach((pos, i) => {
    const card = pl.hand[i];
    drawCardFace(ctx, card, pos.cx, pos.cy, CARD_W, CARD_H, {
      rot: pos.rot, selected: i === state.selected,
      playable: card.cost <= pl.energy, dim: card.cost > pl.energy,
    });
    text(ctx, `${i + 1}`, pos.cx - CARD_W / 2 + 14, pos.cy + CARD_H / 2 - 14, 16, 'rgba(246,237,216,.75)', 'center', 900);
  });
  if (state.selected >= 0) {
    text(ctx, 'Click a lane (or Q / W / E) to play — Esc to cancel', 636, 496, 19, PALETTE.tealGlow, 'center', 900);
  }
}

export function drawRail(ctx, state) {
  const rp = LAYOUT.railPanels;
  panel(ctx, rp.turn);
  text(ctx, `TURN ${state.round}`, rp.turn.x + rp.turn.w / 2, rp.turn.y + 26, 27, PALETTE.goldBright, 'center', 900);
  text(ctx, state.active === 'player' ? 'Your move' : 'Sable moves…', rp.turn.x + rp.turn.w / 2, rp.turn.y + 54, 17, PALETTE.textDim, 'center');
  panel(ctx, rp.combo, 'rgba(54,32,8,.88)');
  text(ctx, 'COMBO', rp.combo.x + 16, rp.combo.y + 24, 20, PALETTE.goldBright, 'left', 900);
  const chain = state.combo.chain;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.arc(rp.combo.x + 34 + i * 44, rp.combo.y + 62, 17, 0, Math.PI * 2);
    ctx.fillStyle = chain > i ? PALETTE.ember : 'rgba(255,255,255,.12)'; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.stroke();
    text(ctx, `${i + 1}`, rp.combo.x + 34 + i * 44, rp.combo.y + 63, 17, '#14100c', 'center', 900);
  }
  text(ctx, chain >= 2 ? `CHAIN x${chain} lit!` : 'Chain: 2 same element = +1/+1', rp.combo.x + 16, rp.combo.y + 94, 16, chain >= 2 ? PALETTE.ember : PALETTE.textDim);
  elementShape(ctx, 'fire', rp.combo.x + 28, rp.combo.y + 114, 10);
  elementShape(ctx, 'tide', rp.combo.x + 56, rp.combo.y + 114, 10);
  elementShape(ctx, 'grove', rp.combo.x + 84, rp.combo.y + 114, 10);
  text(ctx, state.combo.triad ? 'TRIAD SURGE fired!' : 'Triad = 3 dmg', rp.combo.x + 100, rp.combo.y + 115, 15, state.combo.triad ? PALETTE.goldBright : PALETTE.textDim);
  panel(ctx, rp.log);
  text(ctx, 'DUEL LOG', rp.log.x + 16, rp.log.y + 22, 19, PALETTE.goldBright, 'left', 900);
  const lines = state.log.slice(-11);
  lines.forEach((line, i) => {
    const alpha = 0.45 + 0.55 * ((i + 1) / lines.length);
    ctx.save(); ctx.globalAlpha = alpha;
    text(ctx, line.length > 34 ? line.slice(0, 33) + '…' : line, rp.log.x + 14, rp.log.y + 52 + i * 22, 14.5, PALETTE.text, 'left', 600);
    ctx.restore();
  });
  panel(ctx, rp.hints, PALETTE.panelSoft);
  text(ctx, '1-6 select · Q/W/E lane', rp.hints.x + rp.hints.w / 2, rp.hints.y + 22, 16, PALETTE.textDim, 'center');
  text(ctx, 'Space end turn · H help · M mute', rp.hints.x + rp.hints.w / 2, rp.hints.y + 46, 16, PALETTE.textDim, 'center');
  // End turn button
  const b = LAYOUT.endTurn;
  const ready = state.active === 'player' && !state.winner;
  roundRect(ctx, b.x, b.y, b.w, b.h, 16);
  const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  g.addColorStop(0, ready ? '#c73a46' : '#4a3438'); g.addColorStop(1, ready ? '#7e1f2a' : '#2c2023');
  ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = ready ? PALETTE.goldBright : 'rgba(228,180,90,.35)'; ctx.stroke();
  text(ctx, 'END TURN', b.x + b.w / 2, b.y + 32, 32, '#fff', 'center', 900);
  text(ctx, 'your creatures attack', b.x + b.w / 2, b.y + 62, 16, 'rgba(255,255,255,.8)', 'center');
}
