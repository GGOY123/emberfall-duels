// WebAudio synth: deal flips, play thumps, hits, combo chimes, win/loss stingers. No assets.
let ctx = null;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
export function sfx(name, muted) {
  if (muted || !ensureAudio()) return;
  if (name === 'draw') tone(700, 0.09, 'triangle', 0.06, 1100);
  else if (name === 'play') { tone(180, 0.16, 'sine', 0.2, 90); tone(520, 0.1, 'triangle', 0.08, null, 0.03); }
  else if (name === 'hit') tone(140, 0.14, 'square', 0.1, 70);
  else if (name === 'heroHit') { tone(110, 0.25, 'sawtooth', 0.14, 55); tone(440, 0.12, 'triangle', 0.08, 330, 0.02); }
  else if (name === 'chain') [660, 880, 1320].forEach((f, i) => tone(f, 0.14, 'triangle', 0.1, null, i * 0.07));
  else if (name === 'triad') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, null, i * 0.09));
  else if (name === 'heal') tone(520, 0.2, 'sine', 0.09, 780);
  else if (name === 'death') tone(300, 0.3, 'triangle', 0.1, 90);
  else if (name === 'win') [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, null, i * 0.13));
  else if (name === 'loss') [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'triangle', 0.12, null, i * 0.16));
  else if (name === 'select') tone(880, 0.06, 'triangle', 0.05);
}
