// EnvironmentArt: Ogu-and-the-Secret-Forest-inspired painterly hand-drawn 2D world renderer
// Includes offscreen baked terrain textures, rich storybook props, scenic watercolor sketches,
// 8-Arc illustrated world map, and 3-panel prologue artwork.

import { WORLD_ARCS } from '../data/world-lore.js';

const INK = '#3E2C27';
const terrainCache = new Map();
const sketchCache = new Map();
const mapCache = new Map();
const prologueCache = new Map();

// Deterministic pseudo-random helper so baked watercolor brush strokes stay crisp & stable
function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function bakeZoneTerrain(zone, healed = false) {
  const key = `${zone.id}_${healed ? 'healed' : 'base'}`;
  if (terrainCache.has(key)) return terrainCache.get(key);

  const margin = 220;
  const cw = zone.width + margin * 2;
  const ch = zone.height + margin * 2;
  const off = document.createElement('canvas');
  off.width = cw;
  off.height = ch;
  const ctx = off.getContext('2d');

  const rand = seededRand(
    zone.id.split('').reduce((acc, c) => acc + c.charCodeAt(0) * 31, 17) + (healed ? 999 : 0)
  );

  const palettes = {
    sunlit: { base: '#8CC47E', mid: '#78B36D', hi: '#AED792', shade: '#5F965A', rim: '#426F43' },
    woods: { base: '#70A873', mid: '#5D9264', hi: '#92C284', shade: '#497A52', rim: '#33583B' },
    meadow: { base: '#92CB8C', mid: '#7EBA7F', hi: '#BBE2A0', shade: '#66A16B', rim: '#427547' },
    village: { base: '#85B87A', mid: '#72A56B', hi: '#A7D18F', shade: '#5A8957', rim: '#3F663E' },
    altar: healed
      ? { base: '#8AD08F', mid: '#72BD81', hi: '#BCE8A6', shade: '#589D6A', rim: '#3E754D' }
      : { base: '#72907E', mid: '#5F7B70', hi: '#8FA591', shade: '#4B635C', rim: '#384C49' },
    // === ARC 2: CRYSTAL LAKE (Turquoise & Silver Moonlight) ===
    shore: { base: '#5FAFB8', mid: '#4E9DA8', hi: '#94D7DC', shade: '#397B89', rim: '#235364' },
    islands: { base: '#4C93B0', mid: '#3B7FA0', hi: '#86C9DD', shade: '#2E6280', rim: '#1F465E' },
    garden: { base: '#52ACA9', mid: '#3E9696', hi: '#8EE0D8', shade: '#2F7478', rim: '#1E4E57' },
    palace: { base: '#3C7E9C', mid: '#2D6786', hi: '#74BDD1', shade: '#224F6A', rim: '#18374E' },
    mirror: healed
      ? { base: '#6EC8CE', mid: '#56B4C2', hi: '#CFF6F8', shade: '#3F8EA3', rim: '#296075' }
      : { base: '#467494', mid: '#345B7A', hi: '#7BA8C4', shade: '#294563', rim: '#1B314A' },
    // === ARC 3: RIVER OF LOST TIME (Indigo #2B3A67, Dusk Gold #E8A85A & Turquoise) ===
    river: { base: '#3A4F7A', mid: '#2B3A67', hi: '#5C77A6', shade: '#233057', rim: '#1B2545' },
    marsh: { base: '#355D6E', mid: '#2B4A5E', hi: '#548C94', shade: '#223A4A', rim: '#1A2B38' },
    waterfall: { base: '#344F78', mid: '#2B3A67', hi: '#5B7BA8', shade: '#233057', rim: '#1A2442' },
    canyon: { base: '#6E5A5E', mid: '#594654', hi: '#B08A6B', shade: '#40344A', rim: '#2B2840' },
    lost_village: healed
      ? { base: '#4F7694', mid: '#3E5E82', hi: '#9AB8C9', shade: '#2F486B', rim: '#223452' }
      : { base: '#36456B', mid: '#2B3A67', hi: '#5E6E96', shade: '#222D52', rim: '#1A2240' },
    // === ARC 4: THE WHISPERING CAVES (#261C38, #4CE0D2, #C8A2FF) ===
    cave_entry: { base: '#35274D', mid: '#261C38', hi: '#553E75', shade: '#1E152E', rim: '#160F22' },
    glowworm: { base: '#2B2447', mid: '#261C38', hi: '#3C4E69', shade: '#1D152E', rim: '#140E21' },
    under_lake: { base: '#2E264F', mid: '#261C38', hi: '#4A4373', shade: '#1E1730', rim: '#150F24' },
    dwarven: { base: '#3A2E52', mid: '#261C38', hi: '#5F4C7A', shade: '#20172E', rim: '#171021' },
    echo_hall: healed
      ? { base: '#4E3B6E', mid: '#3C2D57', hi: '#8A6CA8', shade: '#2B1F42', rim: '#1E152E' }
      : { base: '#31234A', mid: '#261C38', hi: '#503A70', shade: '#1D142E', rim: '#140E21' },
    // === ARC 5: KINGDOM OF FORGOTTEN CREATURES (Pastel Fantasy Emerald, Pink #F9C6D0 & Gold #F4D35E) ===
    dragon_valley: { base: '#8AD6A6', mid: '#71C292', hi: '#F9C6D0', shade: '#549E76', rim: '#3D7B5C' },
    unicorn_forest: { base: '#A5DCC6', mid: '#8ACBB5', hi: '#F7E1F0', shade: '#6DA697', rim: '#4E8277' },
    phoenix_mountain: { base: '#F4C5A6', mid: '#E3AC8C', hi: '#F9C6D0', shade: '#C48A6E', rim: '#9C6B56' },
    fairy_kingdom: { base: '#9AE0B4', mid: '#7DD1A2', hi: '#F9C6D0', shade: '#5FAD84', rim: '#438564' },
    royal_palace: healed
      ? { base: '#98E3B5', mid: '#7DD1A2', hi: '#FFF2B2', shade: '#60B086', rim: '#438564' }
      : { base: '#85CFA8', mid: '#6EBE95', hi: '#F9C6D0', shade: '#539977', rim: '#3B755A' },
    // === ARC 6: THE DARK FOREST OF SHADOWS (Slate #2C3545, Dusk Purple #3B2E58, Gold #FFD166) ===
    blackwood: { base: '#343D52', mid: '#2C3545', hi: '#4A4369', shade: '#242A3A', rim: '#1B202E' },
    lost_souls: { base: '#3D3559', mid: '#3B2E58', hi: '#594A78', shade: '#2B2242', rim: '#201933' },
    silent_swamp: { base: '#2E3A4A', mid: '#2C3545', hi: '#464E66', shade: '#222B38', rim: '#19202B' },
    graveyard: { base: '#3B3752', mid: '#3B2E58', hi: '#575073', shade: '#29253B', rim: '#1F1B2E' },
    shadow_castle: healed
      ? { base: '#4C476E', mid: '#3E3A5E', hi: '#8276A3', shade: '#312B4A', rim: '#242038' }
      : { base: '#352C4D', mid: '#3B2E58', hi: '#534573', shade: '#26203B', rim: '#1C172B' },
    // === ARC 7: CELESTIAL SANCTUARY (Cloud White, Sky Blue #7CC6F2, Star Gold #FFE066) ===
    sky_islands: { base: '#EBF5FF', mid: '#DCEEFF', hi: '#FFFFFF', shade: '#C0DEFA', rim: '#7CC6F2' },
    temple_light: { base: '#F7FBFF', mid: '#FFF6DC', hi: '#FFFFFF', shade: '#DCEEFF', rim: '#7CC6F2' },
    garden_stars: { base: '#E6F2FF', mid: '#D4E9FF', hi: '#FFF8D6', shade: '#BDD9F7', rim: '#70B8EB' },
    hall_creation: { base: '#F2F6FF', mid: '#E3ECFF', hi: '#FFF6CC', shade: '#C8D6F5', rim: '#7AB3E8' },
    celestial_gate: healed
      ? { base: '#FFFBF0', mid: '#FFF2CC', hi: '#FFFFFF', shade: '#DCEEFF', rim: '#8AD0FA' }
      : { base: '#EEF5FF', mid: '#DCEAFF', hi: '#FFF6CC', shade: '#C0D8F5', rim: '#6EB5E8' },
    // === ARC 8: GRAND FINALE (Dynamic violet-gray → radiant gold #FFD166 & life-green #70E088!) ===
    fading_woods: healed
      ? { base: '#70E088', mid: '#56C472', hi: '#FFE88A', shade: '#43A35D', rim: '#2E7B44' }
      : { base: '#494F5E', mid: '#3A3E52', hi: '#646A7D', shade: '#2D3040', rim: '#212330' },
    gathering: healed
      ? { base: '#84E399', mid: '#70E088', hi: '#FFF3B0', shade: '#52B788', rim: '#3A8E67' }
      : { base: '#5E6B73', mid: '#4E5869', hi: '#8A859C', shade: '#3E4554', rim: '#2F3442' },
    last_gate: healed
      ? { base: '#70E088', mid: '#52B788', hi: '#FFD166', shade: '#3E966B', rim: '#2D6A4F' }
      : { base: '#3F3A52', mid: '#332E47', hi: '#5C5470', shade: '#28233A', rim: '#1F1B2E' },
    heart_forest: healed
      ? { base: '#70E088', mid: '#52C472', hi: '#FFD166', shade: '#3DA35B', rim: '#2B7A43' }
      : { base: '#443C54', mid: '#362F47', hi: '#605573', shade: '#292238', rim: '#1F192B' },
    first_light: healed
      ? { base: '#FFE88A', mid: '#FFD166', hi: '#FFFDF0', shade: '#70E088', rim: '#52B788' }
      : { base: '#3B3054', mid: '#332A4F', hi: '#584878', shade: '#281F40', rim: '#1E1730' },
    // === COZY CAMP HUB (v2.1) ===
    camp_hub: { base: '#8EC984', mid: '#78B672', hi: '#BCE3A1', shade: '#5D985C', rim: '#3F6F42' }
  };
  const pal = palettes[zone.theme] || palettes.sunlit;

  ctx.save();
  // Base meadow wash
  ctx.fillStyle = pal.rim;
  ctx.fillRect(0, 0, cw, ch);

  ctx.translate(margin, margin);

  // Soft outer rim gradient into zone floor
  ctx.fillStyle = pal.shade;
  ctx.beginPath();
  ctx.roundRect(-140, -140, zone.width + 280, zone.height + 280, 90);
  ctx.fill();

  ctx.fillStyle = pal.base;
  ctx.beginPath();
  ctx.roundRect(10, 10, zone.width - 20, zone.height - 20, 48);
  ctx.fill();

  // Layered painterly hill washes (Ogu-style soft rounded patches)
  for (let i = 0; i < 34; i++) {
    const bx = rand() * zone.width;
    const by = rand() * zone.height;
    const rx = 90 + rand() * 170;
    const ry = 60 + rand() * 110;
    ctx.fillStyle = i % 3 === 0 ? pal.hi : i % 3 === 1 ? pal.mid : pal.shade;
    ctx.globalAlpha = i % 3 === 2 ? 0.2 : 0.3;
    ctx.beginPath();
    ctx.ellipse(bx, by, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Hand-drawn clover specks & sunlit wildflowers painted into ground
  for (let i = 0; i < 190; i++) {
    const gx = 40 + rand() * (zone.width - 80);
    const gy = 40 + rand() * (zone.height - 80);
    if (rand() < 0.72) {
      // Little grass tuft stroke
      ctx.strokeStyle = i % 2 === 0 ? pal.shade : '#4F7A4D';
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 3, gy - 6);
      ctx.moveTo(gx + 2, gy);
      ctx.lineTo(gx + 5, gy - 5);
      ctx.stroke();
    } else {
      // Tiny meadow daisy dot
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = i % 4 === 0 ? '#FFF7C2' : i % 3 === 0 ? '#FFD6E0' : '#FFFFFF';
      ctx.beginPath();
      ctx.arc(gx, gy, 2.6 + rand() * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;

  // Organic painted dirt trails with stepping stones & pebbled borders
  if (zone.paths) {
    const isCrystal = zone.arcTheme === 'crystal';
    const isTime = zone.arcTheme === 'time';
    const isCave = zone.arcTheme === 'cave';
    const isKingdom = zone.arcTheme === 'kingdom';
    const isShadow = zone.arcTheme === 'shadow';
    const isCelestial = zone.arcTheme === 'celestial';
    const isFinale = zone.arcTheme === 'finale';
    ctx.fillStyle = isFinale ? (healed ? 'rgba(255, 209, 102, 0.32)' : 'rgba(24, 20, 38, 0.42)') : isCelestial ? 'rgba(124, 198, 242, 0.28)' : isShadow ? 'rgba(18, 16, 30, 0.42)' : isCave ? 'rgba(20, 14, 34, 0.36)' : isTime ? 'rgba(28, 30, 58, 0.34)' : isCrystal ? 'rgba(28, 72, 92, 0.28)' : isKingdom ? 'rgba(244, 211, 94, 0.24)' : 'rgba(72, 92, 54, 0.28)';
    zone.paths.forEach((p) => {
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 4, p.rx + 12, p.ry + 12, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    zone.paths.forEach((p) => {
      const g = ctx.createRadialGradient(p.x, p.y - 10, 12, p.x, p.y, Math.max(p.rx, p.ry));
      if (isFinale) {
        if (healed) {
          g.addColorStop(0, '#FFFDF0');
          g.addColorStop(0.72, '#FFF2B2');
          g.addColorStop(1, '#70E088');
        } else {
          g.addColorStop(0, '#6B6282');
          g.addColorStop(0.72, p.color || '#5C5470');
          g.addColorStop(1, '#3B344D');
        }
      } else if (isCelestial) {
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(0.72, p.color || '#FFFDF5');
        g.addColorStop(1, '#FDE9A6');
      } else if (isShadow) {
        g.addColorStop(0, '#625D82');
        g.addColorStop(0.72, p.color || '#4F4B6B');
        g.addColorStop(1, '#34304A');
      } else if (isCave) {
        g.addColorStop(0, '#7B679E');
        g.addColorStop(0.72, p.color || '#5B4A78');
        g.addColorStop(1, '#3D3054');
      } else if (isKingdom) {
        g.addColorStop(0, '#FFFDF2');
        g.addColorStop(0.72, p.color || '#FFF2D6');
        g.addColorStop(1, '#F4D35E');
      } else if (isTime) {
        g.addColorStop(0, '#F5DFAF');
        g.addColorStop(0.72, p.color || '#E8C587');
        g.addColorStop(1, '#C99658');
      } else if (isCrystal) {
        g.addColorStop(0, '#F1FBFC');
        g.addColorStop(0.72, p.color || '#D4EDF3');
        g.addColorStop(1, '#A4D2DE');
      } else {
        g.addColorStop(0, '#F3E3BD');
        g.addColorStop(0.75, p.color || '#E5CEA1');
        g.addColorStop(1, '#CEB382');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isFinale ? (healed ? 'rgba(255, 209, 102, 0.85)' : 'rgba(184, 192, 255, 0.42)') : isCelestial ? 'rgba(244, 201, 93, 0.65)' : isShadow ? 'rgba(255, 209, 102, 0.38)' : isCave ? 'rgba(200, 162, 255, 0.35)' : isKingdom ? 'rgba(244, 211, 94, 0.65)' : isTime ? 'rgba(62, 44, 39, 0.35)' : isCrystal ? 'rgba(42, 98, 118, 0.28)' : 'rgba(110, 82, 52, 0.28)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 9]);
      ctx.stroke();
      ctx.setLineDash([]);
    });
    zone.paths.forEach((p) => {
      const stoneCount = Math.max(5, Math.floor((p.rx + p.ry) / 56));
      for (let i = 0; i < stoneCount; i++) {
        const sx = p.x + (rand() - 0.5) * p.rx * 1.45;
        const sy = p.y + (rand() - 0.5) * p.ry * 1.2;
        const sw = 10 + rand() * 14;
        const sh = 6 + rand() * 8;
        ctx.fillStyle = isFinale
          ? (healed ? (i % 2 === 0 ? '#FFFDF0' : '#FFD166') : (i % 2 === 0 ? '#7D7496' : '#615878'))
          : isCelestial
          ? (i % 2 === 0 ? '#FFFFFF' : '#FFF3B0')
          : isShadow
          ? (i % 2 === 0 ? '#746F96' : '#585478')
          : isCave
          ? (i % 2 === 0 ? '#9B85C4' : '#736096')
          : isKingdom
            ? (i % 2 === 0 ? '#FFF6DA' : '#F9C6D0')
            : isTime
              ? (i % 2 === 0 ? '#EED7A8' : '#CFA972')
              : isCrystal
                ? (i % 2 === 0 ? '#E5F7FA' : '#C6E4EE')
                : (i % 2 === 0 ? '#DFD4C0' : '#CEC2AA');
        ctx.strokeStyle = 'rgba(62, 44, 39, 0.32)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(sx, sy, sw, sh, (rand() - 0.5) * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });
  }

  // Dappled soft shadows beneath trees & structures
  (zone.decor || []).forEach((d) => {
    if (d.type === 'tree' || d.type === 'treehouse') {
      const r = (d.type === 'treehouse' ? 76 : 58) * (d.scale || 1);
      ctx.fillStyle = 'rgba(34, 52, 36, 0.16)';
      ctx.beginPath();
      ctx.ellipse(d.x + 16, d.y + 8, r, r * 0.42, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Subtle rounded mossy terrace border around map edges
  ctx.strokeStyle = 'rgba(62, 44, 39, 0.25)';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(42, 42, zone.width - 84, zone.height - 84, 42);
  ctx.stroke();

  // Gentle watercolor paper grain stipple across the baked canvas
  ctx.globalAlpha = 0.045;
  for (let i = 0; i < 950; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#FFFDF5' : '#3E2C27';
    ctx.fillRect(rand() * zone.width, rand() * zone.height, 2 + rand() * 3, 2 + rand() * 2);
  }
  ctx.globalAlpha = 1;

  ctx.restore();
  const result = { canvas: off, margin };
  terrainCache.set(key, result);
  return result;
}

export function drawDecorProp(ctx, d, flags, time) {
  const s = d.scale || 1;
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.scale(s, s);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const healed = Boolean(flags.forestHealed);

  switch (d.type) {
    case 'tree': {
      // Ground shadow & gnarled roots
      ctx.fillStyle = 'rgba(36, 50, 34, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, 7, 42, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#80573B';
      ctx.beginPath();
      ctx.moveTo(-18, 6);
      ctx.quadraticCurveTo(-12, -16, -12, -52);
      ctx.lineTo(12, -52);
      ctx.quadraticCurveTo(12, -16, 19, 6);
      ctx.quadraticCurveTo(0, 12, -18, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Bark shading highlight
      ctx.fillStyle = '#9C6D4B';
      ctx.beginPath();
      ctx.roundRect(-8, -46, 7, 44, 3);
      ctx.fill();

      // Multi-tiered lush Ogu-style leaf crown
      const sway = Math.sin(time * 1.4 + d.x * 0.025) * 2.8;
      const darkLeaf = healed ? '#3D9970' : '#3C7A57';
      const midLeaf = healed ? '#52B788' : '#4E9465';
      const hiLeaf = healed ? '#95D5B2' : '#85C484';

      ctx.fillStyle = darkLeaf;
      [[-28 + sway, -54, 28], [28 + sway, -52, 26], [0 + sway, -44, 32]].forEach(([cx, cy, r]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      ctx.fillStyle = midLeaf;
      [[-22 + sway, -70, 27], [22 + sway, -68, 25], [0 + sway, -84, 34]].forEach(([cx, cy, r]) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      // Sunlit crown highlights (no ink outline for soft painterly volume)
      ctx.fillStyle = hiLeaf;
      ctx.globalAlpha = 0.85;
      ctx.beginPath();
      ctx.arc(-10 + sway, -93, 18, 0, Math.PI * 2);
      ctx.arc(14 + sway, -77, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }
    case 'treehouse': {
      ctx.fillStyle = 'rgba(36, 50, 34, 0.24)';
      ctx.beginPath();
      ctx.ellipse(0, 8, 62, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cozy carved trunk house
      ctx.fillStyle = '#8F6243';
      ctx.beginPath();
      ctx.roundRect(-44, -92, 88, 98, 18);
      ctx.fill();
      ctx.stroke();
      // Wooden balcony deck
      ctx.fillStyle = '#C69567';
      ctx.beginPath();
      ctx.roundRect(-52, -38, 104, 12, 5);
      ctx.fill();
      ctx.stroke();
      // Arched door
      ctx.fillStyle = '#5C3D2E';
      ctx.beginPath();
      ctx.arc(0, -10, 17, Math.PI, 0);
      ctx.lineTo(17, 6);
      ctx.lineTo(-17, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath();
      ctx.arc(7, -2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      // Glowing round attic window
      ctx.fillStyle = '#FFE899';
      ctx.beginPath();
      ctx.arc(0, -64, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -64); ctx.lineTo(14, -64);
      ctx.moveTo(0, -78); ctx.lineTo(0, -50);
      ctx.stroke();
      ctx.lineWidth = 2.6;
      // Little bunting flags
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.moveTo(-48, -32);
      ctx.quadraticCurveTo(0, -18, 48, -32);
      ctx.stroke();
      ['#FFADAD', '#FFE066', '#90E0EF'].forEach((c, i) => {
        const fx = -28 + i * 28;
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.moveTo(fx - 7, -27);
        ctx.lineTo(fx + 7, -27);
        ctx.lineTo(fx, -16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      // Lush domed leafy roof
      ctx.fillStyle = '#4E9F6F';
      ctx.beginPath();
      ctx.ellipse(0, -102, 68, 36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#80CE93';
      ctx.beginPath();
      ctx.ellipse(-18, -116, 26, 12, -0.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'waterfall': {
      // Rocky cliff backing
      ctx.fillStyle = '#8D8C84';
      ctx.beginPath();
      ctx.roundRect(-145, -72, 290, 96, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#A8A59B';
      ctx.beginPath();
      ctx.roundRect(-130, -64, 260, 26, 14);
      ctx.fill();
      // Moss cap
      ctx.fillStyle = '#5B9E6D';
      ctx.beginPath();
      ctx.ellipse(-90, -64, 54, 18, 0, 0, Math.PI * 2);
      ctx.ellipse(90, -64, 54, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Cascading turquoise water sheet
      const wg = ctx.createLinearGradient(0, -60, 0, 28);
      wg.addColorStop(0, '#90E0EF');
      wg.addColorStop(0.5, '#48CAE4');
      wg.addColorStop(1, '#ADE8F4');
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.roundRect(-64, -56, 128, 92, 10);
      ctx.fill();
      ctx.stroke();
      // Animated falling foam streaks
      ctx.strokeStyle = 'rgba(255,255,255,0.78)';
      ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const fx = -48 + i * 19;
        const fy = -50 + ((time * 95 + i * 24) % 72);
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx, fy + 16);
        ctx.stroke();
      }
      // Rising mist puffs at bottom
      ctx.fillStyle = 'rgba(240, 252, 255, 0.72)';
      for (let i = 0; i < 5; i++) {
        const mx = -56 + i * 28 + Math.sin(time * 2 + i) * 5;
        const mr = 14 + Math.sin(time * 3 + i) * 4;
        ctx.beginPath();
        ctx.arc(mx, 34, mr, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'fairy_statue': {
      ctx.fillStyle = 'rgba(42,34,28,0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 26, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#C9C4B5';
      ctx.beginPath();
      ctx.roundRect(-20, -14, 40, 20, 6);
      ctx.fill();
      ctx.stroke();
      // Gentle owl/spirit stone sculpture
      ctx.fillStyle = '#DCD8CB';
      ctx.beginPath();
      ctx.ellipse(0, -34, 15, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#74C69D';
      ctx.beginPath();
      ctx.arc(-10, -48, 6, 0, Math.PI * 2);
      ctx.arc(12, -22, 5, 0, Math.PI * 2);
      ctx.fill();
      // Glowing eye gem
      ctx.fillStyle = healed ? '#FFE066' : '#A8DADC';
      ctx.beginPath();
      ctx.arc(0, -38, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'signpost': {
      ctx.fillStyle = 'rgba(42,34,28,0.2)';
      ctx.beginPath();
      ctx.ellipse(0, 5, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7F5539';
      ctx.beginPath();
      ctx.roundRect(-5, -42, 10, 48, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D9B382';
      ctx.beginPath();
      ctx.moveTo(-26, -34);
      ctx.lineTo(18, -34);
      ctx.lineTo(28, -26);
      ctx.lineTo(18, -18);
      ctx.lineTo(-26, -18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C99B66';
      ctx.fillRect(-18, -27, 26, 2.5);
      break;
    }
    case 'bush': {
      ctx.fillStyle = 'rgba(42,34,28,0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 28, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4B8E60';
      ctx.beginPath();
      ctx.arc(-16, -11, 18, 0, Math.PI * 2);
      ctx.arc(16, -10, 17, 0, Math.PI * 2);
      ctx.arc(0, -24, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7EC183';
      ctx.beginPath();
      ctx.arc(-6, -29, 10, 0, Math.PI * 2);
      ctx.fill();
      // Little berries
      ctx.fillStyle = '#FFADAD';
      [[-12, -16], [10, -14], [3, -25]].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'rock': {
      ctx.fillStyle = 'rgba(42,34,28,0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 28, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#A8A397';
      ctx.beginPath();
      ctx.ellipse(0, -10, 26, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#CCC7BA';
      ctx.beginPath();
      ctx.ellipse(-7, -15, 13, 7, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#74C69D';
      ctx.beginPath();
      ctx.arc(14, -18, 7, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'flowers': {
      [[-15, -4, '#FFADAD'], [0, -10, '#FFE066'], [16, -2, '#A8DADC']].forEach(([fx, fy, c]) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(fx, fy, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFDF7';
        ctx.beginPath();
        ctx.arc(fx, fy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'mushroom': {
      ctx.fillStyle = '#FAF3E0';
      ctx.beginPath();
      ctx.roundRect(-5, -14, 10, 15, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F28482';
      ctx.beginPath();
      ctx.arc(0, -13, 16, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFF8EB';
      ctx.beginPath();
      ctx.arc(-6, -19, 3, 0, Math.PI * 2);
      ctx.arc(5, -22, 2.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'lantern': {
      ctx.fillStyle = 'rgba(42,34,28,0.18)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 10, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6B4423';
      ctx.fillRect(-3.5, -46, 7, 47);
      ctx.strokeRect(-3.5, -46, 7, 47);
      ctx.fillStyle = '#FFE885';
      ctx.beginPath();
      ctx.arc(0, -50, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Little cap roof
      ctx.fillStyle = '#52B788';
      ctx.beginPath();
      ctx.arc(0, -56, 10, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }
    // === ARC 2 CRYSTAL LAKE PROPS ===
    case 'crystal_cluster': {
      ctx.fillStyle = 'rgba(20, 48, 66, 0.24)';
      ctx.beginPath(); ctx.ellipse(0, 5, 34, 10, 0, 0, Math.PI * 2); ctx.fill();
      // Left shard
      ctx.fillStyle = '#72EFDD';
      ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(-30, -34); ctx.lineTo(-14, -44); ctx.lineTo(-6, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Right shard
      ctx.fillStyle = '#90E0EF';
      ctx.beginPath(); ctx.moveTo(6, 2); ctx.lineTo(18, -38); ctx.lineTo(30, -24); ctx.lineTo(24, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Center tall crystal
      ctx.fillStyle = '#CAF0F8';
      ctx.beginPath(); ctx.moveTo(-12, 4); ctx.lineTo(0, -64); ctx.lineTo(14, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.globalAlpha = 0.7;
      ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(0, -54); ctx.lineTo(4, -14); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }
    case 'coral_tree': {
      ctx.fillStyle = 'rgba(20, 48, 66, 0.22)';
      ctx.beginPath(); ctx.ellipse(0, 6, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5FA8D3';
      ctx.beginPath(); ctx.roundRect(-10, -44, 20, 50, 8); ctx.fill(); ctx.stroke();
      const sway = Math.sin(time * 1.6 + d.x * 0.02) * 3;
      ctx.fillStyle = '#FFADAD';
      [[-24 + sway, -56, 22], [24 + sway, -54, 20], [0 + sway, -76, 26]].forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = '#FFD6E0';
      ctx.beginPath(); ctx.arc(-8 + sway, -84, 12, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'pearl_shell': {
      ctx.fillStyle = 'rgba(20, 48, 66, 0.22)';
      ctx.beginPath(); ctx.ellipse(0, 5, 28, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E0BBE4';
      ctx.beginPath(); ctx.arc(0, -10, 22, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFDF7';
      ctx.beginPath(); ctx.arc(0, -6, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE8B6';
      ctx.beginPath(); ctx.arc(-3, -9, 3, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'moon_arch': {
      ctx.fillStyle = '#DCEEF2';
      ctx.beginPath();
      ctx.roundRect(-62, -96, 24, 102, 8);
      ctx.roundRect(38, -96, 24, 102, 8);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#BDE0FE';
      ctx.beginPath(); ctx.arc(0, -96, 62, Math.PI, 0); ctx.arc(0, -96, 38, 0, Math.PI, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Glowing crescent moon crest
      ctx.fillStyle = '#FFF7C2';
      ctx.beginPath(); ctx.arc(0, -138, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'moon_lantern': {
      ctx.fillStyle = 'rgba(20, 48, 66, 0.2)';
      ctx.beginPath(); ctx.ellipse(0, 4, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#527988';
      ctx.fillRect(-3.5, -46, 7, 47); ctx.strokeRect(-3.5, -46, 7, 47);
      ctx.fillStyle = '#CCF8FF';
      ctx.beginPath(); ctx.arc(0, -50, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#90E0EF';
      ctx.beginPath(); ctx.arc(0, -56, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    // === ARC 3: RIVER OF LOST TIME PROPS ===
    case 'hourglass_spire': {
      ctx.fillStyle = 'rgba(20, 22, 44, 0.28)';
      ctx.beginPath(); ctx.ellipse(0, 6, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E8A85A';
      ctx.beginPath(); ctx.roundRect(-18, -12, 36, 18, 6); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-18, -86, 36, 14, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#90E0EF';
      ctx.beginPath(); ctx.moveTo(-14, -72); ctx.lineTo(14, -72); ctx.lineTo(0, -44); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(14, -12); ctx.lineTo(-14, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.moveTo(-9, -68); ctx.lineTo(9, -68); ctx.lineTo(0, -49); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(10, -14); ctx.lineTo(-10, -14); ctx.closePath(); ctx.fill();
      break;
    }
    case 'time_lantern': {
      ctx.fillStyle = 'rgba(20, 22, 44, 0.24)';
      ctx.beginPath(); ctx.ellipse(0, 4, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#534034';
      ctx.fillRect(-3.5, -46, 7, 47); ctx.strokeRect(-3.5, -46, 7, 47);
      ctx.fillStyle = '#F7C97E';
      ctx.beginPath(); ctx.arc(0, -50, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B3A67';
      ctx.beginPath(); ctx.arc(0, -56, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case 'upward_waterfall': {
      // Rocky cliff basin
      ctx.fillStyle = '#5B627A';
      ctx.beginPath(); ctx.roundRect(-150, -76, 300, 108, 28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E8A85A';
      ctx.beginPath(); ctx.roundRect(-130, -68, 260, 18, 9); ctx.fill(); ctx.stroke();
      // Turquoise water sheet flowing UPWARD!
      const wg = ctx.createLinearGradient(0, 32, 0, -68);
      wg.addColorStop(0, '#48CAE4');
      wg.addColorStop(0.55, '#72EFDD');
      wg.addColorStop(1, '#FFF3B0');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.roundRect(-72, -64, 144, 102, 12); ctx.fill(); ctx.stroke();
      // Animated UPWARD foam streaks
      ctx.strokeStyle = 'rgba(255,255,255,0.82)'; ctx.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        const fx = -52 + i * 21;
        const fy = 26 - ((time * 95 + i * 22) % 82);
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - 16); ctx.stroke();
      }
      // Rising golden mist sparkles
      ctx.fillStyle = 'rgba(255, 232, 160, 0.7)';
      for (let i = 0; i < 5; i++) {
        const mx = -56 + i * 28 + Math.sin(time * 2 + i) * 5;
        ctx.beginPath(); ctx.arc(mx, -68 + Math.sin(time * 3 + i) * 5, 11, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'ancient_house': {
      ctx.fillStyle = 'rgba(20, 22, 44, 0.28)';
      ctx.beginPath(); ctx.ellipse(0, 8, 58, 18, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E8D5B2';
      ctx.beginPath(); ctx.roundRect(-42, -78, 84, 84, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2B3A67';
      ctx.beginPath(); ctx.moveTo(-58, -74); ctx.lineTo(0, -124); ctx.lineTo(58, -74); ctx.closePath(); ctx.fill(); ctx.stroke();
      // Golden clock emblem on gable
      ctx.fillStyle = '#E8A85A';
      ctx.beginPath(); ctx.arc(0, -94, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE66D';
      ctx.beginPath(); ctx.roundRect(-14, -46, 28, 22, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5C3D2E';
      ctx.beginPath(); ctx.arc(0, -4, 14, Math.PI, 0); ctx.lineTo(14, 6); ctx.lineTo(-14, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    // === ARC 4: THE WHISPERING CAVES PROPS ===
    case 'lavender_crystal': {
      ctx.fillStyle = 'rgba(14, 10, 26, 0.3)';
      ctx.beginPath(); ctx.ellipse(0, 6, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9D79D9';
      ctx.beginPath(); ctx.moveTo(-26, 2); ctx.lineTo(-32, -38); ctx.lineTo(-14, -48); ctx.lineTo(-6, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#B892FF';
      ctx.beginPath(); ctx.moveTo(6, 2); ctx.lineTo(20, -42); ctx.lineTo(32, -26); ctx.lineTo(24, 2); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#C8A2FF';
      ctx.beginPath(); ctx.moveTo(-14, 4); ctx.lineTo(0, -72); ctx.lineTo(16, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F3E8FF'; ctx.globalAlpha = 0.72;
      ctx.beginPath(); ctx.moveTo(-5, -8); ctx.lineTo(0, -58); ctx.lineTo(5, -16); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
      break;
    }
    case 'glowworm_vine': {
      ctx.strokeStyle = '#3E6B6B'; ctx.lineWidth = 4;
      [-32, -10, 12, 34].forEach((vx, idx) => {
        const len = 36 + (idx % 2) * 20;
        ctx.beginPath(); ctx.moveTo(vx, -20); ctx.quadraticCurveTo(vx + Math.sin(time * 2 + idx) * 6, len * 0.4, vx, len); ctx.stroke();
        ctx.fillStyle = '#4CE0D2';
        ctx.beginPath(); ctx.arc(vx, len, 5 + Math.sin(time * 4 + idx) * 1.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(vx, len * 0.5, 3.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
      break;
    }
    case 'dwarven_arch': {
      ctx.fillStyle = '#5E5475';
      ctx.beginPath(); ctx.roundRect(-64, -98, 26, 104, 8); ctx.roundRect(38, -98, 26, 104, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#736590';
      ctx.beginPath(); ctx.arc(0, -98, 64, Math.PI, 0); ctx.arc(0, -98, 38, 0, Math.PI, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4CE0D2';
      ctx.beginPath(); ctx.arc(0, -142, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'crystal_cart': {
      ctx.fillStyle = '#7F5539';
      ctx.beginPath(); ctx.roundRect(-34, -26, 68, 26, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4CE0D2';
      ctx.beginPath(); ctx.moveTo(-22, -26); ctx.lineTo(-10, -48); ctx.lineTo(4, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#C8A2FF';
      ctx.beginPath(); ctx.moveTo(2, -26); ctx.lineTo(14, -52); ctx.lineTo(26, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#463F3A';
      ctx.beginPath(); ctx.arc(-20, 2, 9, 0, Math.PI * 2); ctx.arc(20, 2, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'cave_lantern': {
      ctx.fillStyle = 'rgba(14, 10, 26, 0.24)';
      ctx.beginPath(); ctx.ellipse(0, 4, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4D4263';
      ctx.fillRect(-3.5, -46, 7, 47); ctx.strokeRect(-3.5, -46, 7, 47);
      ctx.fillStyle = '#4CE0D2';
      ctx.beginPath(); ctx.arc(0, -50, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#C8A2FF';
      ctx.beginPath(); ctx.arc(0, -56, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    // === ARC 5: KINGDOM OF FORGOTTEN CREATURES PROPS ===
    case 'pastel_cloud_tree': {
      ctx.fillStyle = 'rgba(62, 44, 39, 0.16)';
      ctx.beginPath(); ctx.ellipse(0, 7, 44, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#C79B6D';
      ctx.beginPath(); ctx.roundRect(-12, -52, 24, 58, 9); ctx.fill(); ctx.stroke();
      const sway = Math.sin(time * 1.3 + d.x * 0.02) * 3;
      ctx.fillStyle = '#F9C6D0';
      [[-28 + sway, -56, 26], [28 + sway, -54, 24], [0 + sway, -82, 34]].forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = '#FFF0F5';
      ctx.beginPath(); ctx.arc(-10 + sway, -90, 16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F4D35E';
      ctx.beginPath(); ctx.arc(16 + sway, -70, 5, 0, Math.PI * 2); ctx.arc(-18 + sway, -60, 4, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'golden_spire': {
      ctx.fillStyle = 'rgba(62, 44, 39, 0.2)';
      ctx.beginPath(); ctx.ellipse(0, 8, 38, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF8EB';
      ctx.beginPath(); ctx.roundRect(-24, -76, 48, 82, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F4D35E';
      ctx.beginPath(); ctx.moveTo(-30, -72); ctx.lineTo(0, -132); ctx.lineTo(30, -72); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F9C6D0';
      ctx.beginPath(); ctx.arc(0, -46, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(0, -134, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'rainbow_arch': {
      const bands = ['#FFADAD', '#FFE066', '#95D5B2', '#90E0EF', '#C8A2FF'];
      bands.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(0, 0, 96 - i * 10, Math.PI, 0); ctx.stroke();
      });
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 101, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 51, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#FFFDF7';
      [[-92, 0], [92, 0]].forEach(([cx, cy]) => {
        ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.arc(cx + 16, cy - 4, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      break;
    }
    case 'phoenix_brazier': {
      ctx.fillStyle = '#F4D35E';
      ctx.beginPath(); ctx.roundRect(-20, -28, 40, 32, 8); ctx.fill(); ctx.stroke();
      const flick = Math.sin(time * 9 + d.x) * 4;
      ctx.fillStyle = '#FF9F1C';
      ctx.beginPath(); ctx.moveTo(-14, -26); ctx.quadraticCurveTo(0, -68 - flick, 14, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE66D';
      ctx.beginPath(); ctx.moveTo(-7, -26); ctx.quadraticCurveTo(0, -50 + flick * 0.4, 7, -26); ctx.closePath(); ctx.fill();
      break;
    }
    case 'royal_lantern': {
      ctx.fillStyle = 'rgba(62, 44, 39, 0.2)';
      ctx.beginPath(); ctx.ellipse(0, 4, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#9E7348';
      ctx.fillRect(-3.5, -46, 7, 47); ctx.strokeRect(-3.5, -46, 7, 47);
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(0, -50, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F9C6D0';
      ctx.beginPath(); ctx.arc(0, -56, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    // === ARC 6: THE DARK FOREST OF SHADOWS PROPS ===
    case 'leafless_tree': {
      ctx.fillStyle = 'rgba(16, 14, 26, 0.28)';
      ctx.beginPath(); ctx.ellipse(0, 6, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4A435E';
      ctx.beginPath(); ctx.moveTo(-14, 6); ctx.quadraticCurveTo(-10, -28, -9, -68); ctx.lineTo(9, -68); ctx.quadraticCurveTo(10, -28, 16, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-4, -56); ctx.quadraticCurveTo(-28, -76, -38, -98);
      ctx.moveTo(4, -60); ctx.quadraticCurveTo(26, -78, 36, -104);
      ctx.moveTo(0, -68); ctx.lineTo(0, -112);
      ctx.stroke();
      ctx.strokeStyle = '#6B6285'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-4, -56); ctx.quadraticCurveTo(-28, -76, -38, -98);
      ctx.moveTo(4, -60); ctx.quadraticCurveTo(26, -78, 36, -104);
      ctx.moveTo(0, -68); ctx.lineTo(0, -112);
      ctx.stroke();
      break;
    }
    case 'memory_stone': {
      ctx.fillStyle = 'rgba(16, 14, 26, 0.28)';
      ctx.beginPath(); ctx.ellipse(0, 6, 30, 10, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#706C87';
      ctx.beginPath(); ctx.arc(0, -30, 22, Math.PI, 0); ctx.lineTo(22, 6); ctx.lineTo(-22, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#52B788';
      ctx.beginPath(); ctx.arc(-10, -44, 7, 0, Math.PI * 2); ctx.arc(14, -12, 6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -24, 7, 0, Math.PI * 2); ctx.stroke();
      break;
    }
    case 'castle_pillar': {
      ctx.fillStyle = 'rgba(16, 14, 26, 0.34)';
      ctx.beginPath(); ctx.ellipse(0, 8, 38, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4B4263';
      ctx.beginPath(); ctx.roundRect(-24, -92, 48, 98, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3B2E58';
      ctx.beginPath(); ctx.moveTo(-30, -88); ctx.lineTo(0, -134); ctx.lineTo(30, -88); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFD166';
      ctx.beginPath(); ctx.arc(0, -60, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'shadow_lantern': {
      ctx.fillStyle = 'rgba(16, 14, 26, 0.28)';
      ctx.beginPath(); ctx.ellipse(0, 4, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3D3752';
      ctx.fillRect(-3.5, -46, 7, 47); ctx.strokeRect(-3.5, -46, 7, 47);
      ctx.fillStyle = '#FFD166';
      ctx.beginPath(); ctx.arc(0, -50, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3B2E58';
      ctx.beginPath(); ctx.arc(0, -56, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    // === ARC 7: CELESTIAL SANCTUARY PROPS ===
    case 'cloud_pillar': {
      ctx.fillStyle = 'rgba(124, 198, 242, 0.24)';
      ctx.beginPath(); ctx.ellipse(0, 8, 36, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.roundRect(-20, -82, 40, 86, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.roundRect(-26, -90, 52, 12, 6); ctx.roundRect(-24, -4, 48, 12, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#90E0EF';
      ctx.beginPath(); ctx.arc(0, -104, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'star_tree': {
      ctx.fillStyle = 'rgba(124, 198, 242, 0.22)';
      ctx.beginPath(); ctx.ellipse(0, 7, 42, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#D4B483';
      ctx.beginPath(); ctx.roundRect(-11, -50, 22, 56, 8); ctx.fill(); ctx.stroke();
      const sway = Math.sin(time * 1.4 + d.x * 0.02) * 3;
      ctx.fillStyle = '#A8E0FF';
      [[-26 + sway, -56, 25], [26 + sway, -54, 23], [0 + sway, -82, 32]].forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(-10 + sway, -90, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(14 + sway, -68, 5.5, 0, Math.PI * 2); ctx.arc(-16 + sway, -58, 4.5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'sky_arch': {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.roundRect(-72, -108, 26, 114, 10); ctx.roundRect(46, -108, 26, 114, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(0, -108, 72, Math.PI, 0); ctx.arc(0, -108, 46, 0, Math.PI, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath(); ctx.arc(0, -158, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'celestial_lantern': {
      ctx.fillStyle = 'rgba(124, 198, 242, 0.22)';
      ctx.beginPath(); ctx.ellipse(0, 4, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#D4B483';
      ctx.fillRect(-3.5, -46, 7, 47); ctx.strokeRect(-3.5, -46, 7, 47);
      ctx.fillStyle = '#FFF3B0';
      ctx.beginPath(); ctx.arc(0, -50, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7CC6F2';
      ctx.beginPath(); ctx.arc(0, -56, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    // === ARC 8: GRAND FINALE PROPS ===
    case 'mother_tree': {
      ctx.fillStyle = 'rgba(24, 20, 38, 0.28)';
      ctx.beginPath(); ctx.ellipse(0, 12, 96, 26, 0, 0, Math.PI * 2); ctx.fill();
      // Massive sacred trunk
      ctx.fillStyle = healed ? '#8A5A3C' : '#4E445C';
      ctx.beginPath();
      ctx.moveTo(-48, 12); ctx.quadraticCurveTo(-30, -40, -28, -98);
      ctx.lineTo(28, -98); ctx.quadraticCurveTo(30, -40, 52, 12);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Giant luminous crown
      const sway = Math.sin(time * 1.2) * 3;
      const cMain = healed ? '#70E088' : '#584B6E';
      const cHi = healed ? '#FFD166' : '#7A6B94';
      ctx.fillStyle = cMain;
      [[-58 + sway, -96, 52], [58 + sway, -96, 50], [0 + sway, -138, 66]].forEach(([cx, cy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
      ctx.fillStyle = cHi;
      ctx.beginPath(); ctx.arc(-18 + sway, -148, 28, 0, Math.PI * 2); ctx.arc(24 + sway, -108, 20, 0, Math.PI * 2); ctx.fill();
      if (healed) {
        const g = ctx.createRadialGradient(0, -110, 16, 0, -110, 150);
        g.addColorStop(0, 'rgba(255, 232, 138, 0.55)'); g.addColorStop(1, 'rgba(112, 224, 136, 0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, -110, 150, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'golden_portal_gate': {
      ctx.fillStyle = healed ? '#FFE066' : '#584B73';
      ctx.beginPath(); ctx.roundRect(-62, -106, 26, 114, 10); ctx.roundRect(36, -106, 26, 114, 10); ctx.fill(); ctx.stroke();
      ctx.fillStyle = healed ? '#FFF3B0' : '#3B2E58';
      ctx.beginPath(); ctx.arc(0, -106, 62, Math.PI, 0); ctx.arc(0, -106, 36, 0, Math.PI, true); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    case 'finale_lantern': {
      ctx.fillStyle = 'rgba(24, 20, 38, 0.22)';
      ctx.beginPath(); ctx.ellipse(0, 4, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6B523E';
      ctx.fillRect(-3.5, -46, 7, 47); ctx.strokeRect(-3.5, -46, 7, 47);
      ctx.fillStyle = healed ? '#FFD166' : '#B8C0FF';
      ctx.beginPath(); ctx.arc(0, -50, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = healed ? '#70E088' : '#3B2E58';
      ctx.beginPath(); ctx.arc(0, -56, 10, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }
    default:
      break;
  }

  ctx.restore();
}

export function drawSketchStone(ctx, x, y, sketched, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  // Glow ring if not sketched yet
  if (!sketched) {
    const pulse = 30 + Math.sin(time * 4.5) * 6;
    ctx.strokeStyle = `rgba(255, 224, 102, ${0.45 + Math.sin(time * 4) * 0.3})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 2, pulse, pulse * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
  }

  // Easel/Stone pedestal
  ctx.fillStyle = '#D9D2C5';
  ctx.beginPath();
  ctx.roundRect(-18, -32, 36, 36, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = sketched ? '#95D5B2' : '#FFF3B0';
  ctx.beginPath();
  ctx.roundRect(-12, -26, 24, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(sketched ? '✅' : '🎨', 0, -16);
  ctx.restore();
}

export function drawGiantTreeDoor(ctx, x, y, open, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;

  // Ancient mossy roots spread wide
  ctx.fillStyle = '#6B4423';
  ctx.beginPath();
  ctx.moveTo(-175, 42);
  ctx.quadraticCurveTo(-150, -90, -88, -142);
  ctx.lineTo(88, -142);
  ctx.quadraticCurveTo(150, -90, 175, 42);
  ctx.quadraticCurveTo(0, 62, -175, 42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Warm bark texture grooves
  ctx.strokeStyle = '#533219';
  ctx.lineWidth = 3;
  [-110, -85, 85, 110].forEach((bx) => {
    ctx.beginPath();
    ctx.moveTo(bx, -90);
    ctx.quadraticCurveTo(bx * 0.9, -20, bx * 1.1, 32);
    ctx.stroke();
  });
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;

  // Multi-layered lush crown
  ctx.fillStyle = '#3D8C63';
  [[-108, -124, 58], [108, -124, 58]].forEach(([lx, ly, r]) => {
    ctx.beginPath();
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.fillStyle = '#52B788';
  [[-66, -150, 56], [66, -150, 56], [0, -168, 72]].forEach(([lx, ly, r]) => {
    ctx.beginPath();
    ctx.arc(lx, ly, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.fillStyle = '#95D5B2';
  ctx.beginPath();
  ctx.arc(-18, -182, 34, 0, Math.PI * 2);
  ctx.fill();

  // Door arch & carved 5-star prophecy runes
  if (open) {
    const g = ctx.createRadialGradient(0, -32, 10, 0, -32, 86);
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.55, '#FFF5B8');
    g.addColorStop(1, '#F4C95D');
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = '#54382A';
  }
  ctx.beginPath();
  ctx.arc(0, -30, 66, Math.PI, 0);
  ctx.lineTo(66, 38);
  ctx.lineTo(-66, 38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (!open) {
    // Glowing circle of 5 tiny stars around center keyhole
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 5 + Math.sin(time) * 0.05;
      ctx.fillStyle = `rgba(255, 224, 102, ${0.55 + Math.sin(time * 3 + i) * 0.35})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 34, -18 + Math.sin(a) * 28, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = `rgba(255, 232, 128, ${0.75 + Math.sin(time * 4.5) * 0.25})`;
    ctx.beginPath();
    ctx.arc(0, -18, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCampfireAndTent(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  // Cozy woven tent off to left
  ctx.save();
  ctx.translate(-92, -16);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#FAF3E0';
  ctx.beginPath();
  ctx.moveTo(-48, 22);
  ctx.lineTo(0, -48);
  ctx.lineTo(48, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F28482';
  ctx.beginPath();
  ctx.moveTo(-24, 22);
  ctx.lineTo(0, -48);
  ctx.lineTo(24, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#54382A';
  ctx.beginPath();
  ctx.moveTo(-14, 22);
  ctx.lineTo(0, -12);
  ctx.lineTo(14, 22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Warm campfire glow
  const glow = ctx.createRadialGradient(0, -12, 8, 0, -12, 110);
  glow.addColorStop(0, 'rgba(255, 215, 110, 0.65)');
  glow.addColorStop(1, 'rgba(255, 160, 60, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -12, 110, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#7F5539';
  ctx.beginPath();
  ctx.roundRect(-28, -4, 56, 12, 5);
  ctx.fill();
  ctx.stroke();

  const f = Math.sin(time * 12) * 4;
  ctx.fillStyle = '#FF9F1C';
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.quadraticCurveTo(0, -50 - f, 18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFE66D';
  ctx.beginPath();
  ctx.moveTo(-9, 0);
  ctx.quadraticCurveTo(0, -30 + f * 0.4, 9, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawGearShrine(ctx, x, y, taken, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#EAE0CC';
  ctx.beginPath();
  ctx.ellipse(0, 6, 62, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFF8EB';
  ctx.beginPath();
  ctx.ellipse(0, -2, 52, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (!taken) {
    const colors = ['#F4C95D', '#5BC0EB', '#F28482', '#74C69D', '#FFE066'];
    colors.forEach((c, i) => {
      const a = (i * Math.PI * 2) / 5 + time * 1.15;
      const ox = Math.cos(a) * 32;
      const oy = -26 + Math.sin(a) * 11;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(ox, oy, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ox - 2.5, oy - 2.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }
  ctx.restore();
}

export function drawRootGate(ctx, x, y, w, h, awake, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  if (awake) {
    ctx.fillStyle = '#74C69D';
    ctx.beginPath();
    ctx.arc(0, -h * 0.48, 36, 0, Math.PI * 2);
    ctx.arc(0, h * 0.48, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Little smiling face at top root
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-8, -h * 0.5, 2.5, 0, Math.PI * 2);
    ctx.arc(8, -h * 0.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, -h * 0.45, 7, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#7F5539';
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 28);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#52B788';
    ctx.beginPath();
    ctx.ellipse(0, -h / 2 + 12, w * 0.56, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Sleepy closed eyes
    ctx.beginPath();
    ctx.arc(-14, -8, 8, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, -8, 8, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.font = 'bold 20px Fredoka, sans-serif';
    ctx.fillStyle = '#FFF8EB';
    ctx.strokeText('Zzz', 16, -42 - (time * 10) % 14);
    ctx.fillText('Zzz', 16, -42 - (time * 10) % 14);
  }
  ctx.restore();
}

export function drawPillar(ctx, x, y, num, lit, showSeq, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  // Base plinth
  ctx.fillStyle = '#BEB6A6';
  ctx.beginPath();
  ctx.roundRect(-30, -8, 60, 18, 6);
  ctx.fill();
  ctx.stroke();
  // Column body
  ctx.fillStyle = lit ? '#FFF3B0' : '#DED7C9';
  ctx.beginPath();
  ctx.roundRect(-24, -72, 48, 68, 10);
  ctx.fill();
  ctx.stroke();
  // Glowing top crystal
  ctx.fillStyle = lit ? '#FFE066' : '#9B8FB0';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.lineTo(15, -76);
  ctx.lineTo(0, -60);
  ctx.lineTo(-15, -76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (showSeq || lit) {
    ctx.fillStyle = INK;
    ctx.font = '800 22px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(num), 0, -34);
  }
  if (showSeq && !lit) {
    ctx.strokeStyle = `rgba(255, 224, 102, ${0.45 + Math.sin(time * 5 + num) * 0.4})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -76, 24, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

// ==================== ARC 2 LANDMARKS ====================
export function drawMoonBeacon(ctx, x, y, lit, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#CBE7F0';
  ctx.beginPath(); ctx.roundRect(-24, -74, 48, 78, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lit ? '#FFF7B8' : '#7D9AA8';
  ctx.beginPath(); ctx.arc(0, -84, lit ? 22 + Math.sin(time * 4) * 2 : 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (lit) {
    const g = ctx.createRadialGradient(0, -84, 8, 0, -84, 72);
    g.addColorStop(0, 'rgba(205, 250, 255, 0.78)');
    g.addColorStop(1, 'rgba(205, 250, 255, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -84, 72, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawClamGate(ctx, x, y, w, h, awake, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  if (awake) {
    ctx.fillStyle = '#90E0EF';
    ctx.beginPath(); ctx.arc(0, -h * 0.48, 34, 0, Math.PI * 2); ctx.arc(0, h * 0.48, 34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else {
    ctx.fillStyle = '#B8C0FF';
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 34); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath(); ctx.arc(0, 0, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-12, -32, 7, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(12, -32, 7, 0.2, Math.PI - 0.2); ctx.stroke();
    ctx.font = 'bold 20px Fredoka, sans-serif'; ctx.fillStyle = '#FFF8EB';
    ctx.strokeText('Zzz', 16, -54 - (time * 10) % 14);
    ctx.fillText('Zzz', 16, -54 - (time * 10) % 14);
  }
  ctx.restore();
}

export function drawMemoryMirror(ctx, x, y, num, lit, showSeq, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillStyle = '#D2ECF2';
  ctx.beginPath(); ctx.roundRect(-24, -76, 48, 78, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lit ? '#FFF7B8' : '#72EFDD';
  ctx.beginPath(); ctx.ellipse(0, -40, 16, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (showSeq || lit) {
    ctx.fillStyle = INK;
    ctx.font = '800 22px Fredoka, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(num), 0, -40);
  }
  if (showSeq && !lit) {
    ctx.strokeStyle = `rgba(205, 250, 255, ${0.5 + Math.sin(time * 5 + num) * 0.4})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, -40, 26, 36, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// ==================== ARC 3 LANDMARKS ====================
export function drawClockStone(ctx, x, y, read, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = '#D9D2C5';
  ctx.beginPath(); ctx.roundRect(-24, -64, 48, 68, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = read ? '#FFE066' : '#90E0EF';
  ctx.beginPath(); ctx.arc(0, -34, 17, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  // Moving clock hands
  const a = read ? time * 1.2 : -time * 2.5;
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(Math.cos(a) * 11, -34 + Math.sin(a) * 11); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(Math.cos(a * 0.25) * 8, -34 + Math.sin(a * 0.25) * 8); ctx.stroke();
  ctx.restore();
}

export function drawLeafBoat(ctx, x, y, unfrozen, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  const spin = unfrozen ? 0 : Math.sin(time * 4) * 0.22;
  ctx.rotate(spin);
  ctx.fillStyle = unfrozen ? '#52B788' : '#7D9AA8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 128, 48, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#D8F3DC'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-98, 0); ctx.lineTo(98, 0); ctx.stroke();
  if (!unfrozen) {
    ctx.fillStyle = 'rgba(144, 224, 239, 0.34)';
    ctx.strokeStyle = '#E8A85A'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, 138, 60, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export function drawHourglassPillar(ctx, x, y, num, lit, showSeq, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = lit ? '#FFE8A3' : '#C9C4B5';
  ctx.beginPath(); ctx.roundRect(-24, -76, 48, 78, 12); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lit ? '#FFE066' : '#72EFDD';
  ctx.beginPath(); ctx.moveTo(-12, -70); ctx.lineTo(12, -70); ctx.lineTo(0, -48); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -48); ctx.lineTo(12, -26); ctx.lineTo(-12, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (showSeq || lit) {
    ctx.fillStyle = INK; ctx.font = '800 22px Fredoka, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(num), 0, -14);
  }
  if (showSeq && !lit) {
    ctx.strokeStyle = `rgba(232, 168, 90, ${0.5 + Math.sin(time * 5 + num) * 0.4})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -48, 28, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// ==================== ARC 4 LANDMARKS ====================
export function drawIllusionWall(ctx, x, y, w, h, revealed, time) {
  ctx.save();
  ctx.translate(x, y);
  if (revealed) {
    ctx.strokeStyle = 'rgba(76, 224, 210, 0.5)'; ctx.lineWidth = 4;
    ctx.setLineDash([8, 8]);
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.setLineDash([]);
  } else {
    ctx.fillStyle = '#4B3A6B';
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = `rgba(200, 162, 255, ${0.45 + Math.sin(time * 4) * 0.3})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

export function drawEchoCrystal(ctx, x, y, num, lit, showSeq, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = lit ? '#FFE066' : '#C8A2FF';
  ctx.beginPath();
  ctx.moveTo(0, -76); ctx.lineTo(22, -38); ctx.lineTo(14, 2); ctx.lineTo(-14, 2); ctx.lineTo(-22, -38);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (showSeq || lit) {
    ctx.fillStyle = INK; ctx.font = '800 20px Fredoka, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(num), 0, -34);
  }
  if (showSeq && !lit) {
    ctx.strokeStyle = `rgba(76, 224, 210, ${0.5 + Math.sin(time * 5 + num) * 0.4})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -38, 28, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// ==================== ARC 5 LANDMARKS ====================
export function drawDragonNest(ctx, x, y, state, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  // Warm woven nest
  ctx.fillStyle = '#B08968';
  ctx.beginPath(); ctx.ellipse(0, 6, 46, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#DDB892';
  ctx.beginPath(); ctx.ellipse(0, 2, 34, 13, 0, 0, Math.PI * 2); ctx.fill();
  if (state === 'mist') {
    ctx.fillStyle = 'rgba(106, 76, 147, 0.5)';
    ctx.beginPath(); ctx.arc(0, -14, 44 + Math.sin(time * 3) * 5, 0, Math.PI * 2); ctx.fill();
  } else if (state === 'clear') {
    ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, -14, 34 + Math.sin(time * 5) * 4, 0, Math.PI * 2); ctx.stroke();
  } else {
    const g = ctx.createRadialGradient(0, -14, 6, 0, -14, 64);
    g.addColorStop(0, 'rgba(244, 211, 94, 0.7)'); g.addColorStop(1, 'rgba(249, 198, 208, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -14, 64, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function drawAncientTablet(ctx, x, y, read, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = read ? '#FFF6DA' : '#DDD6C9';
  ctx.beginPath(); ctx.roundRect(-28, -72, 56, 76, 16); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = read ? '#F4D35E' : '#9B8FB0';
  ctx.lineWidth = 3;
  [-48, -34, -20].forEach((ly) => {
    ctx.beginPath(); ctx.moveTo(-14, ly); ctx.lineTo(14, ly); ctx.stroke();
  });
  if (!read) {
    ctx.strokeStyle = `rgba(244, 211, 94, ${0.45 + Math.sin(time * 4) * 0.35})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -34, 38, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

export function drawPhoenixLantern(ctx, x, y, lit, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = '#F4D35E';
  ctx.beginPath(); ctx.roundRect(-20, -28, 40, 32, 8); ctx.fill(); ctx.stroke();
  if (lit) {
    const g = ctx.createRadialGradient(0, -48, 4, 0, -48, 66);
    g.addColorStop(0, 'rgba(255, 224, 102, 0.85)'); g.addColorStop(1, 'rgba(255, 159, 28, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -48, 66, 0, Math.PI * 2); ctx.fill();
    const fl = Math.sin(time * 10) * 4;
    ctx.fillStyle = '#FF9F1C';
    ctx.beginPath(); ctx.moveTo(-14, -26); ctx.quadraticCurveTo(0, -76 - fl, 14, -26); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE66D';
    ctx.beginPath(); ctx.moveTo(-7, -26); ctx.quadraticCurveTo(0, -54 + fl * 0.4, 7, -26); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = '#9B8FB0';
    ctx.beginPath(); ctx.arc(0, -38, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export function drawUnityPillar(ctx, x, y, num, symbol, lit, showSeq, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = lit ? '#FFF3B0' : '#FAF0DC';
  ctx.beginPath(); ctx.roundRect(-24, -76, 48, 78, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lit ? '#F4D35E' : '#F9C6D0';
  ctx.beginPath(); ctx.arc(0, -82, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 0, -81);
  if (showSeq || lit) {
    ctx.fillStyle = INK; ctx.font = '800 20px Fredoka, sans-serif';
    ctx.fillText(String(num), 0, -34);
  }
  if (showSeq && !lit) {
    ctx.strokeStyle = `rgba(244, 211, 94, ${0.5 + Math.sin(time * 5 + num) * 0.4})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -82, 24, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// ==================== ARC 6 LANDMARKS ====================
export function drawShadowFog(ctx, x, y, cleared, time) {
  if (cleared) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(59, 46, 88, 0.72)';
  ctx.strokeStyle = '#8E7DBE';
  ctx.lineWidth = 3;
  [[-28, 6, 42], [28, -4, 40], [0, -14, 48]].forEach(([cx, cy, r], i) => {
    ctx.beginPath(); ctx.arc(cx + Math.sin(time * 2 + i) * 4, cy, r, 0, Math.PI * 2); ctx.fill();
  });
  ctx.strokeStyle = 'rgba(255, 209, 102, 0.45)';
  ctx.beginPath(); ctx.arc(0, -6, 36 + Math.sin(time * 3.5) * 4, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function drawMemoryLantern(ctx, x, y, lit, symbol, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  if (lit) {
    const g = ctx.createRadialGradient(0, -34, 6, 0, -34, 72);
    g.addColorStop(0, 'rgba(255, 209, 102, 0.8)'); g.addColorStop(1, 'rgba(255, 209, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -34, 72, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#585270';
  ctx.beginPath(); ctx.roundRect(-18, -16, 36, 22, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lit ? '#FFD166' : '#4A4363';
  ctx.beginPath(); ctx.roundRect(-16, -54, 32, 38, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#3B2E58';
  ctx.beginPath(); ctx.moveTo(-24, -52); ctx.lineTo(0, -76); ctx.lineTo(24, -52); ctx.closePath(); ctx.fill(); ctx.stroke();
  if (!lit) {
    ctx.strokeStyle = `rgba(255, 209, 102, ${0.42 + Math.sin(time * 4) * 0.3})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -34, 32, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 0, -34);
  }
  ctx.restore();
}

// ==================== ARC 7 LANDMARKS ====================
export function drawFirstLightTorch(ctx, x, y, lit, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.roundRect(-16, -46, 32, 50, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFE066';
  ctx.beginPath(); ctx.roundRect(-22, -52, 44, 12, 6); ctx.fill(); ctx.stroke();
  if (lit) {
    const g = ctx.createRadialGradient(0, -68, 6, 0, -68, 72);
    g.addColorStop(0, 'rgba(255, 243, 176, 0.92)'); g.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -68, 72, 0, Math.PI * 2); ctx.fill();
    const fl = Math.sin(time * 9) * 4;
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.moveTo(-14, -50); ctx.quadraticCurveTo(0, -104 - fl, 14, -50); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.moveTo(-7, -50); ctx.quadraticCurveTo(0, -78 + fl * 0.4, 7, -50); ctx.closePath(); ctx.fill();
  } else {
    ctx.strokeStyle = `rgba(255, 224, 102, ${0.45 + Math.sin(time * 4) * 0.35})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(0, -62, 26, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

export function drawHistoryCrystal(ctx, x, y, lit, symbol, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  if (lit) {
    const g = ctx.createRadialGradient(0, -34, 6, 0, -34, 72);
    g.addColorStop(0, 'rgba(255, 243, 176, 0.85)'); g.addColorStop(1, 'rgba(124, 198, 242, 0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -34, 72, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = lit ? '#FFE066' : '#A8E0FF';
  ctx.beginPath();
  ctx.moveTo(0, -76); ctx.lineTo(24, -36); ctx.lineTo(14, 4); ctx.lineTo(-14, 4); ctx.lineTo(-24, -36);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  if (!lit) {
    ctx.strokeStyle = `rgba(255, 224, 102, ${0.45 + Math.sin(time * 4) * 0.3})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -36, 30, 0, Math.PI * 2); ctx.stroke();
    ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 0, -36);
  }
  ctx.restore();
}

export function drawStarPillar(ctx, x, y, num, symbol, lit, showSeq, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = lit ? '#FFF3B0' : '#FFFFFF';
  ctx.beginPath(); ctx.roundRect(-24, -76, 48, 78, 14); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lit ? '#FFE066' : '#A8E0FF';
  ctx.beginPath(); ctx.arc(0, -82, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.font = '16px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(symbol, 0, -81);
  if (showSeq || lit) {
    ctx.fillStyle = INK; ctx.font = '800 20px Fredoka, sans-serif';
    ctx.fillText(String(num), 0, -34);
  }
  if (showSeq && !lit) {
    ctx.strokeStyle = `rgba(255, 224, 102, ${0.5 + Math.sin(time * 5 + num) * 0.4})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -82, 24, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

// ==================== ARC 8 LANDMARKS ====================
export function drawMemorySeal(ctx, x, y, num, lit, showSeq, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.fillStyle = lit ? '#FFD166' : '#584B73';
  ctx.beginPath(); ctx.roundRect(-24, -64, 48, 68, 16); ctx.fill(); ctx.stroke();
  ctx.fillStyle = lit ? '#70E088' : '#B8C0FF';
  ctx.beginPath(); ctx.arc(0, -32, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (showSeq || lit) {
    ctx.fillStyle = INK; ctx.font = '800 20px Fredoka, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(num), 0, -31);
  }
  if (showSeq && !lit) {
    ctx.strokeStyle = `rgba(255, 209, 102, ${0.55 + Math.sin(time * 5 + num) * 0.4})`;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -32, 28, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

export function drawReturnTreeDoor(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  const g = ctx.createRadialGradient(0, -24, 8, 0, -24, 90);
  g.addColorStop(0, 'rgba(255, 243, 176, 0.96)'); g.addColorStop(1, 'rgba(112, 224, 136, 0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(0, -24, 90, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
  ctx.fillStyle = '#8A5A3C';
  ctx.beginPath(); ctx.arc(0, -24, 52, Math.PI, 0); ctx.lineTo(52, 28); ctx.lineTo(-52, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFDF0';
  ctx.beginPath(); ctx.arc(0, -22, 36 + Math.sin(time * 4) * 2, Math.PI, 0); ctx.lineTo(36, 28); ctx.lineTo(-36, 28); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

// ==================== OGU-STYLE WATERCOLOR SKETCH POSTCARDS ====================
export function getSketchDataURL(sketchId, unlocked = true, w = 280, h = 160) {
  const key = `${sketchId}_${unlocked ? 1 : 0}_${w}x${h}`;
  if (sketchCache.has(key)) return sketchCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm sketchbook paper
  ctx.fillStyle = unlocked ? '#FFF7E2' : '#EAE2D3';
  ctx.fillRect(0, 0, w, h);

  if (!unlocked) {
    ctx.strokeStyle = 'rgba(62,44,39,0.22)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(62,44,39,0.35)';
    ctx.font = 'bold 34px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🎨 ?', w / 2, h / 2);
    const url = canvas.toDataURL('image/png');
    sketchCache.set(key, url);
    return url;
  }

  ctx.save();
  // Frame clip
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, h - 16, 12);
  ctx.clip();

  // Sky wash per sketch
  const skies = {
    sketch_entrance: ['#CBE9C7', '#FFEFC2'],
    sketch_woods: ['#B7D8C5', '#E9F2D9'],
    sketch_meadow: ['#B9ECFA', '#FFF5D6'],
    sketch_village: ['#C7E5C0', '#FCE8BE'],
    sketch_altar: ['#D8D4F2', '#FFE8B6'],
    sketch_shore: ['#A2E0F2', '#E8FAFF'],
    sketch_islands: ['#7ECAE0', '#DCF7FF'],
    sketch_garden: ['#84DFD8', '#FFF0F5'],
    sketch_palace: ['#4895B8', '#B8E9F5'],
    sketch_mirror: ['#7DD6EC', '#FFF9DB'],
    sketch_river: ['#2B3A67', '#E8A85A'],
    sketch_marsh: ['#2B4A5E', '#72EFDD'],
    sketch_waterfall: ['#2B3A67', '#90E0EF'],
    sketch_canyon: ['#40344A', '#E8A85A'],
    sketch_lost_village: ['#2B3A67', '#F7C97E'],
    sketch_cave_entry: ['#261C38', '#C8A2FF'],
    sketch_glowworm: ['#261C38', '#4CE0D2'],
    sketch_under_lake: ['#261C38', '#736096'],
    sketch_dwarven: ['#3A2E52', '#C8A2FF'],
    sketch_echo_hall: ['#261C38', '#FFE066'],
    sketch_dragon_valley: ['#F9C6D0', '#FFE8B6'],
    sketch_unicorn_forest: ['#E8D6FF', '#DFF5EE'],
    sketch_phoenix_mountain: ['#FFADAD', '#FFE066'],
    sketch_fairy_kingdom: ['#F9C6D0', '#9AE0B4'],
    sketch_royal_palace: ['#FFF2B2', '#F9C6D0'],
    sketch_blackwood: ['#2C3545', '#FFD166'],
    sketch_lost_souls: ['#3B2E58', '#9B85C4'],
    sketch_silent_swamp: ['#2C3545', '#74C69D'],
    sketch_graveyard: ['#3B2E58', '#FFD166'],
    sketch_shadow_castle: ['#2C3545', '#8E7DBE'],
    sketch_sky_islands: ['#7CC6F2', '#FFFFFF'],
    sketch_temple_light: ['#FFF3B0', '#DCEEFF'],
    sketch_garden_stars: ['#A8E0FF', '#FFF8D6'],
    sketch_hall_creation: ['#DCEEFF', '#FFE066'],
    sketch_celestial_gate: ['#FFFFFF', '#FFE066'],
    sketch_fading_woods: ['#494F5E', '#FFD166'],
    sketch_ancient_gathering: ['#70E088', '#F9C6D0'],
    sketch_last_gate: ['#3B2E58', '#FFD166'],
    sketch_heart_forest: ['#70E088', '#FFE066'],
    sketch_first_light: ['#FFD166', '#70E088']
  };
  const [s1, s2] = skies[sketchId] || skies.sketch_entrance;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, s1);
  sky.addColorStop(1, s2);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Rolling ground hill
  ctx.fillStyle = '#74B87E';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.quadraticCurveTo(w * 0.5, h * 0.54, w, h * 0.74);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  if (sketchId === 'sketch_entrance') {
    drawGiantTreeDoor(ctx, w * 0.5, h * 0.84, false, 0);
  } else if (sketchId === 'sketch_woods') {
    drawDecorProp(ctx, { type: 'tree', x: w * 0.22, y: h * 0.82, scale: 0.78 }, {}, 0);
    drawDecorProp(ctx, { type: 'tree', x: w * 0.78, y: h * 0.82, scale: 0.78 }, {}, 0);
    drawGearShrine(ctx, w * 0.5, h * 0.76, false, 0);
  } else if (sketchId === 'sketch_meadow') {
    drawDecorProp(ctx, { type: 'waterfall', x: w * 0.5, y: h * 0.58, scale: 0.75 }, {}, 0);
    ctx.fillStyle = '#62B6CB';
    ctx.fillRect(w * 0.28, h * 0.68, w * 0.44, h * 0.35);
    ctx.fillStyle = '#FFADAD';
    [0.38, 0.5, 0.62].forEach((px) => {
      ctx.beginPath();
      ctx.arc(w * px, h * 0.82, 8, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (sketchId === 'sketch_village') {
    drawDecorProp(ctx, { type: 'treehouse', x: w * 0.34, y: h * 0.86, scale: 0.68 }, {}, 0);
    drawDecorProp(ctx, { type: 'treehouse', x: w * 0.68, y: h * 0.84, scale: 0.62 }, {}, 0);
    drawDecorProp(ctx, { type: 'lantern', x: w * 0.52, y: h * 0.88, scale: 0.72 }, {}, 0);
  } else if (sketchId === 'sketch_altar') {
    drawPillar(ctx, w * 0.25, h * 0.8, 1, true, true, 0);
    drawPillar(ctx, w * 0.75, h * 0.8, 2, true, true, 0);
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.5, 22, 0, Math.PI * 2);
    ctx.fill();
  } else if (sketchId === 'sketch_shore') {
    ctx.fillStyle = '#5FAFB8'; ctx.fillRect(0, h * 0.62, w, h * 0.4);
    drawMoonBeacon(ctx, w * 0.5, h * 0.86, true, 0);
    ctx.fillStyle = '#FFF7C2'; ctx.beginPath(); ctx.arc(w * 0.22, h * 0.28, 18, 0, Math.PI * 2); ctx.fill();
  } else if (sketchId === 'sketch_islands') {
    ctx.fillStyle = '#4C93B0'; ctx.fillRect(0, h * 0.6, w, h * 0.4);
    drawDecorProp(ctx, { type: 'crystal_cluster', x: w * 0.3, y: h * 0.8, scale: 0.75 }, {}, 0);
    drawDecorProp(ctx, { type: 'crystal_cluster', x: w * 0.7, y: h * 0.8, scale: 0.75 }, {}, 0);
  } else if (sketchId === 'sketch_garden') {
    ctx.fillStyle = '#52ACA9'; ctx.fillRect(0, h * 0.6, w, h * 0.4);
    drawDecorProp(ctx, { type: 'coral_tree', x: w * 0.32, y: h * 0.84, scale: 0.75 }, {}, 0);
    drawDecorProp(ctx, { type: 'pearl_shell', x: w * 0.66, y: h * 0.84, scale: 0.8 }, {}, 0);
  } else if (sketchId === 'sketch_palace') {
    ctx.fillStyle = '#3C7E9C'; ctx.fillRect(0, h * 0.55, w, h * 0.45);
    drawDecorProp(ctx, { type: 'moon_arch', x: w * 0.5, y: h * 0.9, scale: 0.75 }, {}, 0);
  } else if (sketchId === 'sketch_mirror') {
    ctx.fillStyle = '#6EC8CE'; ctx.fillRect(0, h * 0.55, w, h * 0.45);
    drawMemoryMirror(ctx, w * 0.28, h * 0.86, 1, true, true, 0);
    drawMemoryMirror(ctx, w * 0.72, h * 0.86, 2, true, true, 0);
    ctx.fillStyle = '#90E0EF'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(w * 0.5, h * 0.24); ctx.lineTo(w * 0.58, h * 0.48); ctx.lineTo(w * 0.5, h * 0.72); ctx.lineTo(w * 0.42, h * 0.48); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (sketchId === 'sketch_river') {
    ctx.fillStyle = '#48CAE4'; ctx.fillRect(0, h * 0.62, w, h * 0.4);
    drawDecorProp(ctx, { type: 'hourglass_spire', x: w * 0.28, y: h * 0.82, scale: 0.78 }, {}, 0);
    drawClockStone(ctx, w * 0.7, h * 0.84, true, 0);
  } else if (sketchId === 'sketch_marsh') {
    ctx.fillStyle = '#2B4A5E'; ctx.fillRect(0, h * 0.6, w, h * 0.4);
    ctx.fillStyle = '#52B788'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(w * 0.5, h * 0.78, 52, 18, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (sketchId === 'sketch_waterfall') {
    drawDecorProp(ctx, { type: 'upward_waterfall', x: w * 0.5, y: h * 0.68, scale: 0.7 }, {}, 0);
  } else if (sketchId === 'sketch_canyon') {
    drawDecorProp(ctx, { type: 'hourglass_spire', x: w * 0.24, y: h * 0.86, scale: 0.8 }, {}, 0);
    drawDecorProp(ctx, { type: 'hourglass_spire', x: w * 0.76, y: h * 0.86, scale: 0.8 }, {}, 0);
    ctx.fillStyle = '#FFE066'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(w * 0.5, h * 0.45, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (sketchId === 'sketch_lost_village') {
    drawDecorProp(ctx, { type: 'ancient_house', x: w * 0.32, y: h * 0.88, scale: 0.68 }, {}, 0);
    drawDecorProp(ctx, { type: 'ancient_house', x: w * 0.68, y: h * 0.88, scale: 0.68 }, {}, 0);
  } else if (sketchId === 'sketch_cave_entry') {
    drawDecorProp(ctx, { type: 'lavender_crystal', x: w * 0.3, y: h * 0.88, scale: 0.85 }, {}, 0);
    drawDecorProp(ctx, { type: 'lavender_crystal', x: w * 0.72, y: h * 0.88, scale: 0.85 }, {}, 0);
  } else if (sketchId === 'sketch_glowworm') {
    drawDecorProp(ctx, { type: 'glowworm_vine', x: w * 0.5, y: h * 0.36, scale: 1.3 }, {}, 0);
  } else if (sketchId === 'sketch_under_lake') {
    ctx.fillStyle = '#4A4373'; ctx.fillRect(0, h * 0.58, w, h * 0.42);
    ctx.fillStyle = '#4CE0D2'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    [0.3, 0.5, 0.7].forEach((px) => { ctx.beginPath(); ctx.ellipse(w * px, h * 0.78, 22, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
  } else if (sketchId === 'sketch_dwarven') {
    drawDecorProp(ctx, { type: 'dwarven_arch', x: w * 0.5, y: h * 0.9, scale: 0.78 }, {}, 0);
    drawDecorProp(ctx, { type: 'crystal_cart', x: w * 0.5, y: h * 0.88, scale: 0.62 }, {}, 0);
  } else if (sketchId === 'sketch_echo_hall') {
    drawEchoCrystal(ctx, w * 0.28, h * 0.86, 1, true, true, 0);
    drawEchoCrystal(ctx, w * 0.72, h * 0.86, 2, true, true, 0);
    ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.48, 22, 0, Math.PI * 2); ctx.fill();
  } else if (sketchId === 'sketch_dragon_valley') {
    drawDecorProp(ctx, { type: 'pastel_cloud_tree', x: w * 0.25, y: h * 0.86, scale: 0.72 }, {}, 0);
    drawDragonNest(ctx, w * 0.58, h * 0.82, 'happy', 0);
  } else if (sketchId === 'sketch_unicorn_forest') {
    drawDecorProp(ctx, { type: 'pastel_cloud_tree', x: w * 0.24, y: h * 0.86, scale: 0.72 }, {}, 0);
    drawAncientTablet(ctx, w * 0.62, h * 0.86, true, 0);
  } else if (sketchId === 'sketch_phoenix_mountain') {
    drawPhoenixLantern(ctx, w * 0.34, h * 0.86, true, 0);
    drawPhoenixLantern(ctx, w * 0.66, h * 0.86, true, 0);
  } else if (sketchId === 'sketch_fairy_kingdom') {
    drawDecorProp(ctx, { type: 'rainbow_arch', x: w * 0.5, y: h * 0.74, scale: 0.8 }, {}, 0);
  } else if (sketchId === 'sketch_royal_palace') {
    drawDecorProp(ctx, { type: 'golden_spire', x: w * 0.28, y: h * 0.88, scale: 0.68 }, {}, 0);
    drawDecorProp(ctx, { type: 'golden_spire', x: w * 0.72, y: h * 0.88, scale: 0.68 }, {}, 0);
    drawDecorProp(ctx, { type: 'rainbow_arch', x: w * 0.5, y: h * 0.76, scale: 0.65 }, {}, 0);
  } else if (sketchId === 'sketch_blackwood') {
    drawDecorProp(ctx, { type: 'leafless_tree', x: w * 0.26, y: h * 0.86, scale: 0.78 }, {}, 0);
    drawDecorProp(ctx, { type: 'shadow_lantern', x: w * 0.56, y: h * 0.86, scale: 0.9 }, {}, 0);
  } else if (sketchId === 'sketch_lost_souls') {
    ctx.fillStyle = '#FFD166';
    [0.32, 0.5, 0.68].forEach((px, i) => {
      ctx.beginPath(); ctx.arc(w * px, h * (0.48 + (i % 2) * 0.14), 12, 0, Math.PI * 2); ctx.fill();
    });
  } else if (sketchId === 'sketch_silent_swamp') {
    ctx.fillStyle = '#242A3A'; ctx.fillRect(0, h * 0.6, w, h * 0.4);
    ctx.fillStyle = '#FFADAD'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5;
    [0.32, 0.5, 0.68].forEach((px) => { ctx.beginPath(); ctx.arc(w * px, h * 0.78, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
  } else if (sketchId === 'sketch_graveyard') {
    drawDecorProp(ctx, { type: 'memory_stone', x: w * 0.34, y: h * 0.86, scale: 0.8 }, {}, 0);
    drawMemoryLantern(ctx, w * 0.66, h * 0.86, true, '🧭', 0);
  } else if (sketchId === 'sketch_shadow_castle') {
    drawDecorProp(ctx, { type: 'castle_pillar', x: w * 0.3, y: h * 0.88, scale: 0.7 }, {}, 0);
    drawDecorProp(ctx, { type: 'castle_pillar', x: w * 0.7, y: h * 0.88, scale: 0.7 }, {}, 0);
    ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.arc(w * 0.5, h * 0.38, 18, 0, Math.PI * 2); ctx.fill();
  } else if (sketchId === 'sketch_sky_islands') {
    drawDecorProp(ctx, { type: 'cloud_pillar', x: w * 0.28, y: h * 0.86, scale: 0.7 }, {}, 0);
    drawDecorProp(ctx, { type: 'star_tree', x: w * 0.72, y: h * 0.86, scale: 0.7 }, {}, 0);
  } else if (sketchId === 'sketch_temple_light') {
    drawFirstLightTorch(ctx, w * 0.34, h * 0.88, true, 0);
    drawFirstLightTorch(ctx, w * 0.66, h * 0.88, true, 0);
  } else if (sketchId === 'sketch_garden_stars') {
    drawDecorProp(ctx, { type: 'star_tree', x: w * 0.3, y: h * 0.86, scale: 0.72 }, {}, 0);
    ctx.fillStyle = '#FFE066';
    [0.5, 0.64, 0.78].forEach((px) => { ctx.beginPath(); ctx.arc(w * px, h * 0.76, 12, 0, Math.PI * 2); ctx.fill(); });
  } else if (sketchId === 'sketch_hall_creation') {
    drawHistoryCrystal(ctx, w * 0.5, h * 0.88, true, '⭐', 0);
  } else if (sketchId === 'sketch_celestial_gate') {
    drawDecorProp(ctx, { type: 'sky_arch', x: w * 0.5, y: h * 0.82, scale: 0.8 }, {}, 0);
  } else if (sketchId === 'sketch_fading_woods') {
    drawDecorProp(ctx, { type: 'leafless_tree', x: w * 0.3, y: h * 0.86, scale: 0.72 }, {}, 0);
    drawDecorProp(ctx, { type: 'tree', x: w * 0.72, y: h * 0.86, scale: 0.72 }, { forestHealed: true }, 0);
  } else if (sketchId === 'sketch_ancient_gathering') {
    drawDecorProp(ctx, { type: 'tree', x: w * 0.25, y: h * 0.86, scale: 0.68 }, { forestHealed: true }, 0);
    drawDecorProp(ctx, { type: 'pastel_cloud_tree', x: w * 0.5, y: h * 0.86, scale: 0.68 }, {}, 0);
    drawDecorProp(ctx, { type: 'star_tree', x: w * 0.75, y: h * 0.86, scale: 0.68 }, {}, 0);
  } else if (sketchId === 'sketch_last_gate') {
    drawDecorProp(ctx, { type: 'golden_portal_gate', x: w * 0.5, y: h * 0.84, scale: 0.78 }, { forestHealed: true }, 0);
  } else if (sketchId === 'sketch_heart_forest') {
    drawDecorProp(ctx, { type: 'mother_tree', x: w * 0.5, y: h * 0.9, scale: 0.56 }, { forestHealed: true }, 0);
  } else if (sketchId === 'sketch_first_light') {
    drawReturnTreeDoor(ctx, w * 0.5, h * 0.8, 0);
  }
  ctx.restore();

  // Hand-drawn ink border
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(8, 8, w - 16, h - 16, 12);
  ctx.stroke();

  const url = canvas.toDataURL('image/png');
  sketchCache.set(key, url);
  return url;
}

// ==================== COZY CAMP SOUVENIRS (v2.1) ====================
export function drawCampSouvenir(ctx, souvenirId, x, y, selected = false, animTime = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Soft shadow
  ctx.fillStyle = 'rgba(46, 36, 30, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 6, 26, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cozy wooden pedestal
  ctx.fillStyle = '#9C6B46';
  ctx.beginPath();
  ctx.ellipse(0, 2, 24, 9.5, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#C9986E';
  ctx.beginPath();
  ctx.ellipse(0, -4, 22, 8.5, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  if (selected) {
    ctx.save();
    ctx.strokeStyle = '#FFE066';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.ellipse(0, 2, 33 + Math.sin(animTime * 5) * 2, 14, 0, animTime * 2, animTime * 2 + Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  const bob = Math.sin(animTime * 2.8 + x * 0.03) * 3;
  ctx.translate(0, -14 + bob);

  if (souvenirId === 'souv_seed') {
    ctx.fillStyle = '#70E088';
    ctx.beginPath(); ctx.ellipse(-7, -10, 9, 5, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(7, -10, 9, 5, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (souvenirId === 'souv_crystal') {
    ctx.fillStyle = '#90E0EF';
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(13, -4); ctx.lineTo(0, 12); ctx.lineTo(-13, -4); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath(); ctx.moveTo(-3, -16); ctx.lineTo(4, -5); ctx.lineTo(-2, 3); ctx.closePath(); ctx.fill();
  } else if (souvenirId === 'souv_heart') {
    ctx.fillStyle = '#72EFDD';
    ctx.beginPath();
    ctx.moveTo(0, 12); ctx.bezierCurveTo(-20, -2, -16, -22, 0, -9); ctx.bezierCurveTo(16, -22, 20, -2, 0, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#E8A85A';
    ctx.beginPath(); ctx.arc(0, -3, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (souvenirId === 'souv_dwarven') {
    const g = ctx.createRadialGradient(0, -6, 2, 0, -6, 22);
    g.addColorStop(0, 'rgba(76, 224, 210, 0.7)'); g.addColorStop(1, 'rgba(76, 224, 210, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -6, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4CE0D2';
    ctx.beginPath(); ctx.roundRect(-10, -18, 20, 22, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#C8A2FF';
    ctx.fillRect(-12, -21, 24, 5); ctx.strokeRect(-12, -21, 24, 5);
  } else if (souvenirId === 'souv_relics') {
    ['#6D597A', '#2A9D8F', '#F28482', '#52B788', '#FFB5A7'].forEach((c, i) => {
      const a = -Math.PI * 0.85 + i * (Math.PI * 0.175);
      const px = Math.cos(a) * 14;
      const py = -8 + Math.sin(a) * 10;
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(px, py, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    ctx.fillStyle = '#FFE066';
    ctx.beginPath(); ctx.arc(0, -2, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (souvenirId === 'souv_memory') {
    ctx.fillStyle = '#FFF3B0';
    ctx.beginPath(); ctx.roundRect(-9, -18, 18, 22, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFD166';
    ctx.beginPath(); ctx.ellipse(0, -8, 4.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#495057';
    ctx.fillRect(-11, -21, 22, 4); ctx.strokeRect(-11, -21, 22, 4);
  } else if (souvenirId === 'souv_first_light') {
    const g = ctx.createRadialGradient(0, -8, 3, 0, -8, 26);
    g.addColorStop(0, 'rgba(255, 244, 158, 0.92)'); g.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -8, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFE066';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 15 : 6.5;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, -8 + Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, -8 + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (souvenirId === 'souv_crown') {
    ctx.fillStyle = '#F4C95D';
    ctx.beginPath();
    ctx.moveTo(-16, 4); ctx.lineTo(-18, -14); ctx.lineTo(-8, -5); ctx.lineTo(0, -19); ctx.lineTo(8, -5); ctx.lineTo(18, -14); ctx.lineTo(16, 4);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ['#6D597A', '#2A9D8F', '#F28482', '#52B788', '#FFB5A7'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(-10 + i * 5, -1, 2.2, 0, Math.PI * 2); ctx.fill();
    });
  }

  ctx.restore();
}

// ==================== ILLUSTRATED 8-ARC WORLD MAP ====================
export function getWorldMapDataURL(currentArcNum = 1, w = 680, h = 340, unlockedArcNums = [1], completedArcNums = []) {
  const uKey = unlockedArcNums.join(',');
  const cKey = completedArcNums.join(',');
  const key = `map_${currentArcNum}_${uKey}_${cKey}_${w}x${h}`;
  if (mapCache.has(key)) return mapCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Warm parchment sea
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.45, 20, w * 0.5, h * 0.5, w * 0.6);
  bg.addColorStop(0, '#FFF5DC');
  bg.addColorStop(1, '#E4CFA3');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Hand-drawn island continent silhouette
  ctx.fillStyle = '#C9E4B8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.08, h * 0.72);
  ctx.bezierCurveTo(w * 0.06, h * 0.34, w * 0.25, h * 0.14, w * 0.52, h * 0.12);
  ctx.bezierCurveTo(w * 0.80, h * 0.08, w * 0.94, h * 0.34, w * 0.92, h * 0.74);
  ctx.bezierCurveTo(w * 0.86, h * 0.90, w * 0.56, h * 0.88, w * 0.34, h * 0.86);
  ctx.bezierCurveTo(w * 0.16, h * 0.88, w * 0.10, h * 0.82, w * 0.08, h * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dotted journey path connecting Arc 1 -> 8
  ctx.strokeStyle = 'rgba(62,44,39,0.55)';
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 7]);
  ctx.beginPath();
  WORLD_ARCS.forEach((a, i) => {
    const px = a.mapPos.x * w;
    const py = a.mapPos.y * h;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.setLineDash([]);

  // Compass rose in corner
  ctx.save();
  ctx.translate(w - 52, 52);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillStyle = '#FFF8EB';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#E63946';
  ctx.beginPath();
  ctx.moveTo(0, -16); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.moveTo(0, 16); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
  ctx.restore();

  // Plot all 8 Arc nodes
  WORLD_ARCS.forEach((a) => {
    const px = a.mapPos.x * w;
    const py = a.mapPos.y * h;
    const active = a.arcNum === currentArcNum;
    const unlocked = unlockedArcNums.includes(a.arcNum);
    const completed = completedArcNums.includes(a.arcNum);
    if (unlocked && (active || completed)) {
      const g = ctx.createRadialGradient(px, py, 6, px, py, active ? 34 : 25);
      g.addColorStop(0, active ? 'rgba(255, 224, 102, 0.95)' : 'rgba(114, 239, 221, 0.65)');
      g.addColorStop(1, 'rgba(255, 224, 102, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, active ? 34 : 25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = unlocked ? a.color : '#9A8F85';
    ctx.strokeStyle = unlocked ? INK : 'rgba(62, 44, 39, 0.55)';
    ctx.lineWidth = active && unlocked ? 3.5 : 2.5;
    ctx.beginPath();
    ctx.arc(px, py, active && unlocked ? 18 : 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (unlocked) {
      ctx.fillStyle = INK;
      ctx.font = `800 ${active ? 15 : 12}px Fredoka, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(a.arcNum), px, py + 1);

      if (completed) {
        ctx.fillStyle = '#FFE066';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(px + 12, py - 11, 6.2, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = INK;
        ctx.font = '800 8px Fredoka, sans-serif';
        ctx.fillText('★', px + 12, py - 10.5);
      }
    } else {
      // Crisp hand-drawn padlock icon on locked nodes
      ctx.strokeStyle = '#FFF8EB';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, py - 2.5, 4.2, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = '#FFF8EB';
      ctx.beginPath();
      ctx.roundRect(px - 5.2, py - 2.5, 10.4, 8, 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(62, 44, 39, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Compact label pill
    ctx.font = '700 10px Fredoka, sans-serif';
    ctx.fillStyle = unlocked ? '#FFFDF7' : 'rgba(245, 238, 224, 0.72)';
    ctx.strokeStyle = unlocked ? INK : 'rgba(62, 44, 39, 0.52)';
    ctx.lineWidth = 3;
    ctx.strokeText(a.region, px, py + 28);
    ctx.fillText(a.region, px, py + 28);
  });

  // Outer border
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const url = canvas.toDataURL('image/png');
  mapCache.set(key, url);
  return url;
}

// ==================== PROLOGUE ILLUSTRATED VIGNETTES ====================
export function getPrologueArtDataURL(slideIdx = 0, w = 520, h = 210) {
  const key = `pro_${slideIdx}_${w}x${h}`;
  if (prologueCache.has(key)) return prologueCache.get(key);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (slideIdx === 0) {
    // Golden First Light Forest
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#9AD4C8');
    sky.addColorStop(0.55, '#FFF3B0');
    sky.addColorStop(1, '#8CC47E');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#FFFDF0';
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.42, 46, 0, Math.PI * 2);
    ctx.fill();
    drawDecorProp(ctx, { type: 'tree', x: w * 0.16, y: h * 0.92, scale: 1.05 }, { forestHealed: true }, 0);
    drawDecorProp(ctx, { type: 'tree', x: w * 0.84, y: h * 0.92, scale: 1.05 }, { forestHealed: true }, 0);
    drawDecorProp(ctx, { type: 'treehouse', x: w * 0.5, y: h * 0.96, scale: 0.72 }, { forestHealed: true }, 0);
  } else if (slideIdx === 1) {
    // The Eternal Shadow gently sweeping over twilight hills
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#3C2F57');
    sky.addColorStop(0.65, '#6D597A');
    sky.addColorStop(1, '#4C635C');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,224,102,0.75)';
    [[0.2, 0.25], [0.4, 0.18], [0.75, 0.22], [0.85, 0.36]].forEach(([sx, sy]) => {
      ctx.beginPath();
      ctx.arc(w * sx, h * sy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    drawDecorProp(ctx, { type: 'tree', x: w * 0.2, y: h * 0.96, scale: 0.95 }, {}, 0);
    drawDecorProp(ctx, { type: 'tree', x: w * 0.8, y: h * 0.96, scale: 0.95 }, {}, 0);
    drawPillar(ctx, w * 0.5, h * 0.92, 1, false, false, 0);
  } else {
    // Giant Tree Door + Glowing Golden Pendant
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#B5DFC4');
    sky.addColorStop(1, '#FFE7A3');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#74B87E';
    ctx.fillRect(0, h * 0.72, w, h * 0.3);
    drawGiantTreeDoor(ctx, w * 0.5, h * 0.88, false, 0);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.72, 4, w * 0.5, h * 0.72, 44);
    g.addColorStop(0, 'rgba(255, 243, 176, 0.95)');
    g.addColorStop(1, 'rgba(255, 224, 102, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.72, 44, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);
  const url = canvas.toDataURL('image/png');
  prologueCache.set(key, url);
  return url;
}
