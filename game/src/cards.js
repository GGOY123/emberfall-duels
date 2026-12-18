// Card pool (18 distinct cards), 24-card deck recipe, and helper constructors.

export const ABILITY_LABELS = {
  rush: 'Rush: attacks on play',
  guard: 'Guard: must be attacked first',
  spark: 'Spark: deal 1 to rival hero',
  mend: 'Mend: heal your hero 2',
  draw: 'Draw: draw 1 card',
};

// Short 1-line ability text printed on the card face (kept readable at 17px+).
export const ABILITY_SHORT = {
  rush: 'Rush: attack now',
  guard: 'Guard: hit me first',
  spark: 'Spark: 1 dmg',
  mend: 'Mend: heal 2',
  draw: 'Draw 1 card',
};

function card(id, name, element, cost, attack, health, art, abilities, text) {
  return { id, name, element, cost, attack, health, art, abilities, text };
}

// 18 original creatures across all five elements, using bold canvas silhouettes.
export const CARD_POOL = [
  card('ember_fox', 'Ember Fox', 'fire', 1, 2, 2, 'fox', ['rush'], 'Rush: attack now'),
  card('cinder_moth', 'Cinder Moth', 'fire', 2, 2, 3, 'moth', ['spark'], 'Spark: 1 dmg'),
  card('blaze_stag', 'Blaze Stag', 'fire', 3, 4, 4, 'stag', ['rush'], 'Rush: attack now'),
  card('ashen_bear', 'Ashen Bear', 'fire', 4, 5, 5, 'bear', ['mend'], 'Mend: heal 2'),

  card('tide_koi', 'Tide Koi', 'tide', 1, 1, 3, 'koi', ['guard'], 'Guard: hit me first'),
  card('brine_serpent', 'Brine Serpent', 'tide', 2, 3, 2, 'serpent', ['spark'], 'Spark: 1 dmg'),
  card('reef_tortoise', 'Reef Tortoise', 'tide', 3, 2, 6, 'tortoise', ['guard'], 'Guard: hit me first'),
  card('mist_wisp', 'Mist Wisp', 'tide', 4, 3, 4, 'wisp', ['draw', 'mend'], 'Draw 1 · Mend 2'),

  card('bloom_moth', 'Bloom Moth', 'grove', 1, 1, 2, 'moth', ['mend'], 'Mend: heal 2'),
  card('thicket_stag', 'Thicket Stag', 'grove', 2, 2, 3, 'stag', ['guard'], 'Guard: hit me first'),
  card('bramble_serpent', 'Bramble Serpent', 'grove', 2, 2, 3, 'serpent', ['spark'], 'Spark: 1 dmg'),
  card('grove_bear', 'Grove Bear', 'grove', 3, 4, 4, 'bear', ['guard'], 'Guard: hit me first'),

  card('gale_hawk', 'Gale Hawk', 'storm', 1, 2, 1, 'hawk', ['rush'], 'Rush: attack now'),
  card('storm_ram', 'Storm Ram', 'storm', 2, 3, 2, 'ram', ['rush'], 'Rush: attack now'),
  card('tempest_wisp', 'Tempest Wisp', 'storm', 3, 3, 3, 'wisp', ['draw'], 'Draw 1 card'),

  card('shard_golem', 'Shard Golem', 'stone', 2, 2, 4, 'golem', ['guard'], 'Guard: hit me first'),
  card('quartz_moth', 'Quartz Moth', 'stone', 2, 1, 3, 'moth', ['spark'], 'Spark: 1 dmg'),
  card('obsidian_golem', 'Obsidian Golem', 'stone', 4, 5, 6, 'golem', ['guard', 'mend'], 'Guard · Mend 2'),
];

export const CARD_BY_ID = Object.fromEntries(CARD_POOL.map((c) => [c.id, c]));

// 18 unique cards + six extra low-cost copies = 24 cards per duelist.
export const DECK_RECIPE = [
  ...CARD_POOL.map((c) => c.id),
  'ember_fox',
  'tide_koi',
  'bloom_moth',
  'gale_hawk',
  'thicket_stag',
  'brine_serpent',
];

let nextTestUid = 900000;

export function cardDef(cardId) {
  const def = CARD_BY_ID[cardId];
  if (!def) throw new Error(`Unknown card id: ${cardId}`);
  return def;
}

/** Build a deck of card instances with unique uids from the state counter. */
export function buildDeck(nextUid) {
  let uid = nextUid;
  const deck = DECK_RECIPE.map((cardId) => {
    const def = cardDef(cardId);
    return {
      uid: uid++,
      cardId: def.id,
      name: def.name,
      element: def.element,
      cost: def.cost,
      attack: def.attack,
      health: def.health,
      art: def.art,
      abilities: def.abilities.slice(),
      text: def.text,
    };
  });
  return { deck, nextUid: uid };
}

export function makeCardInstance(cardId) {
  const def = cardDef(cardId);
  return {
    uid: nextTestUid++,
    cardId: def.id,
    name: def.name,
    element: def.element,
    cost: def.cost,
    attack: def.attack,
    health: def.health,
    art: def.art,
    abilities: def.abilities.slice(),
    text: def.text,
  };
}

export function makeCreatureInstance(cardId, uid, side, lane, playedTurn) {
  const def = cardDef(cardId);
  return {
    uid,
    cardId: def.id,
    name: def.name,
    element: def.element,
    cost: def.cost,
    attack: def.attack,
    health: def.health,
    maxHealth: def.health,
    art: def.art,
    abilities: def.abilities.slice(),
    text: def.text,
    owner: side,
    lane,
    playedTurn,
    hasAttacked: false,
    chainBuff: false,
    alive: true,
  };
}
