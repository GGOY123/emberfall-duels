// Seeded deterministic RNG (mulberry32) + shuffle helpers. No global Math.random anywhere in duel logic.

export class SeededRNG {
  constructor(seed) {
    const numeric = Number(seed);
    this.seed = Number.isFinite(numeric) ? Math.trunc(numeric) : 7;
    this.state = (this.seed >>> 0) || 0x9e3779b9;
  }

  /** Next float in [0, 1). */
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Integer in [0, maxExclusive). */
  int(maxExclusive) {
    if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
      throw new RangeError('SeededRNG.int needs a positive integer bound');
    }
    return Math.floor(this.next() * maxExclusive);
  }

  pick(list) {
    if (!Array.isArray(list) || list.length === 0) return undefined;
    return list[this.int(list.length)];
  }

  /** Fresh seeded generator from another one, preserving determinism. */
  static fromState(state, seed = 7) {
    const rng = new SeededRNG(seed);
    rng.state = state >>> 0;
    return rng;
  }
}

export function createRng(seed) {
  return new SeededRNG(seed);
}

/** Fisher-Yates shuffle into a new array; deterministic for a given rng. */
export function shuffle(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/** Parse ?seed=... defensively into an integer seed. */
export function parseSeed(raw, fallback = 7) {
  if (raw === null || raw === undefined || raw === '') return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return Math.trunc(n);
}
