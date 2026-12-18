// Animation state: ambient embers, floating damage numbers, banners, screen shake.
import { VIEW_W, VIEW_H, PALETTE } from './config.js';

const embers = Array.from({ length: 70 }, (_, i) => ({
  x: (i * 173) % VIEW_W, y: (i * 251) % VIEW_H,
  r: 1 + (i % 3), speed: 9 + (i % 5) * 4, sway: (i % 7) * 0.7,
}));

export function drawEmbers(ctx, now) {
  ctx.save();
  for (const e of embers) {
    const y = VIEW_H - ((e.y + now * 0.001 * e.speed) % VIEW_H);
    const x = e.x + Math.sin(now * 0.001 + e.sway) * 14;
    ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(now * 0.002 + e.sway));
    ctx.fillStyle = PALETTE.ember;
    ctx.beginPath(); ctx.arc(x, y, e.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function addFx(state, fx) {
  state.fx.push({ born: performance.now(), life: 1100, ...fx });
  if (state.fx.length > 40) state.fx.splice(0, state.fx.length - 40);
}

export function drawFx(ctx, state, now) {
  state.fx = state.fx.filter((f) => now - f.born < f.life);
  ctx.save();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const f of state.fx) {
    const t = (now - f.born) / f.life;
    ctx.globalAlpha = 1 - t * t;
    ctx.font = `900 ${f.size || 34}px Georgia, serif`;
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(0,0,0,.65)';
    const y = f.y - t * 56;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color || '#fff';
    ctx.fillText(f.text, f.x, y);
  }
  ctx.restore();
}

export function setBanner(state, text, ms = 1600) {
  state.banner = text;
  state.bannerUntil = performance.now() + ms;
}

export function drawBanner(ctx, state, now) {
  if (!state.banner || now > state.bannerUntil) return;
  const remain = (state.bannerUntil - now) / 1600;
  ctx.save();
  ctx.globalAlpha = Math.min(1, remain * 2);
  ctx.fillStyle = 'rgba(7,19,23,.82)';
  ctx.fillRect(0, 300, 1000, 74);
  ctx.fillStyle = PALETTE.goldBright;
  ctx.font = '900 42px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.banner, 500, 338);
  ctx.restore();
}
