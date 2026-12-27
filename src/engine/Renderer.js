// Renderer: Ogu-and-the-Secret-Forest-inspired HTML5 Canvas 2D renderer
// Baked watercolor offscreen terrain, reactive swaying grass, butterflies, dust puffs,
// additive lantern halos, foreground corner canopy framing, Y-sorted props & bold #3E2C27 outlines.

import { drawCharacter, drawNPC } from './CharacterArt.js';
import {
  bakeZoneTerrain,
  drawDecorProp,
  drawSketchStone,
  drawGiantTreeDoor,
  drawCampfireAndTent,
  drawGearShrine,
  drawRootGate,
  drawPillar,
  drawMoonBeacon,
  drawClamGate,
  drawMemoryMirror,
  drawClockStone,
  drawLeafBoat,
  drawHourglassPillar,
  drawIllusionWall,
  drawEchoCrystal,
  drawDragonNest,
  drawAncientTablet,
  drawPhoenixLantern,
  drawUnityPillar,
  drawShadowFog,
  drawMemoryLantern,
  drawFirstLightTorch,
  drawHistoryCrystal,
  drawStarPillar,
  drawMemorySeal,
  drawReturnTreeDoor,
  drawCampSouvenir
} from './EnvironmentArt.js';

const INK = '#3E2C27';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 1280;
    this.height = 720;
    this.dpr = 1;
    this.scale = 1;

    this.ambientParticles = [];
    this.butterflies = [];
    this.fxParticles = [];
    this.waves = [];
    this._seedAmbient();
  }

  resize() {
    const rect = this.canvas.parentElement?.getBoundingClientRect();
    this.width = Math.max(320, rect ? rect.width : window.innerWidth);
    this.height = Math.max(240, rect ? rect.height : window.innerHeight);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    const baseScale = Math.min(this.width / 980, this.height / 540);
    this.scale = Math.max(0.62, Math.min(1.18, baseScale));
  }

  screenToWorld(sx, sy, cam) {
    return {
      x: (sx - this.width / 2) / this.scale + cam.x,
      y: (sy - this.height / 2) / this.scale + cam.y
    };
  }

  _seedAmbient() {
    this.ambientParticles = [];
    for (let i = 0; i < 40; i++) {
      this.ambientParticles.push({
        x: Math.random() * 1700,
        y: Math.random() * 1600,
        r: 2 + Math.random() * 3.2,
        speedX: -8 + Math.random() * 16,
        speedY: -10 + Math.random() * 16,
        phase: Math.random() * Math.PI * 2,
        kind: i % 3 === 0 ? 'petal' : 'firefly'
      });
    }

    const bfColors = ['#FFE066', '#FFB5A7', '#A8DADC', '#FFFDF7'];
    this.butterflies = [];
    for (let i = 0; i < 9; i++) {
      this.butterflies.push({
        x: 200 + Math.random() * 1300,
        y: 200 + Math.random() * 1100,
        vx: (Math.random() - 0.5) * 32,
        vy: (Math.random() - 0.5) * 20,
        phase: Math.random() * Math.PI * 2,
        color: bfColors[i % bfColors.length]
      });
    }
  }

  spawnSparkles(x, y, color = '#FFE066', count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
      const spd = 45 + Math.random() * 95;
      this.fxParticles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0.55 + Math.random() * 0.45,
        maxLife: 0.95,
        r: 3 + Math.random() * 4.5,
        color,
        outline: true
      });
    }
  }

  spawnDust(x, y) {
    this.fxParticles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + 2,
      vx: (Math.random() - 0.5) * 18,
      vy: -12 - Math.random() * 14,
      life: 0.42,
      maxLife: 0.42,
      r: 4 + Math.random() * 3.5,
      color: 'rgba(244, 232, 206, 0.85)',
      outline: false
    });
  }

  spawnWave(x, y, maxR = 190, color = '#FFE066', lineWidth = 8) {
    this.waves.push({ x, y, r: 12, maxR, color, lineWidth, life: 0.72, maxLife: 0.72 });
  }

  spawnTapRing(x, y) {
    this.waves.push({ x, y, r: 6, maxR: 34, color: '#FFF3B0', lineWidth: 3.5, life: 0.38, maxLife: 0.38 });
  }

  spawnMagicTouch(x, y) {
    const palettes = ['#FFE066', '#FFB5A7', '#F9C6D0', '#95D5B2', '#72EFDD', '#C8A2FF'];
    const ringColor = palettes[Math.floor(Math.random() * palettes.length)];
    this.waves.push({ x, y, r: 8, maxR: 54, color: ringColor, lineWidth: 4, life: 0.55, maxLife: 0.55 });
    for (let i = 0; i < 12; i++) {
      const ang = (Math.PI * 2 * i) / 12 + Math.random() * 0.35;
      const spd = 35 + Math.random() * 80;
      const col = palettes[(i + Math.floor(Math.random() * 3)) % palettes.length];
      this.fxParticles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 28,
        life: 0.65 + Math.random() * 0.45,
        maxLife: 1.1,
        r: 3.5 + Math.random() * 4.5,
        color: col,
        outline: true
      });
    }
  }

  updateFX(dt, time) {
    this.ambientParticles.forEach((p) => {
      p.x += (p.speedX + Math.sin(time + p.phase) * 10) * dt;
      p.y += (p.speedY + Math.cos(time * 0.8 + p.phase) * 8) * dt;
      if (p.x < 0) p.x = 1680;
      if (p.x > 1680) p.x = 0;
      if (p.y < 0) p.y = 1620;
      if (p.y > 1620) p.y = 0;
    });

    this.butterflies.forEach((b) => {
      b.x += (b.vx + Math.sin(time * 1.4 + b.phase) * 20) * dt;
      b.y += (b.vy + Math.cos(time * 2.1 + b.phase) * 14) * dt;
      if (b.x < 90 || b.x > 1580) b.vx *= -1;
      if (b.y < 90 || b.y > 1500) b.vy *= -1;
    });

    for (let i = this.fxParticles.length - 1; i >= 0; i--) {
      const p = this.fxParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.outline) p.vy += 45 * dt;
      p.life -= dt;
      if (p.life <= 0) this.fxParticles.splice(i, 1);
    }

    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i];
      w.life -= dt;
      const t = 1 - w.life / w.maxLife;
      w.r = 8 + (w.maxR - 8) * (1 - Math.pow(1 - t, 3));
      if (w.life <= 0) this.waves.splice(i, 1);
    }
  }

  render(state) {
    const ctx = this.ctx;
    const {
      zone, cam, party, flags, arc2Flags = {}, arc3Flags = {}, arc4Flags = {}, arc5Flags = {}, arc6Flags = {}, arc7Flags = {}, arc8Flags = {}, sketches = [], time, fadeAlpha,
      pipHelper, hintChar, interactTarget, windActive, altarState, boarState, turtleState, mirrorState, golemState, chronosState, echoGolemState, muralState, griffinState, councilState, knightState, kingState, sentinelState, gateState, tempestState, finaleState, relicsUpgraded = false,
      equippedAccessory = null, campState = null, photoMode = null
    } = state;
    if (!zone) return;

    const isCrystal = zone.arcTheme === 'crystal';
    const isTime = zone.arcTheme === 'time';
    const isCave = zone.arcTheme === 'cave';
    const isKingdom = zone.arcTheme === 'kingdom';
    const isShadow = zone.arcTheme === 'shadow';
    const isCelestial = zone.arcTheme === 'celestial';
    const isFinale = zone.arcTheme === 'finale';
    const isHealed = isFinale
      ? (zone.id === 'heart_of_forest' ? Boolean(arc8Flags.tempestCalmed) : Boolean(arc8Flags.shadowHealed))
      : isCelestial ? Boolean(arc7Flags.truthRevealed) : isShadow ? Boolean(arc6Flags.escapedCastle) : isKingdom ? Boolean(arc5Flags.peaceRestored) : isCave ? Boolean(arc4Flags.muralRevealed) : isTime ? Boolean(arc3Flags.riverFreed) : isCrystal ? Boolean(arc2Flags.crystalFreed) : Boolean(flags.forestHealed);

    ctx.save();
    ctx.fillStyle = isFinale ? (isHealed ? '#52B788' : '#212330') : isCelestial ? (isHealed ? '#8AD0FA' : '#6BC0EE') : isShadow ? (isHealed ? '#3E3A5E' : '#1B202E') : isKingdom ? (isHealed ? '#4E9F72' : '#3D7B5C') : isCave ? (isHealed ? '#3C2D57' : '#160F22') : isTime ? (isHealed ? '#3E5E82' : '#1B2545') : isCrystal ? (isHealed ? '#3F8EA3' : '#235364') : (isHealed ? '#4E9F6F' : '#3B664B');
    ctx.fillRect(0, 0, this.width, this.height);

    // Camera transform
    ctx.translate(this.width / 2, this.height / 2);
    ctx.scale(this.scale, this.scale);
    ctx.translate(-cam.x + (cam.shakeX || 0), -cam.y + (cam.shakeY || 0));

    // 1. Pre-baked Ogu-style painterly watercolor terrain (super fast 60 FPS!)
    const baked = bakeZoneTerrain(zone, isHealed);
    ctx.drawImage(baked.canvas, -baked.margin, -baked.margin);

    // Soft purple mist over Altar / Mirror Lake / Lost Village / Hall of Echoes before freed
    if (zone.id === 'broken_bridge_altar' && !flags.forestHealed) {
      ctx.fillStyle = `rgba(114, 70, 148, ${0.14 + Math.sin(time * 1.5) * 0.035})`;
      ctx.fillRect(0, 0, zone.width, 690);
    }
    if (zone.id === 'mirror_lake' && !arc2Flags.crystalFreed) {
      ctx.fillStyle = `rgba(98, 70, 148, ${0.14 + Math.sin(time * 1.5) * 0.035})`;
      ctx.fillRect(0, 0, zone.width, 650);
    }
    if (zone.id === 'lost_village' && !arc3Flags.riverFreed) {
      ctx.fillStyle = `rgba(43, 58, 103, ${0.2 + Math.sin(time * 1.5) * 0.04})`;
      ctx.fillRect(0, 0, zone.width, 725);
    }
    if (zone.id === 'hall_of_echoes' && !arc4Flags.muralRevealed) {
      ctx.fillStyle = `rgba(38, 28, 56, ${0.22 + Math.sin(time * 1.5) * 0.04})`;
      ctx.fillRect(0, 0, zone.width, 755);
    }

    // 2. River or chasm features
    if (zone.river) this._drawRiver(ctx, zone, time);
    if (zone.chasm) this._drawChasm(ctx, zone, flags, time);

    // 3. Zone-specific ground elements
    this._drawZoneFloorDetails(ctx, zone, flags, arc2Flags, arc3Flags, arc4Flags, arc5Flags, arc6Flags, arc7Flags, arc8Flags, party, altarState, mirrorState, chronosState, muralState, councilState, kingState, gateState, tempestState, finaleState, windActive, time);

    // 4. Reactive swaying tall grass / aquatic reeds
    this._drawGrassPatches(ctx, zone, party, { forestHealed: isHealed }, time);

    // 5. Collect Y-sorted drawables
    const drawList = [];

    (zone.decor || []).forEach((d) => {
      drawList.push({ y: d.y, draw: () => drawDecorProp(ctx, d, { forestHealed: isHealed }, time) });
    });

    if (zone.props?.sketchSpot) {
      const sp = zone.props.sketchSpot;
      const done = sketches.includes(sp.id);
      drawList.push({ y: sp.y, draw: () => drawSketchStone(ctx, sp.x, sp.y, done, time) });
    }

    this._queueZoneObjects(drawList, ctx, zone, flags, arc2Flags, arc3Flags, arc4Flags, arc5Flags, arc6Flags, arc7Flags, arc8Flags, boarState, altarState, turtleState, mirrorState, golemState, chronosState, echoGolemState, muralState, griffinState, councilState, knightState, kingState, sentinelState, gateState, tempestState, finaleState, time, campState);

    // Party members (with blinking + squash-stretch + fireflies + equipped wardrobe accessory)
    party.members.forEach((m, idx) => {
      drawList.push({
        y: m.y,
        draw: () => {
          drawCharacter(ctx, m.id, m.x, m.y, {
            dir: photoMode?.active ? 'down' : m.dir,
            state: photoMode?.active ? 'idle' : m.state,
            animTime: m.animTime,
            powerGlow: m.powerTimer > 0,
            hasGear: flags.hasGear,
            expression: photoMode?.active ? photoMode.pose : null,
            blink: photoMode?.active ? false : m.blinking,
            squash: m.squash || 1,
            accessory: equippedAccessory
          });
          if (idx === 0) {
            ctx.save();
            if (relicsUpgraded) {
              const g = ctx.createRadialGradient(m.x, m.y + 3, 6, m.x, m.y + 3, 38);
              g.addColorStop(0, 'rgba(244, 211, 94, 0.55)');
              g.addColorStop(1, 'rgba(249, 198, 208, 0)');
              ctx.fillStyle = g;
              ctx.beginPath(); ctx.ellipse(m.x, m.y + 3, 38, 16, 0, 0, Math.PI * 2); ctx.fill();
              ctx.strokeStyle = 'rgba(244, 211, 94, 0.96)';
              ctx.lineWidth = 3.5;
              ctx.setLineDash([7, 5]);
              ctx.beginPath();
              ctx.ellipse(m.x, m.y + 3, 27 + Math.sin(time * 4) * 1.5, 11, 0, time * 2, time * 2 + Math.PI * 2);
              ctx.stroke();
              ctx.setLineDash([]);
            } else {
              ctx.strokeStyle = 'rgba(255, 230, 109, 0.9)';
              ctx.lineWidth = 3;
              ctx.beginPath();
              ctx.ellipse(m.x, m.y + 3, 23, 8.8, 0, 0, Math.PI * 2);
              ctx.stroke();
            }
            ctx.restore();
          }
          if (idx === 0 && party.isShielded()) {
            this._drawShieldDome(ctx, m.x, m.y - 26, 62 + Math.sin(time * 6) * 2.5, time);
          }
          if (idx === 0 && party.healFlashTimer > 0) {
            ctx.save();
            ctx.globalAlpha = Math.min(1, party.healFlashTimer);
            ctx.fillStyle = '#FFADAD';
            ctx.font = 'bold 20px Fredoka, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('♥ + Pulih!', m.x, m.y - 78 - (1.2 - party.healFlashTimer) * 18);
            ctx.restore();
          }
        }
      });
    });

    if (pipHelper && pipHelper.active) {
      drawList.push({
        y: pipHelper.y,
        draw: () => {
          drawNPC(ctx, 'pip', pipHelper.x, pipHelper.y, time, { hopping: true });
          this._drawHintBubble(ctx, pipHelper.x, pipHelper.y - 68, pipHelper.icon || hintChar || '✨', time);
        }
      });
    }

    drawList.sort((a, b) => a.y - b.y);
    drawList.forEach((item) => item.draw());

    // 6. Additive lantern / moon-lantern / time-lantern / cave-lantern glow halos
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    (zone.decor || []).forEach((d) => {
      if (d.type === 'lantern' || d.type === 'moon_lantern' || d.type === 'time_lantern' || d.type === 'cave_lantern' || d.type === 'royal_lantern' || d.type === 'shadow_lantern' || d.type === 'celestial_lantern' || d.type === 'finale_lantern') {
        const g = ctx.createRadialGradient(d.x, d.y - 50, 4, d.x, d.y - 50, 62 + Math.sin(time * 3 + d.x) * 4);
        if (d.type === 'finale_lantern') {
          g.addColorStop(0, isHealed ? 'rgba(255, 209, 102, 0.7)' : 'rgba(184, 192, 255, 0.45)');
          g.addColorStop(1, isHealed ? 'rgba(112, 224, 136, 0)' : 'rgba(59, 46, 88, 0)');
        } else if (d.type === 'celestial_lantern') {
          g.addColorStop(0, 'rgba(255, 243, 176, 0.56)');
          g.addColorStop(1, 'rgba(124, 198, 242, 0)');
        } else if (d.type === 'shadow_lantern') {
          g.addColorStop(0, 'rgba(255, 209, 102, 0.56)');
          g.addColorStop(1, 'rgba(255, 209, 102, 0)');
        } else if (d.type === 'royal_lantern') {
          g.addColorStop(0, 'rgba(244, 211, 94, 0.48)');
          g.addColorStop(1, 'rgba(249, 198, 208, 0)');
        } else if (d.type === 'cave_lantern') {
          g.addColorStop(0, 'rgba(76, 224, 210, 0.44)');
          g.addColorStop(1, 'rgba(200, 162, 255, 0)');
        } else if (d.type === 'moon_lantern') {
          g.addColorStop(0, 'rgba(180, 245, 255, 0.36)');
          g.addColorStop(1, 'rgba(114, 239, 221, 0)');
        } else if (d.type === 'time_lantern') {
          g.addColorStop(0, 'rgba(232, 168, 90, 0.42)');
          g.addColorStop(1, 'rgba(232, 168, 90, 0)');
        } else {
          g.addColorStop(0, 'rgba(255, 224, 120, 0.34)');
          g.addColorStop(1, 'rgba(255, 190, 80, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(d.x, d.y - 50, 66, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();

    // 7. Waves & FX particles
    this.waves.forEach((w) => {
      const alpha = Math.max(0, w.life / w.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = w.color;
      ctx.lineWidth = w.lineWidth * alpha + 1.5;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    this.fxParticles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      if (p.outline) {
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      ctx.restore();
    });

    // 8. Fluttering butterflies
    this.butterflies.forEach((b) => {
      if (b.x > zone.width || b.y > zone.height) return;
      const flap = Math.abs(Math.sin(time * 13 + b.phase));
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.fillStyle = b.color;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(-4 * flap, -2, 5 * flap + 1, 3.5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(4 * flap, -2, 5 * flap + 1, 3.5, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 9. Ambient particles per Arc theme
    this.ambientParticles.forEach((p) => {
      if (p.x > zone.width + 60 || p.y > zone.height + 60) return;
      ctx.save();
      if (isFinale) {
        const pulse = 0.55 + Math.sin(time * 3.8 + p.phase) * 0.4;
        ctx.globalAlpha = pulse;
        const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * (isHealed ? 4.2 : 3.4));
        if (isHealed) {
          if (p.kind === 'petal') { g.addColorStop(0, '#70E088'); g.addColorStop(1, 'rgba(112, 224, 136, 0)'); }
          else { g.addColorStop(0, '#FFD166'); g.addColorStop(1, 'rgba(255, 209, 102, 0)'); }
        } else {
          if (p.kind === 'petal') { g.addColorStop(0, '#8E7DBE'); g.addColorStop(1, 'rgba(59, 46, 88, 0)'); }
          else { g.addColorStop(0, '#FFD166'); g.addColorStop(1, 'rgba(255, 209, 102, 0)'); }
        }
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2); ctx.fill();
      } else if (isCelestial) {
        const pulse = 0.55 + Math.sin(time * 3.8 + p.phase) * 0.4;
        ctx.globalAlpha = pulse;
        const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * 3.6);
        if (p.kind === 'petal') {
          g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, 'rgba(168, 224, 255, 0)');
        } else {
          g.addColorStop(0, '#FFF8B0'); g.addColorStop(1, 'rgba(255, 224, 102, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.6, 0, Math.PI * 2); ctx.fill();
      } else if (isShadow) {
        const pulse = 0.48 + Math.sin(time * 3.4 + p.phase) * 0.4;
        ctx.globalAlpha = pulse;
        const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * 3.6);
        if (p.kind === 'petal') {
          g.addColorStop(0, '#B8C0FF'); g.addColorStop(1, 'rgba(142, 125, 190, 0)');
        } else {
          g.addColorStop(0, '#FFD166'); g.addColorStop(1, 'rgba(255, 209, 102, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.6, 0, Math.PI * 2); ctx.fill();
      } else if (isKingdom) {
        if (p.kind === 'petal') {
          ctx.translate(p.x, p.y);
          ctx.rotate(time * 1.1 + p.phase);
          ctx.fillStyle = 'rgba(249, 198, 208, 0.9)';
          ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.5, p.r * 0.85, 0, 0, Math.PI * 2); ctx.fill();
        } else {
          const pulse = 0.55 + Math.sin(time * 3.8 + p.phase) * 0.4;
          ctx.globalAlpha = pulse;
          const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * 3.8);
          g.addColorStop(0, '#FFF8B0'); g.addColorStop(1, 'rgba(244, 211, 94, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.8, 0, Math.PI * 2); ctx.fill();
        }
      } else if (isCave) {
        const pulse = 0.45 + Math.sin(time * 3.6 + p.phase) * 0.45;
        ctx.globalAlpha = pulse;
        const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * 3.8);
        if (p.kind === 'petal') {
          g.addColorStop(0, '#4CE0D2');
          g.addColorStop(1, 'rgba(76, 224, 210, 0)');
        } else {
          g.addColorStop(0, '#E8D6FF');
          g.addColorStop(1, 'rgba(200, 162, 255, 0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.8, 0, Math.PI * 2); ctx.fill();
      } else if (isTime) {
        if (p.kind === 'petal') {
          const pulse = 0.4 + Math.sin(time * 3 + p.phase) * 0.35;
          ctx.globalAlpha = pulse;
          ctx.fillStyle = '#E8A85A';
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 0.9, 0, Math.PI * 2); ctx.fill();
        } else {
          const pulse = 0.55 + Math.sin(time * 3.8 + p.phase) * 0.4;
          ctx.globalAlpha = pulse;
          const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * 3.5);
          g.addColorStop(0, '#FFE8A3');
          g.addColorStop(1, 'rgba(232, 168, 90, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.5, 0, Math.PI * 2); ctx.fill();
        }
      } else if (isCrystal) {
        if (p.kind === 'petal') {
          ctx.strokeStyle = 'rgba(220, 252, 255, 0.72)';
          ctx.fillStyle = 'rgba(180, 244, 255, 0.25)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 1.45, 0, Math.PI * 2);
          ctx.fill(); ctx.stroke();
        } else {
          const pulse = 0.5 + Math.sin(time * 3.4 + p.phase) * 0.44;
          ctx.globalAlpha = pulse;
          const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * 3.6);
          g.addColorStop(0, '#E0FBFF');
          g.addColorStop(1, 'rgba(114, 239, 221, 0)');
          ctx.fillStyle = g;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.6, 0, Math.PI * 2); ctx.fill();
        }
      } else if (p.kind === 'petal') {
        ctx.translate(p.x, p.y);
        ctx.rotate(time + p.phase);
        ctx.fillStyle = flags.forestHealed ? 'rgba(255, 200, 210, 0.85)' : 'rgba(255, 240, 210, 0.72)';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.4, p.r * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        const pulse = 0.5 + Math.sin(time * 3 + p.phase) * 0.42;
        ctx.globalAlpha = pulse;
        const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.r * 3.6);
        g.addColorStop(0, '#FFF8B0');
        g.addColorStop(1, 'rgba(255, 224, 102, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // 10. Interact prompt arrow above target
    if (interactTarget) {
      const bob = Math.sin(time * 5.2) * 5;
      ctx.save();
      ctx.fillStyle = '#FFF8EB';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.6;
      const text = interactTarget.label || 'Aksi';
      ctx.font = '800 13px Fredoka, sans-serif';
      const tw = ctx.measureText(text).width + 24;
      const bx = interactTarget.x - tw / 2;
      const by = interactTarget.y - 74 + bob;
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 27, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, interactTarget.x, by + 14);
      ctx.restore();
    }

    ctx.restore();

    // 11. Screen-space beams
    this._drawSunbeams(ctx, zone, flags, isCrystal, isTime, isCave, isKingdom, isShadow, isCelestial, isFinale, isHealed, time);

    // 12. Subtle corner canopy framing
    this._drawCornerCanopy(ctx, flags, isCrystal, isTime, isCave, isKingdom, isShadow, isCelestial, isFinale, isHealed, time);

    // 12.5 Kana Pendant Light Circle illumination in Arc 6 (The Dark Forest)
    if (isShadow) {
      const lx = (party.leader.x - cam.x) * this.scale + this.width / 2;
      const ly = (party.leader.y - 20 - cam.y) * this.scale + this.height / 2;
      const baseR = (party.lightTimer > 0 || arc6Flags.escapedCastle) ? 340 : 195;
      const outerAlpha = arc6Flags.escapedCastle ? 0.14 : 0.42;
      const lamp = ctx.createRadialGradient(lx, ly, baseR * 0.25, lx, ly, baseR * 1.45);
      lamp.addColorStop(0, 'rgba(255, 209, 102, 0.08)');
      lamp.addColorStop(0.55, `rgba(44, 53, 69, ${(outerAlpha * 0.4).toFixed(2)})`);
      lamp.addColorStop(1, `rgba(28, 24, 44, ${outerAlpha})`);
      ctx.fillStyle = lamp;
      ctx.fillRect(0, 0, this.width, this.height);
    }

    // 13. Warm storybook vignette
    const vig = ctx.createRadialGradient(
      this.width / 2, this.height / 2, Math.min(this.width, this.height) * 0.36,
      this.width / 2, this.height / 2, Math.max(this.width, this.height) * 0.74
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(38, 28, 22, 0.22)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.width, this.height);

    if (photoMode?.active && photoMode.frame !== 'none') {
      this._drawPhotoFrame(ctx, photoMode.frame, photoMode.zoneName || zone.name);
    }

    if (fadeAlpha > 0.01) {
      ctx.fillStyle = `rgba(38, 56, 44, ${Math.min(1, fadeAlpha)})`;
      ctx.fillRect(0, 0, this.width, this.height);
    }
  }

  _drawGrassPatches(ctx, zone, party, flags, time) {
    if (!zone.grassPatches) return;
    const bladeColor = flags.forestHealed ? '#489F66' : '#418259';
    const bladeHi = flags.forestHealed ? '#85D095' : '#73B579';

    zone.grassPatches.forEach((patch) => {
      // Calculate bend impulse when any party member walks near the patch
      let push = 0;
      party.members.forEach((m) => {
        const dx = patch.x - m.x;
        const dy = patch.y - m.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 42) {
          push += (dx >= 0 ? 1 : -1) * (1 - dist / 42) * 0.65;
        }
      });

      const count = patch.count || 5;
      for (let i = 0; i < count; i++) {
        const ox = (i - count / 2) * 10;
        const oy = (i % 2) * 8;
        const sway = Math.sin(time * 2.2 + patch.x * 0.05 + i) * 0.14 + push;
        ctx.save();
        ctx.translate(patch.x + ox, patch.y + oy);
        ctx.rotate(sway);
        ctx.fillStyle = i % 2 === 0 ? bladeColor : bladeHi;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-4, 0);
        ctx.quadraticCurveTo(-2, -16, 0, -22 - (i % 2) * 4);
        ctx.quadraticCurveTo(3, -15, 4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  _drawCornerCanopy(ctx, flags, isCrystal, isTime, isCave, isKingdom, isShadow, isCelestial, isFinale, isHealed, time) {
    const col = isFinale
      ? (isHealed ? 'rgba(112, 224, 136, 0.36)' : 'rgba(32, 26, 48, 0.45)')
      : isCelestial
      ? 'rgba(255, 255, 255, 0.48)'
      : isShadow
        ? 'rgba(28, 26, 44, 0.48)'
      : isKingdom
        ? 'rgba(249, 198, 208, 0.34)'
      : isCave
        ? 'rgba(24, 16, 40, 0.45)'
        : isTime
          ? 'rgba(30, 38, 72, 0.42)'
          : isCrystal
            ? 'rgba(26, 86, 106, 0.36)'
            : (flags.forestHealed ? 'rgba(42, 108, 68, 0.36)' : 'rgba(34, 72, 48, 0.38)');
    const sway = Math.sin(time * 0.8) * 6;
    ctx.save();
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(-18 + sway, -12, 68, 0, Math.PI * 2);
    ctx.arc(38 + sway, -24, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(this.width + 18 - sway, -12, 68, 0, Math.PI * 2);
    ctx.arc(this.width - 38 - sway, -24, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawRiver(ctx, zone, time) {
    const { x, w } = zone.river;
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    if (zone.id === 'the_last_gate') {
      g.addColorStop(0, '#332E47');
      g.addColorStop(0.5, '#6D597A');
      g.addColorStop(1, '#332E47');
    } else if (zone.id === 'sky_islands' || zone.id === 'garden_of_stars') {
      g.addColorStop(0, '#7CC6F2');
      g.addColorStop(0.5, '#C8EAFF');
      g.addColorStop(1, '#7CC6F2');
    } else if (zone.id === 'silent_swamp') {
      g.addColorStop(0, '#232B3A');
      g.addColorStop(0.5, '#354052');
      g.addColorStop(1, '#232B3A');
    } else if (zone.id === 'fairy_kingdom') {
      g.addColorStop(0, '#90E0EF');
      g.addColorStop(0.5, '#F9C6D0');
      g.addColorStop(1, '#B8E0FF');
    } else {
      g.addColorStop(0, '#4CA2CB');
      g.addColorStop(0.5, '#6CD0DE');
      g.addColorStop(1, '#4CA2CB');
    }
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, w, zone.height);

    // Sunlit sandy banks with soft ink edge
    ctx.fillStyle = '#EBD9AE';
    ctx.fillRect(x - 18, 0, 24, zone.height);
    ctx.fillRect(x + w - 6, 0, 24, zone.height);
    ctx.strokeStyle = 'rgba(62,44,39,0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 6, 0); ctx.lineTo(x + 6, zone.height);
    ctx.moveTo(x + w - 6, 0); ctx.lineTo(x + w - 6, zone.height);
    ctx.stroke();

    // Animated glistening ripples
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 18; i++) {
      const rx = x + 36 + ((i * 87) % (w - 72));
      const ry = ((i * 95 + time * 42) % (zone.height + 60)) - 30;
      ctx.beginPath();
      ctx.moveTo(rx - 14, ry);
      ctx.quadraticCurveTo(rx, ry + 6, rx + 14, ry);
      ctx.stroke();
    }
  }

  _drawChasm(ctx, zone, flags, time) {
    const { y, h } = zone.chasm;
    ctx.fillStyle = '#3D405B';
    ctx.fillRect(0, y, zone.width, h);
    ctx.fillStyle = '#2B2E45';
    ctx.fillRect(0, y + 20, zone.width, h - 40);
    ctx.strokeStyle = '#6D597A';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, y); ctx.lineTo(zone.width, y);
    ctx.moveTo(0, y + h); ctx.lineTo(zone.width, y + h);
    ctx.stroke();

    if (flags.bridgeBuilt) {
      const bx = zone.props.bridgeSpot.x;
      ctx.fillStyle = '#84A59D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(bx - 76, y - 14, 152, h + 28, 22);
      ctx.fill(); ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const fy = y + i * 28;
        ctx.fillStyle = i % 2 === 0 ? '#FFADAD' : '#FFE066';
        ctx.beginPath();
        ctx.arc(bx - 64, fy, 8, 0, Math.PI * 2);
        ctx.arc(bx + 64, fy, 8, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      }
    } else {
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 102, ${0.55 + Math.sin(time * 4) * 0.35})`;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.strokeRect(zone.props.bridgeSpot.x - 70, y - 10, 140, h + 20);
      ctx.restore();
    }
  }

  _drawZoneFloorDetails(ctx, zone, flags, arc2Flags, arc3Flags, arc4Flags, arc5Flags, arc6Flags, arc7Flags, arc8Flags, party, altarState, mirrorState, chronosState, muralState, councilState, kingState, gateState, tempestState, finaleState, windActive, time) {
    // === ARC 8 FLOOR DETAILS ===
    if (zone.id === 'fading_woods') {
      if (party.isInsightActive() || arc8Flags.woodsTrail || arc8Flags.fadingDone) {
        ctx.save();
        zone.props.reunionTrail.forEach((pt, idx) => {
          ctx.globalAlpha = 0.55 + Math.sin(time * 5 - idx * 0.6) * 0.4;
          ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 10, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      zone.props.dimFogs.forEach((df, i) => drawShadowFog(ctx, df.x, df.y, Boolean(arc8Flags.fogs?.[i]), time));
      if (arc8Flags.fadingDone) this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFD166', time, 'Ancient Gathering');
    }
    if (zone.id === 'ancient_gathering') {
      const doneList = [arc8Flags.ally1, arc8Flags.ally2, arc8Flags.ally3];
      const posList = [zone.props.group1Forest, zone.props.group2TimeCave, zone.props.group3KingdomSky];
      doneList.forEach((ok, idx) => {
        if (ok) {
          ctx.save(); ctx.strokeStyle = 'rgba(255, 209, 102, 0.72)'; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(posList[idx].x, posList[idx].y); ctx.lineTo(zone.props.portalExit.x, zone.props.portalExit.y); ctx.stroke(); ctx.restore();
        }
      });
      if (arc8Flags.alliesUnited >= 3) this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#70E088', time, 'The Last Gate');
    }
    if (zone.id === 'the_last_gate') {
      const wz = zone.props.windZone;
      if (!arc8Flags.gateBridgeDone) {
        ctx.save();
        ctx.fillStyle = windActive ? 'rgba(142, 125, 190, 0.24)' : 'rgba(142, 125, 190, 0.06)';
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        if (windActive) {
          ctx.strokeStyle = 'rgba(220, 210, 255, 0.8)'; ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) {
            const wy = wz.y + 30 + i * 46;
            const wx = wz.x + ((time * 240 + i * 65) % wz.w);
            ctx.beginPath(); ctx.moveTo(Math.max(wz.x, wx - 42), wy); ctx.lineTo(Math.min(wz.x + wz.w, wx), wy); ctx.stroke();
          }
        }
        ctx.restore();
      }
      zone.props.gatePads.forEach((pad, i) => {
        const st = arc8Flags.gatePads?.[i] || 'mist';
        ctx.save(); ctx.translate(pad.x, pad.y);
        if (st === 'bloom') {
          ctx.fillStyle = '#FFD166'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(0, 0, pad.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#70E088'; ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (st === 'glow') {
          ctx.fillStyle = '#90E0EF'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(59, 46, 88, 0.56)';
          ctx.beginPath(); ctx.arc(0, 0, 48 + Math.sin(time * 3 + i) * 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
      if (arc8Flags.gateUnlocked) this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFD166', time, 'Heart of Forest');
    }
    if (zone.id === 'heart_of_forest' && arc8Flags.tempestCalmed) {
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFD166', time, 'First Light');
    }
    if (zone.id === 'first_light_chamber') {
      const c = zone.props.altarCenter;
      ctx.save();
      ctx.fillStyle = arc8Flags.shadowHealed ? '#FFF6CC' : '#4B3E69';
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(c.x, c.y, 175, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = arc8Flags.shadowHealed ? '#70E088' : '#FFD166';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(c.x, c.y, 118, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (finaleState && finaleState.bloomDone) {
        ctx.save(); ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 7;
        zone.props.memorySeals.forEach((s) => { ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(c.x, c.y); ctx.stroke(); });
        ctx.restore();
      }
      if (finaleState && finaleState.phase === 'waves' && finaleState.windTelegraph > 0) {
        ctx.save();
        const r = 100 + (1 - finaleState.windTelegraph / 2.2) * 230;
        ctx.strokeStyle = `rgba(184, 192, 255, ${0.58 + Math.sin(time * 12) * 0.2})`;
        ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (finaleState && finaleState.phase === 'light') {
        ctx.save(); ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(c.x, c.y, 50 + Math.sin(time * 5) * 7, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }

    // === ARC 7 FLOOR DETAILS ===
    if (zone.id === 'sky_islands') {
      const wz = zone.props.windZone;
      if (!arc7Flags.cloudsDone) {
        ctx.save();
        ctx.fillStyle = windActive ? 'rgba(124, 198, 242, 0.24)' : 'rgba(124, 198, 242, 0.06)';
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        if (windActive) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) {
            const wy = wz.y + 30 + i * 46;
            const wx = wz.x + ((time * 240 + i * 65) % wz.w);
            ctx.beginPath(); ctx.moveTo(Math.max(wz.x, wx - 42), wy); ctx.lineTo(Math.min(wz.x + wz.w, wx), wy); ctx.stroke();
          }
        }
        ctx.restore();
      }
      zone.props.cloudPads.forEach((pad, i) => {
        const solid = arc7Flags.clouds?.[i] === 'solid';
        ctx.save(); ctx.translate(pad.x, pad.y);
        ctx.fillStyle = solid ? '#FFFFFF' : 'rgba(255,255,255,0.4)';
        ctx.strokeStyle = solid ? INK : '#7CC6F2'; ctx.lineWidth = 3.2;
        ctx.beginPath(); ctx.arc(0, 0, solid ? pad.r : 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (solid) {
          ctx.fillStyle = '#FFE066';
          ctx.beginPath(); ctx.arc(-14, -10, 5, 0, Math.PI * 2); ctx.arc(16, 8, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFE066', time, 'Temple Light');
    }
    if (zone.id === 'temple_first_light' && arc7Flags.templeDone) {
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFE066', time, 'Garden Stars');
    }
    if (zone.id === 'garden_of_stars') {
      if (party.isInsightActive() || arc7Flags.starMapRevealed) {
        ctx.save();
        zone.props.starTrail.forEach((pt, idx) => {
          ctx.globalAlpha = 0.55 + Math.sin(time * 5 - idx * 0.6) * 0.4;
          ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      zone.props.starPads.forEach((pad, i) => {
        const st = arc7Flags.stars?.[i] || 'mist';
        ctx.save(); ctx.translate(pad.x, pad.y);
        if (st === 'bloom') {
          ctx.fillStyle = '#FFE066'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(0, 0, pad.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          for (let p = 0; p < 5; p++) {
            const a = (p * Math.PI * 2) / 5 + time * 0.25;
            ctx.beginPath(); ctx.ellipse(Math.cos(a) * 18, Math.sin(a) * 18, 12, 6, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        } else if (st === 'bud') {
          ctx.fillStyle = '#A8E0FF'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(124, 198, 242, 0.45)';
          ctx.beginPath(); ctx.arc(0, 0, 48 + Math.sin(time * 3 + i) * 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFE066', time, 'Hall Creation');
    }
    if (zone.id === 'hall_of_creation' && arc7Flags.crystalsLit >= 3) {
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFE066', time, 'Celestial Gate');
    }
    if (zone.id === 'celestial_gate') {
      const c = zone.props.altarCenter;
      ctx.save();
      ctx.fillStyle = arc7Flags.truthRevealed ? '#FFF6CC' : '#EBF5FF';
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(c.x, c.y, 165, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = arc7Flags.truthRevealed ? '#FFE066' : '#7CC6F2';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(c.x, c.y, 110, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (gateState && gateState.bloomDone) {
        ctx.save(); ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 7;
        zone.props.starPillars.forEach((p) => { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(c.x, c.y); ctx.stroke(); });
        ctx.restore();
      }
      if (gateState && gateState.phase === 'waves' && gateState.windTelegraph > 0) {
        ctx.save();
        const r = 100 + (1 - gateState.windTelegraph / 2.2) * 230;
        ctx.strokeStyle = `rgba(124, 198, 242, ${0.58 + Math.sin(time * 12) * 0.2})`;
        ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (gateState && gateState.phase === 'light') {
        ctx.save(); ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(c.x, c.y, 48 + Math.sin(time * 5) * 6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }

    // === ARC 6 FLOOR DETAILS ===
    if (zone.id === 'blackwood_forest') {
      if (party.isInsightActive() || arc6Flags.blackwoodTrail || arc6Flags.blackwoodDone) {
        ctx.save();
        zone.props.safeTrail.forEach((pt, idx) => {
          ctx.globalAlpha = 0.55 + Math.sin(time * 5 - idx * 0.6) * 0.4;
          ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 10, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      zone.props.shadowFogs.forEach((sf, i) => {
        drawShadowFog(ctx, sf.x, sf.y, Boolean(arc6Flags.fogs?.[i]), time);
      });
      if (arc6Flags.blackwoodDone) {
        this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFD166', time, 'Lost Souls');
      }
    }
    if (zone.id === 'valley_lost_souls' && arc6Flags.valleyDone) {
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFD166', time, 'Silent Swamp');
    }
    if (zone.id === 'silent_swamp') {
      const wz = zone.props.windZone;
      if (!arc6Flags.swampDone) {
        ctx.save();
        ctx.fillStyle = windActive ? 'rgba(142, 125, 190, 0.24)' : 'rgba(142, 125, 190, 0.07)';
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        if (windActive) {
          ctx.strokeStyle = 'rgba(200, 185, 240, 0.8)'; ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) {
            const wy = wz.y + 30 + i * 46;
            const wx = wz.x + ((time * 240 + i * 65) % wz.w);
            ctx.beginPath(); ctx.moveTo(Math.max(wz.x, wx - 42), wy); ctx.lineTo(Math.min(wz.x + wz.w, wx), wy); ctx.stroke();
          }
        }
        ctx.restore();
      }
      if (party.isInsightActive() || arc6Flags.swampTrail) {
        ctx.save();
        zone.props.swampTrail.forEach((pt, idx) => {
          ctx.globalAlpha = 0.55 + Math.sin(time * 5 - idx * 0.6) * 0.4;
          ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 10, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      zone.props.swampPads.forEach((pad, i) => {
        const st = arc6Flags.swamp?.[i] || 'mist';
        ctx.save(); ctx.translate(pad.x, pad.y);
        if (st === 'bloom') {
          ctx.fillStyle = '#52B788'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(0, 0, pad.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFADAD';
          for (let p = 0; p < 6; p++) {
            const a = (p * Math.PI * 2) / 6 + time * 0.25;
            ctx.beginPath(); ctx.ellipse(Math.cos(a) * 18, Math.sin(a) * 18, 10, 5.5, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = '#FFD166'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (st === 'bare') {
          ctx.fillStyle = '#6D657A'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(59, 46, 88, 0.58)';
          ctx.beginPath(); ctx.arc(0, 0, 48 + Math.sin(time * 3 + i) * 4, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFD166', time, 'Graveyard');
    }
    if (zone.id === 'forgotten_graveyard' && arc6Flags.ravenOpened) {
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFD166', time, "Shadow Castle");
    }
    if (zone.id === 'shadow_castle') {
      const c = zone.props.altarCenter;
      ctx.save();
      ctx.fillStyle = arc6Flags.escapedCastle ? '#5E5980' : '#3B2E58';
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(c.x, c.y, 165, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = arc6Flags.escapedCastle ? '#FFD166' : '#8E7DBE';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(c.x, c.y, 110, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (kingState && !kingState.finished && kingState.step === 'shield' && arc6Flags.kingIntroShown && kingState.telegraph > 0) {
        ctx.save();
        const r = 90 + (1 - kingState.telegraph / 2.2) * 230;
        ctx.strokeStyle = `rgba(142, 125, 190, ${0.55 + Math.sin(time * 12) * 0.2})`;
        ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (kingState && !kingState.finished && kingState.step === 'light') {
        ctx.save(); ctx.strokeStyle = '#FFD166'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(c.x, c.y, 48 + Math.sin(time * 5) * 6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }

    // === ARC 5 FLOOR DETAILS ===
    if (zone.id === 'dragon_valley') {
      const wz = zone.props.windZone;
      if (!arc5Flags.dragonDone) {
        ctx.save();
        ctx.fillStyle = windActive ? 'rgba(255, 159, 28, 0.24)' : 'rgba(255, 159, 28, 0.06)';
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        if (windActive) {
          ctx.strokeStyle = 'rgba(255, 224, 102, 0.85)'; ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) {
            const wy = wz.y + 30 + i * 46;
            const wx = wz.x + ((time * 240 + i * 65) % wz.w);
            ctx.beginPath(); ctx.moveTo(Math.max(wz.x, wx - 42), wy); ctx.lineTo(Math.min(wz.x + wz.w, wx), wy); ctx.stroke();
          }
        }
        ctx.restore();
      }
      zone.props.dragonNests.forEach((dn, i) => {
        drawDragonNest(ctx, dn.x, dn.y, arc5Flags.nests?.[i] || 'mist', time);
      });
      if (arc5Flags.dragonDone) {
        this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#F4D35E', time, 'Unicorn Forest');
      }
    }
    if (zone.id === 'unicorn_forest') {
      if (party.isInsightActive() || arc5Flags.unicornTrail) {
        ctx.save();
        zone.props.unicornTrail.forEach((pt, idx) => {
          ctx.globalAlpha = 0.55 + Math.sin(time * 5 - idx * 0.6) * 0.4;
          ctx.fillStyle = '#F9C6D0'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFDF2'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      if (arc5Flags.unicornMet) {
        this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#F9C6D0', time, 'Phoenix Mountain');
      }
    }
    if (zone.id === 'phoenix_mountain') {
      const wz = zone.props.windZone;
      if (!arc5Flags.phoenixDone) {
        ctx.save();
        ctx.fillStyle = windActive ? 'rgba(114, 9, 183, 0.2)' : 'rgba(114, 9, 183, 0.06)';
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        if (windActive) {
          ctx.strokeStyle = 'rgba(249, 198, 208, 0.8)'; ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) {
            const wy = wz.y + 30 + i * 46;
            const wx = wz.x + ((time * 240 + i * 65) % wz.w);
            ctx.beginPath(); ctx.moveTo(Math.max(wz.x, wx - 42), wy); ctx.lineTo(Math.min(wz.x + wz.w, wx), wy); ctx.stroke();
          }
        }
        ctx.restore();
      }
      if (arc5Flags.phoenixDone) {
        this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#F4D35E', time, 'Fairy Kingdom');
      }
    }
    if (zone.id === 'fairy_kingdom') {
      const padColors = ['#FFADAD', '#FFE066', '#95D5B2'];
      zone.props.rainbowPads.forEach((pad, i) => {
        const grown = arc5Flags.rainbow?.[i] === 'bloom';
        ctx.save(); ctx.translate(pad.x, pad.y);
        ctx.fillStyle = grown ? padColors[i] : '#B8A8BA';
        ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, grown ? pad.r : 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (grown) {
          ctx.fillStyle = '#FFFDF7';
          for (let p = 0; p < 6; p++) {
            const a = (p * Math.PI * 2) / 6 + time * 0.25;
            ctx.beginPath(); ctx.ellipse(Math.cos(a) * 18, Math.sin(a) * 18, 10, 5.5, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = '#F4D35E'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      });
      if (arc5Flags.friendsReconciled >= 3) {
        this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#F4D35E', time, 'Royal Palace');
      }
    }
    if (zone.id === 'royal_tree_palace') {
      const c = zone.props.altarCenter;
      ctx.save();
      ctx.fillStyle = arc5Flags.peaceRestored ? '#FFF5CC' : '#F3E5D0';
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(c.x, c.y, 165, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = arc5Flags.peaceRestored ? '#F4D35E' : '#F9C6D0';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(c.x, c.y, 110, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (councilState && councilState.bloomDone) {
        ctx.save(); ctx.strokeStyle = '#F4D35E'; ctx.lineWidth = 7;
        zone.props.unityPillars.forEach((p) => { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(c.x, c.y); ctx.stroke(); });
        ctx.restore();
      }
      if (councilState && councilState.phase === 'waves' && councilState.windTelegraph > 0) {
        ctx.save();
        const r = 100 + (1 - councilState.windTelegraph / 2.2) * 230;
        ctx.strokeStyle = `rgba(249, 198, 208, ${0.55 + Math.sin(time * 12) * 0.2})`;
        ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (councilState && councilState.phase === 'light') {
        ctx.save(); ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(c.x, c.y, 46 + Math.sin(time * 5) * 6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }

    // === ARC 4 FLOOR DETAILS ===
    if (zone.id === 'crystal_entrance') {
      if (party.isInsightActive() || arc4Flags.illusionRevealed) {
        ctx.save();
        zone.props.secretTrail.forEach((pt, idx) => {
          ctx.globalAlpha = 0.55 + Math.sin(time * 5 - idx * 0.6) * 0.4;
          ctx.fillStyle = '#4CE0D2'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#F3E8FF'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      if (arc4Flags.illusionRevealed) {
        this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#4CE0D2', time, 'Glowworm Cavern');
      }
    }
    if (zone.id === 'glowworm_cavern') {
      zone.props.nests.forEach((n, i) => {
        const st = arc4Flags.nests?.[i] || 'mist';
        ctx.save(); ctx.translate(n.x, n.y);
        if (st === 'lit') {
          const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 74);
          g.addColorStop(0, 'rgba(76, 224, 210, 0.65)'); g.addColorStop(1, 'rgba(76, 224, 210, 0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2); ctx.fill();
          drawNPC(ctx, 'glowworm', 0, 0, time, {});
        } else if (st === 'clear') {
          ctx.fillStyle = 'rgba(76, 224, 210, 0.25)';
          ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
          drawNPC(ctx, 'glowworm', 0, 0, time, {});
        } else {
          ctx.fillStyle = 'rgba(90, 24, 154, 0.44)';
          ctx.beginPath(); ctx.arc(0, 0, 52 + Math.sin(time * 3 + i) * 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
      if (arc4Flags.glowwormDone) {
        this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#4CE0D2', time, 'Underground Lake');
      }
    }
    if (zone.id === 'underground_lake') {
      const wz = zone.props.windZone;
      if (!arc4Flags.mossDone) {
        ctx.save();
        ctx.fillStyle = windActive ? 'rgba(200, 162, 255, 0.22)' : 'rgba(200, 162, 255, 0.06)';
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        if (windActive) {
          ctx.strokeStyle = 'rgba(235, 215, 255, 0.8)'; ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) {
            const wy = wz.y + 30 + i * 46;
            const wx = wz.x + ((time * 240 + i * 65) % wz.w);
            ctx.beginPath(); ctx.moveTo(Math.max(wz.x, wx - 42), wy); ctx.lineTo(Math.min(wz.x + wz.w, wx), wy); ctx.stroke();
          }
        }
        ctx.restore();
      }
      zone.props.mossPads.forEach((pad, i) => {
        const grown = arc4Flags.moss?.[i] === 'bloom';
        ctx.save(); ctx.translate(pad.x, pad.y);
        ctx.fillStyle = grown ? '#4CE0D2' : '#584B73';
        ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(0, 0, grown ? pad.r : 30, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (grown) {
          ctx.fillStyle = '#FFE066';
          ctx.beginPath(); ctx.arc(-14, -10, 6, 0, Math.PI * 2); ctx.arc(16, 8, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#C8A2FF', time, 'Dwarven City');
    }
    if (zone.id === 'dwarven_city' && arc4Flags.spritesRescued >= 3) {
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#FFE066', time, 'Hall of Echoes');
    }
    if (zone.id === 'hall_of_echoes') {
      const c = zone.props.altarCenter;
      ctx.save();
      ctx.fillStyle = arc4Flags.muralRevealed ? '#7B689E' : '#403059';
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(c.x, c.y, 165, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = arc4Flags.muralRevealed ? '#FFE066' : '#4CE0D2';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(c.x, c.y, 108, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (muralState && muralState.mossDone) {
        ctx.save(); ctx.strokeStyle = '#4CE0D2'; ctx.lineWidth = 7;
        zone.props.crystals.forEach((p) => { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(c.x, c.y); ctx.stroke(); });
        ctx.restore();
      }
      if (muralState && muralState.phase === 'waves' && muralState.windTelegraph > 0) {
        ctx.save();
        const r = 100 + (1 - muralState.windTelegraph / 2.2) * 230;
        ctx.strokeStyle = `rgba(200, 162, 255, ${0.5 + Math.sin(time * 12) * 0.2})`;
        ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (muralState && muralState.phase === 'light') {
        ctx.save(); ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(c.x, c.y, 44 + Math.sin(time * 5) * 6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }

    // === ARC 3 FLOOR DETAILS ===
    if (zone.id === 'singing_river') {
      const lb = zone.props.leafBoat;
      drawLeafBoat(ctx, lb.x, lb.y, Boolean(arc3Flags.boatUnfrozen), time);
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 48, '#E8A85A', time, 'Crocodile Marsh');
    }
    if (zone.id === 'crocodile_marsh') {
      zone.props.crocs.forEach((c, i) => {
        const st = arc3Flags.crocs?.[i] || 'restless';
        drawNPC(ctx, 'marsh_croc', c.x, c.y, time, { awake: st === 'bridge' });
        if (st === 'calmed') {
          ctx.save(); ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(c.x, c.y, 58, 30, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
      });
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 48, '#72EFDD', time, 'Waterfall of Secrets');
    }
    if (zone.id === 'waterfall_secrets') {
      const wz = zone.props.windZone;
      if (!arc3Flags.waterfallOpen) {
        ctx.save();
        ctx.fillStyle = windActive ? 'rgba(232, 168, 90, 0.22)' : 'rgba(232, 168, 90, 0.06)';
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        if (windActive) {
          ctx.strokeStyle = 'rgba(255, 232, 160, 0.85)'; ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) {
            const wy = wz.y + 30 + i * 48;
            const wx = wz.x + ((time * 260 + i * 65) % wz.w);
            ctx.beginPath(); ctx.moveTo(Math.max(wz.x, wx - 48), wy); ctx.lineTo(Math.min(wz.x + wz.w, wx), wy); ctx.stroke();
          }
        }
        ctx.restore();
      }
      if (arc3Flags.waterfallVines) {
        const vs = zone.props.vineSpot;
        ctx.save(); ctx.fillStyle = '#52B788'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(vs.x - 54, vs.y - 12, 148, 28, 12); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      if (arc3Flags.waterfallOpen) {
        this._drawPortalRing(ctx, zone.props.secretDoor.x, zone.props.secretDoor.y, 48, '#FFE066', time, 'Timebend Canyon');
      }
    }
    if (zone.id === 'timebend_canyon') {
      if (party.isInsightActive() || arc3Flags.canyonRevealed) {
        ctx.save();
        zone.props.echoTrail.forEach((pt, idx) => {
          ctx.globalAlpha = 0.55 + Math.sin(time * 5 - idx * 0.6) * 0.4;
          ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFDF0'; ctx.beginPath(); ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      if (arc3Flags.birdsRescued >= 3) {
        this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#E8A85A', time, 'The Lost Village');
      }
    }
    if (zone.id === 'lost_village') {
      const c = zone.props.altarCenter;
      ctx.save();
      ctx.fillStyle = arc3Flags.riverFreed ? '#E6F5FA' : '#C7C9D6';
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(c.x, c.y, 152, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = arc3Flags.riverFreed ? '#FFE066' : '#E8A85A';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(c.x, c.y, 102, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (chronosState && chronosState.vinesDone) {
        ctx.save(); ctx.strokeStyle = '#E8A85A'; ctx.lineWidth = 7;
        zone.props.hourglasses.forEach((p) => {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(c.x, c.y); ctx.stroke();
        });
        ctx.restore();
      }
      if (chronosState && chronosState.phase === 'waves' && chronosState.windTelegraph > 0) {
        ctx.save();
        const r = 100 + (1 - chronosState.windTelegraph / 2.2) * 230;
        ctx.strokeStyle = `rgba(232, 168, 90, ${0.5 + Math.sin(time * 12) * 0.2})`;
        ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (chronosState && chronosState.phase === 'light') {
        ctx.save(); ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(c.x, c.y + 92, 38 + Math.sin(time * 5) * 6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    }

    // === ARC 2 FLOOR DETAILS ===
    if (zone.id === 'moonlight_shore') {
      const br = zone.props.bridgeRect;
      if (arc2Flags.beaconLit) {
        ctx.save();
        ctx.fillStyle = 'rgba(204, 248, 255, 0.9)';
        ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.roundRect(br.x, br.y, br.w, br.h, 18); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#FFF8EB'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(br.x + 12, br.y + 18); ctx.lineTo(br.x + br.w - 12, br.y + 18); ctx.moveTo(br.x + 12, br.y + br.h - 18); ctx.lineTo(br.x + br.w - 12, br.y + br.h - 18); ctx.stroke();
        ctx.restore();
      }
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 48, '#90E0EF', time, 'Floating Islands');
    }

    if (zone.id === 'floating_islands') {
      const show = party.isInsightActive() || arc2Flags.islandsRevealed;
      if (show) {
        ctx.save();
        zone.props.goldenTrail.forEach((pt, idx) => {
          const glow = 0.55 + Math.sin(time * 5 - idx * 0.6) * 0.4;
          ctx.globalAlpha = glow;
          ctx.fillStyle = '#CCF8FF';
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 12, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFE066';
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.restore();
      }
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 48, '#72EFDD', time, "Mermaid's Garden");
    }

    if (zone.id === 'mermaids_garden') {
      zone.props.lotuses.forEach((lot, i) => {
        const st = arc2Flags.corals?.[i] || 'mist';
        ctx.save(); ctx.translate(lot.x, lot.y);
        if (st === 'bloom') {
          ctx.fillStyle = '#72EFDD'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(0, 0, lot.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFD6E0';
          for (let p = 0; p < 8; p++) {
            const a = (p * Math.PI * 2) / 8 + time * 0.2;
            ctx.beginPath(); ctx.ellipse(Math.cos(a) * 18, Math.sin(a) * 18, 12, 6, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = '#FFF7B8'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (st === 'wilted') {
          ctx.fillStyle = '#90B8C2'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#F28482'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(114, 9, 183, 0.36)';
          ctx.beginPath(); ctx.arc(0, 0, 50 + Math.sin(time * 3 + i) * 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#6A6A8C'; ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      });
      if (arc2Flags.fishRescued >= 3) {
        this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 48, '#B8C0FF', time, 'Sunken Palace');
      }
    }

    if (zone.id === 'sunken_palace') {
      const wz = zone.props.windZone;
      if (!arc2Flags.clamAwake) {
        ctx.save();
        ctx.fillStyle = windActive ? 'rgba(94, 96, 206, 0.25)' : 'rgba(94, 96, 206, 0.08)';
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        if (windActive) {
          ctx.strokeStyle = 'rgba(205, 248, 255, 0.85)'; ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) {
            const wy = wz.y + 30 + i * 46;
            const wx = wz.x + ((time * 260 + i * 65) % wz.w);
            ctx.beginPath(); ctx.moveTo(Math.max(wz.x, wx - 48), wy); ctx.lineTo(Math.min(wz.x + wz.w, wx), wy); ctx.stroke();
          }
        }
        ctx.restore();
      }
      if (arc2Flags.turtleCalmed) {
        this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 50, '#CCF8FF', time, 'Mirror Lake');
      }
    }

    if (zone.id === 'mirror_lake') {
      const c = zone.props.altarCenter;
      ctx.save();
      ctx.fillStyle = arc2Flags.crystalFreed ? '#E0FCFF' : '#9AD3DF';
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(c.x, c.y, 146, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = arc2Flags.crystalFreed ? '#FFE066' : '#5BC0EB';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(c.x, c.y, 98, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      if (mirrorState && mirrorState.vinesDone) {
        ctx.save();
        ctx.strokeStyle = '#72EFDD'; ctx.lineWidth = 7;
        zone.props.mirrors.forEach((p) => {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(c.x, c.y); ctx.stroke();
        });
        ctx.restore();
      }
      if (mirrorState && mirrorState.phase === 'waves' && mirrorState.windTelegraph > 0) {
        ctx.save();
        const r = 100 + (1 - mirrorState.windTelegraph / 2.2) * 230;
        ctx.strokeStyle = `rgba(114, 9, 183, ${0.45 + Math.sin(time * 12) * 0.2})`;
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      if (mirrorState && mirrorState.phase === 'light') {
        ctx.save();
        ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(c.x, c.y + 92, 38 + Math.sin(time * 5) * 6, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }

    if (zone.id === 'whispering_woods') {
      const show = party.isInsightActive() || flags.mazeRevealed;
      if (show) {
        ctx.save();
        zone.props.goldenTrail.forEach((pt, idx) => {
          const glow = 0.55 + Math.sin(time * 5 - idx * 0.6) * 0.4;
          ctx.globalAlpha = glow;
          ctx.fillStyle = '#FFE066';
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 11, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFDF0';
          ctx.beginPath(); ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2); ctx.fill();
          if (idx % 2 === 1) {
            ctx.fillStyle = '#F4C95D';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(pt.x + 14, pt.y);
            ctx.lineTo(pt.x + 2, pt.y - 8);
            ctx.lineTo(pt.x + 5, pt.y);
            ctx.lineTo(pt.x + 2, pt.y + 8);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        });
        ctx.restore();
      }
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 48, '#74C69D', time, 'Fairy Meadow');
    }

    if (zone.id === 'fairy_meadow') {
      zone.props.lotuses.forEach((lot, i) => {
        const st = flags.lotuses?.[i] || 'mist';
        ctx.save();
        ctx.translate(lot.x, lot.y);
        if (st === 'bloom') {
          ctx.fillStyle = '#52B788';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.arc(0, 0, lot.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFB5A7';
          for (let p = 0; p < 8; p++) {
            const a = (p * Math.PI * 2) / 8 + time * 0.2;
            ctx.beginPath(); ctx.ellipse(Math.cos(a) * 18, Math.sin(a) * 18, 12, 6, a, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
          ctx.fillStyle = '#FFE066';
          ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else if (st === 'wilted') {
          ctx.fillStyle = '#A3A380';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#F28482';
          ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(114, 9, 183, 0.36)';
          ctx.beginPath(); ctx.arc(0, 0, 50 + Math.sin(time * 3 + i) * 5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#7C7287';
          ctx.strokeStyle = INK;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();
      });
      this._drawPortalRing(ctx, zone.props.portalExit.x, zone.props.portalExit.y, 48, '#95D5B2', time, 'Desa Pohon');
    }

    if (zone.id === 'old_tree_village') {
      const wz = zone.props.windZone;
      if (!flags.rootGateAwake) {
        ctx.save();
        ctx.fillStyle = windActive ? 'rgba(124, 58, 237, 0.22)' : 'rgba(124, 58, 237, 0.06)';
        ctx.fillRect(wz.x, wz.y, wz.w, wz.h);
        if (windActive) {
          ctx.strokeStyle = 'rgba(220, 200, 255, 0.8)';
          ctx.lineWidth = 4;
          for (let i = 0; i < 6; i++) {
            const wy = wz.y + 30 + i * 46;
            const wx = wz.x + ((time * 260 + i * 65) % wz.w);
            ctx.beginPath(); ctx.moveTo(Math.max(wz.x, wx - 48), wy); ctx.lineTo(Math.min(wz.x + wz.w, wx), wy); ctx.stroke();
          }
        }
        ctx.restore();
      }
      if (flags.squirrelsRescued >= 3) {
        this._drawPortalRing(ctx, zone.props.eastGate.x, zone.props.eastGate.y, 50, '#F4C95D', time, 'Altar Sylvain');
      }
    }

    if (zone.id === 'broken_bridge_altar') {
      const c = zone.props.altarCenter;
      ctx.save();
      ctx.fillStyle = flags.forestHealed ? '#FFF6CC' : '#D6CFC2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(c.x, c.y, 134, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = flags.forestHealed ? '#F4C95D' : '#6D597A';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(c.x, c.y, 94, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      if (altarState && altarState.vinesDone) {
        ctx.save();
        ctx.strokeStyle = '#52B788';
        ctx.lineWidth = 7;
        zone.props.pillars.forEach((p) => {
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(c.x, c.y); ctx.stroke();
        });
        ctx.restore();
      }
      if (altarState && altarState.phase === 'winds' && altarState.windTelegraph > 0) {
        ctx.save();
        const r = 100 + (1 - altarState.windTelegraph / 2.2) * 230;
        ctx.strokeStyle = `rgba(114, 9, 183, ${0.45 + Math.sin(time * 12) * 0.2})`;
        ctx.lineWidth = 10;
        ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      if (altarState && altarState.phase === 'light') {
        ctx.save();
        ctx.strokeStyle = '#FFE066';
        ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(c.x, c.y + 88, 38 + Math.sin(time * 5) * 6, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
    }
  }

  _queueZoneObjects(drawList, ctx, zone, flags, arc2Flags, arc3Flags, arc4Flags, arc5Flags, arc6Flags, arc7Flags, arc8Flags, boarState, altarState, turtleState, mirrorState, golemState, chronosState, echoGolemState, muralState, griffinState, councilState, knightState, kingState, sentinelState, gateState, tempestState, finaleState, time, campState = null) {
    // === COZY CAMP HUB (v2.1) ===
    if (zone.id === 'guardian_camp' && campState) {
      if (zone.props?.campfire) {
        drawList.push({
          y: zone.props.campfire.y,
          draw: () => drawCampfireAndTent(ctx, zone.props.campfire.x, zone.props.campfire.y, time)
        });
      }
      (campState.souvenirs || []).forEach((s) => {
        const selected = campState.selectedId === s.id;
        drawList.push({
          y: s.y,
          draw: () => {
            drawCampSouvenir(ctx, s.id, s.x, s.y, selected, time);
            if (selected) {
              ctx.save();
              ctx.font = '800 12px Fredoka, sans-serif';
              const label = `${s.icon} ${s.name} • Geser/Ketuk`;
              const tw = ctx.measureText(label).width + 20;
              ctx.fillStyle = '#FFF8EB';
              ctx.strokeStyle = INK;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              ctx.roundRect(s.x - tw / 2, s.y - 68, tw, 24, 12);
              ctx.fill(); ctx.stroke();
              ctx.fillStyle = INK;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(label, s.x, s.y - 56);
              ctx.restore();
            }
          }
        });
      });
      (campState.visitors || []).forEach((v) => {
        drawList.push({
          y: v.y,
          draw: () => drawNPC(ctx, v.npcType, v.x, v.y, time, { freed: true, rescued: true, awake: true })
        });
      });
      return;
    }

    // === ARC 8 OBJECTS ===
    if (zone.id === 'fading_woods') {
      drawList.push({ y: zone.props.pip.y, draw: () => drawNPC(ctx, 'pip', zone.props.pip.x, zone.props.pip.y, time, { hopping: !arc8Flags.fadingDone }) });
    }
    if (zone.id === 'ancient_gathering') {
      const g1 = zone.props.group1Forest;
      drawList.push({ y: g1.y, draw: () => { drawNPC(ctx, 'sylvain', g1.x - 18, g1.y, time, { freed: true }); drawNPC(ctx, 'pip', g1.x + 28, g1.y + 12, time, {}); drawNPC(ctx, 'luma', g1.x + 48, g1.y - 18, time, {}); } });
      const g2 = zone.props.group2TimeCave;
      drawList.push({ y: g2.y, draw: () => { drawNPC(ctx, 'chronos', g2.x - 20, g2.y, time, {}); drawNPC(ctx, 'crystal_sprite', g2.x + 28, g2.y + 6, time, {}); } });
      const g3 = zone.props.group3KingdomSky;
      drawList.push({ y: g3.y, draw: () => { drawNPC(ctx, 'elf_king', g3.x - 36, g3.y, time, {}); drawNPC(ctx, 'fairy_queen', g3.x, g3.y + 6, time, {}); drawNPC(ctx, 'elder_lumina', g3.x + 42, g3.y, time, {}); } });
    }
    if (zone.id === 'the_last_gate') {
      const lg = zone.props.lastGate;
      drawList.push({ y: lg.y, draw: () => drawDecorProp(ctx, { type: 'golden_portal_gate', x: lg.x, y: lg.y, scale: 1.2 }, { forestHealed: Boolean(arc8Flags.gateUnlocked) }, time) });
    }
    if (zone.id === 'heart_of_forest') {
      drawList.push({ y: zone.props.motherTree.y, draw: () => drawDecorProp(ctx, { type: 'mother_tree', x: zone.props.motherTree.x, y: zone.props.motherTree.y, scale: 1.2 }, { forestHealed: Boolean(arc8Flags.tempestCalmed) }, time) });
      const tp = zone.props.shadowTempest;
      drawList.push({
        y: tp.y,
        draw: () => {
          if (tempestState && tempestState.step === 'shield' && !tempestState.sleeping && tempestState.telegraph > 0) {
            ctx.save();
            const rr = 64 + (1 - tempestState.telegraph / 2.2) * 90;
            ctx.strokeStyle = 'rgba(184, 192, 255, 0.82)'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(tp.x, tp.y - 20, rr, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
          drawNPC(ctx, 'shadow_tempest', tp.x, tp.y, time, { sleeping: tempestState?.sleeping });
        }
      });
    }
    if (zone.id === 'first_light_chamber') {
      const sk = zone.props.shadowKing;
      drawList.push({
        y: sk.y,
        draw: () => drawNPC(ctx, arc8Flags.shadowHealed ? 'first_guardian' : 'shadow_king', sk.x, sk.y, time, {})
      });
      zone.props.memorySeals.forEach((s) => {
        const lit = finaleState?.litSeals?.includes(s.id);
        drawList.push({ y: s.y, draw: () => drawMemorySeal(ctx, s.x, s.y, s.id, lit, finaleState?.sequenceVisible, time) });
      });
      if (arc8Flags.shadowHealed) {
        drawList.push({ y: zone.props.returnDoor.y, draw: () => drawReturnTreeDoor(ctx, zone.props.returnDoor.x, zone.props.returnDoor.y, time) });
      }
    }

    // === ARC 7 OBJECTS ===
    if (zone.id === 'temple_first_light') {
      drawList.push({ y: zone.props.elderLumina.y, draw: () => drawNPC(ctx, 'elder_lumina', zone.props.elderLumina.x, zone.props.elderLumina.y, time, {}) });
      zone.props.torches.forEach((t, i) => {
        drawList.push({ y: t.y, draw: () => drawFirstLightTorch(ctx, t.x, t.y, Boolean(arc7Flags.torches?.[i]), time) });
      });
    }
    if (zone.id === 'hall_of_creation') {
      drawList.push({ y: zone.props.crystal1Order.y, draw: () => drawHistoryCrystal(ctx, zone.props.crystal1Order.x, zone.props.crystal1Order.y, Boolean(arc7Flags.crystal1), '🧭', time) });
      drawList.push({ y: zone.props.crystal2Starling.y, draw: () => drawHistoryCrystal(ctx, zone.props.crystal2Starling.x, zone.props.crystal2Starling.y, Boolean(arc7Flags.crystal2), '🔔', time) });
      drawList.push({ y: zone.props.crystal3Memory.y, draw: () => drawHistoryCrystal(ctx, zone.props.crystal3Memory.x, zone.props.crystal3Memory.y, Boolean(arc7Flags.crystal3), '✨', time) });
      if (!arc7Flags.crystal2) {
        drawList.push({ y: 310, draw: () => drawNPC(ctx, 'starling', 785, 290, time, {}) });
        drawList.push({ y: 310, draw: () => drawNPC(ctx, 'starling', 895, 290, time, {}) });
      }
    }
    if (zone.id === 'celestial_gate') {
      const sp = zone.props.sentinel;
      drawList.push({
        y: sp.y,
        draw: () => {
          if (sentinelState && sentinelState.step === 'shield' && !sentinelState.sleeping && sentinelState.telegraph > 0) {
            ctx.save();
            const rr = 64 + (1 - sentinelState.telegraph / 2.2) * 85;
            ctx.strokeStyle = 'rgba(124, 198, 242, 0.82)'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(sp.x, sp.y - 10, rr, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
          drawNPC(ctx, 'starlight_sentinel', sp.x, sp.y, time, {
            sleeping: sentinelState?.sleeping,
            angry: sentinelState && !sentinelState.sleeping && sentinelState.step === 'shield',
            vinesVisible: sentinelState && !sentinelState.sleeping && sentinelState.step === 'light'
          });
        }
      });
      if (!sentinelState?.sleeping) {
        const tb = zone.props.thornBarrier;
        drawList.push({
          y: tb.y,
          draw: () => {
            ctx.save(); ctx.fillStyle = '#A8E0FF'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
            for (let tx = tb.x - tb.w / 2 + 40; tx < tb.x + tb.w / 2; tx += 72) {
              ctx.beginPath(); ctx.ellipse(tx, tb.y - 16, 40, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
          }
        });
      }
      drawList.push({ y: zone.props.truthMirror.y, draw: () => drawNPC(ctx, 'first_light_truth', zone.props.truthMirror.x, zone.props.truthMirror.y, time, { freed: Boolean(arc7Flags.truthRevealed) }) });
      zone.props.starPillars.forEach((p) => {
        const lit = gateState?.litPillars?.includes(p.id);
        drawList.push({ y: p.y, draw: () => drawStarPillar(ctx, p.x, p.y, p.id, p.label, lit, gateState?.sequenceVisible, time) });
      });
      if (arc7Flags.truthRevealed) {
        drawList.push({ y: zone.props.campfire.y, draw: () => drawCampfireAndTent(ctx, zone.props.campfire.x, zone.props.campfire.y, time) });
      }
    }

    // === ARC 6 OBJECTS ===
    if (zone.id === 'valley_lost_souls') {
      zone.props.wisps.forEach((w, i) => {
        const st = arc6Flags.wisps?.[i] || 'scared';
        drawList.push({ y: w.y, draw: () => drawNPC(ctx, 'friendly_wisp', w.x, w.y, time, { scared: st === 'scared' }) });
      });
    }
    if (zone.id === 'forgotten_graveyard') {
      drawList.push({ y: zone.props.lantern1Map.y, draw: () => drawMemoryLantern(ctx, zone.props.lantern1Map.x, zone.props.lantern1Map.y, Boolean(arc6Flags.lantern1), '🧭', time) });
      drawList.push({ y: zone.props.lantern2Mist.y, draw: () => drawMemoryLantern(ctx, zone.props.lantern2Mist.x, zone.props.lantern2Mist.y, Boolean(arc6Flags.lantern2), '✨', time) });
      drawList.push({ y: zone.props.lantern3Wisp.y, draw: () => drawMemoryLantern(ctx, zone.props.lantern3Wisp.x, zone.props.lantern3Wisp.y, Boolean(arc6Flags.lantern3), '🌸', time) });
      drawList.push({ y: zone.props.gateRaven.y, draw: () => drawNPC(ctx, 'gate_raven', zone.props.gateRaven.x, zone.props.gateRaven.y, time, {}) });
    }
    if (zone.id === 'shadow_castle') {
      const kp = zone.props.shadowKnight;
      drawList.push({
        y: kp.y,
        draw: () => {
          if (knightState && knightState.step === 'shield' && !knightState.sleeping && knightState.telegraph > 0) {
            ctx.save();
            const rr = 64 + (1 - knightState.telegraph / 2.2) * 85;
            ctx.strokeStyle = 'rgba(142, 125, 190, 0.82)'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(kp.x, kp.y - 10, rr, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
          drawNPC(ctx, 'shadow_knight', kp.x, kp.y, time, {
            sleeping: knightState?.sleeping,
            angry: knightState && !knightState.sleeping && knightState.step === 'shield',
            vinesVisible: knightState && !knightState.sleeping && knightState.step === 'light'
          });
        }
      });
      if (!knightState?.sleeping) {
        const tb = zone.props.thornBarrier;
        drawList.push({
          y: tb.y,
          draw: () => {
            ctx.save(); ctx.fillStyle = '#3B2E58'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
            for (let tx = tb.x - tb.w / 2 + 40; tx < tb.x + tb.w / 2; tx += 72) {
              ctx.beginPath(); ctx.ellipse(tx, tb.y - 16, 40, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
          }
        });
      }
      if (!arc6Flags.escapedCastle) {
        drawList.push({ y: zone.props.shadowKing.y, draw: () => drawNPC(ctx, 'shadow_king', zone.props.shadowKing.x, zone.props.shadowKing.y, time, {}) });
      } else {
        drawList.push({ y: zone.props.campfire.y, draw: () => drawCampfireAndTent(ctx, zone.props.campfire.x, zone.props.campfire.y, time) });
      }
    }

    // === ARC 5 OBJECTS ===
    if (zone.id === 'dragon_valley') {
      zone.props.dragonNests.forEach((dn, i) => {
        if (arc5Flags.nests?.[i] !== 'mist') {
          drawList.push({ y: dn.y + 4, draw: () => drawNPC(ctx, 'baby_dragon', dn.x, dn.y, time, { scared: arc5Flags.nests?.[i] === 'clear' }) });
        }
      });
    }
    if (zone.id === 'unicorn_forest') {
      drawList.push({ y: zone.props.tablet.y, draw: () => drawAncientTablet(ctx, zone.props.tablet.x, zone.props.tablet.y, Boolean(arc5Flags.unicornTrail), time) });
      if (arc5Flags.unicornTrail) {
        drawList.push({ y: zone.props.unicornPos.y, draw: () => drawNPC(ctx, 'unicorn', zone.props.unicornPos.x, zone.props.unicornPos.y, time, {}) });
      }
    }
    if (zone.id === 'phoenix_mountain') {
      zone.props.lanterns.forEach((ln, i) => {
        drawList.push({ y: ln.y, draw: () => drawPhoenixLantern(ctx, ln.x, ln.y, Boolean(arc5Flags.lanterns?.[i]), time) });
      });
      drawList.push({ y: zone.props.phoenixPos.y, draw: () => drawNPC(ctx, 'phoenix_chick', zone.props.phoenixPos.x, zone.props.phoenixPos.y, time, {}) });
    }
    if (zone.id === 'fairy_kingdom') {
      if (!arc5Flags.friend1) drawList.push({ y: zone.props.quarrelDragon.y, draw: () => drawNPC(ctx, 'baby_dragon', zone.props.quarrelDragon.x, zone.props.quarrelDragon.y, time, { scared: true }) });
      if (!arc5Flags.friend2) drawList.push({ y: zone.props.quarrelFairy.y, draw: () => drawNPC(ctx, 'garden_fairy', zone.props.quarrelFairy.x, zone.props.quarrelFairy.y, time, {}) });
      if (!arc5Flags.friend3) drawList.push({ y: zone.props.quarrelElf.y, draw: () => drawNPC(ctx, 'elf_child', zone.props.quarrelElf.x, zone.props.quarrelElf.y, time, {}) });
      if (arc5Flags.friendsReconciled >= 3) {
        drawList.push({ y: 470, draw: () => drawNPC(ctx, 'baby_dragon', 1320, 410, time, {}) });
        drawList.push({ y: 470, draw: () => drawNPC(ctx, 'garden_fairy', 1370, 410, time, {}) });
        drawList.push({ y: 470, draw: () => drawNPC(ctx, 'elf_child', 1415, 410, time, {}) });
      }
    }
    if (zone.id === 'royal_tree_palace') {
      const gp = zone.props.griffin;
      drawList.push({
        y: gp.y,
        draw: () => {
          if (griffinState && griffinState.step === 'shield' && !griffinState.sleeping && griffinState.telegraph > 0) {
            ctx.save();
            const rr = 64 + (1 - griffinState.telegraph / 2.2) * 85;
            ctx.strokeStyle = 'rgba(249, 198, 208, 0.8)'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(gp.x, gp.y - 10, rr, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
          drawNPC(ctx, 'tempest_griffin', gp.x, gp.y, time, {
            sleeping: griffinState?.sleeping,
            angry: griffinState && !griffinState.sleeping && griffinState.step === 'shield',
            vinesVisible: griffinState && !griffinState.sleeping && griffinState.step === 'light'
          });
        }
      });
      if (!griffinState?.sleeping) {
        const tb = zone.props.thornBarrier;
        drawList.push({
          y: tb.y,
          draw: () => {
            ctx.save(); ctx.fillStyle = '#B59B78'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
            for (let tx = tb.x - tb.w / 2 + 40; tx < tb.x + tb.w / 2; tx += 72) {
              ctx.beginPath(); ctx.ellipse(tx, tb.y - 16, 40, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
          }
        });
      }
      drawList.push({ y: zone.props.elfKing.y, draw: () => drawNPC(ctx, 'elf_king', zone.props.elfKing.x, zone.props.elfKing.y, time, {}) });
      drawList.push({ y: zone.props.fairyQueen.y, draw: () => drawNPC(ctx, 'fairy_queen', zone.props.fairyQueen.x, zone.props.fairyQueen.y, time, {}) });
      zone.props.unityPillars.forEach((p) => {
        const lit = councilState?.litPillars?.includes(p.id);
        drawList.push({ y: p.y, draw: () => drawUnityPillar(ctx, p.x, p.y, p.id, p.label, lit, councilState?.sequenceVisible, time) });
      });
      if (arc5Flags.peaceRestored) {
        drawList.push({ y: zone.props.altarCenter.y, draw: () => drawNPC(ctx, 'five_relics', zone.props.altarCenter.x, zone.props.altarCenter.y, time, {}) });
        drawList.push({ y: zone.props.campfire.y, draw: () => drawCampfireAndTent(ctx, zone.props.campfire.x, zone.props.campfire.y, time) });
      }
    }

    // === ARC 4 OBJECTS ===
    if (zone.id === 'crystal_entrance') {
      const iw = zone.props.illusionWall;
      drawList.push({ y: iw.y, draw: () => drawIllusionWall(ctx, iw.x, iw.y, iw.w, iw.h, Boolean(arc4Flags.illusionRevealed), time) });
    }
    if (zone.id === 'dwarven_city') {
      if (!arc4Flags.sprite1) drawList.push({ y: zone.props.sprite1Rune.y, draw: () => drawNPC(ctx, 'crystal_sprite', zone.props.sprite1Rune.x, zone.props.sprite1Rune.y, time, {}) });
      if (!arc4Flags.sprite2) drawList.push({ y: zone.props.sprite2Cart.y, draw: () => drawNPC(ctx, 'crystal_sprite', zone.props.sprite2Cart.x, zone.props.sprite2Cart.y, time, {}) });
      if (!arc4Flags.sprite3) drawList.push({ y: zone.props.sprite3Echo.y, draw: () => drawNPC(ctx, 'crystal_sprite', zone.props.sprite3Echo.x, zone.props.sprite3Echo.y, time, { scared: true }) });
    }
    if (zone.id === 'hall_of_echoes') {
      const ep = zone.props.echoGolem;
      drawList.push({
        y: ep.y,
        draw: () => {
          if (echoGolemState && echoGolemState.step === 'shield' && !echoGolemState.sleeping && echoGolemState.telegraph > 0) {
            ctx.save();
            const rr = 64 + (1 - echoGolemState.telegraph / 2.2) * 85;
            ctx.strokeStyle = 'rgba(200, 162, 255, 0.78)'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(ep.x, ep.y - 10, rr, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
          drawNPC(ctx, 'echo_golem', ep.x, ep.y, time, {
            sleeping: echoGolemState?.sleeping,
            angry: echoGolemState && !echoGolemState.sleeping && echoGolemState.step === 'shield',
            vinesVisible: echoGolemState && !echoGolemState.sleeping && echoGolemState.step === 'light'
          });
        }
      });
      if (!echoGolemState?.sleeping) {
        const tb = zone.props.thornBarrier;
        drawList.push({
          y: tb.y,
          draw: () => {
            ctx.save(); ctx.fillStyle = '#4B3A6B'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
            for (let tx = tb.x - tb.w / 2 + 40; tx < tb.x + tb.w / 2; tx += 72) {
              ctx.beginPath(); ctx.ellipse(tx, tb.y - 16, 40, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
          }
        });
      }
      drawList.push({ y: zone.props.mural.y, draw: () => drawNPC(ctx, 'mural_five', zone.props.mural.x, zone.props.mural.y, time, { freed: Boolean(arc4Flags.muralRevealed) }) });
      zone.props.crystals.forEach((p) => {
        const lit = muralState?.litCrystals?.includes(p.id);
        drawList.push({ y: p.y, draw: () => drawEchoCrystal(ctx, p.x, p.y, p.id, lit, muralState?.sequenceVisible, time) });
      });
      if (arc4Flags.muralRevealed) {
        drawList.push({ y: zone.props.campfire.y, draw: () => drawCampfireAndTent(ctx, zone.props.campfire.x, zone.props.campfire.y, time) });
      }
    }

    // === ARC 3 OBJECTS ===
    if (zone.id === 'singing_river') {
      const cs = zone.props.clockStone;
      drawList.push({ y: cs.y, draw: () => drawClockStone(ctx, cs.x, cs.y, Boolean(arc3Flags.clockRead), time) });
    }
    if (zone.id === 'timebend_canyon') {
      if (!arc3Flags.bird1) drawList.push({ y: zone.props.bird1.y, draw: () => drawNPC(ctx, 'hourglass_bird', zone.props.bird1.x, zone.props.bird1.y, time, { frozen: true }) });
      if (!arc3Flags.bird2) drawList.push({ y: zone.props.bird2.y, draw: () => drawNPC(ctx, 'hourglass_bird', zone.props.bird2.x, zone.props.bird2.y, time, { frozen: false }) });
      if (!arc3Flags.bird3) drawList.push({ y: zone.props.bird3.y, draw: () => drawNPC(ctx, 'hourglass_bird', zone.props.bird3.x, zone.props.bird3.y, time, { frozen: false }) });
    }
    if (zone.id === 'lost_village') {
      const gp = zone.props.golem;
      drawList.push({
        y: gp.y,
        draw: () => {
          if (golemState && golemState.step === 'shield' && !golemState.sleeping && golemState.telegraph > 0) {
            ctx.save();
            const rr = 64 + (1 - golemState.telegraph / 2.2) * 85;
            ctx.strokeStyle = 'rgba(232, 168, 90, 0.78)'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(gp.x, gp.y - 10, rr, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
          drawNPC(ctx, 'tide_golem', gp.x, gp.y, time, {
            sleeping: golemState?.sleeping,
            angry: golemState && !golemState.sleeping && golemState.step === 'shield',
            vinesVisible: golemState && !golemState.sleeping && golemState.step === 'light'
          });
        }
      });
      if (!golemState?.sleeping) {
        const tb = zone.props.thornBarrier;
        drawList.push({
          y: tb.y,
          draw: () => {
            ctx.save(); ctx.fillStyle = '#3F4F7A'; ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
            for (let tx = tb.x - tb.w / 2 + 40; tx < tb.x + tb.w / 2; tx += 72) {
              ctx.beginPath(); ctx.ellipse(tx, tb.y - 16, 40, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
          }
        });
      }
      drawList.push({ y: zone.props.chronos.y, draw: () => drawNPC(ctx, 'chronos', zone.props.chronos.x, zone.props.chronos.y, time, {}) });
      zone.props.hourglasses.forEach((p) => {
        const lit = chronosState?.litHourglasses?.includes(p.id);
        drawList.push({ y: p.y, draw: () => drawHourglassPillar(ctx, p.x, p.y, p.id, lit, chronosState?.sequenceVisible, time) });
      });
      const ac = zone.props.altarCenter;
      drawList.push({ y: ac.y, draw: () => drawNPC(ctx, 'heart_river', ac.x, ac.y, time, { freed: Boolean(arc3Flags.riverFreed) }) });
      if (arc3Flags.riverFreed) {
        drawList.push({ y: zone.props.campfire.y, draw: () => drawCampfireAndTent(ctx, zone.props.campfire.x, zone.props.campfire.y, time) });
      }
    }

    // === ARC 2 OBJECTS ===
    if (zone.id === 'moonlight_shore') {
      drawList.push({ y: zone.props.marina.y, draw: () => drawNPC(ctx, 'marina', zone.props.marina.x, zone.props.marina.y, time, {}) });
      drawList.push({ y: zone.props.beacon.y, draw: () => drawMoonBeacon(ctx, zone.props.beacon.x, zone.props.beacon.y, Boolean(arc2Flags.beaconLit), time) });
    }
    if (zone.id === 'mermaids_garden') {
      const c = zone.props.coralina;
      drawList.push({ y: c.y, draw: () => drawNPC(ctx, 'coralina', c.x, c.y, time, {}) });
      if (!arc2Flags.fish1) {
        const f1 = zone.props.fish1Kelp;
        drawList.push({
          y: f1.y,
          draw: () => {
            drawDecorProp(ctx, { type: 'bush', x: f1.x, y: f1.y, scale: 1.2 }, { forestHealed: true }, time);
            ctx.save(); ctx.strokeStyle = 'rgba(114, 239, 221, 0.85)'; ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(f1.x, f1.y - 16, 36 + Math.sin(time * 4) * 4, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
        });
      } else {
        drawList.push({ y: c.y + 38, draw: () => drawNPC(ctx, 'lumi_fish', c.x - 46, c.y + 38, time, {}) });
      }
      const f2 = zone.props.fish2Shell;
      drawList.push({ y: f2.y, draw: () => drawDecorProp(ctx, { type: 'pearl_shell', x: f2.x, y: f2.y, scale: 1.3 }, {}, time) });
      if (arc2Flags.fish2) drawList.push({ y: c.y + 42, draw: () => drawNPC(ctx, 'lumi_fish', c.x, c.y + 46, time, {}) });
      if (!arc2Flags.fish3) {
        const f3 = zone.props.fish3Bubble;
        drawList.push({ y: f3.y, draw: () => drawNPC(ctx, 'lumi_fish', f3.x, f3.y, time, { scared: true }) });
      } else {
        drawList.push({ y: c.y + 38, draw: () => drawNPC(ctx, 'lumi_fish', c.x + 46, c.y + 38, time, {}) });
      }
    }
    if (zone.id === 'sunken_palace') {
      const cg = zone.props.clamGate;
      drawList.push({ y: cg.y, draw: () => drawClamGate(ctx, cg.x, cg.y, cg.w, cg.h, Boolean(arc2Flags.clamAwake), time) });
      const tp = zone.props.turtle;
      drawList.push({
        y: tp.y,
        draw: () => {
          if (turtleState && turtleState.step === 'shield' && !turtleState.sleeping && turtleState.telegraph > 0) {
            ctx.save();
            const rr = 64 + (1 - turtleState.telegraph / 2.2) * 85;
            ctx.strokeStyle = 'rgba(114, 239, 221, 0.78)'; ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(tp.x, tp.y - 10, rr, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
          drawNPC(ctx, 'tide_turtle', tp.x, tp.y, time, {
            sleeping: turtleState?.sleeping,
            angry: turtleState && !turtleState.sleeping && turtleState.step === 'shield',
            vinesVisible: turtleState && !turtleState.sleeping && turtleState.step === 'light'
          });
        }
      });
    }
    if (zone.id === 'mirror_lake') {
      zone.props.mirrors.forEach((p) => {
        const lit = mirrorState?.litMirrors?.includes(p.id);
        drawList.push({ y: p.y, draw: () => drawMemoryMirror(ctx, p.x, p.y, p.id, lit, mirrorState?.sequenceVisible, time) });
      });
      const ac = zone.props.altarCenter;
      drawList.push({ y: ac.y, draw: () => drawNPC(ctx, 'crystal_memory', ac.x, ac.y, time, { freed: Boolean(arc2Flags.crystalFreed) }) });
      if (arc2Flags.crystalFreed) {
        drawList.push({ y: zone.props.campfire.y, draw: () => drawCampfireAndTent(ctx, zone.props.campfire.x, zone.props.campfire.y, time) });
      }
    }

    if (zone.id === 'forgotten_entrance') {
      const door = zone.props.door;
      drawList.push({ y: door.y + 20, draw: () => drawGiantTreeDoor(ctx, door.x, door.y, flags.doorOpen, time) });
      if (!flags.doorOpen) {
        drawList.push({
          y: zone.props.pip.y,
          draw: () => drawNPC(ctx, 'pip', zone.props.pip.x, zone.props.pip.y, time, {
            hopping: !flags.pipMet,
            holdingPendant: !flags.doorOpen
          })
        });
      }
    }

    if (zone.id === 'whispering_woods') {
      const sh = zone.props.shrine;
      drawList.push({ y: sh.y, draw: () => drawGearShrine(ctx, sh.x, sh.y, flags.hasGear, time) });
    }

    if (zone.id === 'fairy_meadow') {
      const l = zone.props.luma;
      drawList.push({ y: l.y, draw: () => drawNPC(ctx, 'luma', l.x, l.y, time, {}) });
    }

    if (zone.id === 'old_tree_village') {
      const rg = zone.props.rootGate;
      drawList.push({ y: rg.y, draw: () => drawRootGate(ctx, rg.x, rg.y, rg.w, rg.h, flags.rootGateAwake, time) });
      const oki = zone.props.oki;
      drawList.push({ y: oki.y, draw: () => drawNPC(ctx, 'oki', oki.x, oki.y, time, {}) });

      const s1 = zone.props.squirrel1Bush;
      if (!flags.sq1) {
        drawList.push({
          y: s1.y,
          draw: () => {
            drawDecorProp(ctx, { type: 'bush', x: s1.x, y: s1.y, scale: 1.25 }, flags, time);
            ctx.save();
            ctx.strokeStyle = 'rgba(244, 201, 93, 0.8)';
            ctx.lineWidth = 3.5;
            ctx.beginPath(); ctx.arc(s1.x, s1.y - 16, 36 + Math.sin(time * 4) * 4, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
        });
      } else {
        drawList.push({ y: oki.y + 38, draw: () => drawNPC(ctx, 'squirrel', oki.x - 46, oki.y + 38, time, { rescued: true }) });
      }

      const s2 = zone.props.squirrel2Hollow;
      drawList.push({
        y: s2.y,
        draw: () => {
          drawDecorProp(ctx, { type: 'tree', x: s2.x, y: s2.y, scale: 1.05 }, flags, time);
          if (!flags.sq2) {
            ctx.save();
            ctx.fillStyle = '#3E2C27';
            ctx.beginPath(); ctx.ellipse(s2.x, s2.y - 26, 12, 16, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#FFE066';
            ctx.beginPath(); ctx.arc(s2.x - 4, s2.y - 28, 2.2, 0, Math.PI * 2); ctx.arc(s2.x + 4, s2.y - 28, 2.2, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        }
      });
      if (flags.sq2) {
        drawList.push({ y: oki.y + 42, draw: () => drawNPC(ctx, 'squirrel', oki.x, oki.y + 46, time, { rescued: true }) });
      }

      const s3 = zone.props.squirrel3Scared;
      if (!flags.sq3) {
        drawList.push({ y: s3.y, draw: () => drawNPC(ctx, 'squirrel', s3.x, s3.y, time, { scared: true }) });
      } else {
        drawList.push({ y: oki.y + 38, draw: () => drawNPC(ctx, 'squirrel', oki.x + 46, oki.y + 38, time, { rescued: true }) });
      }
    }

    if (zone.id === 'broken_bridge_altar') {
      const bp = zone.props.boar;
      drawList.push({
        y: bp.y,
        draw: () => {
          if (boarState && boarState.step === 'shield' && !boarState.sleeping && boarState.telegraph > 0) {
            ctx.save();
            const rr = 64 + (1 - boarState.telegraph / 2.2) * 85;
            ctx.strokeStyle = 'rgba(242, 132, 130, 0.72)';
            ctx.lineWidth = 7;
            ctx.beginPath(); ctx.arc(bp.x, bp.y - 10, rr, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
          drawNPC(ctx, 'boar', bp.x, bp.y, time, {
            sleeping: boarState?.sleeping,
            angry: boarState && !boarState.sleeping && boarState.step === 'shield',
            vinesVisible: boarState && !boarState.sleeping && boarState.step === 'light'
          });
        }
      });

      if (!boarState?.sleeping) {
        const tb = zone.props.thornBarrier;
        drawList.push({
          y: tb.y,
          draw: () => {
            ctx.save();
            ctx.fillStyle = '#583E4F';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 3.5;
            for (let tx = tb.x - tb.w / 2 + 40; tx < tb.x + tb.w / 2; tx += 72) {
              ctx.beginPath(); ctx.ellipse(tx, tb.y - 16, 40, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            }
            ctx.restore();
          }
        });
      }

      zone.props.pillars.forEach((p) => {
        const lit = altarState?.litPillars?.includes(p.id);
        drawList.push({ y: p.y, draw: () => drawPillar(ctx, p.x, p.y, p.id, lit, altarState?.sequenceVisible, time) });
      });

      const ac = zone.props.altarCenter;
      drawList.push({ y: ac.y, draw: () => drawNPC(ctx, 'sylvain', ac.x, ac.y, time, { freed: flags.forestHealed }) });

      if (flags.forestHealed) {
        const cf = zone.props.campfire;
        drawList.push({ y: cf.y, draw: () => drawCampfireAndTent(ctx, cf.x, cf.y, time) });
      }
    }
  }

  _drawPortalRing(ctx, x, y, r, color, time, label) {
    ctx.save();
    ctx.translate(x, y);
    const g = ctx.createRadialGradient(0, 0, 8, 0, 0, r + 14);
    g.addColorStop(0, '#FFFDF0');
    g.addColorStop(0.55, color + 'AA');
    g.addColorStop(1, color + '00');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r + 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#FFF8EB';
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.arc(0, 0, r - 6 + Math.sin(time * 4) * 3, time, time + Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = '800 12px Fredoka, sans-serif';
    ctx.fillStyle = '#FFF8EB';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.textAlign = 'center';
    ctx.strokeText(label, 0, -r - 8);
    ctx.fillText(label, 0, -r - 8);
    ctx.restore();
  }

  _drawShieldDome(ctx, x, y, r, time) {
    ctx.save();
    const g = ctx.createRadialGradient(x, y, r * 0.3, x, y, r);
    g.addColorStop(0, 'rgba(91, 192, 235, 0.12)');
    g.addColorStop(0.8, 'rgba(91, 192, 235, 0.36)');
    g.addColorStop(1, 'rgba(255, 224, 102, 0.72)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = `rgba(255, 230, 128, ${0.7 + Math.sin(time * 8) * 0.2})`;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  }

  _drawHintBubble(ctx, x, y, icon, time) {
    ctx.save();
    const bob = Math.sin(time * 4) * 4;
    ctx.translate(x, y + bob);
    ctx.fillStyle = '#FFFDF7';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icon, 0, 1);
    ctx.restore();
  }

  _drawSunbeams(ctx, zone, flags, isCrystal, isTime, isCave, isKingdom, isShadow, isCelestial, isFinale, isHealed, time) {
    if (zone.id === 'broken_bridge_altar' && !flags.forestHealed) return;
    ctx.save();
    const beamAlpha = isFinale ? (isHealed ? 0.18 : 0.08) : isCelestial ? 0.16 : isShadow ? 0.08 : isKingdom ? 0.14 : isCave ? 0.12 : isTime ? 0.13 : isCrystal ? 0.13 : (flags.forestHealed ? 0.14 : 0.095);
    const beamColor = isFinale ? (isHealed ? '255, 232, 138' : '184, 192, 255') : isCelestial ? '255, 248, 200' : isShadow ? '184, 192, 255' : isKingdom ? '255, 232, 178' : isCave ? '200, 162, 255' : isTime ? '232, 168, 90' : isCrystal ? '205, 245, 255' : '255, 245, 190';
    for (let i = 0; i < 4; i++) {
      const bx = this.width * (0.14 + i * 0.24) + Math.sin(time * 0.4 + i) * 28;
      const g = ctx.createLinearGradient(bx, 0, bx + 110, this.height * 0.85);
      g.addColorStop(0, `rgba(${beamColor}, ${beamAlpha})`);
      g.addColorStop(1, `rgba(${beamColor}, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(bx, 0); ctx.lineTo(bx + 85, 0);
      ctx.lineTo(bx + 220, this.height); ctx.lineTo(bx + 60, this.height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  _drawPhotoFrame(ctx, frameType, zoneName) {
    const w = this.width;
    const h = this.height;
    const pad = Math.max(12, Math.min(24, Math.min(w, h) * 0.032));
    const isGold = frameType === 'gold';

    ctx.save();
    // Outer postcard border
    ctx.fillStyle = isGold ? '#F7D874' : '#FFF8EB';
    ctx.fillRect(0, 0, w, pad);
    ctx.fillRect(0, h - pad * 1.9, w, pad * 1.9);
    ctx.fillRect(0, 0, pad, h);
    ctx.fillRect(w - pad, 0, pad, h);

    // Warm hand-drawn ink outlines
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.lineWidth = 3;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2.9);

    // Corner stars
    const drawCornerStar = (sx, sy) => {
      ctx.fillStyle = isGold ? '#FFFDF0' : '#FFE066';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 9 : 4;
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        if (i === 0) ctx.moveTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
        else ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawCornerStar(pad + 6, pad + 6);
    drawCornerStar(w - pad - 6, pad + 6);
    drawCornerStar(pad + 6, h - pad * 1.9 - 6);
    drawCornerStar(w - pad - 6, h - pad * 1.9 - 6);

    // Postcard title banner along bottom border
    ctx.fillStyle = INK;
    ctx.font = `800 ${Math.max(13, Math.min(20, Math.round(pad * 0.95)))}px Fredoka, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const bannerText = isGold
      ? '👑 The Enchanted Wilds — Five Guardians 👑'
      : '✨ The Enchanted Wilds ✨';
    ctx.fillText(bannerText, w / 2, h - pad * 1.12);
    if (zoneName) {
      ctx.font = `700 ${Math.max(9, Math.min(12, Math.round(pad * 0.54)))}px Fredoka, sans-serif`;
      ctx.fillStyle = 'rgba(62, 44, 39, 0.78)';
      ctx.fillText(zoneName, w / 2, h - pad * 0.42);
    }
    ctx.restore();
  }
}
