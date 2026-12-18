// Shared constants, palette, elemental identity, and 1280x720 layout rectangles.
// Pure data + small layout helpers so both the browser game and Node sim-test can import it.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const TABLE_W = 1000;

export const MAX_HP = 24;
export const MAX_ENERGY = 8;
export const LANE_CAP = 3;
export const START_HAND = 5;
export const MAX_HAND = 6;
export const DECK_SIZE = 24;
export const SAFE_TURN_LIMIT = 60;

export const CARD_W = 150;
export const CARD_H = 210;

export const SIDES = ['player', 'ai'];
export const SIDE_LABEL = { player: 'You', ai: 'Sable' };

export const PALETTE = {
  bgDeep: '#061116',
  bgTeal: '#0b2024',
  felt: '#0d2a2c',
  feltLight: '#174448',
  feltDark: '#07181b',
  gold: '#e4b45a',
  goldBright: '#ffdb93',
  goldDim: '#8b6a32',
  ink: '#071014',
  parchment: '#f4e7c8',
  text: '#f6edd8',
  textDim: '#b9c9c1',
  panel: 'rgba(7, 19, 23, 0.88)',
  panelSoft: 'rgba(9, 25, 29, 0.72)',
  panelEdge: 'rgba(228, 180, 90, 0.5)',
  health: '#ff5c6c',
  healthDim: '#5e2830',
  shield: '#8fc2ff',
  sword: '#ffe1a1',
  ember: '#ff8a3d',
  crimson: '#c73a46',
  tealGlow: '#58e3d2',
  violet: '#b08cff',
  shadow: 'rgba(0, 0, 0, 0.55)',
  overlay: 'rgba(3, 8, 11, 0.78)',
};

// Element is always conveyed by colour AND shape, never colour alone.
export const ELEMENTS = {
  fire: { id: 'fire', name: 'Fire', color: '#ff7a33', light: '#ffc07a', dark: '#5b1f0b', shape: 'triangle' },
  tide: { id: 'tide', name: 'Tide', color: '#3ea7e8', light: '#a6dcff', dark: '#0d2c4a', shape: 'droplet' },
  grove: { id: 'grove', name: 'Grove', color: '#4fbf6a', light: '#b4efbf', dark: '#123d22', shape: 'leaf' },
  storm: { id: 'storm', name: 'Storm', color: '#f2cf3a', light: '#fff0a1', dark: '#57430a', shape: 'bolt' },
  stone: { id: 'stone', name: 'Stone', color: '#9d6de0', light: '#d8bfff', dark: '#33204d', shape: 'diamond' },
};

export const ELEMENT_IDS = ['fire', 'tide', 'grove', 'storm', 'stone'];

export const LANES = [
  { id: 'ember', name: 'Ember', element: 'fire' },
  { id: 'tide', name: 'Tide', element: 'tide' },
  { id: 'grove', name: 'Grove', element: 'grove' },
];

export const LAYOUT = {
  railX: 1000,
  rail: { x: 1000, y: 0, w: 280, h: 720 },
  topBar: { y: 0, h: 138 },
  sableHud: { x: 12, y: 8, w: 286, h: 126 },
  sableIntent: { x: 564, y: 8, w: 424, h: 126 },
  sableBacks: { x: 314, y: 24, w: 236, h: 90 },
  lanePanel: { y: 142, h: 350, x: [18, 345, 672], w: 318 },
  sableRowY: 172,
  centerStripY: 306,
  playerRowY: 344,
  slot: { w: 96, h: 134, gap: 8, padX: 7 },
  playerHud: { x: 12, y: 502, w: 274, h: 208 },
  hand: { cx: 636, cy: 596, spacing5: 130, spacing6: 108 },
  endTurn: { x: 1010, y: 610, w: 248, h: 88 },
  railPanels: {
    turn: { x: 1010, y: 12, w: 248, h: 72 },
    combo: { x: 1010, y: 92, w: 248, h: 128 },
    log: { x: 1010, y: 228, w: 248, h: 292 },
    hints: { x: 1010, y: 528, w: 248, h: 72 },
  },
  buttons: {
    play: { x: 480, y: 534, w: 320, h: 72 },
    mulliganKeep: { x: 390, y: 560, w: 230, h: 68 },
    mulliganRedraw: { x: 660, y: 560, w: 230, h: 68 },
    rematch: { x: 515, y: 564, w: 250, h: 68 },
    title: { x: 1000, y: 640, w: 240, h: 56 },
  },
};

export function otherSide(side) {
  return side === 'player' ? 'ai' : 'player';
}

/** Top-left rect of one creature slot on the board (front-to-back is left-to-right). */
export function slotRect(side, lane, slotIndex) {
  const panelX = LAYOUT.lanePanel.x[lane];
  const rowY = side === 'ai' ? LAYOUT.sableRowY : LAYOUT.playerRowY;
  return {
    x: panelX + LAYOUT.slot.padX + slotIndex * (LAYOUT.slot.w + LAYOUT.slot.gap),
    y: rowY,
    w: LAYOUT.slot.w,
    h: LAYOUT.slot.h,
  };
}

export function lanePanelRect(lane) {
  return {
    x: LAYOUT.lanePanel.x[lane],
    y: LAYOUT.lanePanel.y,
    w: LAYOUT.lanePanel.w,
    h: LAYOUT.lanePanel.h,
  };
}

/** Fanned hand geometry shared by rendering and click hit-testing. */
export function handLayout(count, selectedIndex = -1, area = null) {
  const cx = area ? area.cx : LAYOUT.hand.cx;
  const cy = area ? area.cy : LAYOUT.hand.cy;
  const spacing = area
    ? area.spacing
    : count <= 5
      ? LAYOUT.hand.spacing5
      : LAYOUT.hand.spacing6;
  const w = area ? area.w : CARD_W;
  const h = area ? area.h : CARD_H;
  const cards = [];
  for (let i = 0; i < count; i++) {
    const offset = i - (count - 1) / 2;
    const isSelected = i === selectedIndex;
    const rot = offset * 0.042 * (isSelected ? 0.25 : 1);
    const lift = isSelected ? 24 : 0;
    const arc = Math.abs(offset) * 4;
    cards.push({
      index: i,
      cx: cx + offset * spacing,
      cy: cy + arc - lift,
      w,
      h,
      rot,
      selected: isSelected,
    });
  }
  return cards;
}

export function pointInRect(x, y, r) {
  return x >= r.x && y >= r.y && x <= r.x + r.w && y <= r.y + r.h;
}
