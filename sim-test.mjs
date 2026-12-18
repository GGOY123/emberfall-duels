// Headless rules simulation: determinism, combos, combat, AI legality, full duels terminate.
import { createDuel } from './game/src/state.js';
import { startTurn, playCard, resolveAttacks, canPlay, effectiveAttack, drawCard } from './game/src/rules.js';
import { chooseIntent, aiTakeTurn } from './game/src/ai-sable.js';
import { DECK_RECIPE, CARD_POOL } from './game/src/cards.js';

let passed = 0;
function check(name, cond) {
  if (!cond) { console.error(`FAIL: ${name}`); process.exit(1); }
  passed++; console.log(`ok ${passed} - ${name}`);
}

// Deck composition
check('deck recipe is 24 cards', DECK_RECIPE.length === 24);
check('card pool has 18 distinct cards', CARD_POOL.length === 18);
check('every element present', ['fire', 'tide', 'grove', 'storm', 'stone'].every((e) => CARD_POOL.some((c) => c.element === e)));

// Determinism
const a = createDuel(7), b = createDuel(7);
check('same seed same opening hand', JSON.stringify(a.sides.player.hand.map((c) => c.cardId)) === JSON.stringify(b.sides.player.hand.map((c) => c.cardId)));
const c = createDuel(99);
check('different seed different hand', JSON.stringify(a.sides.player.hand.map((x) => x.cardId)) !== JSON.stringify(c.sides.player.hand.map((x) => x.cardId)));

// Energy curve + draw
const s = createDuel(7);
s.screen = 'duel';
startTurn(s, 'player');
check('turn 1 energy is 1', s.sides.player.energy === 1 && s.sides.player.maxEnergy === 1);
check('draw grows hand to 6', s.sides.player.hand.length === 6);

// Chain combo: force two fire cards into hand
s.sides.player.energy = 8; s.sides.player.maxEnergy = 8;
s.sides.player.hand = s.sides.player.hand.filter((x) => x.element !== 'fire');
const { makeCardInstance } = await import('./game/src/cards.js');
s.sides.player.hand.push(makeCardInstance('ember_fox'), makeCardInstance('cinder_moth'));
const foxIdx = s.sides.player.hand.findIndex((x) => x.cardId === 'ember_fox');
const fox = playCard(s, 'player', foxIdx, 0);
check('first fire card no chain buff', fox && !fox.chainBuff);
const mothIdx = s.sides.player.hand.findIndex((x) => x.cardId === 'cinder_moth');
const aiHpBefore = s.sides.ai.hp;
const moth = playCard(s, 'player', mothIdx, 0);
check('second fire card chains +1/+1', moth && moth.chainBuff && moth.attack === 3 && moth.health === 4);
check('spark dealt 1 to rival hero', s.sides.ai.hp === aiHpBefore - 1);
check('lane affinity adds +1 attack in Ember lane', effectiveAttack(fox) === fox.attack + 1);

// Triad: add tide + grove to board
s.sides.player.hand.push(makeCardInstance('tide_koi'), makeCardInstance('bloom_moth'));
playCard(s, 'player', s.sides.player.hand.findIndex((x) => x.cardId === 'tide_koi'), 1);
const hpBeforeTriad = s.sides.ai.hp;
playCard(s, 'player', s.sides.player.hand.findIndex((x) => x.cardId === 'bloom_moth'), 2);
check('triad surge deals 3', s.sides.ai.hp === hpBeforeTriad - 3);

// Combat: rush fox attacks hero through empty lane; sick moth waits
const hpBeforeCombat = s.sides.ai.hp;
resolveAttacks(s, 'player');
check('rush creature struck hero, sick ones waited', s.sides.ai.hp < hpBeforeCombat);

// Guard blocks: AI guard in lane absorbs attack
const g = createDuel(3); g.screen = 'duel';
g.sides.player.energy = 8; g.sides.ai.energy = 8;
g.sides.ai.hand = [makeCardInstance('reef_tortoise')];
playCard(g, 'ai', 0, 1);
g.sides.player.hand = [makeCardInstance('blaze_stag')];
playCard(g, 'player', 0, 1);
const guardHp = g.sides.ai.lanes[1][0].health;
const aiHeroHp = g.sides.ai.hp;
resolveAttacks(g, 'player');
check('guard absorbs the attack, hero untouched', g.sides.ai.lanes[1][0].health < guardHp && g.sides.ai.hp === aiHeroHp);

// Fatigue
const f = createDuel(5);
f.sides.player.deck = [];
drawCard(f, 'player');
check('empty deck causes fatigue damage', f.sides.player.hp === 23 && f.sides.player.fatigue === 1);

// AI intent legality
const i = createDuel(11); i.screen = 'duel';
startTurn(i, 'player');
const intent = chooseIntent(i);
check('intent names a card in Sable hand', !intent || i.sides.ai.hand.some((x) => x.uid === intent.uid));

// Full auto-duels terminate with a winner (player uses AI-style greedy via aiTakeTurn mirror is complex;
// instead: both sides play cheapest affordable card to lane 0..2 round-robin, then attack).
function autoDuel(seed) {
  const st = createDuel(seed); st.screen = 'duel';
  for (let round = 1; round <= 60 && !st.winner; round++) {
    st.round = round;
    startTurn(st, 'player');
    let guard = 0;
    while (guard++ < 8) {
      const idx = st.sides.player.hand.findIndex((card, hi) => [0, 1, 2].some((lane) => canPlay(st, 'player', hi, lane)));
      if (idx < 0) break;
      const lane = [0, 1, 2].find((l) => canPlay(st, 'player', idx, l));
      if (!playCard(st, 'player', idx, lane)) break;
    }
    resolveAttacks(st, 'player');
    if (st.winner) break;
    chooseIntent(st);
    aiTakeTurn(st);
  }
  return st;
}
let winners = { player: 0, ai: 0 };
for (let seed = 1; seed <= 20; seed++) {
  const st = autoDuel(seed);
  if (!st.winner) { console.error(`FAIL: duel seed ${seed} did not terminate`); process.exit(1); }
  winners[st.winner]++;
}
check(`20 auto-duels terminate (player ${winners.player} / Sable ${winners.ai})`, winners.player + winners.ai === 20);
check('Sable wins some duels (real opponent)', winners.ai >= 3);

console.log(`\nAll ${passed} sim checks passed.`);
