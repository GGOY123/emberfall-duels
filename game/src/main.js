// Emberfall Duels — game loop, turn flow, event effects, screenshot staging.
import { VIEW_W, VIEW_H, LAYOUT, PALETTE, slotRect } from './config.js';
import { createDuel, mulliganRedraw, pushLog } from './state.js';
import { startTurn, playCard, resolveAttacks, canPlay } from './rules.js';
import { chooseIntent, aiTakeTurn } from './ai-sable.js';
import { parseSeed } from './random.js';
import { drawTableBase, drawHeroes, drawLanes, drawHand, drawRail } from './render-table.js';
import { drawTitle, drawMulligan, drawEnd, drawHelp } from './render-screens.js';
import { handIndexAt, laneAt, buttonAt } from './input.js';
import { addFx, drawFx, setBanner, drawBanner } from './anim.js';
import { sfx, ensureAudio } from './audio.js';
import { makeCardInstance, makeCreatureInstance } from './cards.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = parseSeed(params.get('seed'), 7);
let state = createDuel(seed);
let hoverLane = -1;
let aiTimer = null;

function heroFxPos(side) {
  return side === 'ai' ? { x: 200, y: 62 } : { x: 150, y: 566 };
}
function creatureFxPos(side, lane, creature) {
  const idx = Math.max(0, state.sides[side].lanes[lane].indexOf(creature));
  const r = slotRect(side, lane, idx);
  return { x: r.x + r.w / 2, y: r.y + 30 };
}

function applyEvents(events) {
  for (const ev of events) {
    if (ev.type === 'draw' && ev.side === 'player') sfx('draw', state.muted);
    else if (ev.type === 'play') { sfx('play', state.muted); }
    else if (ev.type === 'hit') {
      sfx('hit', state.muted);
      const p = creatureFxPos(ev.side, ev.lane, ev.creature);
      addFx(state, { text: `-${ev.amount}`, x: p.x, y: p.y, color: PALETTE.health, size: 36 });
    } else if (ev.type === 'heroHit') {
      sfx('heroHit', state.muted);
      const p = heroFxPos(ev.side);
      addFx(state, { text: `-${ev.amount} ♥`, x: p.x, y: p.y, color: PALETTE.health, size: 40 });
      state.shake = Math.max(state.shake, 6);
    } else if (ev.type === 'heal' && ev.amount > 0) {
      sfx('heal', state.muted);
      const p = heroFxPos(ev.side);
      addFx(state, { text: `+${ev.amount} ♥`, x: p.x, y: p.y, color: PALETTE.heal, size: 34 });
    } else if (ev.type === 'chain') {
      sfx('chain', state.muted);
      setBanner(state, `CHAIN x${ev.count}! +1/+1`);
    } else if (ev.type === 'triad') {
      sfx('triad', state.muted);
      setBanner(state, 'TRIAD SURGE! -3 ♥');
    } else if (ev.type === 'death') {
      sfx('death', state.muted);
    }
  }
  if (state.winner) sfx(state.winner === 'player' ? 'win' : 'loss', state.muted);
}

function beginPlayerTurn(first = false) {
  const events = [];
  if (!first) state.round += 1;
  startTurn(state, 'player', events);
  chooseIntent(state);
  state.selected = -1;
  applyEvents(events);
  if (!state.winner) setBanner(state, `TURN ${state.round} — your move`, 1100);
}

function endPlayerTurn() {
  if (state.screen !== 'duel' || state.active !== 'player' || state.winner) return;
  state.selected = -1;
  const events = [];
  resolveAttacks(state, 'player', events);
  applyEvents(events);
  if (state.winner) return;
  state.active = 'ai';
  aiTimer = setTimeout(() => {
    const aiEvents = [];
    aiTakeTurn(state, aiEvents);
    applyEvents(aiEvents);
    if (!state.winner) beginPlayerTurn();
  }, 750);
}

function tryPlay(handIndex, lane) {
  const events = [];
  const creature = playCard(state, 'player', handIndex, lane, events);
  if (creature) {
    state.selected = -1;
    applyEvents(events);
  } else {
    const card = state.sides.player.hand[handIndex];
    if (card && card.cost > state.sides.player.energy) setBanner(state, `Need ${card.cost} ⚡ — you have ${state.sides.player.energy}`, 1100);
    else setBanner(state, 'That lane is full (3 max)', 1100);
  }
}

function newGame(toMulligan = true) {
  if (aiTimer) clearTimeout(aiTimer);
  state = createDuel(seed + Math.floor(performance.now() / 1000) % 997);
  state.screen = toMulligan ? 'mulligan' : 'title';
  chooseIntent(state);
}

function startDuel() {
  state.screen = 'duel';
  state.round = 1;
  beginPlayerTurn(true);
  pushLog(state, 'Your move. Sable\'s plan is face-up — counter it!');
}

function onAction(action) {
  ensureAudio();
  if (action === 'play') { state.screen = 'mulligan'; chooseIntent(state); }
  else if (action === 'keep') startDuel();
  else if (action === 'redraw') { mulliganRedraw(state); sfx('draw', state.muted); }
  else if (action === 'rematch') newGame(true);
  else if (action === 'endTurn') endPlayerTurn();
}

