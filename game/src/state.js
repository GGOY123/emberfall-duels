// Duel state construction: heroes, decks, hands, lanes, log, intent, stats.
import { MAX_HP, START_HAND } from './config.js';
import { buildDeck } from './cards.js';
import { createRng, shuffle } from './random.js';

function makeSide(nextUid, rng) {
  const built = buildDeck(nextUid);
  const deck = shuffle(built.deck, rng);
  return {
    side: {
      hp: MAX_HP, energy: 0, maxEnergy: 0, fatigue: 0,
      hand: deck.splice(0, START_HAND), deck,
      lanes: [[], [], []], playedElements: [], triadDone: false,
    },
    nextUid: built.nextUid,
  };
}

export function createDuel(seed = 7) {
  const rng = createRng(seed);
  const p = makeSide(1, rng);
  const a = makeSide(p.nextUid, rng);
  return {
    seed, rng, screen: 'title', round: 1, active: 'player', winner: null,
    sides: { player: p.side, ai: a.side }, nextUid: a.nextUid,
    log: ['The duel begins. Sable shuffles her deck.'],
    intent: null, selected: -1, help: false, muted: false,
    combo: { chain: 0, triad: false }, banner: '', bannerUntil: 0,
    fx: [], shake: 0, startedAt: 0,
    stats: { cardsPlayed: 0, damageDealt: 0, biggestChain: 0, triads: 0, turns: 0 },
  };
}

export function pushLog(state, line) {
  state.log.push(line);
  if (state.log.length > 30) state.log.splice(0, state.log.length - 30);
}

export function boardCreatures(state, side) {
  return state.sides[side].lanes.flat();
}

export function mulliganRedraw(state) {
  const s = state.sides.player;
  s.deck = shuffle([...s.deck, ...s.hand], state.rng);
  s.hand = s.deck.splice(0, START_HAND);
  pushLog(state, 'You redraw your opening hand.');
}
