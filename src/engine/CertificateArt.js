// CertificateArt: Renders a high-res golden hand-drawn storybook certificate (PNG)
// featuring all 5 custom Guardian names, live outfit colors, equipped accessory & completion date.

import { CHARACTERS, SKIN_PALETTE } from '../data/characters.js';
import { getCharacterName } from '../data/i18n.js';
import { drawPortrait } from './CharacterArt.js';

const INK = SKIN_PALETTE.outline;

function drawStar(ctx, cx, cy, outerR, innerR, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    if (i === 0) ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    else ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

export function generateCertificateDataURL({
  accessory = null,
  completedDate = null,
  lang = 'id'
} = {}) {
  const w = 1200;
  const h = 840;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm parchment radial backdrop
  const bg = ctx.createRadialGradient(w / 2, h * 0.44, 60, w / 2, h / 2, w * 0.68);
  bg.addColorStop(0, '#FFFDF5');
  bg.addColorStop(0.65, '#FFF3D0');
  bg.addColorStop(1, '#F2DBA0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Double ornate golden border
  ctx.fillStyle = '#F4C95D';
  ctx.fillRect(22, 22, w - 44, h - 44);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  ctx.fillStyle = '#FFFDF5';
  ctx.fillRect(46, 46, w - 92, h - 92);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 46, w - 92, h - 92);

  ctx.strokeStyle = '#E8B84A';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.strokeRect(62, 62, w - 124, h - 124);
  ctx.setLineDash([]);

  // Corner golden stars
  [[88, 88], [w - 88, 88], [88, h - 88], [w - 88, h - 88]].forEach(([sx, sy]) => {
    drawStar(ctx, sx, sy, 20, 9, '#FFE066');
  });

  // Top crown emblem
  ctx.save();
  ctx.translate(w / 2, 128);
  ctx.fillStyle = '#F4C95D';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-48, 22);
  ctx.lineTo(-54, -22);
  ctx.lineTo(-22, -2);
  ctx.lineTo(0, -34);
  ctx.lineTo(22, -2);
  ctx.lineTo(54, -22);
  ctx.lineTo(48, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ['#6D597A', '#2A9D8F', '#F28482', '#52B788', '#FFB5A7'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(-30 + i * 15, 7, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  });
  ctx.restore();

  // Headings
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.font = '800 46px Fredoka, Georgia, serif';
  ctx.fillText(
    lang === 'en' ? 'LITTLE GUARDIANS CERTIFICATE' : 'SERTIFIKAT PENJAGA CILIK',
    w / 2,
    200
  );

  ctx.fillStyle = '#6D597A';
  ctx.font = '700 24px Fredoka, Georgia, serif';
  ctx.fillText(
    lang === 'en'
      ? 'Proudly awarded to the heroes of'
      : 'Dianugerahkan dengan bangga kepada',
    w / 2,
    252
  );

  ctx.fillStyle = '#2A9D8F';
  ctx.font = '800 32px Fredoka, Georgia, serif';
  ctx.fillText('“The Five Guardians of the Enchanted Wilds”', w / 2, 294);

  // 5 Guardian Portraits row (using live customized outfit colors + accessory!)
  const names = CHARACTERS.map((c) => getCharacterName(c.id));
  const spacing = 192;
  const startX = w / 2 - spacing * 2;
  const cy = 442;
  CHARACTERS.forEach((c, i) => {
    const px = startX + i * spacing;
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 160;
    pCanvas.height = 160;
    const pCtx = pCanvas.getContext('2d');
    drawPortrait(pCtx, c.id, 'senang', 160, accessory);

    ctx.save();
    ctx.beginPath();
    ctx.arc(px, cy, 74, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFDF7';
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#F4C95D';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, cy, 70, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(pCanvas, px - 72, cy - 72, 144, 144);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(px, cy, 74, 0, Math.PI * 2);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.6;
    ctx.stroke();

    // Name ribbon pill
    ctx.fillStyle = '#FFF8EB';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(px - 68, cy + 62, 136, 36, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '800 20px Fredoka, sans-serif';
    ctx.fillText(names[i], px, cy + 80);
  });

  // Award body copy
  ctx.fillStyle = INK;
  ctx.font = '600 21px Fredoka, sans-serif';
  const line1 = lang === 'en'
    ? `For courage, kindness, and teamwork across all 8 realms,`
    : `Atas keberanian, kebaikan hati, dan kerja sama di seluruh 8 wilayah,`;
  const line2 = lang === 'en'
    ? `${names[0]}, ${names[1]}, ${names[2]}, ${names[3]}, and ${names[4]}`
    : `${names[0]}, ${names[1]}, ${names[2]}, ${names[3]}, dan ${names[4]}`;
  const line3 = lang === 'en'
    ? `have restored the First Light and healed the Shadow King.`
    : `telah memulihkan Cahaya Pertama dan menyembuhkan Sang Penjaga Pertama.`;
  ctx.fillText(line1, w / 2, 580);
  ctx.font = '800 24px Fredoka, sans-serif';
  ctx.fillStyle = '#544260';
  ctx.fillText(line2, w / 2, 618);
  ctx.font = '600 21px Fredoka, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(line3, w / 2, 654);

  // Date & Golden seal footer
  const dt = completedDate ? new Date(completedDate) : new Date();
  const dateText = Number.isNaN(dt.getTime())
    ? new Date().toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
    : dt.toLocaleDateString(lang === 'en' ? 'en-US' : 'id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  ctx.fillStyle = '#F4C95D';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(w / 2 - 220, 694, 440, 48, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = '800 20px Fredoka, sans-serif';
  ctx.fillText(
    lang === 'en' ? `👑 8/8 ARCS COMPLETE • ${dateText}` : `👑 8/8 ARC TAMAT • ${dateText}`,
    w / 2,
    718
  );

  ctx.font = '700 16px Fredoka, sans-serif';
  ctx.fillStyle = 'rgba(62, 44, 39, 0.72)';
  ctx.fillText('The Enchanted Wilds • Ultimate Family Edition', w / 2, 768);

  return canvas.toDataURL('image/png');
}

export function downloadCertificatePNG(opts = {}) {
  try {
    const url = generateCertificateDataURL(opts);
    const link = document.createElement('a');
    link.download = 'sertifikat-the-enchanted-wilds.png';
    link.href = url;
    document.body.appendChild(link);
    link.click();
    link.remove();
    return true;
  } catch {
    return false;
  }
}