canvas.addEventListener('pointermove', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * VIEW_W / r.width;
  const y = (e.clientY - r.top) * VIEW_H / r.height;
  hoverLane = laneAt(x, y);
});
canvas.addEventListener('pointerdown', (e) => {
  ensureAudio();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * VIEW_W / r.width;
  const y = (e.clientY - r.top) * VIEW_H / r.height;
  if (state.help) { state.help = false; return; }
  const action = buttonAt(state, x, y);
  if (action) { onAction(action); return; }
  if (state.screen !== 'duel' || state.active !== 'player') return;
  const lane = laneAt(x, y);
  if (state.selected >= 0 && lane >= 0) { tryPlay(state.selected, lane); return; }
  const idx = handIndexAt(state, x, y);
  if (idx >= 0) {
    state.selected = state.selected === idx ? -1 : idx;
    sfx('select', state.muted);
  } else state.selected = -1;
});

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  ensureAudio();
  if (key === 'h') { state.help = !state.help; return; }
  if (key === 'm') { state.muted = !state.muted; setBanner(state, state.muted ? 'Muted' : 'Sound on', 800); return; }
  if (state.help) { state.help = false; return; }
  if (key === 'r' && state.screen === 'mulligan') { onAction('redraw'); return; }
  if (key === 'r') { newGame(state.screen !== 'title'); return; }
  if (key === 'enter') {
    if (state.screen === 'title') onAction('play');
    else if (state.screen === 'mulligan') onAction('keep');
    else if (state.screen === 'win' || state.screen === 'loss') onAction('rematch');
    return;
  }
  if (state.screen !== 'duel' || state.active !== 'player') return;
  if (key === ' ' || key === 'enter') { e.preventDefault(); endPlayerTurn(); return; }
  if (key === 'escape') { state.selected = -1; return; }
  const num = parseInt(key, 10);
  if (num >= 1 && num <= state.sides.player.hand.length) {
    state.selected = state.selected === num - 1 ? -1 : num - 1;
    sfx('select', state.muted);
    return;
  }
  const laneKeys = { q: 0, w: 1, e: 2 };
  if (key in laneKeys && state.selected >= 0) tryPlay(state.selected, laneKeys[key]);
});

/** Screenshot staging: real game state through the same render path (?shot=cover|title|win|loss). */
function stageShot(name) {
  state = createDuel(7);
  const pl = state.sides.player, ai = state.sides.ai;
  const put = (side, cardId, lane, hpDelta = 0, chain = false) => {
    const c = makeCreatureInstance(cardId, state.nextUid++, side, lane, 1);
    if (chain) { c.attack += 1; c.health += 1; c.maxHealth += 1; c.chainBuff = true; }
    c.health += hpDelta;
    state.sides[side].lanes[lane].push(c);
    return c;
  };
  if (name === 'title') { state.screen = 'title'; return; }
  // Shared mid-duel table for cover / win / loss.
  state.screen = 'duel'; state.round = 6; state.active = 'player';
  pl.hp = 17; ai.hp = 14;
  pl.maxEnergy = 6; pl.energy = 4; ai.maxEnergy = 6; ai.energy = 6;
  pl.hand = ['blaze_stag', 'tide_koi', 'storm_ram', 'grove_bear', 'cinder_moth'].map(makeCardInstance);
  ai.hand = ['brine_serpent', 'shard_golem', 'gale_hawk', 'mist_wisp'].map(makeCardInstance);
  pl.deck = pl.deck.slice(0, 13); ai.deck = ai.deck.slice(0, 12);
  put('ai', 'reef_tortoise', 1); put('ai', 'ember_fox', 0, -1); put('ai', 'thicket_stag', 2);
  put('player', 'ember_fox', 0, 0, true); put('player', 'cinder_moth', 0, 0, true);
  put('player', 'brine_serpent', 1, -1); put('player', 'bloom_moth', 2);
  state.combo = { chain: 2, triad: false };
  state.intent = { uid: ai.hand[0].uid, cardId: ai.hand[0].cardId, lane: 1 };
  state.log = [
    'Sable plays Reef Tortoise (Tide).',
    'You play Ember Fox (Ember).',
    'Cinder Moth — CHAIN x2! +1/+1.',
    'Cinder Moth sparks Sable for 1.',
    'Brine Serpent hits Sable for 3!',
    'Sable plans Brine Serpent → Tide.',
  ];
  state.stats = { cardsPlayed: 9, damageDealt: 13, biggestChain: 2, triads: 1, turns: 6 };
  if (name === 'win') { ai.hp = 0; state.winner = 'player'; state.screen = 'win'; }
  if (name === 'loss') { pl.hp = 0; state.winner = 'ai'; state.screen = 'loss'; }
}
const shot = params.get('shot');
if (shot) stageShot(shot);
else chooseIntent(state);

function frame(now) {
  ctx.save();
  if (state.shake > 0.2) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
    state.shake *= 0.86;
  }
  drawTableBase(ctx, now);
  drawLanes(ctx, state, now, hoverLane);
  drawHeroes(ctx, state);
  if (state.screen === 'duel' || state.screen === 'win' || state.screen === 'loss') drawHand(ctx, state);
  drawRail(ctx, state);
  drawFx(ctx, state, now);
  drawBanner(ctx, state, now);
  if (state.screen === 'title') drawTitle(ctx, state, now);
  else if (state.screen === 'mulligan') drawMulligan(ctx, state);
  else if (state.screen === 'win') drawEnd(ctx, state, true);
  else if (state.screen === 'loss') drawEnd(ctx, state, false);
  if (state.help) drawHelp(ctx);
  ctx.restore();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
