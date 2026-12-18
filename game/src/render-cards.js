// Card faces, backs, element shapes, and original creature silhouettes drawn in canvas.
import { ELEMENTS, PALETTE } from './config.js';

export function elementShape(ctx, el, x, y, s) {
  const e = ELEMENTS[el];
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = e.color; ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (e.shape === 'triangle') { ctx.moveTo(0, -s); ctx.lineTo(s * .92, s * .82); ctx.lineTo(-s * .92, s * .82); }
  else if (e.shape === 'droplet') { ctx.moveTo(0, -s); ctx.bezierCurveTo(s, s * .15, s * .72, s, 0, s); ctx.bezierCurveTo(-s * .72, s, -s, s * .15, 0, -s); }
  else if (e.shape === 'leaf') { ctx.moveTo(0, -s); ctx.quadraticCurveTo(s * 1.05, -s * .15, 0, s); ctx.quadraticCurveTo(-s * 1.05, -s * .15, 0, -s); }
  else if (e.shape === 'bolt') { ctx.moveTo(s * .38, -s); ctx.lineTo(-s * .58, s * .28); ctx.lineTo(-s * .04, s * .28); ctx.lineTo(-s * .38, s); ctx.lineTo(s * .62, -s * .22); ctx.lineTo(s * .06, -s * .22); }
  else { ctx.moveTo(0, -s); ctx.lineTo(s * .82, 0); ctx.lineTo(0, s); ctx.lineTo(-s * .82, 0); }
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
export { roundRect };

/** Bold creature silhouette; art key picks ears/horns/fins/wings/shell. */
export function drawCreature(ctx, art, el, cx, cy, s) {
  const e = ELEMENTS[el];
  ctx.save(); ctx.translate(cx, cy);
  const body = ctx.createLinearGradient(0, -s, 0, s);
  body.addColorStop(0, e.light); body.addColorStop(0.55, e.color); body.addColorStop(1, e.dark);
  ctx.fillStyle = body; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2.5;
  const ellipse = (x, y, rx, ry, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); };
  const tri = (x1, y1, x2, y2, x3, y3) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); ctx.stroke(); };
  if (art === 'moth') {
    ellipse(-s * .55, -s * .1, s * .55, s * .34, -0.6); ellipse(s * .55, -s * .1, s * .55, s * .34, 0.6);
    ellipse(-s * .45, s * .38, s * .4, s * .26, 0.5); ellipse(s * .45, s * .38, s * .4, s * .26, -0.5);
    ellipse(0, 0, s * .2, s * .62);
  } else if (art === 'koi' || art === 'serpent') {
    ctx.beginPath();
    ctx.moveTo(-s * .95, s * .35);
    ctx.bezierCurveTo(-s * .3, -s * .75, s * .45, s * .55, s * .95, -s * .3);
    ctx.bezierCurveTo(s * .5, s * .05, -s * .25, -s * .1, -s * .7, s * .62);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    tri(s * .8, -s * .28, s * 1.12, -s * .62, s * 1.05, -s * .05);
    tri(-s * .85, s * .4, -s * 1.15, s * .15, -s * 1.1, s * .72);
  } else if (art === 'hawk') {
    tri(-s * .15, 0, -s * 1.15, -s * .72, -s * .95, s * .18);
    tri(s * .15, 0, s * 1.15, -s * .72, s * .95, s * .18);
    ellipse(0, s * .08, s * .34, s * .58);
    tri(-s * .16, s * .55, s * .16, s * .55, 0, s * .98);
  } else if (art === 'tortoise') {
    ctx.beginPath(); ctx.arc(0, s * .3, s * .82, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ellipse(s * .85, s * .18, s * .24, s * .2);
    ctx.strokeStyle = 'rgba(0,0,0,.4)';
    for (const dx of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.arc(dx * s, s * .28, s * .3, Math.PI, 0); ctx.stroke(); }
  } else if (art === 'golem') {
    roundRect(ctx, -s * .52, -s * .25, s * 1.04, s * .95, s * .18); ctx.fill(); ctx.stroke();
    roundRect(ctx, -s * .3, -s * .78, s * .6, s * .55, s * .14); ctx.fill(); ctx.stroke();
    ellipse(-s * .78, s * .25, s * .26, s * .48); ellipse(s * .78, s * .25, s * .26, s * .48);
    elementShape(ctx, el, 0, s * .22, s * .3);
  } else if (art === 'wisp') {
    ctx.beginPath();
    ctx.moveTo(0, -s * .95);
    ctx.bezierCurveTo(s * .72, -s * .25, s * .6, s * .45, s * .28, s * .95);
    ctx.lineTo(0, s * .55); ctx.lineTo(-s * .28, s * .95);
    ctx.bezierCurveTo(-s * .6, s * .45, -s * .72, -s * .25, 0, -s * .95);
    ctx.fill(); ctx.stroke();
  } else { // fox, stag, bear, ram: quadruped with signature headgear
    ellipse(0, s * .28, s * .78, s * .46);
    ellipse(s * .62, -s * .28, s * .36, s * .34);
    tri(s * .86, -s * .34, s * 1.18, -s * .1, s * .8, s * .02); // snout
    if (art === 'fox') { tri(s * .38, -s * .5, s * .44, -s * 1.02, s * .66, -s * .56); tri(s * .66, -s * .56, s * .84, -s * 1.0, s * .9, -s * .48); tri(-s * .72, s * .1, -s * 1.18, -s * .3, -s * .95, s * .45); }
    if (art === 'stag') {
      ctx.strokeStyle = e.dark; ctx.lineWidth = 4;
      for (const dir of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(s * .62 + dir * s * .14, -s * .56);
        ctx.quadraticCurveTo(s * .62 + dir * s * .4, -s * .95, s * .62 + dir * s * .3, -s * 1.12);
        ctx.moveTo(s * .62 + dir * s * .3, -s * .82); ctx.lineTo(s * .62 + dir * s * .58, -s * .98);
        ctx.stroke();
      }
      ctx.fillStyle = body; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2.5;
    }
    if (art === 'bear') { ellipse(s * .4, -s * .56, s * .16, s * .16); ellipse(s * .84, -s * .56, s * .16, s * .16); }
    if (art === 'ram') {
      ctx.strokeStyle = e.dark; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(s * .38, -s * .42, s * .24, 0, Math.PI * 1.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * .88, -s * .42, s * .24, Math.PI * 1.4, Math.PI * 3); ctx.stroke();
      ctx.fillStyle = body; ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.lineWidth = 2.5;
    }
    for (const dx of [-0.52, -0.2, 0.3, 0.58]) roundRect(ctx, dx * s - s * .09, s * .58, s * .18, s * .4, s * .07), ctx.fill(), ctx.stroke();
  }
  // eye
  ctx.fillStyle = '#10151a';
  const eyeX = (art === 'koi' || art === 'serpent') ? s * .68 : (art === 'moth' || art === 'hawk' || art === 'wisp' || art === 'golem') ? -s * .13 : s * .68;
  const eyeY = (art === 'moth' || art === 'wisp') ? -s * .42 : (art === 'golem') ? -s * .52 : -s * .34;
  ctx.beginPath(); ctx.arc(eyeX, eyeY, Math.max(2.5, s * .07), 0, Math.PI * 2); ctx.fill();
  if (art === 'moth' || art === 'hawk' || art === 'wisp' || art === 'golem') {
    ctx.beginPath(); ctx.arc(s * .13, eyeY, Math.max(2.5, s * .07), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function statBadge(ctx, x, y, r, fill, glyph, value, fontPx) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.stroke();
  ctx.fillStyle = '#14100c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${fontPx}px Georgia, serif`;
  ctx.fillText(glyph ? `${glyph}${value}` : `${value}`, x, y + 1);
  ctx.restore();
}

/** Full card face centred at (cx,cy). opts: playable, selected, dim, mini (board), atk/hp overrides. */
export function drawCardFace(ctx, card, cx, cy, w, h, opts = {}) {
  const e = ELEMENTS[card.element];
  ctx.save(); ctx.translate(cx, cy);
  if (opts.rot) ctx.rotate(opts.rot);
  const x = -w / 2, y = -h / 2;
  ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = opts.selected ? 26 : 12; ctx.shadowOffsetY = 6;
  roundRect(ctx, x, y, w, h, 12);
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, e.dark); grad.addColorStop(0.45, '#1a2e33'); grad.addColorStop(1, '#0c1d21');
  ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = opts.selected ? 5 : 3;
  ctx.strokeStyle = opts.selected ? PALETTE.goldBright : opts.playable ? e.color : 'rgba(228,180,90,.55)';
  ctx.stroke();
  // art window
  const artH = h * 0.46;
  roundRect(ctx, x + 7, y + h * 0.16, w - 14, artH, 8);
  const sky = ctx.createLinearGradient(0, y, 0, y + h * 0.62);
  sky.addColorStop(0, e.dark); sky.addColorStop(1, e.color);
  ctx.fillStyle = sky; ctx.fill();
  ctx.save(); roundRect(ctx, x + 7, y + h * 0.16, w - 14, artH, 8); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.20)';
  ctx.beginPath(); ctx.arc(w * 0.28, y + h * 0.3, w * 0.16, 0, Math.PI * 2); ctx.fill();
  drawCreature(ctx, card.art, card.element, 0, y + h * 0.16 + artH / 2 + 4, Math.min(w, h) * 0.3);
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1.5;
  roundRect(ctx, x + 7, y + h * 0.16, w - 14, artH, 8); ctx.stroke();
  // name
  ctx.fillStyle = PALETTE.parchment; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${Math.round(w * 0.125)}px Georgia, serif`;
  ctx.fillText(card.name, w * 0.06, y + h * 0.085, w - 52);
  // cost gem + element shape
  statBadge(ctx, x + w * 0.14, y + h * 0.085, w * 0.115, PALETTE.gold, '', card.cost, Math.round(w * 0.16));
  elementShape(ctx, card.element, x + w * 0.87, y + h * 0.085, w * 0.09);
  // ability text
  if (!opts.mini) {
    ctx.fillStyle = 'rgba(244,231,200,.92)';
    ctx.font = `700 ${Math.round(w * 0.105)}px Georgia, serif`;
    ctx.fillText(card.text, 0, y + h * 0.72, w - 16);
    ctx.fillStyle = e.light;
    ctx.font = `700 ${Math.round(w * 0.09)}px Georgia, serif`;
    ctx.fillText(`${e.name.toUpperCase()} · ${card.abilities.join(' + ').toUpperCase()}`, 0, y + h * 0.805, w - 14);
  } else {
    ctx.fillStyle = 'rgba(244,231,200,.95)';
    ctx.font = `800 ${Math.round(w * 0.13)}px Georgia, serif`;
    ctx.fillText(card.abilities[0].toUpperCase(), 0, y + h * 0.72, w - 12);
  }
  // attack / health
  const atk = opts.atk ?? card.attack, hp = opts.hp ?? card.health;
  statBadge(ctx, x + w * 0.17, y + h * 0.915, w * 0.145, PALETTE.sword, '', atk, Math.round(w * 0.17));
  const hurt = opts.hp !== undefined && opts.maxHp && hp < opts.maxHp;
  statBadge(ctx, x + w * 0.83, y + h * 0.915, w * 0.145, hurt ? PALETTE.health : PALETTE.shield, '♥', hp, Math.round(w * 0.15));
  if (opts.dim) { roundRect(ctx, x, y, w, h, 12); ctx.fillStyle = 'rgba(4,10,12,.45)'; ctx.fill(); }
  if (opts.chain) {
    ctx.fillStyle = PALETTE.goldBright; ctx.font = `900 ${Math.round(w * 0.11)}px Georgia, serif`;
    ctx.fillText('CHAIN +1/+1', 0, y + h * 0.645);
  }
  ctx.restore();
}

export function drawCardBack(ctx, cx, cy, w, h, rot = 0) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  const x = -w / 2, y = -h / 2;
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
  roundRect(ctx, x, y, w, h, 10);
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, '#3a1d4d'); grad.addColorStop(1, '#170d26');
  ctx.fillStyle = grad; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = 3; ctx.strokeStyle = PALETTE.gold; ctx.stroke();
  roundRect(ctx, x + 7, y + 7, w - 14, h - 14, 8);
  ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(228,180,90,.6)'; ctx.stroke();
  elementShape(ctx, 'fire', 0, 0, w * 0.2);
  ctx.fillStyle = PALETTE.goldBright; ctx.textAlign = 'center';
  ctx.font = `900 ${Math.round(w * 0.14)}px Georgia, serif`;
  ctx.fillText('EMBERFALL', 0, h * 0.3);
  ctx.restore();
}
