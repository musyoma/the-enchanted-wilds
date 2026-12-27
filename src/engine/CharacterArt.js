// CharacterArt: Upgraded Ogu-style hand-drawn chibi sprites (1:2.5), natural eye-blinking,
// squash-and-stretch locomotion, cel-shaded clothing highlights, Pip carrying the glowing Pendant,
// starry Sylvain with orbiting shadow shards, and narrator storybook emblem.
// Uniform skin palette across ALL 5 sisters: #FCE0C5, shadow #F3C6A5, blush #F7B2AD, outline #3E2C27.

import { CHARACTER_MAP, SKIN_PALETTE } from '../data/characters.js';
import { OUTFIT_PALETTES } from '../data/customization.js';

const portraitCache = new Map();
const stickerCache = new Map();
const INK = SKIN_PALETTE.outline;
let globalAccessory = null;
let globalOutfitColors = {};

export function setGlobalAccessory(accId) {
  globalAccessory = accId || null;
  portraitCache.clear();
}

export function setGlobalOutfitColors(map) {
  globalOutfitColors = map && typeof map === 'object' ? { ...map } : {};
  portraitCache.clear();
}

function getEffectiveMeta(charId, outfitOverride = undefined) {
  const base = CHARACTER_MAP[charId];
  if (!base) return null;
  const palId = outfitOverride !== undefined ? outfitOverride : globalOutfitColors[charId];
  if (!palId || palId === 'default') return base;
  const pal = (OUTFIT_PALETTES[charId] || []).find((p) => p.id === palId);
  return pal?.overrides ? { ...base, ...pal.overrides } : base;
}

