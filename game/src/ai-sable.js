// Sable, the rival duelist: readable intent + greedy lane-aware play.
import { LANES, LANE_CAP, MAX_ENERGY } from './config.js';
import { canPlay, playCard, resolveAttacks, startTurn, effectiveAttack } from './rules.js';
import { pushLog } from './state.js';

function laneThreat(state, lane) {
  return state.sides.player.lanes[lane].reduce((sum, c) => sum + effectiveAttack(c), 0);
}

function scorePlay(state, card, lane) {
  let score = card.attack * 1.4 + card.health;
  if (LANES[lane].element === card.element) score += 1.5;              // affinity
  if (state.sides.ai.lanes[lane].length === 0 && laneThreat(state, lane) > 0) score += 3; // block
  if (card.abilities.includes('guard')) score += laneThreat(state, lane) * 0.4;
  if (card.abilities.includes('rush')) score += 1;
  const played = state.sides.ai.playedElements.filter((e) => e === card.element).length;
  if (played >= 1) score += 2.5;                                        // chain
  const board = new Set(state.sides.ai.lanes.flat().map((c) => c.element));
  board.add(card.element);
  if (board.has('fire') && board.has('tide') && board.has('grove')) score += 4; // triad
  score -= card.cost * 0.35;
  return score;
}

function bestPlay(state, energyBudget) {
  const ai = state.sides.ai;
  let best = null;
  ai.hand.forEach((card, handIndex) => {
    if (card.cost > energyBudget) return;
    for (let lane = 0; lane < 3; lane++) {
      if (ai.lanes[lane].length >= LANE_CAP) continue;
      const score = scorePlay(state, card, lane);
      if (!best || score > best.score) best = { handIndex, lane, card, score };
    }
  });
  return best;
}

/** The card Sable plans to play next turn — shown face-up so the player can counter it. */
export function chooseIntent(state) {
  const nextEnergy = Math.min(MAX_ENERGY, state.sides.ai.maxEnergy + 1);
  const best = bestPlay(state, nextEnergy);
  state.intent = best ? { uid: best.card.uid, cardId: best.card.cardId, lane: best.lane } : null;
  return state.intent;
}

export function aiTakeTurn(state, events = []) {
  startTurn(state, 'ai', events);
  if (state.winner) return;
  // Honour the telegraphed intent first when it is still legal.
  if (state.intent) {
    const idx = state.sides.ai.hand.findIndex((c) => c.uid === state.intent.uid);
    if (idx >= 0 && canPlay(state, 'ai', idx, state.intent.lane)) {
      playCard(state, 'ai', idx, state.intent.lane, events);
    }
  }
  let guard = 0;
  while (!state.winner && guard++ < 8) {
    const best = bestPlay(state, state.sides.ai.energy);
    if (!best || best.score < 2.2) break;
    if (!playCard(state, 'ai', best.handIndex, best.lane, events)) break;
  }
  resolveAttacks(state, 'ai', events);
  if (!state.winner) pushLog(state, 'Sable ends her turn.');
}
