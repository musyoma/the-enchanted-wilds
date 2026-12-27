// PartySystem: 5-sister movement, smooth trailing formation, blinking, squash/stretch, 1-tap switch & bounce/heal

import { CHARACTERS, CHARACTER_MAP } from '../data/characters.js';

const FOLLOW_SPACING = 44;

export class PartySystem {
  constructor() {
    this.order = CHARACTERS.map((c) => c.id);
    this.leaderId = 'aisy';

    this.members = this.order.map((id, idx) => ({
      id,
      x: 700,
      y: 700 + idx * FOLLOW_SPACING,
      dir: 'up',
      state: 'idle',
      moving: false,
      animTime: idx * 0.7,
      powerTimer: 0,
      blinkTimer: 2 + Math.random() * 3.5,
      blinking: false,
      squash: 1
    }));

    this.trail = [];
    this.cooldowns = Object.fromEntries(CHARACTERS.map((c) => [c.id, 0]));

    this.insightTimer = 0;
    this.shieldTimer = 0;
    this.bloomTimer = 0;
    this.whisperTimer = 0;
    this.lightTimer = 0;

    this.bounceTimer = 0;
    this.bounceVx = 0;
    this.bounceVy = 0;
    this.healFlashTimer = 0;
    this.switchSparkleTimer = 0;
    this.dustTimer = 0;

    this.baseSpeed = 235;
    this.radius = 20;
  }

  get leader() {
    return this.members[0];
  }

  getLeaderMeta() {
    return CHARACTER_MAP[this.leaderId];
  }

  getMember(id) {
    return this.members.find((m) => m.id === id);
  }

  resetFormation(x, y, dir = 'right', bounds = null) {
    const dx = dir === 'left' ? 1 : dir === 'right' ? -1 : 0;
    const dy = dir === 'up' ? 1 : dir === 'down' ? -1 : 0;

    const clampX = (vx) => (bounds ? Math.max(46, Math.min(bounds.width - 46, vx)) : vx);
    const clampY = (vy) => (bounds ? Math.max(46, Math.min(bounds.height - 46, vy)) : vy);

    this.trail = [];
    this.members.forEach((m, idx) => {
      m.x = clampX(x + dx * idx * FOLLOW_SPACING);
      m.y = clampY(y + dy * idx * FOLLOW_SPACING);
      m.dir = dir;
      m.state = 'idle';
      m.moving = false;
      m.squash = 1;
    });

    const totalPoints = 120;
    for (let i = 0; i < totalPoints; i++) {
      const dist = (i / 10) * FOLLOW_SPACING;
      this.trail.push({
        x: clampX(x + dx * dist),
        y: clampY(y + dy * dist),
        dir
      });
    }
  }

  switchLeader(charId, onSparkle) {
    if (!CHARACTER_MAP[charId]) return false;
    if (this.leaderId === charId) return false;

    const prevLeader = this.members[0];
    const targetIdx = this.members.findIndex((m) => m.id === charId);
    if (targetIdx === -1) return false;

    const nextLeader = this.members[targetIdx];
    const lx = prevLeader.x;
    const ly = prevLeader.y;
    const ldir = prevLeader.dir;

    prevLeader.x = nextLeader.x;
    prevLeader.y = nextLeader.y;
    nextLeader.x = lx;
    nextLeader.y = ly;
    nextLeader.dir = ldir;
    nextLeader.state = 'power';
    nextLeader.powerTimer = 0.28;
    nextLeader.squash = 1.18;

    this.members[0] = nextLeader;
    this.members[targetIdx] = prevLeader;
    this.leaderId = charId;
    this.switchSparkleTimer = 0.55;

    if (onSparkle) onSparkle(lx, ly, CHARACTER_MAP[charId].aura);
    return true;
  }

  triggerPower() {
    const id = this.leaderId;
    if ((this.cooldowns[id] || 0) > 0) return null;

    const meta = CHARACTER_MAP[id];
    this.cooldowns[id] = meta.cooldown || 0.9;
    this.leader.state = 'power';
    this.leader.powerTimer = 0.65;
    this.leader.squash = 1.2;

    if (id === 'aisy') this.insightTimer = 9.0;
    if (id === 'salma') this.shieldTimer = 4.2;
    if (id === 'mikayla') this.bloomTimer = 1.6;
    if (id === 'fatima') this.whisperTimer = 1.8;
    if (id === 'kana') this.lightTimer = 2.0;

    return { charId: id, powerId: meta.powerId, x: this.leader.x, y: this.leader.y };
  }

  triggerBounce(kx, ky) {
    if (this.bounceTimer > 0) return false;
    const len = Math.hypot(kx, ky) || 1;
    this.bounceVx = (kx / len) * 260;
    this.bounceVy = (ky / len) * 260;
    this.bounceTimer = 2.0;
    this.leader.state = 'bounce';
    this.leader.squash = 0.82;
    return true;
  }

  isBouncing() { return this.bounceTimer > 0; }
  isShielded() { return this.shieldTimer > 0; }
  isInsightActive() { return this.insightTimer > 0; }

