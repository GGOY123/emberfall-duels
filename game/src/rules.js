// Core rules: energy, drawing, playing cards, combos (chain/triad/affinity), combat, fatigue.
import { LANES, LANE_CAP, MAX_ENERGY, MAX_HAND, otherSide, SIDE_LABEL } from './config.js';
import { makeCreatureInstance } from './cards.js';
import { pushLog, boardCreatures } from './state.js';

export function laneAffinity(creature) {
  return LANES[creature.lane].element === creature.element ? 1 : 0;
}
export function effectiveAttack(creature) {
  return creature.attack + laneAffinity(creature);
}

export function drawCard(state, side, events = []) {
  const s = state.sides[side];
  if (s.deck.length === 0) {
    s.fatigue += 1;
    s.hp -= s.fatigue;
    pushLog(state, `${SIDE_LABEL[side]} deck is empty — fatigue ${s.fatigue}!`);
    events.push({ type: 'heroHit', side, amount: s.fatigue });
    return null;
  }
  const card = s.deck.pop();
  if (s.hand.length >= MAX_HAND) {
    pushLog(state, `${SIDE_LABEL[side]} hand full — ${card.name} burns away.`);
    return null;
  }
  s.hand.push(card);
  events.push({ type: 'draw', side, card });
  return card;
}

export function startTurn(state, side, events = []) {
  const s = state.sides[side];
  state.active = side;
  s.maxEnergy = Math.min(MAX_ENERGY, s.maxEnergy + 1);
  s.energy = s.maxEnergy;
  s.playedElements = [];
  s.triadDone = false;
  if (side === 'player') { state.combo = { chain: 0, triad: false }; state.stats.turns = state.round; }
  drawCard(state, side, events);
  checkEnd(state);
}

export function canPlay(state, side, handIndex, lane) {
  const s = state.sides[side];
  const card = s.hand[handIndex];
  if (!card || state.winner) return false;
  if (card.cost > s.energy) return false;
  if (lane < 0 || lane > 2 || s.lanes[lane].length >= LANE_CAP) return false;
  return true;
}

function applyAbility(state, side, creature, events) {
  const foe = otherSide(side);
  for (const ab of creature.abilities) {
    if (ab === 'spark') {
      state.sides[foe].hp -= 1;
      if (side === 'player') state.stats.damageDealt += 1;
      events.push({ type: 'heroHit', side: foe, amount: 1 });
      pushLog(state, `${creature.name} sparks ${SIDE_LABEL[foe]} for 1.`);
    } else if (ab === 'mend') {
      const before = state.sides[side].hp;
      state.sides[side].hp = Math.min(24, before + 2);
      events.push({ type: 'heal', side, amount: state.sides[side].hp - before });
    } else if (ab === 'draw') {
      drawCard(state, side, events);
    }
  }
}

function checkCombos(state, side, creature, events) {
  const s = state.sides[side];
  const sameCount = s.playedElements.filter((e) => e === creature.element).length;
  if (sameCount >= 2) {
    creature.attack += 1; creature.health += 1; creature.maxHealth += 1; creature.chainBuff = true;
    if (side === 'player') {
      state.combo.chain = sameCount;
      state.stats.biggestChain = Math.max(state.stats.biggestChain, sameCount);
    }
    pushLog(state, `CHAIN x${sameCount}! ${creature.name} gains +1/+1.`);
    events.push({ type: 'chain', side, lane: creature.lane, count: sameCount });
  }
  const elements = new Set(boardCreatures(state, side).map((c) => c.element));
  if (!s.triadDone && elements.has('fire') && elements.has('tide') && elements.has('grove')) {
    s.triadDone = true;
    const foe = otherSide(side);
    state.sides[foe].hp -= 3;
    if (side === 'player') { state.combo.triad = true; state.stats.triads += 1; state.stats.damageDealt += 3; }
    pushLog(state, `TRIAD SURGE! Ember+Tide+Grove blast ${SIDE_LABEL[foe]} for 3.`);
    events.push({ type: 'triad', side, amount: 3 });
  }
}

export function playCard(state, side, handIndex, lane, events = []) {
  if (!canPlay(state, side, handIndex, lane)) return null;
  const s = state.sides[side];
  const [card] = s.hand.splice(handIndex, 1);
  s.energy -= card.cost;
  s.playedElements.push(card.element);
  const creature = makeCreatureInstance(card.cardId, card.uid, side, lane, state.round);
  creature.bornAt = performance.now();
  s.lanes[lane].push(creature);
  if (side === 'player') state.stats.cardsPlayed += 1;
  pushLog(state, `${SIDE_LABEL[side]} plays ${card.name} to ${LANES[lane].name} lane.`);
  events.push({ type: 'play', side, lane, creature });
  applyAbility(state, side, creature, events);
  checkCombos(state, side, creature, events);
  checkEnd(state);
  return creature;
}

export function cleanupDead(state, events = []) {
  for (const side of ['player', 'ai']) {
    for (let lane = 0; lane < 3; lane++) {
      const before = state.sides[side].lanes[lane];
      for (const c of before) {
        if (c.health <= 0 && c.alive) {
          c.alive = false;
          pushLog(state, `${c.name} falls.`);
          events.push({ type: 'death', side, lane, creature: c });
        }
      }
      state.sides[side].lanes[lane] = before.filter((c) => c.health > 0);
    }
  }
}

export function resolveAttacks(state, side, events = []) {
  const foe = otherSide(side);
  for (let lane = 0; lane < 3; lane++) {
    for (const attacker of [...state.sides[side].lanes[lane]]) {
      if (state.winner) return;
      if (attacker.health <= 0) continue;
      const sick = attacker.playedTurn === state.round && !attacker.abilities.includes('rush');
      if (sick || attacker.hasAttackedRound === state.round) continue;
      attacker.hasAttackedRound = state.round;
      const defenders = state.sides[foe].lanes[lane];
      const guard = defenders.find((c) => c.abilities.includes('guard'));
      const target = guard || defenders[0];
      const dmg = effectiveAttack(attacker);
      events.push({ type: 'attack', side, lane, attacker, target: target || null });
      if (target) {
        target.health -= dmg;
        attacker.health -= effectiveAttack(target);
        pushLog(state, `${attacker.name} hits ${target.name} for ${dmg}.`);
        events.push({ type: 'hit', side: foe, lane, creature: target, amount: dmg });
      } else {
        state.sides[foe].hp -= dmg;
        if (side === 'player') state.stats.damageDealt += dmg;
        pushLog(state, `${attacker.name} strikes ${SIDE_LABEL[foe]} for ${dmg}!`);
        events.push({ type: 'heroHit', side: foe, amount: dmg });
      }
      cleanupDead(state, events);
      checkEnd(state);
    }
  }
}

export function checkEnd(state) {
  if (state.winner) return state.winner;
  const p = state.sides.player.hp, a = state.sides.ai.hp;
  if (a <= 0 && p > 0) state.winner = 'player';
  else if (p <= 0 && a > 0) state.winner = 'ai';
  else if (p <= 0 && a <= 0) state.winner = 'ai';
  if (state.winner) state.screen = state.winner === 'player' ? 'win' : 'loss';
  return state.winner;
}