function drawAccessoryBehind(ctx, accessory, dir, animTime, headY) {
  if (accessory !== 'mini_fairy_wings') return;
  const flap = Math.sin(animTime * 8) * 0.16;
  ctx.save();
  ctx.translate(0, -19);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.scale(side, 1);
    ctx.rotate(flap);
    ctx.fillStyle = 'rgba(249, 198, 224, 0.85)';
    ctx.beginPath();
    ctx.ellipse(15, -5, 11, 7, -0.35, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(180, 240, 255, 0.82)';
    ctx.beginPath();
    ctx.ellipse(12, 4, 8, 5, 0.25, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}

function drawAccessoryFront(ctx, accessory, charId, dir, animTime, headY, headR) {
  if (!accessory || accessory === 'mini_fairy_wings') return;
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (accessory === 'flower_pin') {
    const fx = dir === 'left' ? -6 : dir === 'right' ? 6 : -10.5;
    const fy = headY - 9.5;
    ctx.fillStyle = '#F28482';
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(fx + Math.cos(a) * 3.1, fy + Math.sin(a) * 3.1, 2.3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (accessory === 'crystal_shell') {
    const sx = dir === 'left' ? -6 : dir === 'right' ? 6 : -10.5;
    const sy = headY - 9;
    ctx.fillStyle = '#72EFDD';
    ctx.beginPath();
    ctx.arc(sx, sy + 1, 5.2, Math.PI, 0);
    ctx.lineTo(sx, sy + 4.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.arc(sx - 1.5, sy - 0.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (accessory === 'gold_sand_ribbon') {
    const ry = headY - headR - 1.5;
    ctx.fillStyle = '#E8A85A';
    ctx.beginPath();
    ctx.ellipse(-6.2, ry, 5.2, 3.2, -0.25, 0, Math.PI * 2);
    ctx.ellipse(6.2, ry, 5.2, 3.2, 0.25, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(0, ry, 2.6, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (accessory === 'mini_cave_lantern') {
    const lx = dir === 'right' ? -18.5 : -18;
    const ly = headY + 4 + Math.sin(animTime * 3) * 2.2;
    const g = ctx.createRadialGradient(lx, ly, 1, lx, ly, 12);
    g.addColorStop(0, 'rgba(76, 224, 210, 0.85)');
    g.addColorStop(1, 'rgba(76, 224, 210, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(lx, ly, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4CE0D2';
    ctx.beginPath(); ctx.roundRect(lx - 4, ly - 4.5, 8, 9, 2.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#C8A2FF';
    ctx.fillRect(lx - 4.5, ly - 6, 9, 2.5);
    ctx.strokeRect(lx - 4.5, ly - 6, 9, 2.5);
  } else if (accessory === 'golden_star_light') {
    const sy = headY - headR - 6.5 + Math.sin(animTime * 3.2) * 1.5;
    const g = ctx.createRadialGradient(0, sy, 1, 0, sy, 12);
    g.addColorStop(0, 'rgba(255, 240, 150, 0.9)');
    g.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, sy, 12, 0, Math.PI * 2); ctx.fill();
    drawStar(ctx, 0, sy, 5, 6.2, 2.9, '#FFE066', INK, 1.5);
  } else if (accessory === 'guardians_crown') {
    const cy = headY - headR + 0.5;
    ctx.fillStyle = '#F4C95D';
    ctx.beginPath();
    ctx.moveTo(-9, cy + 3);
    ctx.lineTo(-10.5, cy - 6);
    ctx.lineTo(-4.5, cy - 1.5);
    ctx.lineTo(0, cy - 9.5);
    ctx.lineTo(4.5, cy - 1.5);
    ctx.lineTo(10.5, cy - 6);
    ctx.lineTo(9, cy + 3);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ['#6D597A', '#2A9D8F', '#F28482', '#52B788', '#FFB5A7'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(-6 + i * 3, cy + 0.2, 1.35, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR, fill, stroke = INK, lw = 2) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke && lw > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawEyesAndMouth(ctx, dir, expression, yOffset, chubby = false, blink = false) {
  const isSide = dir === 'left' || dir === 'right';
  const shiftX = dir === 'left' ? -3.5 : dir === 'right' ? 3.5 : 0;

  // Rosy cheeks
  ctx.fillStyle = SKIN_PALETTE.blush;
  ctx.globalAlpha = chubby ? 0.78 : 0.6;
  if (isSide) {
    ctx.beginPath();
    ctx.ellipse(shiftX + (dir === 'right' ? 4 : -4), yOffset + 4.5, chubby ? 4.9 : 3.9, chubby ? 3.1 : 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(-7.4, yOffset + 4.3, chubby ? 4.8 : 3.8, chubby ? 3.0 : 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(7.4, yOffset + 4.3, chubby ? 4.8 : 3.8, chubby ? 3.0 : 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Eyes (with natural soft blink!)
  const eyeCoords = isSide ? [shiftX + (dir === 'right' ? 4.5 : -4.5)] : [-5.6, 5.6];
  eyeCoords.forEach((ex) => {
    const ey = yOffset;
    if (blink) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(ex, ey + 0.5, 2.8, 0.2, Math.PI - 0.2);
      ctx.stroke();
      return;
    }

    if (expression === 'senang') {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 2.8, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 0.9, ey - 1.2, 1.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + 0.8, ey + 1.0, 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'kaget') {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 3.5, 4.0, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(ex, ey, 1.7, 0, Math.PI * 2);
      ctx.fill();
    } else if (expression === 'tegas') {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(ex, ey + 0.5, 2.7, 2.9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex - 0.7, ey - 0.5, 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const slope = ex < 0 ? 1.5 : -1.5;
      ctx.moveTo(ex - 3.3, ey - 4.2 - slope * 0.5);
      ctx.lineTo(ex + 3.3, ey - 4.2 + slope * 0.5);
      ctx.stroke();
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 2.6, 3.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + 0.7, ey - 1.1, 1.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - 2.6, ey - 5.2);
      ctx.quadraticCurveTo(ex, ey - 6.8, ex + 2.6, ey - 5.0);
      ctx.stroke();
    }
  });

  // Mouth
  const mx = isSide ? shiftX + (dir === 'right' ? 4 : -4) : 0;
  const my = yOffset + 6.4;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.7;
  ctx.lineCap = 'round';
  if (expression === 'kaget') {
    ctx.fillStyle = '#D96B6B';
    ctx.beginPath();
    ctx.ellipse(mx, my + 0.8, 2.3, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'penasaran') {
    ctx.beginPath();
    ctx.arc(mx, my + 0.8, 1.8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (expression === 'tegas') {
    ctx.beginPath();
    ctx.moveTo(mx - 2.8, my + 0.6);
    ctx.quadraticCurveTo(mx, my - 0.8, mx + 2.8, my + 0.6);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(mx, my - 0.8, 3.1, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
}

export function drawCharacter(ctx, charId, x, y, options = {}) {
  const meta = getEffectiveMeta(charId, options.outfitPalette);
  if (!meta) return;

  const {
    dir = 'down',
    state = 'idle',
    animTime = 0,
    powerGlow = false,
    hasGear = true,
    expression = null,
    blink = false,
    squash = 1,
    accessory = undefined
  } = options;
  const activeAccessory = accessory !== undefined ? accessory : globalAccessory;

  const s = meta.scale * 1.18;
  const isMoving = state === 'walk';
  const isBounce = state === 'bounce';
  const isPower = state === 'power' || powerGlow;

  let bobY = Math.sin(animTime * 1.2) * 1.9;
  let tilt = 0;
  let sx = 1;
  let sy = 1;

  if (charId === 'kana') {
    bobY = -10 + Math.sin(animTime * 1.65) * 4.8;
    tilt = Math.sin(animTime * 1.15) * 0.06;
  } else if (isMoving) {
    if (meta.motion === 'bounce') {
      const wave = Math.abs(Math.sin(animTime * 1.55));
      bobY = -wave * 7.8;
      tilt = Math.sin(animTime * 1.55) * 0.08;
      sy = 0.94 + wave * 0.1;
      sx = 1.04 - wave * 0.06;
    } else if (meta.motion === 'waddle') {
      bobY = -Math.abs(Math.sin(animTime * 1.35)) * 4.0;
      tilt = Math.sin(animTime * 1.35) * 0.14;
      sy = 0.97 + Math.abs(Math.sin(animTime * 1.35)) * 0.05;
    } else {
      bobY = -Math.abs(Math.sin(animTime * 1.35)) * 4.4;
      tilt = Math.sin(animTime * 1.35) * 0.04;
      sy = 0.97 + Math.abs(Math.sin(animTime * 1.35)) * 0.045;
    }
  }
  if (isBounce) {
    bobY = -12 - Math.abs(Math.sin(animTime * 5)) * 10;
    tilt = Math.sin(animTime * 6) * 0.25;
  }
  if (squash !== 1) {
    sy *= squash;
    sx *= 1 / Math.sqrt(Math.max(0.75, squash));
  }

  ctx.save();
  ctx.translate(x, y);

  // Soft warm ground shadow
  ctx.fillStyle = 'rgba(46, 36, 30, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 2, (charId === 'kana' ? 14 : 19) * s, 6.8 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Power aura underneath
  if (isPower) {
    const grad = ctx.createRadialGradient(0, -16 * s, 4, 0, -16 * s, 40 * s);
    grad.addColorStop(0, meta.aura + 'BB');
    grad.addColorStop(1, meta.aura + '00');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, -16 * s, 40 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orbiting fireflies behind Kana
  if (charId === 'kana') {
    for (let i = 0; i < 4; i++) {
      const ang = animTime * 1.15 + i * (Math.PI / 2);
      const fx = Math.cos(ang) * 23 * s;
      const fy = -26 * s + bobY * 0.6 + Math.sin(ang * 2) * 9 * s;
      if (Math.sin(ang) < 0) drawFireflyDot(ctx, fx, fy, 3.2);
    }
  }

  ctx.translate(0, bobY);
  ctx.rotate(tilt);
  ctx.scale(s * sx, s * sy);

  const lineW = 2.5 / s * (s > 0.85 ? 1 : 0.92);
  ctx.strokeStyle = INK;
  ctx.lineWidth = Math.max(2.1, Math.min(3.4, lineW));
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const legSwing = isMoving && charId !== 'kana' ? Math.sin(animTime * 1.6) * 4.5 : 0;

  drawAccessoryBehind(ctx, activeAccessory, dir, animTime, -36);

  // === LEGS / FEET ===
  if (charId === 'kana') {
    ctx.fillStyle = meta.romper;
    ctx.beginPath();
    ctx.ellipse(-5.5, -3.5, 4.5, 3.5, 0.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(5.5, -3.5, 4.5, 3.5, -0.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = '#5C4033';
    ctx.beginPath();
    ctx.ellipse(-6, -3 + legSwing * 0.5, 5, 3.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(6, -3 - legSwing * 0.5, 5, 3.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  // === BODY (cel-shaded highlights & shadows) ===
  if (charId === 'aisy') {
    ctx.fillStyle = meta.tunic;
    ctx.beginPath();
    ctx.moveTo(-11, -24); ctx.lineTo(11, -24); ctx.lineTo(14.5, -5); ctx.lineTo(-14.5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = meta.tunicShadow;
    ctx.beginPath();
    ctx.moveTo(4, -24); ctx.lineTo(11, -24); ctx.lineTo(14.5, -5); ctx.lineTo(6, -5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-11, -24); ctx.lineTo(11, -24); ctx.lineTo(14.5, -5); ctx.lineTo(-14.5, -5);
    ctx.closePath();
    ctx.stroke();

    const capeWave = isMoving ? Math.sin(animTime * 2) * 2.5 : 0;
    ctx.fillStyle = meta.cape;
    ctx.beginPath();
    ctx.moveTo(-12.5, -24.5);
    ctx.quadraticCurveTo(0, -14, 12.5, -24.5);
    ctx.lineTo(16.5 + capeWave, -10.5);
    ctx.quadraticCurveTo(0, -7, -16.5 + capeWave, -10.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = meta.hijabTrim;
    ctx.beginPath();
    ctx.arc(0, -21, 2.6, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Brown leather crossbody satchel strap & pouch
    if (dir !== 'up') {
      ctx.strokeStyle = '#8D5A36';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-9, -20);
      ctx.lineTo(10, -7);
      ctx.stroke();
      ctx.fillStyle = '#9C6644';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      drawRoundedRect(ctx, 7, -11, 7.5, 6.5, 2);
      ctx.fill(); ctx.stroke();
      ctx.lineWidth = 2.5;
    }
  } else if (charId === 'salma') {
    // Sand-colored culotte trousers peeking below tunic
    ctx.fillStyle = '#E2C9A0';
    ctx.beginPath();
    ctx.roundRect(-11, -9, 9.5, 7, 2);
    ctx.roundRect(1.5, -9, 9.5, 7, 2);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = meta.tunic;
    ctx.beginPath();
    ctx.moveTo(-11.5, -24); ctx.lineTo(11.5, -24); ctx.lineTo(14.5, -7); ctx.lineTo(-14.5, -7);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = meta.vest;
    drawRoundedRect(ctx, -11.5, -24, 23, 14, 4);
    ctx.fill(); ctx.stroke();
    if (dir !== 'up') {
      ctx.fillStyle = meta.tunic;
      ctx.beginPath();
      ctx.moveTo(-3.5, -24); ctx.lineTo(3.5, -24); ctx.lineTo(2, -10); ctx.lineTo(-2, -10);
      ctx.closePath();
      ctx.fill();
    }
  } else if (charId === 'mikayla') {
    ctx.fillStyle = meta.dress;
    ctx.beginPath();
    ctx.moveTo(-10, -24); ctx.lineTo(10, -24); ctx.lineTo(16, -5); ctx.lineTo(-16, -5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = meta.dressShadow;
    ctx.beginPath();
    ctx.moveTo(4, -24); ctx.lineTo(10, -24); ctx.lineTo(16, -5); ctx.lineTo(8, -5);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-10, -24); ctx.lineTo(10, -24); ctx.lineTo(16, -5); ctx.lineTo(-16, -5);
    ctx.closePath();
    ctx.stroke();
    if (dir !== 'up') {
      // Cream rounded Peter-Pan collar
      ctx.fillStyle = '#FFF5E4';
      ctx.beginPath();
      ctx.ellipse(-4.8, -22.5, 4.8, 2.8, 0.25, 0, Math.PI * 2);
      ctx.ellipse(4.8, -22.5, 4.8, 2.8, -0.25, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = meta.apron;
      ctx.beginPath();
      ctx.moveTo(-7, -20); ctx.lineTo(7, -20); ctx.lineTo(10.5, -6); ctx.lineTo(-10.5, -6);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
  } else if (charId === 'fatima') {
    // Pastel yellow long sleeves
    ctx.fillStyle = meta.shirt;
    ctx.beginPath();
    ctx.roundRect(-15.5, -22, 6, 12, 3);
    ctx.roundRect(9.5, -22, 6, 12, 3);
    ctx.fill(); ctx.stroke();
    drawRoundedRect(ctx, -11, -24, 22, 14, 6);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = meta.overall;
    drawRoundedRect(ctx, -10.5, -18, 21, 14, 5);
    ctx.fill(); ctx.stroke();
    if (dir !== 'up') {
      ctx.fillStyle = meta.overall;
      ctx.fillRect(-7.5, -24, 3.6, 8);
      ctx.fillRect(3.9, -24, 3.6, 8);
      ctx.fillStyle = meta.tie;
      ctx.beginPath();
      ctx.arc(-5.7, -16.8, 1.8, 0, Math.PI * 2);
      ctx.arc(5.7, -16.8, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (charId === 'kana') {
    const capeSway = Math.sin(animTime * 1.8) * 2.5;
    ctx.fillStyle = meta.cape;
    ctx.beginPath();
    ctx.moveTo(-10, -22); ctx.lineTo(10, -22); ctx.lineTo(14.5 + capeSway, -6.5);
    ctx.quadraticCurveTo(0, -3, -14.5 + capeSway, -6.5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = meta.romper;
    ctx.beginPath();
    ctx.ellipse(0, -13, 11.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    if (dir !== 'up') {
      drawStar(ctx, 0, -14, 5, hasGear ? 5.4 : 4.2, hasGear ? 2.5 : 2, '#FFE066', INK, 1.5);
    }
  }

  // === HEAD ===
  const headY = -36;
  const headR = charId === 'kana' ? 16.5 : 15.8;

  if (charId === 'mikayla') {
    ctx.fillStyle = meta.hair;
    ctx.beginPath();
    ctx.arc(0, headY + 3, headR + 3.2, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  } else if (charId === 'fatima') {
    const sway = isMoving ? Math.sin(animTime * 2) * 0.2 : 0;
    ctx.fillStyle = meta.hair;
    ctx.beginPath();
    ctx.ellipse(-16, headY + 1, 5.5, 8.5, 0.35 + sway, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(16, headY + 1, 5.5, 8.5, -0.35 - sway, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = meta.tie;
    ctx.beginPath();
    ctx.arc(-13, headY - 4, 3.4, 0, Math.PI * 2);
    ctx.arc(13, headY - 4, 3.4, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  if (charId === 'aisy' || charId === 'salma') {
    ctx.fillStyle = meta.hijab;
    ctx.beginPath();
    ctx.ellipse(0, headY + 0.5, headR + 3.2, headR + 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Soft highlight crescent on hijab crown
    ctx.fillStyle = meta.hijabHighlight;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(-5, headY - 10, 8, 4.5, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.ellipse(0, headY + 0.5, headR + 3.2, headR + 2.8, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = meta.hijab;
    ctx.beginPath();
    ctx.ellipse(0, headY + 12.5, headR + 1.2, 7.2, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    if (charId === 'salma') {
      ctx.strokeStyle = meta.hijabTrim;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, headY + 1.5, headR - 1.5, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
    }
  }

  // Face skin circle (UNIFORM warm skin #FCE0C5 with soft shadow #F3C6A5)
  if (dir !== 'up') {
    ctx.fillStyle = SKIN_PALETTE.base;
    ctx.beginPath();
    ctx.ellipse(0, headY + 1.8, headR - (charId === 'aisy' || charId === 'salma' ? 3.2 : 1.0), headR - (charId === 'kana' ? 1.8 : 2.8), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = SKIN_PALETTE.shadow;
    ctx.beginPath();
    ctx.ellipse(0, headY + 10.5, (headR - 5.5), 4.2, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(0, headY + 1.8, headR - (charId === 'aisy' || charId === 'salma' ? 3.2 : 1.0), headR - (charId === 'kana' ? 1.8 : 2.8), 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = meta.hijab || meta.hair;
    ctx.beginPath();
    ctx.arc(0, headY, headR + 1.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }

  if (charId === 'aisy' && dir !== 'up') {
    drawStar(ctx, 10.5, headY - 9, 5, 4.9, 2.3, meta.hijabTrim, INK, 1.5);
  } else if (charId === 'mikayla') {
    ctx.fillStyle = meta.hair;
    if (dir !== 'up') {
      ctx.beginPath();
      ctx.arc(0, headY - 3, headR + 0.2, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(6, headY - 4, 0, headY - 8);
      ctx.quadraticCurveTo(-7, headY - 4, -headR, headY - 3);
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = meta.flower;
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(10.5 + Math.cos(a) * 3.4, headY - 9.5 + Math.sin(a) * 3.4, 2.7, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#E09F3E';
    ctx.beginPath();
    ctx.arc(10.5, headY - 9.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  } else if (charId === 'fatima' && dir !== 'up') {
    ctx.fillStyle = meta.hair;
    ctx.beginPath();
    ctx.arc(0, headY - 1.5, headR - 0.5, Math.PI * 1.0, Math.PI * 2.0);
    ctx.lineTo(headR - 0.5, headY - 3);
    ctx.lineTo(-headR + 0.5, headY - 3);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (charId === 'kana') {
    ctx.fillStyle = meta.hair;
    [[-9, -11], [-3, -14], [4, -14], [10, -10]].forEach(([px, py]) => {
      ctx.beginPath();
      ctx.arc(px, headY + py, 6.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    });
  }

  if (dir !== 'up') {
    const expr = expression || (isBounce ? 'kaget' : isPower ? 'tegas' : 'senang');
    drawEyesAndMouth(ctx, dir, expr, headY + 2.8, charId === 'kana', blink);
  }

  drawAccessoryFront(ctx, activeAccessory, charId, dir, animTime, headY, headR);

  // === HELD MAGICAL ITEMS ===
  if (hasGear || isPower) {
    const itemSide = dir === 'left' ? -1 : 1;
    if (charId === 'aisy') {
      ctx.fillStyle = '#F4C95D';
      ctx.beginPath();
      ctx.arc(16 * itemSide, -15, 5.4, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF8EB';
      ctx.beginPath();
      ctx.arc(16 * itemSide, -15, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#E63946';
      ctx.beginPath();
      ctx.moveTo(16 * itemSide, -18.2); ctx.lineTo(17.6 * itemSide, -15);
      ctx.lineTo(16 * itemSide, -11.8); ctx.lineTo(14.4 * itemSide, -15);
      ctx.closePath(); ctx.fill();
    } else if (charId === 'salma') {
      ctx.strokeStyle = '#6B4423';
      ctx.lineWidth = 3.6;
      ctx.beginPath();
      ctx.moveTo(16 * itemSide, -2); ctx.lineTo(18 * itemSide, -34);
      ctx.stroke();
      ctx.fillStyle = '#5BC0EB';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(18 * itemSide, -43); ctx.lineTo(23 * itemSide, -34);
      ctx.lineTo(18 * itemSide, -27); ctx.lineTo(13 * itemSide, -34);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (charId === 'mikayla') {
      ctx.fillStyle = '#FFADAD';
      ctx.beginPath();
      ctx.arc(16 * itemSide, -17, 5.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath();
      ctx.arc(16 * itemSide, -17, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (charId === 'fatima') {
      ctx.fillStyle = '#FFE66D';
      ctx.beginPath();
      ctx.arc(15 * itemSide, -15, 4.7, Math.PI, 0);
      ctx.lineTo(19.5 * itemSide, -11); ctx.lineTo(10.5 * itemSide, -11);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  ctx.restore();

  // Orbiting fireflies in front of Kana
  if (charId === 'kana') {
    ctx.save();
    ctx.translate(x, y);
    for (let i = 0; i < 4; i++) {
      const ang = animTime * 1.15 + i * (Math.PI / 2);
      const fx = Math.cos(ang) * 23 * s;
      const fy = -26 * s + bobY * 0.6 + Math.sin(ang * 2) * 9 * s;
      if (Math.sin(ang) >= 0) drawFireflyDot(ctx, fx, fy, 3.8);
    }
    ctx.restore();
  }

  if (isBounce) {
    ctx.save();
    ctx.translate(x, y - 64 * s);
    for (let i = 0; i < 3; i++) {
      const a = animTime * 4 + (i * Math.PI * 2) / 3;
      drawStar(ctx, Math.cos(a) * 16, Math.sin(a) * 5, 4, 5, 2.2, '#FFE066', INK, 1.5);
    }
    ctx.restore();
  }
}

function drawFireflyDot(ctx, x, y, r) {
  const g = ctx.createRadialGradient(x, y, 0.5, x, y, r * 3.4);
  g.addColorStop(0, 'rgba(255, 249, 178, 0.96)');
  g.addColorStop(0.5, 'rgba(255, 224, 102, 0.45)');
  g.addColorStop(1, 'rgba(255, 224, 102, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFDF0';
  ctx.beginPath();
  ctx.arc(x, y, r * 0.65, 0, Math.PI * 2);
  ctx.fill();
}

export function drawNPC(ctx, type, x, y, animTime = 0, state = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (type === 'pip') {
    const hop = state.hopping ? -Math.abs(Math.sin(animTime * 8)) * 14 : -Math.abs(Math.sin(animTime * 2.5)) * 4;
    ctx.fillStyle = 'rgba(46,36,30,0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.translate(0, hop);
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(-6, -34, 4.5, 11, -0.18, 0, Math.PI * 2);
    ctx.ellipse(6, -34, 4.5, 11, 0.18, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F7B2AD';
    ctx.beginPath();
    ctx.ellipse(-6, -34, 2, 6.5, -0.18, 0, Math.PI * 2);
    ctx.ellipse(6, -34, 2, 6.5, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.ellipse(0, -10, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -22, 10.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-4, -23, 1.8, 0, Math.PI * 2);
    ctx.arc(4, -23, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F28482';
    ctx.beginPath();
    ctx.arc(0, -19.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    // Little scarf
    ctx.fillStyle = '#F4C95D';
    drawRoundedRect(ctx, -9, -15, 18, 4.8, 2);
    ctx.fill(); ctx.stroke();

    // Glowing Pendant of Light carried by Pip in Zone 1!
    if (state.holdingPendant) {
      drawFireflyDot(ctx, 0, -9, 3.6);
      drawStar(ctx, 0, -9, 5, 6.2, 2.8, '#FFE066', INK, 1.5);
    }
  } else if (type === 'luma') {
    const floatY = -16 + Math.sin(animTime * 3.4) * 7;
    const g = ctx.createRadialGradient(0, floatY - 12, 4, 0, floatY - 12, 36);
    g.addColorStop(0, 'rgba(168, 240, 255, 0.85)');
    g.addColorStop(1, 'rgba(168, 240, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, floatY - 12, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(0, floatY);
    const flap = Math.sin(animTime * 11) * 0.28;
    ctx.fillStyle = 'rgba(202, 240, 248, 0.88)';
    ctx.save(); ctx.rotate(-0.35 + flap);
    ctx.beginPath(); ctx.ellipse(-13, -15, 13, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.save(); ctx.rotate(0.35 - flap);
    ctx.beginPath(); ctx.ellipse(13, -15, 13, 6.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#90E0EF';
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(10, -2); ctx.lineTo(-10, -2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = SKIN_PALETTE.base;
    ctx.beginPath(); ctx.arc(0, -24, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE66D';
    ctx.beginPath(); ctx.arc(0, -27, 9.5, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-3.2, -23.5, 1.5, 0, Math.PI * 2); ctx.arc(3.2, -23.5, 1.5, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'oki') {
    ctx.fillStyle = 'rgba(46,36,30,0.22)';
    ctx.beginPath(); ctx.ellipse(0, 5, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#9C6F4D';
    ctx.beginPath(); ctx.ellipse(0, -22, 20, 24, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F3E5C8';
    ctx.beginPath(); ctx.ellipse(0, -17, 13, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FAF3E0';
    ctx.beginPath(); ctx.moveTo(-14, -36); ctx.lineTo(-6, -33); ctx.lineTo(-10, -45); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, -36); ctx.lineTo(6, -33); ctx.lineTo(10, -45); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Cozy spectacles
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath(); ctx.arc(-7, -30, 6.4, 0, Math.PI * 2); ctx.arc(7, -30, 6.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, -30); ctx.lineTo(1, -30); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-7, -30, 2.5, 0, Math.PI * 2); ctx.arc(7, -30, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F4A261';
    ctx.beginPath(); ctx.moveTo(-3.5, -24); ctx.lineTo(3.5, -24); ctx.lineTo(0, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'squirrel') {
    const shiver = state.scared ? Math.sin(animTime * 28) * 2.5 : 0;
    const bounce = state.rescued ? -Math.abs(Math.sin(animTime * 4)) * 5 : 0;
    ctx.translate(shiver, bounce);
    ctx.fillStyle = '#D48C4F';
    ctx.beginPath(); ctx.ellipse(-10, -14, 9, 13, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#DDA15E';
    ctx.beginPath(); ctx.ellipse(2, -10, 9.5, 9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(4, -21, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-2, -28, 3.2, 0, Math.PI * 2); ctx.arc(9, -28, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(1.5, -22, 1.5, 0, Math.PI * 2); ctx.arc(7, -22, 1.5, 0, Math.PI * 2); ctx.fill();
    if (state.scared) {
      ctx.fillStyle = '#A8DADC';
      ctx.beginPath(); ctx.arc(-1, -17, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (type === 'boar') {
    const sleeping = Boolean(state.sleeping);
    const shaking = state.angry ? Math.sin(animTime * 18) * 2.5 : 0;
    ctx.translate(shaking, 0);
    ctx.fillStyle = 'rgba(46,36,30,0.28)';
    ctx.beginPath(); ctx.ellipse(0, 8, 52, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sleeping ? '#9C8272' : '#7C5D4A';
    ctx.beginPath(); ctx.ellipse(0, sleeping ? -18 : -28, 46, sleeping ? 26 : 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#533E2D'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-22, -52); ctx.lineTo(-32, -68);
    ctx.moveTo(0, -56); ctx.lineTo(6, -74);
    ctx.moveTo(22, -50); ctx.lineTo(34, -64);
    ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    if (sleeping) {
      [[-20, -42], [6, -46], [24, -36]].forEach(([fx, fy]) => {
        ctx.fillStyle = '#FFADAD'; ctx.beginPath(); ctx.arc(fx, fy, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
      });
    }
    if (state.vinesVisible) {
      ctx.strokeStyle = '#6A4C93'; ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-38, -14); ctx.quadraticCurveTo(0, -50, 38, -12);
      ctx.moveTo(-28, 0); ctx.quadraticCurveTo(4, -36, 30, 0);
      ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    }
    ctx.fillStyle = '#E0AFA0';
    ctx.beginPath(); ctx.ellipse(0, sleeping ? -10 : -16, 17, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-5, sleeping ? -10 : -16, 2.4, 0, Math.PI * 2); ctx.arc(5, sleeping ? -10 : -16, 2.4, 0, Math.PI * 2); ctx.fill();
    if (sleeping) {
      ctx.beginPath(); ctx.arc(-15, -24, 5, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.beginPath(); ctx.arc(15, -24, 5, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.font = 'bold 18px Fredoka, sans-serif'; ctx.fillStyle = '#FFF8EB';
      ctx.strokeText('Zzz', 30, -48 - (animTime * 12) % 16);
      ctx.fillText('Zzz', 30, -48 - (animTime * 12) % 16);
    } else {
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath(); ctx.arc(-16, -34, 6, 0, Math.PI * 2); ctx.arc(16, -34, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-16, -34, 2.5, 0, Math.PI * 2); ctx.arc(16, -34, 2.5, 0, Math.PI * 2); ctx.fill();
    }
  } else if (type === 'sylvain') {
    const freed = Boolean(state.freed);
    const glowR = freed ? 96 : 62;
    const g = ctx.createRadialGradient(0, -46, 8, 0, -46, glowR);
    g.addColorStop(0, freed ? 'rgba(255, 248, 180, 0.9)' : 'rgba(180, 150, 255, 0.45)');
    g.addColorStop(1, 'rgba(255, 245, 170, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -46, glowR, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = 'rgba(46,36,30,0.22)';
    ctx.beginPath(); ctx.ellipse(0, 8, 46, 14, 0, 0, Math.PI * 2); ctx.fill();

    ctx.strokeStyle = INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(-20, 4); ctx.moveTo(18, -22); ctx.lineTo(20, 4); ctx.stroke();
    ctx.strokeStyle = freed ? '#F1FAEE' : '#D8E2DC'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-18, -22); ctx.lineTo(-20, 4); ctx.moveTo(18, -22); ctx.lineTo(20, 4); ctx.stroke();

    ctx.fillStyle = freed ? '#F8FFF9' : '#E2ECE9';
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(0, -30, 35, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Starry luminous mane
    ctx.fillStyle = freed ? '#FFE66D' : '#B8C0FF';
    ctx.beginPath(); ctx.ellipse(0, -52, 16, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = freed ? '#F8FFF9' : '#E2ECE9';
    ctx.beginPath(); ctx.ellipse(0, -58, 13, 21, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -78, 18, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Luminous Antlers with glowing stars
    ctx.strokeStyle = freed ? '#FFE066' : '#A8DADC'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-10, -88); ctx.quadraticCurveTo(-36, -110, -44, -128);
    ctx.moveTo(-24, -104); ctx.lineTo(-18, -122);
    ctx.moveTo(10, -88); ctx.quadraticCurveTo(36, -110, 44, -128);
    ctx.moveTo(24, -104); ctx.lineTo(18, -122);
    ctx.stroke();
    if (freed) {
      drawFireflyDot(ctx, -44, -128, 4.2);
      drawFireflyDot(ctx, 44, -128, 4.2);
      drawFireflyDot(ctx, 0, -114 + Math.sin(animTime * 2.5) * 4, 3.6);
    }

    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-6.5, -77, 2.3, 0, Math.PI * 2); ctx.arc(6.5, -77, 2.3, 0, Math.PI * 2); ctx.fill();

    // Orbiting shadow crystal shards & cage if still trapped
    if (!freed) {
      ctx.fillStyle = 'rgba(114, 9, 183, 0.25)';
      ctx.strokeStyle = '#5A189A';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(0, -142); ctx.lineTo(64, -78); ctx.lineTo(48, 12); ctx.lineTo(-48, 12); ctx.lineTo(-64, -78);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = animTime * 1.4 + (i * Math.PI) / 2;
        const sx = Math.cos(a) * 68;
        const sy = -58 + Math.sin(a) * 20;
        ctx.fillStyle = '#9D4EDD';
        ctx.beginPath();
        ctx.moveTo(sx, sy - 10); ctx.lineTo(sx + 6, sy); ctx.lineTo(sx, sy + 10); ctx.lineTo(sx - 6, sy);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
      }
    }
  } else if (type === 'marina' || type === 'coralina') {
    const isQueen = type === 'coralina';
    const floatY = Math.sin(animTime * 2.5) * 4;
    ctx.fillStyle = 'rgba(20,48,66,0.22)';
    ctx.beginPath(); ctx.ellipse(0, 6, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, floatY);
    // Shimmering mermaid tail
    ctx.fillStyle = isQueen ? '#F28482' : '#48CAE4';
    ctx.beginPath();
    ctx.moveTo(-10, -14); ctx.quadraticCurveTo(-18, 4, -2, 8);
    ctx.quadraticCurveTo(18, 12, 16, -2); ctx.quadraticCurveTo(10, -10, 10, -14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Top shell blouse
    ctx.fillStyle = isQueen ? '#FFE066' : '#90E0EF';
    ctx.beginPath(); ctx.ellipse(0, -19, 10, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Flowing hair
    ctx.fillStyle = isQueen ? '#D96B6B' : '#2A9D8F';
    ctx.beginPath(); ctx.arc(0, -34, 13.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Warm uniform face skin
    ctx.fillStyle = SKIN_PALETTE.base;
    ctx.beginPath(); ctx.arc(0, -32, 10.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (isQueen) {
      drawStar(ctx, 0, -48, 5, 8, 3.8, '#FFE066', INK, 1.8);
    }
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-3.6, -32, 1.7, 0, Math.PI * 2); ctx.arc(3.6, -32, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SKIN_PALETTE.blush; ctx.globalAlpha = 0.65;
    ctx.beginPath(); ctx.arc(-6.2, -29, 2.3, 0, Math.PI * 2); ctx.arc(6.2, -29, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (type === 'lumi_fish') {
    const shiver = state.scared ? Math.sin(animTime * 24) * 2 : 0;
    const bob = Math.sin(animTime * 4) * 5;
    ctx.translate(shiver, -16 + bob);
    drawFireflyDot(ctx, 0, 0, 4);
    ctx.fillStyle = '#72EFDD';
    ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-20, -7); ctx.lineTo(-20, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#90E0EF';
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 8.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(5, -2, 1.8, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'tide_turtle') {
    const sleeping = Boolean(state.sleeping);
    const shake = state.angry ? Math.sin(animTime * 18) * 2.5 : 0;
    ctx.translate(shake, 0);
    ctx.fillStyle = 'rgba(20,48,66,0.28)';
    ctx.beginPath(); ctx.ellipse(0, 10, 56, 18, 0, 0, Math.PI * 2); ctx.fill();
    // Crystal flippers
    ctx.fillStyle = '#52B788';
    ctx.beginPath();
    ctx.ellipse(-42, -6, 16, 8, 0.3, 0, Math.PI * 2);
    ctx.ellipse(42, -6, 16, 8, -0.3, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Big turquoise dome shell
    ctx.fillStyle = sleeping ? '#74C69D' : '#2A9D8F';
    ctx.beginPath(); ctx.ellipse(0, -24, 48, 34, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Shell crystals
    ctx.fillStyle = '#90E0EF';
    [[-16, -34], [0, -44], [18, -32]].forEach(([cx, cy]) => {
      ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    if (sleeping) {
      ctx.fillStyle = '#FFADAD';
      ctx.beginPath(); ctx.arc(0, -52, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    if (state.vinesVisible) {
      ctx.strokeStyle = '#6A4C93'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-40, -14); ctx.quadraticCurveTo(0, -54, 40, -12); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    }
    // Gentle turtle head
    ctx.fillStyle = '#74C69D';
    ctx.beginPath(); ctx.ellipse(0, -4, 18, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (sleeping) {
      ctx.beginPath(); ctx.arc(-6, -6, 4, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(6, -6, 4, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.font = 'bold 18px Fredoka, sans-serif'; ctx.fillStyle = '#FFF8EB';
      ctx.strokeText('Zzz', 32, -48 - (animTime * 12) % 16);
      ctx.fillText('Zzz', 32, -48 - (animTime * 12) % 16);
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-6, -7, 2.4, 0, Math.PI * 2); ctx.arc(6, -7, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (type === 'crystal_memory') {
    const freed = Boolean(state.freed);
    const hover = -32 + Math.sin(animTime * 2.5) * 6;
    const g = ctx.createRadialGradient(0, hover, 8, 0, hover, freed ? 94 : 64);
    g.addColorStop(0, freed ? 'rgba(205, 252, 255, 0.95)' : 'rgba(157, 78, 221, 0.45)');
    g.addColorStop(1, 'rgba(205, 252, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, hover, freed ? 94 : 64, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = freed ? '#CCF8FF' : '#90E0EF';
    ctx.beginPath();
    ctx.moveTo(0, hover - 58); ctx.lineTo(30, hover); ctx.lineTo(0, hover + 58); ctx.lineTo(-30, hover);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.72;
    ctx.beginPath(); ctx.moveTo(-6, hover - 40); ctx.lineTo(8, hover - 6); ctx.lineTo(-4, hover + 20); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
    if (!freed) {
      ctx.fillStyle = 'rgba(114, 9, 183, 0.28)';
      ctx.strokeStyle = '#5A189A'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, hover, 62, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (type === 'marsh_croc') {
    const awake = Boolean(state.awake);
    ctx.fillStyle = awake ? '#52B788' : '#3E8E63';
    ctx.beginPath(); ctx.ellipse(0, 0, 52, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#95D5B2';
    ctx.beginPath(); ctx.ellipse(0, -4, 34, 15, 0, 0, Math.PI * 2); ctx.fill();
    // Cute sleepy snout eyes
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath(); ctx.arc(-20, -14, 7, 0, Math.PI * 2); ctx.arc(-6, -14, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-20, -14, 2.5, 0, Math.PI * 2); ctx.arc(-6, -14, 2.5, 0, Math.PI * 2); ctx.fill();
    if (awake) {
      ctx.beginPath(); ctx.arc(16, -2, 8, 0.2, Math.PI - 0.2); ctx.stroke();
    }
  } else if (type === 'hourglass_bird') {
    const bob = Math.sin(animTime * 5) * 5;
    ctx.translate(0, -18 + bob);
    if (state.frozen) {
      ctx.fillStyle = 'rgba(144, 224, 239, 0.35)';
      ctx.strokeStyle = '#E8A85A'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#E8A85A';
    ctx.beginPath(); ctx.ellipse(0, 0, 14, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.ellipse(-10, -4, 10, 5, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath(); ctx.arc(7, -4, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(8, -4, 1.5, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'tide_golem') {
    const sleeping = Boolean(state.sleeping);
    const shake = state.angry ? Math.sin(animTime * 18) * 2.5 : 0;
    ctx.translate(shake, 0);
    ctx.fillStyle = 'rgba(20,22,44,0.32)';
    ctx.beginPath(); ctx.ellipse(0, 10, 54, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = sleeping ? '#8E9AAF' : '#5E6E8C';
    ctx.beginPath(); ctx.roundRect(-42, sleeping ? -34 : -68, 84, sleeping ? 42 : 76, 22); ctx.fill(); ctx.stroke();
    // Glowing chest hourglass
    ctx.fillStyle = sleeping ? '#95D5B2' : '#E8A85A';
    ctx.beginPath(); ctx.arc(0, sleeping ? -14 : -32, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (state.vinesVisible) {
      ctx.strokeStyle = '#72EFDD'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-40, -18); ctx.quadraticCurveTo(0, -64, 40, -18); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    }
    if (sleeping) {
      ctx.font = 'bold 18px Fredoka, sans-serif'; ctx.fillStyle = '#FFF8EB';
      ctx.strokeText('Zzz', 30, -48 - (animTime * 12) % 16);
      ctx.fillText('Zzz', 30, -48 - (animTime * 12) % 16);
    } else {
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(-14, -48, 5, 0, Math.PI * 2); ctx.arc(14, -48, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (type === 'chronos') {
    const hover = Math.sin(animTime * 2) * 3;
    ctx.fillStyle = 'rgba(20,22,44,0.28)';
    ctx.beginPath(); ctx.ellipse(0, 6, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, hover);
    // Indigo wizard robe
    ctx.fillStyle = '#2B3A67';
    ctx.beginPath(); ctx.moveTo(-16, -34); ctx.lineTo(16, -34); ctx.lineTo(24, 6); ctx.lineTo(-24, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Gold sash & beard
    ctx.fillStyle = '#E8A85A';
    ctx.fillRect(-10, -24, 20, 6);
    ctx.fillStyle = SKIN_PALETTE.base;
    ctx.beginPath(); ctx.arc(0, -44, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F4F1DE';
    ctx.beginPath(); ctx.moveTo(-10, -36); ctx.lineTo(10, -36); ctx.lineTo(0, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Wizard hat
    ctx.fillStyle = '#2B3A67';
    ctx.beginPath(); ctx.moveTo(-20, -52); ctx.lineTo(20, -52); ctx.lineTo(0, -86); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.arc(0, -64, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-4.5, -45, 2, 0, Math.PI * 2); ctx.arc(4.5, -45, 2, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'heart_river') {
    const freed = Boolean(state.freed);
    const hover = -30 + Math.sin(animTime * 2.5) * 6;
    const g = ctx.createRadialGradient(0, hover, 8, 0, hover, freed ? 96 : 64);
    g.addColorStop(0, freed ? 'rgba(255, 224, 120, 0.95)' : 'rgba(114, 239, 221, 0.45)');
    g.addColorStop(1, 'rgba(255, 224, 120, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, hover, freed ? 96 : 64, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = freed ? '#72EFDD' : '#5BC0EB';
    ctx.beginPath();
    ctx.moveTo(0, hover + 34);
    ctx.bezierCurveTo(-48, hover + 4, -44, hover - 42, 0, hover - 14);
    ctx.bezierCurveTo(44, hover - 42, 48, hover + 4, 0, hover + 34);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!freed) {
      ctx.fillStyle = 'rgba(114, 9, 183, 0.28)';
      ctx.strokeStyle = '#E8A85A'; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(0, hover, 58, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (type === 'glowworm') {
    const bob = Math.sin(animTime * 4) * 4;
    ctx.translate(0, -14 + bob);
    drawFireflyDot(ctx, 0, 0, 4.2);
    ctx.fillStyle = '#4CE0D2';
    [-10, 0, 10].forEach((gx, i) => {
      ctx.beginPath(); ctx.arc(gx, Math.sin(animTime * 6 + i) * 3, 6.5 - i * 0.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-11, -1, 1.6, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'crystal_sprite') {
    const shiver = state.scared ? Math.sin(animTime * 24) * 2 : 0;
    const bob = Math.sin(animTime * 3.5) * 4;
    ctx.translate(shiver, -16 + bob);
    ctx.fillStyle = '#C8A2FF';
    ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.arc(0, -14, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-4, -1, 1.8, 0, Math.PI * 2); ctx.arc(4, -1, 1.8, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'echo_golem') {
    const bowing = Boolean(state.sleeping);
    const shake = state.angry ? Math.sin(animTime * 18) * 2.5 : 0;
    ctx.translate(shake, 0);
    ctx.fillStyle = 'rgba(14,10,26,0.34)';
    ctx.beginPath(); ctx.ellipse(0, 10, 56, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bowing ? '#7E7299' : '#584B73';
    ctx.beginPath(); ctx.roundRect(-44, bowing ? -36 : -72, 88, bowing ? 44 : 78, 22); ctx.fill(); ctx.stroke();
    ctx.fillStyle = bowing ? '#4CE0D2' : '#C8A2FF';
    ctx.beginPath(); ctx.arc(0, bowing ? -14 : -34, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (state.vinesVisible) {
      ctx.strokeStyle = '#6A4C93'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-36, -18); ctx.quadraticCurveTo(0, -64, 36, -18); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    }
    if (bowing) {
      ctx.beginPath(); ctx.arc(-14, -18, 5, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(14, -18, 5, 0.2, Math.PI - 0.2); ctx.stroke();
    } else {
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(-14, -50, 5, 0, Math.PI * 2); ctx.arc(14, -50, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (type === 'mural_five') {
    const freed = Boolean(state.freed);
    const g = ctx.createRadialGradient(0, -48, 12, 0, -48, freed ? 132 : 76);
    g.addColorStop(0, freed ? 'rgba(255, 224, 102, 0.92)' : 'rgba(200, 162, 255, 0.48)');
    g.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -48, freed ? 132 : 76, 0, Math.PI * 2); ctx.fill();
    // Grand carved stone tablet
    ctx.fillStyle = freed ? '#FFF2C6' : '#584873';
    ctx.beginPath(); ctx.roundRect(-96, -104, 192, 108, 22); ctx.fill(); ctx.stroke();
    if (freed) {
      // 5 glowing silhouettes representing the 5 sisters!
      const colors = ['#6D597A', '#2A9D8F', '#F28482', '#52B788', '#FFB5A7'];
      colors.forEach((c, i) => {
        const sx = -58 + i * 29;
        ctx.fillStyle = c;
        ctx.beginPath(); ctx.arc(sx, -64 + (i === 4 ? -4 : 0), i === 4 ? 8 : 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.roundRect(sx - 8, -50, 16, 26, 6); ctx.fill(); ctx.stroke();
      });
    } else {
      ctx.fillStyle = 'rgba(200, 162, 255, 0.45)';
      ctx.beginPath(); ctx.roundRect(-84, -92, 168, 84, 14); ctx.fill();
    }
  } else if (type === 'baby_dragon') {
    const hop = state.scared ? Math.sin(animTime * 22) * 2 : -Math.abs(Math.sin(animTime * 3)) * 4;
    ctx.translate(0, hop);
    ctx.fillStyle = 'rgba(62,44,39,0.2)'; ctx.beginPath(); ctx.ellipse(0, 4, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Little pastel wings
    ctx.fillStyle = '#F4D35E';
    ctx.beginPath(); ctx.ellipse(-14, -22, 10, 6, -0.5, 0, Math.PI * 2); ctx.ellipse(14, -22, 10, 6, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Cute coral body & head
    ctx.fillStyle = '#F28482';
    ctx.beginPath(); ctx.ellipse(0, -14, 14, 13, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -30, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.ellipse(0, -12, 8, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-7, -40); ctx.lineTo(-3, -49); ctx.lineTo(0, -41); ctx.moveTo(7, -40); ctx.lineTo(3, -49); ctx.lineTo(0, -41); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-4, -31, 1.8, 0, Math.PI * 2); ctx.arc(4, -31, 1.8, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'unicorn') {
    const bob = Math.sin(animTime * 2.5) * 3;
    ctx.fillStyle = 'rgba(62,44,39,0.2)'; ctx.beginPath(); ctx.ellipse(0, 6, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, bob);
    ctx.fillStyle = '#F9C6D0';
    ctx.beginPath(); ctx.ellipse(-18, -32, 10, 18, -0.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath(); ctx.ellipse(0, -18, 24, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(14, -36, 10, 14, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(18, -46, 13, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Rainbow golden horn
    ctx.fillStyle = '#F4D35E';
    ctx.beginPath(); ctx.moveTo(16, -54); ctx.lineTo(25, -74); ctx.lineTo(24, -52); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(22, -46, 1.9, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'phoenix_chick') {
    const bob = Math.sin(animTime * 4.5) * 5;
    ctx.translate(0, -12 + bob);
    drawFireflyDot(ctx, 0, -6, 4.5);
    ctx.fillStyle = '#FF9F1C';
    ctx.beginPath(); ctx.ellipse(-14, -2, 11, 6, -0.4, 0, Math.PI * 2); ctx.ellipse(14, -2, 11, 6, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F4D35E';
    ctx.beginPath(); ctx.arc(0, 0, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FF9F1C';
    ctx.beginPath(); ctx.moveTo(-4, -12); ctx.lineTo(0, -24); ctx.lineTo(5, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-4, -2, 1.8, 0, Math.PI * 2); ctx.arc(4, -2, 1.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#F28482';
    ctx.beginPath(); ctx.moveTo(-3, 2); ctx.lineTo(3, 2); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
  } else if (type === 'tempest_griffin') {
    const sleeping = Boolean(state.sleeping);
    const shake = state.angry ? Math.sin(animTime * 18) * 2.5 : 0;
    ctx.translate(shake, 0);
    ctx.fillStyle = 'rgba(62,44,39,0.28)'; ctx.beginPath(); ctx.ellipse(0, 10, 56, 18, 0, 0, Math.PI * 2); ctx.fill();
    // Spread feathered wings
    ctx.fillStyle = '#F4D35E';
    ctx.beginPath(); ctx.ellipse(-42, sleeping ? -18 : -44, 24, 14, -0.35, 0, Math.PI * 2); ctx.ellipse(42, sleeping ? -18 : -44, 24, 14, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Body
    ctx.fillStyle = sleeping ? '#E8C596' : '#DDA15E';
    ctx.beginPath(); ctx.ellipse(0, sleeping ? -20 : -32, 38, sleeping ? 22 : 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Head
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath(); ctx.arc(0, sleeping ? -36 : -60, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F4A261';
    ctx.beginPath(); ctx.moveTo(-6, sleeping ? -32 : -56); ctx.lineTo(6, sleeping ? -32 : -56); ctx.lineTo(0, sleeping ? -22 : -46); ctx.closePath(); ctx.fill(); ctx.stroke();
    if (state.vinesVisible) {
      ctx.strokeStyle = '#6A4C93'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-38, -22); ctx.quadraticCurveTo(0, -68, 38, -22); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    }
    if (sleeping) {
      ctx.beginPath(); ctx.arc(-8, -38, 4.5, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, -38, 4.5, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.font = 'bold 18px Fredoka, sans-serif'; ctx.fillStyle = '#FFF8EB';
      ctx.strokeText('Zzz', 28, -56 - (animTime * 12) % 16);
      ctx.fillText('Zzz', 28, -56 - (animTime * 12) % 16);
    } else {
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.arc(-8, -62, 2.6, 0, Math.PI * 2); ctx.arc(8, -62, 2.6, 0, Math.PI * 2); ctx.fill();
    }
  } else if (type === 'five_relics') {
    const hover = -18 + Math.sin(animTime * 3) * 4;
    ctx.translate(0, hover);
    drawFireflyDot(ctx, 0, 0, 6);
    const cols = ['#6D597A', '#2A9D8F', '#F28482', '#52B788', '#FFE066'];
    cols.forEach((c, i) => {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5 + animTime * 0.8;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 22, Math.sin(a) * 22, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    drawStar(ctx, 0, 0, 5, 16, 7.5, '#F4D35E', INK, 2.2);
  } else if (type === 'elf_king' || type === 'fairy_queen' || type === 'garden_fairy' || type === 'elf_child') {
    const isFairy = type === 'fairy_queen' || type === 'garden_fairy';
    const isRoyal = type === 'elf_king' || type === 'fairy_queen';
    const sc = isRoyal ? 1.1 : 0.88;
    ctx.scale(sc, sc);
    ctx.fillStyle = 'rgba(62,44,39,0.2)'; ctx.beginPath(); ctx.ellipse(0, 5, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
    if (isFairy) {
      ctx.fillStyle = 'rgba(249, 198, 208, 0.78)';
      ctx.beginPath(); ctx.ellipse(-14, -22, 12, 7, -0.4, 0, Math.PI * 2); ctx.ellipse(14, -22, 12, 7, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = isFairy ? '#F9C6D0' : '#52B788';
    ctx.beginPath(); ctx.moveTo(-11, -18); ctx.lineTo(11, -18); ctx.lineTo(15, 4); ctx.lineTo(-15, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = SKIN_PALETTE.base;
    ctx.beginPath(); ctx.arc(0, -30, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (!isFairy) {
      ctx.fillStyle = SKIN_PALETTE.base;
      ctx.beginPath(); ctx.moveTo(-10, -31); ctx.lineTo(-19, -35); ctx.lineTo(-10, -25); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(10, -31); ctx.lineTo(19, -35); ctx.lineTo(10, -25); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = isFairy ? '#F4D35E' : '#2D6A4F';
    ctx.beginPath(); ctx.arc(0, -34, 11.5, Math.PI, 0); ctx.fill(); ctx.stroke();
    if (isRoyal) {
      drawStar(ctx, 0, -49, 5, 8.5, 4, '#F4D35E', INK, 1.8);
    }
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-3.8, -30, 1.7, 0, Math.PI * 2); ctx.arc(3.8, -30, 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SKIN_PALETTE.blush; ctx.globalAlpha = 0.65;
    ctx.beginPath(); ctx.arc(-6.4, -27, 2.2, 0, Math.PI * 2); ctx.arc(6.4, -27, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (type === 'friendly_wisp') {
    const bob = -18 + Math.sin(animTime * 4) * 6;
    const shiver = state.scared ? Math.sin(animTime * 22) * 2.5 : 0;
    ctx.translate(shiver, bob);
    const col = state.scared ? '#B8C0FF' : '#FFD166';
    const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-4.5, -1, 2, 0, Math.PI * 2); ctx.arc(4.5, -1, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SKIN_PALETTE.blush; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.arc(-7.5, 3, 2.2, 0, Math.PI * 2); ctx.arc(7.5, 3, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (type === 'gate_raven') {
    const bob = Math.sin(animTime * 3) * 3;
    ctx.fillStyle = 'rgba(16,14,26,0.26)'; ctx.beginPath(); ctx.ellipse(0, 5, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, bob);
    ctx.fillStyle = '#3B2E58';
    ctx.beginPath(); ctx.ellipse(0, -16, 16, 14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -32, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Cute golden scarf
    ctx.fillStyle = '#FFD166';
    ctx.beginPath(); ctx.roundRect(-10, -23, 20, 6, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F4A261';
    ctx.beginPath(); ctx.moveTo(-4, -30); ctx.lineTo(4, -30); ctx.lineTo(0, -23); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath(); ctx.arc(-4.5, -34, 3, 0, Math.PI * 2); ctx.arc(4.5, -34, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-4.5, -34, 1.5, 0, Math.PI * 2); ctx.arc(4.5, -34, 1.5, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'shadow_knight') {
    const calmed = Boolean(state.sleeping);
    const shake = state.angry ? Math.sin(animTime * 18) * 2.5 : 0;
    ctx.translate(shake, 0);
    ctx.fillStyle = 'rgba(16,14,26,0.34)'; ctx.beginPath(); ctx.ellipse(0, 10, 48, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = calmed ? '#94A3B8' : '#3B2E58';
    ctx.beginPath(); ctx.roundRect(-34, calmed ? -46 : -70, 68, calmed ? 52 : 76, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = calmed ? '#CBD5E1' : '#584B73';
    ctx.beginPath(); ctx.arc(0, calmed ? -56 : -76, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (state.vinesVisible) {
      ctx.strokeStyle = '#8E7DBE'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-34, -22); ctx.quadraticCurveTo(0, -68, 34, -22); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    }
    if (calmed) {
      ctx.beginPath(); ctx.arc(-8, -56, 4.5, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, -56, 4.5, 0.2, Math.PI - 0.2); ctx.stroke();
    } else {
      ctx.fillStyle = '#FFD166';
      ctx.beginPath(); ctx.arc(-8, -76, 4.5, 0, Math.PI * 2); ctx.arc(8, -76, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (type === 'shadow_king') {
    const hover = Math.sin(animTime * 2) * 4;
    ctx.fillStyle = 'rgba(16,14,26,0.38)'; ctx.beginPath(); ctx.ellipse(0, 10, 56, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, hover);
    // Tall mysterious hooded cloak
    ctx.fillStyle = '#2C3545';
    ctx.beginPath(); ctx.moveTo(-26, -78); ctx.lineTo(26, -78); ctx.lineTo(44, 10); ctx.lineTo(-44, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3B2E58';
    ctx.beginPath(); ctx.arc(0, -86, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Dim starry crown
    drawStar(ctx, 0, -118, 5, 13, 5.5, '#FFD166', INK, 2);
    // Sorrowful amber glowing eyes (gentle, intriguing)
    ctx.fillStyle = '#FFD166';
    ctx.beginPath(); ctx.ellipse(-8, -86, 4.5, 3, -0.15, 0, Math.PI * 2); ctx.ellipse(8, -86, 4.5, 3, 0.15, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'elder_lumina') {
    const hover = Math.sin(animTime * 2.2) * 3;
    ctx.fillStyle = 'rgba(124,198,242,0.24)'; ctx.beginPath(); ctx.ellipse(0, 6, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, hover);
    // Radiant golden halo
    drawStar(ctx, 0, -68, 5, 16, 7, '#FFE066', INK, 2);
    // White-gold robe
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath(); ctx.moveTo(-18, -32); ctx.lineTo(18, -32); ctx.lineTo(26, 6); ctx.lineTo(-26, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066'; ctx.fillRect(-10, -24, 20, 6);
    ctx.fillStyle = SKIN_PALETTE.base;
    ctx.beginPath(); ctx.arc(0, -44, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(0, -48, 13, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-4.5, -44, 2, 0, Math.PI * 2); ctx.arc(4.5, -44, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = SKIN_PALETTE.blush; ctx.globalAlpha = 0.65;
    ctx.beginPath(); ctx.arc(-7, -41, 2.3, 0, Math.PI * 2); ctx.arc(7, -41, 2.3, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (type === 'starling') {
    const bob = Math.sin(animTime * 5.2) * 5;
    ctx.translate(0, -18 + bob);
    drawFireflyDot(ctx, 0, 0, 3.8);
    ctx.fillStyle = '#90E0EF';
    ctx.beginPath(); ctx.ellipse(-10, -4, 10, 5, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.ellipse(0, 0, 12, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(5, -2, 1.8, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'starlight_sentinel') {
    const bowing = Boolean(state.sleeping);
    const shake = state.angry ? Math.sin(animTime * 18) * 2.5 : 0;
    ctx.translate(shake, 0);
    ctx.fillStyle = 'rgba(124,198,242,0.3)'; ctx.beginPath(); ctx.ellipse(0, 10, 50, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = bowing ? '#A8E0FF' : '#5BC0EB';
    ctx.beginPath(); ctx.roundRect(-36, bowing ? -46 : -72, 72, bowing ? 52 : 78, 20); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.arc(0, bowing ? -56 : -78, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (state.vinesVisible) {
      ctx.strokeStyle = '#FFF3B0'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-36, -22); ctx.quadraticCurveTo(0, -68, 36, -22); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    }
    if (bowing) {
      ctx.beginPath(); ctx.arc(-8, -56, 4.5, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.beginPath(); ctx.arc(8, -56, 4.5, 0.2, Math.PI - 0.2); ctx.stroke();
    } else {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(-8, -78, 4.5, 0, Math.PI * 2); ctx.arc(8, -78, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
  } else if (type === 'first_light_truth') {
    const freed = Boolean(state.freed);
    const hover = -32 + Math.sin(animTime * 2.5) * 5;
    const g = ctx.createRadialGradient(0, hover, 10, 0, hover, freed ? 115 : 70);
    g.addColorStop(0, freed ? 'rgba(255, 248, 190, 0.96)' : 'rgba(168, 224, 255, 0.55)');
    g.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, hover, freed ? 115 : 70, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = freed ? '#FFE066' : '#DCEEFF';
    ctx.beginPath(); ctx.ellipse(0, hover, 48, 60, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.ellipse(0, hover, 34, 46, 0, 0, Math.PI * 2); ctx.fill();
    drawStar(ctx, 0, hover, 5, 22, 10, freed ? '#FFE066' : '#90E0EF', INK, 2);
  } else if (type === 'shadow_tempest') {
    const calmed = Boolean(state.sleeping);
    const spin = animTime * (calmed ? 1.5 : 5.2);
    ctx.save();
    ctx.translate(0, -32);
    ctx.fillStyle = calmed ? 'rgba(112, 224, 136, 0.36)' : 'rgba(59, 46, 88, 0.55)';
    ctx.beginPath(); ctx.arc(0, 0, calmed ? 36 : 56 + Math.sin(animTime * 5) * 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = calmed ? '#70E088' : '#8E7DBE'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(0, 0, calmed ? 28 : 44, spin, spin + Math.PI * 1.4); ctx.stroke();
    ctx.fillStyle = calmed ? '#FFE066' : '#FFD166';
    ctx.beginPath(); ctx.arc(-10, -4, 4.5, 0, Math.PI * 2); ctx.arc(10, -4, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (type === 'first_guardian') {
    const hover = Math.sin(animTime * 2) * 3;
    const g = ctx.createRadialGradient(0, -46, 12, 0, -46, 110);
    g.addColorStop(0, 'rgba(255, 232, 138, 0.92)'); g.addColorStop(1, 'rgba(112, 224, 136, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -46, 110, 0, Math.PI * 2); ctx.fill();
    ctx.translate(0, hover);
    // Radiant white-gold cloak
    ctx.fillStyle = '#FFFDF0';
    ctx.beginPath(); ctx.moveTo(-24, -74); ctx.lineTo(24, -74); ctx.lineTo(38, 10); ctx.lineTo(-38, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#70E088'; ctx.fillRect(-14, -46, 28, 8);
    // Warm smiling face using uniform skin palette!
    ctx.fillStyle = SKIN_PALETTE.base;
    ctx.beginPath(); ctx.arc(0, -82, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath(); ctx.arc(0, -88, 20, Math.PI, 0); ctx.fill(); ctx.stroke();
    drawStar(ctx, 0, -114, 5, 14, 6.5, '#FFE066', INK, 2);
    ctx.fillStyle = INK;
    ctx.beginPath(); ctx.arc(-6, -82, 2.5, 0, Math.PI * 2); ctx.arc(6, -82, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -76, 6, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.fillStyle = SKIN_PALETTE.blush; ctx.globalAlpha = 0.65;
    ctx.beginPath(); ctx.arc(-10, -77, 3, 0, Math.PI * 2); ctx.arc(10, -77, 3, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  } else if (type === 'forest_allies') {
    drawFireflyDot(ctx, 0, -24, 5);
    drawNPC(ctx, 'pip', -22, -4, animTime, {});
    drawNPC(ctx, 'luma', 22, -6, animTime, {});
  } else if (type === 'mother_tree') {
    ctx.fillStyle = '#8A5A3C';
    ctx.beginPath(); ctx.roundRect(-16, -24, 32, 30, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#70E088';
    ctx.beginPath(); ctx.arc(-16, -34, 18, 0, Math.PI * 2); ctx.arc(16, -34, 18, 0, Math.PI * 2); ctx.arc(0, -48, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    drawStar(ctx, 0, -48, 5, 9, 4, '#FFD166', INK, 1.8);
  } else if (type === 'five_guardians_crown') {
    const hover = -18 + Math.sin(animTime * 3) * 4;
    ctx.translate(0, hover);
    drawFireflyDot(ctx, 0, 0, 5.5);
    ctx.fillStyle = '#F4C95D';
    ctx.beginPath();
    ctx.moveTo(-30, 14); ctx.lineTo(-34, -14); ctx.lineTo(-15, 0); ctx.lineTo(0, -22); ctx.lineTo(15, 0); ctx.lineTo(34, -14); ctx.lineTo(30, 14);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ['#6D597A', '#2A9D8F', '#F28482', '#52B788', '#FFB5A7'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(-20 + i * 10, 6, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
  }

  ctx.restore();
}

export function drawPortrait(ctx, speakerId, expression = 'senang', size = 128, accessoryOverride = undefined, outfitOverride = undefined) {
  ctx.save();
  ctx.clearRect(0, 0, size, size);

  if (speakerId === 'narrator') {
    const bg = ctx.createRadialGradient(size * 0.5, size * 0.45, 8, size * 0.5, size * 0.5, size * 0.55);
    bg.addColorStop(0, '#FFFDF4');
    bg.addColorStop(1, '#F3D68C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);
    // Open storybook emblem
    ctx.translate(size / 2, size * 0.56);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#FFF8EB';
    ctx.beginPath();
    ctx.roundRect(-size * 0.3, -size * 0.16, size * 0.3, size * 0.32, 6);
    ctx.roundRect(0, -size * 0.16, size * 0.3, size * 0.32, 6);
    ctx.fill(); ctx.stroke();
    drawStar(ctx, 0, -size * 0.25, 5, size * 0.12, size * 0.055, '#FFE066', INK, 2.5);
    ctx.restore();
    return;
  }

  const meta = getEffectiveMeta(speakerId, outfitOverride);
  const bg = ctx.createRadialGradient(size * 0.5, size * 0.4, size * 0.1, size * 0.5, size * 0.5, size * 0.55);
  if (meta) {
    bg.addColorStop(0, '#FFFDF7');
    bg.addColorStop(1, meta.aura + '77');
  } else {
    bg.addColorStop(0, '#FFFDF7');
    bg.addColorStop(1, '#E9D8A6');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  if (meta) {
    const zoom = size / 68;
    const scaleComp = 1 / meta.scale;
    ctx.translate(size / 2, size * 1.13);
    ctx.scale(zoom * scaleComp, zoom * scaleComp);
    drawCharacter(ctx, speakerId, 0, 0, {
      dir: 'down',
      state: 'idle',
      animTime: 0,
      hasGear: false,
      expression,
      accessory: accessoryOverride !== undefined ? accessoryOverride : globalAccessory,
      outfitPalette: outfitOverride
    });
  } else {
    const npcMap = {
      tupai: 'squirrel', pip: 'pip', luma: 'luma', oki: 'oki', boar: 'boar', sylvain: 'sylvain',
      marina: 'marina', coralina: 'coralina', lumi_fish: 'lumi_fish', tide_turtle: 'tide_turtle', crystal_memory: 'crystal_memory',
      marsh_croc: 'marsh_croc', hourglass_bird: 'hourglass_bird', tide_golem: 'tide_golem', chronos: 'chronos', heart_river: 'heart_river',
      glowworm: 'glowworm', crystal_sprite: 'crystal_sprite', echo_golem: 'echo_golem', mural_five: 'mural_five',
      baby_dragon: 'baby_dragon', unicorn: 'unicorn', phoenix_chick: 'phoenix_chick', tempest_griffin: 'tempest_griffin',
      five_relics: 'five_relics', elf_king: 'elf_king', fairy_queen: 'fairy_queen', garden_fairy: 'garden_fairy', elf_child: 'elf_child',
      friendly_wisp: 'friendly_wisp', gate_raven: 'gate_raven', shadow_knight: 'shadow_knight', shadow_king: 'shadow_king',
      elder_lumina: 'elder_lumina', starling: 'starling', starlight_sentinel: 'starlight_sentinel', first_light_truth: 'first_light_truth',
      shadow_tempest: 'shadow_tempest', first_guardian: 'first_guardian', forest_allies: 'forest_allies', mother_tree: 'mother_tree', five_guardians_crown: 'five_guardians_crown'
    };
    const t = npcMap[speakerId];
    if (t) {
      const z = size / (t === 'sylvain' ? 118 : t === 'boar' || t === 'tide_turtle' || t === 'tempest_griffin' || t === 'shadow_knight' || t === 'shadow_king' || t === 'starlight_sentinel' || t === 'first_guardian' ? 114 : t === 'crystal_memory' || t === 'unicorn' || t === 'first_light_truth' || t === 'shadow_tempest' ? 92 : 54);
      const yPos = t === 'sylvain' ? size * 1.18 : t === 'boar' || t === 'tide_turtle' || t === 'tempest_griffin' || t === 'shadow_knight' || t === 'starlight_sentinel' ? size * 0.88 : t === 'shadow_king' || t === 'first_guardian' ? size * 1.12 : t === 'crystal_memory' || t === 'unicorn' || t === 'first_light_truth' || t === 'shadow_tempest' ? size * 0.82 : size * 0.96;
      ctx.translate(size / 2, yPos);
      ctx.scale(z, z);
      drawNPC(ctx, t, 0, 0, 0, { freed: t === 'sylvain' || t === 'crystal_memory', sleeping: false, holdingPendant: t === 'pip' });
    } else if (speakerId === 'clam_gate') {
      ctx.translate(size / 2, size * 0.56);
      ctx.fillStyle = '#B8C0FF'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath(); ctx.arc(0, 4, size * 0.14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      ctx.translate(size / 2, size * 0.58);
      ctx.fillStyle = '#7F5539';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, size * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#74C69D';
      ctx.beginPath();
      ctx.arc(-size * 0.16, -size * 0.25, size * 0.12, 0, Math.PI * 2);
      ctx.arc(size * 0.16, -size * 0.25, size * 0.12, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = INK;
      ctx.beginPath();
      ctx.arc(-size * 0.1, -size * 0.04, 4, 0, Math.PI * 2);
      ctx.arc(size * 0.1, -size * 0.04, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  ctx.restore();
}

export function getPortraitDataURL(speakerId, expression = 'senang', size = 128, accessoryOverride = undefined, outfitOverride = undefined) {
  const acc = accessoryOverride !== undefined ? accessoryOverride : globalAccessory;
  const palId = outfitOverride !== undefined ? outfitOverride : (globalOutfitColors[speakerId] || 'default');
  const key = `${speakerId}_${expression}_${size}_${acc || 'none'}_${palId}`;
  if (portraitCache.has(key)) return portraitCache.get(key);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawPortrait(ctx, speakerId, expression, size, acc, palId);
  const url = canvas.toDataURL('image/png');
  portraitCache.set(key, url);
  return url;
}

export function getStickerDataURL(stickerId, unlocked = true, size = 140) {
  const key = `${stickerId}_${unlocked ? 1 : 0}_${size}`;
  if (stickerCache.has(key)) return stickerCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = unlocked ? '#FFF7D6' : '#E5DDD0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(size / 2, size / 2, size * 0.44, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  if (unlocked) {
    ctx.save();
    ctx.beginPath(); ctx.arc(size / 2, size / 2, size * 0.41, 0, Math.PI * 2); ctx.clip();
    if (stickerId === 'squirrels') {
      drawNPC(ctx, 'squirrel', size * 0.34, size * 0.72, 0, { rescued: true });
      drawNPC(ctx, 'squirrel', size * 0.66, size * 0.72, 0, { rescued: true });
      drawNPC(ctx, 'squirrel', size * 0.5, size * 0.82, 0, { rescued: true });
    } else if (stickerId === 'pip') {
      ctx.translate(size * 0.5, size * 0.82); ctx.scale(1.5, 1.5);
      drawNPC(ctx, 'pip', 0, 0, 0, { holdingPendant: true });
    } else if (stickerId === 'luma') {
      ctx.translate(size * 0.5, size * 0.84); ctx.scale(1.6, 1.6);
      drawNPC(ctx, 'luma', 0, 0, 0, {});
    } else if (stickerId === 'boar') {
      ctx.translate(size * 0.5, size * 0.76); ctx.scale(0.92, 0.92);
      drawNPC(ctx, 'boar', 0, 0, 0, { sleeping: true });
    } else if (stickerId === 'sylvain') {
      ctx.translate(size * 0.5, size * 0.88); ctx.scale(0.76, 0.76);
      drawNPC(ctx, 'sylvain', 0, 0, 0, { freed: true });
    } else if (stickerId === 'marina') {
      ctx.translate(size * 0.5, size * 0.88); ctx.scale(1.45, 1.45);
      drawNPC(ctx, 'marina', 0, 0, 0, {});
    } else if (stickerId === 'lumi_fish') {
      drawNPC(ctx, 'lumi_fish', size * 0.34, size * 0.62, 0, {});
      drawNPC(ctx, 'lumi_fish', size * 0.66, size * 0.56, 0, {});
      drawNPC(ctx, 'lumi_fish', size * 0.5, size * 0.76, 0, {});
    } else if (stickerId === 'tide_turtle') {
      ctx.translate(size * 0.5, size * 0.78); ctx.scale(0.88, 0.88);
      drawNPC(ctx, 'tide_turtle', 0, 0, 0, { sleeping: true });
    } else if (stickerId === 'crystal_memory') {
      ctx.translate(size * 0.5, size * 0.74); ctx.scale(0.78, 0.78);
      drawNPC(ctx, 'crystal_memory', 0, 0, 0, { freed: true });
    } else if (stickerId === 'marsh_croc') {
      ctx.translate(size * 0.5, size * 0.56); ctx.scale(0.95, 0.95);
      drawNPC(ctx, 'marsh_croc', 0, 0, 0, { awake: true });
    } else if (stickerId === 'hourglass_bird') {
      ctx.translate(size * 0.5, size * 0.65); ctx.scale(1.6, 1.6);
      drawNPC(ctx, 'hourglass_bird', 0, 0, 0, { frozen: false });
    } else if (stickerId === 'tide_golem') {
      ctx.translate(size * 0.5, size * 0.78); ctx.scale(0.86, 0.86);
      drawNPC(ctx, 'tide_golem', 0, 0, 0, { sleeping: true });
    } else if (stickerId === 'chronos') {
      ctx.translate(size * 0.5, size * 0.92); ctx.scale(1.05, 1.05);
      drawNPC(ctx, 'chronos', 0, 0, 0, {});
    } else if (stickerId === 'heart_river') {
      ctx.translate(size * 0.5, size * 0.74); ctx.scale(0.92, 0.92);
      drawNPC(ctx, 'heart_river', 0, 0, 0, { freed: true });
    } else if (stickerId === 'glowworm') {
      ctx.translate(size * 0.5, size * 0.62); ctx.scale(1.8, 1.8);
      drawNPC(ctx, 'glowworm', 0, 0, 0, {});
    } else if (stickerId === 'crystal_sprite') {
      ctx.translate(size * 0.5, size * 0.68); ctx.scale(1.8, 1.8);
      drawNPC(ctx, 'crystal_sprite', 0, 0, 0, {});
    } else if (stickerId === 'echo_golem') {
      ctx.translate(size * 0.5, size * 0.78); ctx.scale(0.86, 0.86);
      drawNPC(ctx, 'echo_golem', 0, 0, 0, { sleeping: true });
    } else if (stickerId === 'mural_five') {
      ctx.translate(size * 0.5, size * 0.74); ctx.scale(0.56, 0.56);
      drawNPC(ctx, 'mural_five', 0, 0, 0, { freed: true });
    } else if (stickerId === 'baby_dragon') {
      ctx.translate(size * 0.5, size * 0.84); ctx.scale(1.45, 1.45);
      drawNPC(ctx, 'baby_dragon', 0, 0, 0, {});
    } else if (stickerId === 'unicorn') {
      ctx.translate(size * 0.46, size * 0.84); ctx.scale(1.05, 1.05);
      drawNPC(ctx, 'unicorn', 0, 0, 0, {});
    } else if (stickerId === 'phoenix_chick') {
      ctx.translate(size * 0.5, size * 0.66); ctx.scale(1.65, 1.65);
      drawNPC(ctx, 'phoenix_chick', 0, 0, 0, {});
    } else if (stickerId === 'tempest_griffin') {
      ctx.translate(size * 0.5, size * 0.82); ctx.scale(0.84, 0.84);
      drawNPC(ctx, 'tempest_griffin', 0, 0, 0, { sleeping: true });
    } else if (stickerId === 'five_relics') {
      ctx.translate(size * 0.5, size * 0.62); ctx.scale(1.32, 1.32);
      drawNPC(ctx, 'five_relics', 0, 0, 0, {});
    } else if (stickerId === 'friendly_wisp') {
      ctx.translate(size * 0.5, size * 0.68); ctx.scale(1.65, 1.65);
      drawNPC(ctx, 'friendly_wisp', 0, 0, 0, {});
    } else if (stickerId === 'gate_raven') {
      ctx.translate(size * 0.5, size * 0.84); ctx.scale(1.45, 1.45);
      drawNPC(ctx, 'gate_raven', 0, 0, 0, {});
    } else if (stickerId === 'shadow_knight') {
      ctx.translate(size * 0.5, size * 0.86); ctx.scale(0.84, 0.84);
      drawNPC(ctx, 'shadow_knight', 0, 0, 0, { sleeping: true });
    } else if (stickerId === 'shadow_king') {
      ctx.translate(size * 0.5, size * 0.94); ctx.scale(0.76, 0.76);
      drawNPC(ctx, 'shadow_king', 0, 0, 0, {});
    } else if (stickerId === 'elder_lumina') {
      ctx.translate(size * 0.5, size * 0.88); ctx.scale(1.05, 1.05);
      drawNPC(ctx, 'elder_lumina', 0, 0, 0, {});
    } else if (stickerId === 'starling') {
      ctx.translate(size * 0.5, size * 0.66); ctx.scale(1.65, 1.65);
      drawNPC(ctx, 'starling', 0, 0, 0, {});
    } else if (stickerId === 'starlight_sentinel') {
      ctx.translate(size * 0.5, size * 0.86); ctx.scale(0.82, 0.82);
      drawNPC(ctx, 'starlight_sentinel', 0, 0, 0, { sleeping: true });
    } else if (stickerId === 'first_light_truth') {
      ctx.translate(size * 0.5, size * 0.72); ctx.scale(0.74, 0.74);
      drawNPC(ctx, 'first_light_truth', 0, 0, 0, { freed: true });
    } else if (stickerId === 'forest_allies') {
      ctx.translate(size * 0.5, size * 0.84); ctx.scale(1.05, 1.05);
      drawNPC(ctx, 'forest_allies', 0, 0, 0, {});
    } else if (stickerId === 'mother_tree') {
      ctx.translate(size * 0.5, size * 0.88); ctx.scale(1.2, 1.2);
      drawNPC(ctx, 'mother_tree', 0, 0, 0, {});
    } else if (stickerId === 'first_guardian') {
      ctx.translate(size * 0.5, size * 0.94); ctx.scale(0.76, 0.76);
      drawNPC(ctx, 'first_guardian', 0, 0, 0, {});
    } else if (stickerId === 'five_guardians_crown') {
      ctx.translate(size * 0.5, size * 0.68); ctx.scale(1.25, 1.25);
      drawNPC(ctx, 'five_guardians_crown', 0, 0, 0, {});
    }
    ctx.restore();
    drawStar(ctx, size * 0.82, size * 0.2, 5, 11, 5, '#FFE066', INK, 2);
  } else {
    ctx.fillStyle = 'rgba(62,44,39,0.32)';
    ctx.font = `bold ${Math.round(size * 0.38)}px Fredoka, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', size / 2, size / 2 + 2);
  }

  const url = canvas.toDataURL('image/png');
  stickerCache.set(key, url);
  return url;
}