  update(dt, moveX, moveY, resolveCollision) {
    Object.keys(this.cooldowns).forEach((k) => {
      if (this.cooldowns[k] > 0) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
    });

    if (this.insightTimer > 0) this.insightTimer = Math.max(0, this.insightTimer - dt);
    if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    if (this.bloomTimer > 0) this.bloomTimer = Math.max(0, this.bloomTimer - dt);
    if (this.whisperTimer > 0) this.whisperTimer = Math.max(0, this.whisperTimer - dt);
    if (this.lightTimer > 0) this.lightTimer = Math.max(0, this.lightTimer - dt);
    if (this.healFlashTimer > 0) this.healFlashTimer = Math.max(0, this.healFlashTimer - dt);
    if (this.switchSparkleTimer > 0) this.switchSparkleTimer = Math.max(0, this.switchSparkleTimer - dt);

    const leader = this.leader;
    let moved = false;
    let spawnDust = false;

    if (this.bounceTimer > 0) {
      const prevTimer = this.bounceTimer;
      this.bounceTimer = Math.max(0, this.bounceTimer - dt);
      if (prevTimer > 1.65) {
        const nextPos = resolveCollision(leader.x + this.bounceVx * dt, leader.y + this.bounceVy * dt, this.radius);
        leader.x = nextPos.x;
        leader.y = nextPos.y;
      }
      leader.state = 'bounce';
      if (this.bounceTimer === 0) {
        this.healFlashTimer = 1.2;
        leader.state = 'idle';
        this._recordHealEvent = true;
      }
    } else {
      const mag = Math.hypot(moveX, moveY);
      if (mag > 0.04) {
        const nx = moveX / Math.max(1, mag);
        const ny = moveY / Math.max(1, mag);
        const speed = this.baseSpeed * (this.getLeaderMeta().speedFactor || 1);
        const resolved = resolveCollision(leader.x + nx * speed * dt, leader.y + ny * speed * dt, this.radius);
        if (Math.hypot(resolved.x - leader.x, resolved.y - leader.y) > 0.25) moved = true;
        leader.x = resolved.x;
        leader.y = resolved.y;

        if (Math.abs(nx) > Math.abs(ny)) leader.dir = nx > 0 ? 'right' : 'left';
        else leader.dir = ny > 0 ? 'down' : 'up';

        const last = this.trail[0];
        if (!last || Math.hypot(leader.x - last.x, leader.y - last.y) >= 4.5) {
          this.trail.unshift({ x: leader.x, y: leader.y, dir: leader.dir });
          if (this.trail.length > 160) this.trail.length = 160;
        }
      }

      leader.moving = moved;
      if (leader.powerTimer > 0) {
        leader.powerTimer = Math.max(0, leader.powerTimer - dt);
        leader.state = 'power';
      } else {
        leader.state = moved ? 'walk' : 'idle';
      }
    }

    if (moved && this.leaderId !== 'kana') {
      this.dustTimer += dt;
      if (this.dustTimer >= 0.16) {
        this.dustTimer = 0;
        spawnDust = true;
      }
    }

    for (let i = 1; i < this.members.length; i++) {
      const m = this.members[i];
      const target = this._sampleTrail(i * FOLLOW_SPACING);
      const dx = target.x - m.x;
      const dy = target.y - m.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 3) {
        const catchup = Math.min(1, dt * 8.5);
        m.x += dx * catchup;
        m.y += dy * catchup;
        if (Math.abs(dx) > Math.abs(dy)) m.dir = dx > 0 ? 'right' : 'left';
        else m.dir = dy > 0 ? 'down' : 'up';
        m.moving = dist > 6;
      } else {
        m.moving = false;
      }

      if (m.powerTimer > 0) {
        m.powerTimer = Math.max(0, m.powerTimer - dt);
        m.state = 'power';
      } else if (this.bounceTimer > 0) {
        m.state = 'idle';
      } else {
        m.state = m.moving ? 'walk' : 'idle';
      }
    }

    // Natural eye-blinking & elastic squash decay
    this.members.forEach((m, idx) => {
      const rate = m.moving ? 8.5 : 2.6;
      m.animTime += dt * rate * (0.95 + idx * 0.03);
      m.squash += (1 - m.squash) * Math.min(1, dt * 10);
      m.blinkTimer -= dt;
      if (m.blinkTimer <= 0) {
        if (m.blinking) {
          m.blinking = false;
          m.blinkTimer = 2.6 + Math.random() * 4.2;
        } else {
          m.blinking = true;
          m.blinkTimer = 0.13;
        }
      }
    });

    const healed = this._recordHealEvent;
    this._recordHealEvent = false;
    return { moved, healed, spawnDust };
  }

  _sampleTrail(targetDist) {
    if (this.trail.length === 0) return { x: this.leader.x, y: this.leader.y, dir: this.leader.dir };
    let acc = 0;
    for (let i = 1; i < this.trail.length; i++) {
      const a = this.trail[i - 1];
      const b = this.trail[i];
      const seg = Math.hypot(b.x - a.x, b.y - a.y);
      if (acc + seg >= targetDist) {
        const t = seg > 0 ? (targetDist - acc) / seg : 0;
        return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, dir: b.dir };
      }
      acc += seg;
    }
    return this.trail[this.trail.length - 1];
  }
}
