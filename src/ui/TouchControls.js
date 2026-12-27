// TouchControls: Floating virtual joystick, Tap-to-Move, Keyboard WASD/Arrows,
// 1-Tap Switch bar with Smart Hint glow, Action & Power buttons, Quest banner,
// Illustrated Prologue, Chapter Card Ribbon, 3-Tab Buku Jurnal (Stiker, Sketsa, Peta 8 Wilayah),
// Pause menu & Arc 2 Cliffhanger card.

import { CHARACTERS } from '../data/characters.js';
import { PROLOGUE_SLIDES, SKETCHES, WORLD_ARCS } from '../data/world-lore.js';
import { STORYBOOK_ENTRIES, ACCESSORIES, CAMP_SOUVENIRS } from '../data/family-features.js';
import { getPortraitDataURL, getStickerDataURL } from '../engine/CharacterArt.js';
import { getSketchDataURL, getWorldMapDataURL, getPrologueArtDataURL } from '../engine/EnvironmentArt.js';

export class TouchControls {
  constructor({ hudRoot, overlayRoot, toastRoot, engine, audioManager, saveManager, voiceStudio = null, arcData }) {
    this.hudRoot = hudRoot;
    this.overlayRoot = overlayRoot;
    this.toastRoot = toastRoot;
    this.engine = engine;
    this.audio = audioManager;
    this.save = saveManager;
    this.voiceStudio = voiceStudio;
    this.arc = arcData;

    this.joyPointerId = null;
    this.joyOrigin = { x: 0, y: 0 };
    this.joyMaxRadius = 38;
    this.lastJournalSeen = 0;
    this.ttsState = { activeArcId: null, paraIdx: -1, paused: false };

    this._buildHUD();
    this._bindGlobalInputs();
  }

  _buildHUD() {
    this.hudRoot.innerHTML = '';

    const topRow = document.createElement('div');
    topRow.className = 'hud-top-row';

    this.switchBar = document.createElement('div');
    this.switchBar.className = 'switch-bar';
    this.switchButtons = {};

    CHARACTERS.forEach((char) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'switch-btn';
      btn.style.boxShadow = `inset 0 0 0 3px ${char.ringColor || char.accent}`;
      btn.setAttribute('aria-label', `Pilih ${char.name}`);
      btn.title = `${char.name} (${char.age} th) — ${char.roleId}`;

      const img = document.createElement('img');
      img.src = getPortraitDataURL(char.id, 'senang', 96);
      img.alt = char.name;
      const tag = document.createElement('span');
      tag.className = 'char-tag';
      tag.textContent = char.name;

      btn.appendChild(img);
      btn.appendChild(tag);
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.engine.switchLeader(char.id);
      });

      this.switchButtons[char.id] = btn;
      this.switchBar.appendChild(btn);
    });

    const topRight = document.createElement('div');
    topRight.className = 'hud-top-right';

    this.questBanner = document.createElement('div');
    this.questBanner.className = 'quest-banner';
    this.questBanner.innerHTML = `
      <div class="quest-stage"><span>Tahap 1/9</span></div>
      <div class="quest-text">Ikuti kelinci Pip!</div>
    `;
    this.questStageEl = this.questBanner.querySelector('.quest-stage span');
    this.questTextEl = this.questBanner.querySelector('.quest-text');
    this.questBanner.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSFX('button');
      const q = this.engine.getCurrentQuest();
      if (q) this.showToast(`${q.hintIcon} ${q.objective}`, false);
    });

    const utilBtns = document.createElement('div');
    utilBtns.className = 'util-buttons';

    this.stickerBtn = document.createElement('button');
    this.stickerBtn.type = 'button';
    this.stickerBtn.className = 'util-btn';
    this.stickerBtn.setAttribute('aria-label', 'Buku Jurnal');
    this.stickerBtn.title = 'Buku Jurnal (Stiker, Sketsa & Peta 8 Wilayah)';
    this.stickerBtn.innerHTML = '📖<span class="util-badge is-hidden">0</span>';
    this.stickerBadge = this.stickerBtn.querySelector('.util-badge');
    this.stickerBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSFX('button');
      this.openJournal('PLAYING', 'stickers');
    });

    this.photoBtn = document.createElement('button');
    this.photoBtn.type = 'button';
    this.photoBtn.className = 'util-btn';
    this.photoBtn.setAttribute('aria-label', 'Mode Foto Kenangan');
    this.photoBtn.title = 'Mode Foto Kenangan (Simpan PNG)';
    this.photoBtn.textContent = '📷';
    this.photoBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.engine.enterPhotoMode();
    });

    this.muteBtn = document.createElement('button');
    this.muteBtn.type = 'button';
    this.muteBtn.className = 'util-btn';
    this.muteBtn.setAttribute('aria-label', 'Suara');
    this.muteBtn.title = 'Mute / Unmute';
    this._updateMuteIcon();
    this.muteBtn.addEventListener('click', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.save.saveSettings({ bgmVolume: this.audio.bgmVolume, sfxVolume: this.audio.sfxVolume, muted });
      this._updateMuteIcon();
      if (!muted) this.audio.playSFX('button');
    });

    this.pauseBtn = document.createElement('button');
    this.pauseBtn.type = 'button';
    this.pauseBtn.className = 'util-btn';
    this.pauseBtn.setAttribute('aria-label', 'Jeda');
    this.pauseBtn.title = 'Pause';
    this.pauseBtn.textContent = '⏸️';
    this.pauseBtn.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSFX('button');
      this.openPause();
    });

    utilBtns.appendChild(this.stickerBtn);
    utilBtns.appendChild(this.photoBtn);
    utilBtns.appendChild(this.muteBtn);
    utilBtns.appendChild(this.pauseBtn);

    topRight.appendChild(this.questBanner);
    topRight.appendChild(utilBtns);
    topRow.appendChild(this.switchBar);
    topRow.appendChild(topRight);

    this.zoneBannerEl = document.createElement('div');
    this.zoneBannerEl.className = 'zone-banner';

    this.chapterCardEl = document.createElement('div');
    this.chapterCardEl.className = 'chapter-ribbon';

    this.bossBarEl = document.createElement('div');
    this.bossBarEl.className = 'boss-bar is-hidden';
    this.bossLabelEl = document.createElement('span');
    this.bossLabelEl.className = 'boss-label';
    this.bossPipsEl = document.createElement('div');
    this.bossPipsEl.className = 'boss-pips';
    this.bossBarEl.appendChild(this.bossLabelEl);
    this.bossBarEl.appendChild(this.bossPipsEl);

    this.controlsBottom = document.createElement('div');
    this.controlsBottom.className = 'controls-bottom';

    this.joystickZone = document.createElement('div');
    this.joystickZone.className = 'joystick-zone';
    this.joystickBase = document.createElement('div');
    this.joystickBase.className = 'joystick-base';
    this.joystickKnob = document.createElement('div');
    this.joystickKnob.className = 'joystick-knob';
    this.joystickBase.appendChild(this.joystickKnob);
    this.joystickZone.appendChild(this.joystickBase);
    this._bindJoystick();

    const actionPad = document.createElement('div');
    actionPad.className = 'action-pad';

    this.actionBtn = document.createElement('button');
    this.actionBtn.type = 'button';
    this.actionBtn.className = 'big-round-btn btn-action';
    this.actionBtn.setAttribute('aria-label', 'Aksi');
    this.actionBtn.innerHTML = `<span class="btn-icon">💬</span><span class="btn-label">Aksi</span>`;
    this.actionIconEl = this.actionBtn.querySelector('.btn-icon');
    this.actionLabelEl = this.actionBtn.querySelector('.btn-label');
    this.actionBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.engine.useAction();
    });

    this.powerBtn = document.createElement('button');
    this.powerBtn.type = 'button';
    this.powerBtn.className = 'big-round-btn btn-power';
    this.powerBtn.setAttribute('aria-label', 'Gunakan Kekuatan');
    this.powerBtn.innerHTML = `<span class="btn-icon">🧭</span><span class="btn-label">Kompas</span>`;
    this.powerIconEl = this.powerBtn.querySelector('.btn-icon');
    this.powerLabelEl = this.powerBtn.querySelector('.btn-label');
    this.powerBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.engine.usePower();
    });

    actionPad.appendChild(this.actionBtn);
    actionPad.appendChild(this.powerBtn);
    this.controlsBottom.appendChild(this.joystickZone);
    this.controlsBottom.appendChild(actionPad);

    this.topRowEl = topRow;
    this.hudRoot.appendChild(topRow);
    this.hudRoot.appendChild(this.chapterCardEl);
    this.hudRoot.appendChild(this.zoneBannerEl);
    this.hudRoot.appendChild(this.bossBarEl);
    this.hudRoot.appendChild(this.controlsBottom);

    // === COZY CAMP HUB BAR (v2.1) ===
    this.campBarEl = document.createElement('div');
    this.campBarEl.className = 'camp-bar is-hidden';
    this.campBarEl.innerHTML = `
      <span class="camp-title">⛺ Kemah Penjaga <small id="camp-souv-count">0/8</small></span>
      <div class="camp-actions">
        <button id="camp-btn-wardrobe" class="camp-chip" type="button">👗 Aksesori</button>
        <button id="camp-btn-photo" class="camp-chip" type="button">📷 Foto</button>
        <button id="camp-btn-reset" class="camp-chip" type="button">🔄 Rapikan</button>
        <button id="camp-btn-back" class="camp-chip is-primary" type="button">↩️ Kembali</button>
      </div>
    `;
    this.campCountEl = this.campBarEl.querySelector('#camp-souv-count');
    this.campBarEl.querySelector('#camp-btn-wardrobe').addEventListener('click', () => {
      this.audio.playSFX('button');
      this.openJournal('CAMP', 'wardrobe');
    });
    this.campBarEl.querySelector('#camp-btn-photo').addEventListener('click', () => {
      this.engine.enterPhotoMode();
    });
    this.campBarEl.querySelector('#camp-btn-reset').addEventListener('click', () => {
      this.engine.resetCampSouvenirLayout();
    });
    this.campBarEl.querySelector('#camp-btn-back').addEventListener('click', () => {
      this.audio.playSFX('button');
      const ret = this.engine.leaveCampHub();
      if (ret === 'TITLE') this.openTitle();
    });
    this.hudRoot.appendChild(this.campBarEl);

    // === STORYBOOK PHOTO MODE BAR (v2.1) ===
    this.photoFlashEl = document.createElement('div');
    this.photoFlashEl.className = 'photo-flash';
    this.hudRoot.appendChild(this.photoFlashEl);

    this.photoBarEl = document.createElement('div');
    this.photoBarEl.className = 'photo-bar is-hidden';
    this.photoBarEl.innerHTML = `
      <div class="photo-poses">
        <button class="photo-chip" data-pose="senang" type="button">😊 Senang</button>
        <button class="photo-chip" data-pose="kaget" type="button">😮 Kaget</button>
        <button class="photo-chip" data-pose="penasaran" type="button">🤔 Penasaran</button>
        <button class="photo-chip" data-pose="tegas" type="button">😤 Tegas</button>
      </div>
      <div class="photo-actions">
        <button id="photo-btn-frame" class="photo-chip" type="button">🖼️ Bingkai</button>
        <button id="photo-btn-save" class="photo-chip is-primary" type="button">📸 Simpan Foto</button>
        <button id="photo-btn-close" class="photo-chip" type="button">✖️ Tutup</button>
      </div>
    `;
    this.photoBarEl.querySelectorAll('[data-pose]').forEach((btn) => {
      btn.addEventListener('click', () => this.engine.setPhotoPose(btn.dataset.pose));
    });
    this.photoFrameBtn = this.photoBarEl.querySelector('#photo-btn-frame');
    this.photoFrameBtn.addEventListener('click', () => this.engine.cyclePhotoFrame());
    this.photoBarEl.querySelector('#photo-btn-save').addEventListener('click', () => {
      this.photoFlashEl.classList.remove('is-flash');
      void this.photoFlashEl.offsetWidth;
      this.photoFlashEl.classList.add('is-flash');
      this.engine.capturePhoto();
    });
    this.photoBarEl.querySelector('#photo-btn-close').addEventListener('click', () => {
      this.engine.exitPhotoMode();
    });
    this.hudRoot.appendChild(this.photoBarEl);
  }

  refreshSwitchPortraits() {
    CHARACTERS.forEach((char) => {
      const btn = this.switchButtons[char.id];
      const img = btn?.querySelector('img');
      if (img) img.src = getPortraitDataURL(char.id, 'senang', 96);
    });
  }

  _bindJoystick() {
    this.joystickZone.addEventListener('pointerdown', (e) => {
      if (this.joyPointerId !== null) return;
      this.audio.unlock();
      e.preventDefault();
      e.stopPropagation();
      this.joyPointerId = e.pointerId;
      this.joystickZone.setPointerCapture?.(e.pointerId);

      const rect = this.joystickBase.getBoundingClientRect();
      this.joyOrigin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      this.joyMaxRadius = Math.max(28, rect.width * 0.34);
      this.joystickBase.classList.add('is-active');
      this._updateJoystick(e.clientX, e.clientY);
    });

    const moveHandler = (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.preventDefault();
      this._updateJoystick(e.clientX, e.clientY);
    };

    const endHandler = (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      this.joyPointerId = null;
      this.joystickBase.classList.remove('is-active');
      this.joystickKnob.style.transform = 'translate(0px, 0px)';
      this.engine.setJoystick(0, 0);
    };

    this.joystickZone.addEventListener('pointermove', moveHandler);
    this.joystickZone.addEventListener('pointerup', endHandler);
    this.joystickZone.addEventListener('pointercancel', endHandler);
  }

  _updateJoystick(cx, cy) {
    const dx = cx - this.joyOrigin.x;
    const dy = cy - this.joyOrigin.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, this.joyMaxRadius);
    const ang = Math.atan2(dy, dx);
    const kx = Math.cos(ang) * clamped;
    const ky = Math.sin(ang) * clamped;
    this.joystickKnob.style.transform = `translate(${kx.toFixed(1)}px, ${ky.toFixed(1)}px)`;
    this.engine.setJoystick(kx / this.joyMaxRadius, ky / this.joyMaxRadius);
  }

  _bindGlobalInputs() {
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
      this.audio.unlock();
      this.engine.setKey(e.code, true);
    });
    window.addEventListener('keyup', (e) => this.engine.setKey(e.code, false));

    const canvas = this.engine.renderer.canvas;
    canvas.addEventListener('pointerdown', (e) => {
      const rect = e.target.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      if (this.engine.mode === 'CAMP') {
        if (!this.engine.handleCampPointerDown(sx, sy)) {
          this.engine.setTapMove(sx, sy);
        }
        return;
      }
      if (this.engine.mode !== 'PLAYING' || this.engine.dialogue.isActive()) return;
      this.engine.setTapMove(sx, sy);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (this.engine.mode !== 'CAMP') return;
      const rect = e.target.getBoundingClientRect();
      this.engine.handleCampPointerMove(e.clientX - rect.left, e.clientY - rect.top);
    });
    canvas.addEventListener('pointerup', () => {
      if (this.engine.mode === 'CAMP') this.engine.handleCampPointerUp();
    });
    canvas.addEventListener('pointercancel', () => {
      if (this.engine.mode === 'CAMP') this.engine.handleCampPointerUp();
    });
  }

  _updateMuteIcon() { this.muteBtn.textContent = this.audio.muted ? '🔇' : '🔊'; }

  updateHUD(hud) {
    const isPlaying = hud.mode === 'PLAYING';
    const isCamp = hud.mode === 'CAMP';
    const isPhoto = hud.mode === 'PHOTO';
    const hideHUD = !isPlaying && !isCamp && !isPhoto;
    this.hudRoot.classList.toggle('is-hidden', hideHUD);
    this.topRowEl.classList.toggle('is-hidden', !isPlaying);
    this.campBarEl.classList.toggle('is-hidden', !isCamp);
    this.photoBarEl.classList.toggle('is-hidden', !isPhoto);
    this.controlsBottom.classList.toggle('is-hidden', hud.dialogueActive || !isPlaying);
    if (isPhoto) {
      this.bossBarEl.classList.add('is-hidden');
      this.zoneBannerEl.classList.remove('is-visible');
      this.chapterCardEl.classList.remove('is-visible');
      const pm = hud.photoMode || {};
      this.photoBarEl.querySelectorAll('[data-pose]').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.pose === (pm.pose || 'senang'));
      });
      const frameLabels = { storybook: '🖼️ Dongeng', gold: '👑 Emas', none: '⬜ Polos' };
      this.photoFrameBtn.textContent = frameLabels[pm.frame || 'storybook'];
      return;
    }
    if (isCamp) {
      this.bossBarEl.classList.add('is-hidden');
      if (this.campCountEl) this.campCountEl.textContent = `${hud.campSouvenirCount || 0}/${CAMP_SOUVENIRS.length}`;
      return;
    }
    if (!isPlaying) return;

    CHARACTERS.forEach((char) => {
      const btn = this.switchButtons[char.id];
      if (!btn) return;
      btn.classList.toggle('is-active', hud.leaderId === char.id);
      btn.classList.toggle('smart-hint', hud.hintChar === char.id && hud.leaderId !== char.id && !hud.dialogueActive);
    });

    if (hud.quest) {
      this.questStageEl.textContent = `${hud.quest.hintIcon} Tahap ${hud.quest.stage}/9`;
      this.questTextEl.textContent = hud.quest.title;
    }

    const totalFound = hud.journalTotalCount ?? hud.stickerCount;
    if (totalFound > this.lastJournalSeen) {
      this.stickerBadge.textContent = String(totalFound - this.lastJournalSeen);
      this.stickerBadge.classList.remove('is-hidden');
    } else if (totalFound === 0) {
      this.stickerBadge.classList.add('is-hidden');
    }

    if (hud.leaderMeta) {
      this.powerIconEl.textContent = hud.leaderMeta.powerIcon;
      this.powerLabelEl.textContent = hud.leaderMeta.powerShort;
      this.powerBtn.style.background = `radial-gradient(circle at 35% 28%, #FFFDF7, ${hud.leaderMeta.powerColor})`;
      this.powerBtn.classList.toggle('is-cooldown', hud.cooldown > 0.05);
      this.powerBtn.classList.toggle('is-hint', hud.hintChar === hud.leaderId && !hud.dialogueActive);
      this.powerBtn.classList.toggle('is-relic-upgraded', Boolean(hud.relicsUpgraded));
      this.powerBtn.title = hud.relicsUpgraded
        ? `Pusaka Aktif: ${hud.leaderMeta.upgradedItem || hud.leaderMeta.item} (+20% jangkauan)`
        : `${hud.leaderMeta.powerName}`;
    }

    const hasAction = Boolean(hud.interactLabel);
    this.actionBtn.classList.toggle('is-ready', hasAction);
    this.actionIconEl.textContent = hud.interactLabel?.includes('🎨') ? '🎨' : hasAction ? '✋' : '💬';
    this.actionLabelEl.textContent = hud.interactLabel?.includes('🎨') ? 'Sketsa' : hasAction ? 'Aksi' : 'Sapa';

    if (hud.bossInfo) {
      this.bossBarEl.classList.remove('is-hidden');
      this.bossLabelEl.textContent = hud.bossInfo.label;
      this.bossPipsEl.innerHTML = '';
      for (let i = 0; i < hud.bossInfo.total; i++) {
        const pip = document.createElement('span');
        pip.className = `boss-pip ${i < hud.bossInfo.done ? 'is-done' : ''}`;
        this.bossPipsEl.appendChild(pip);
      }
    } else {
      this.bossBarEl.classList.add('is-hidden');
    }
  }

  showChapterCard(chapter) {
    // Hide zone-banner pill briefly so chapter ribbon never overlaps it
    this.zoneBannerEl.classList.remove('is-visible');
    clearTimeout(this._zoneTimer);
    this.chapterCardEl.innerHTML = `
      <div class="chapter-num">${chapter.numeral}</div>
      <div class="chapter-title">${chapter.title}</div>
      <div class="chapter-sub">${chapter.subtitle}</div>
    `;
    this.chapterCardEl.classList.add('is-visible');
    clearTimeout(this._chapterTimer);
    this._chapterTimer = setTimeout(() => {
      this.chapterCardEl.classList.remove('is-visible');
    }, 3400);
  }

  showZoneBanner(text) {
    if (this.chapterCardEl.classList.contains('is-visible')) return;
    this.zoneBannerEl.textContent = text;
    this.zoneBannerEl.classList.add('is-visible');
    clearTimeout(this._zoneTimer);
    this._zoneTimer = setTimeout(() => {
      this.zoneBannerEl.classList.remove('is-visible');
    }, 2800);
  }

  showToast(text, isGold = false) {
    const el = document.createElement('div');
    el.className = `toast-pill ${isGold ? 'is-gold' : ''}`;
    el.textContent = text;
    this.toastRoot.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2700);
  }

  closeOverlay() { this.overlayRoot.innerHTML = ''; }

  openTitle() {
    this.engine.setMode('TITLE');
    const saved = this.save.load();
    const hasSave = this.save.hasSave();
    const savedArcLabel = saved?.arcId === 'arc-08' ? ' (Arc 8)' : saved?.arcId === 'arc-07' ? ' (Arc 7)' : saved?.arcId === 'arc-06' ? ' (Arc 6)' : saved?.arcId === 'arc-05' ? ' (Arc 5)' : saved?.arcId === 'arc-04' ? ' (Arc 4)' : saved?.arcId === 'arc-03' ? ' (Arc 3)' : saved?.arcId === 'arc-02' ? ' (Arc 2)' : '';
    const titleBadgeText = saved?.sagaCompleted
      ? '👑 FAMILY DELUXE • FULL 8 ARCS'
      : 'FAMILY DELUXE EDITION • 8-ARC SAGA';
    const portraitsHTML = CHARACTERS.map((c) => `
      <div class="title-cast-avatar" title="${c.name} (${c.age} th) — ${c.roleId}">
        <img src="${getPortraitDataURL(c.id, 'senang', 96)}" alt="${c.name}" />
      </div>
    `).join('');

    this.overlayRoot.innerHTML = `
      <div class="overlay-screen title-backdrop">
        <div class="title-card">
          <div class="title-badge ${saved?.sagaCompleted ? 'is-gold-badge' : ''}">${titleBadgeText}</div>
          <h1 class="title-heading">The Enchanted Wilds</h1>
          <p class="title-sub">Petualangan Lengkap 8 Wilayah • 5 Penjaga Cilik</p>
          <div class="title-cast">${portraitsHTML}</div>
          <div class="title-actions">
            ${hasSave ? `<button id="btn-continue" class="sb-btn sb-btn-primary" type="button">▶ Lanjutkan${savedArcLabel}</button>` : ''}
            <button id="btn-new" class="sb-btn ${hasSave ? 'sb-btn-sage' : 'sb-btn-primary'}" type="button">✨ Mulai Petualangan</button>
            <button id="btn-title-camp" class="sb-btn" type="button">⛺ Kemah Penjaga</button>
            <button id="btn-title-journal" class="sb-btn" type="button">🗺️ Jurnal & Peta</button>
          </div>
          <div class="volume-row">
            <label class="volume-control">
              🎵 Musik
              <input id="title-bgm" type="range" min="0" max="1" step="0.05" value="${this.audio.bgmVolume}" />
            </label>
            <label class="volume-control">
              🔔 Efek
              <input id="title-sfx" type="range" min="0" max="1" step="0.05" value="${this.audio.sfxVolume}" />
            </label>
          </div>
        </div>
      </div>
    `;

    this.overlayRoot.querySelector('#btn-continue')?.addEventListener('click', () => {
      this.audio.unlock(); this.audio.playSFX('button');
      this.closeOverlay(); this.engine.continueGame();
    });
    this.overlayRoot.querySelector('#btn-new').addEventListener('click', () => {
      this.audio.unlock(); this.audio.playSFX('button');
      this.openPrologue(0);
    });
    this.overlayRoot.querySelector('#btn-title-camp').addEventListener('click', () => {
      this.audio.unlock(); this.audio.playSFX('button');
      this.closeOverlay();
      this.engine.enterCampHub('TITLE');
    });
    this.overlayRoot.querySelector('#btn-title-journal').addEventListener('click', () => {
      this.audio.unlock(); this.audio.playSFX('button');
      this.openJournal('TITLE', 'map');
    });
    this._bindVolumeSliders('#title-bgm', '#title-sfx');
  }

  openPrologue(slideIndex = 0) {
    this.engine.setMode('PROLOGUE');
    const slide = PROLOGUE_SLIDES[slideIndex];
    if (!slide) {
      this.closeOverlay();
      this.engine.startNewGame();
      return;
    }
    const artURL = getPrologueArtDataURL(slideIndex, 540, 200);
    const isLast = slideIndex === PROLOGUE_SLIDES.length - 1;
    const dots = PROLOGUE_SLIDES.map((_, i) => `<span class="pro-dot ${i === slideIndex ? 'is-active' : ''}"></span>`).join('');

    this.overlayRoot.innerHTML = `
      <div class="overlay-screen title-backdrop">
        <div class="prologue-card">
          <div class="title-badge">${slide.badge}</div>
          <div class="prologue-art-wrap">
            <img src="${artURL}" alt="${slide.title}" />
          </div>
          <h2 class="prologue-title">${slide.title}</h2>
          <p class="prologue-text">${slide.text}</p>
          <div class="pro-dots">${dots}</div>
          <div class="modal-actions">
            <button id="btn-pro-skip" class="sb-btn" type="button">Lewati</button>
            <button id="btn-pro-next" class="sb-btn sb-btn-primary" type="button">${isLast ? '✨ Masuk Hutan' : 'Lanjut ▸'}</button>
          </div>
        </div>
      </div>
    `;

    this.overlayRoot.querySelector('#btn-pro-skip').addEventListener('click', () => {
      this.audio.playSFX('button');
      this.closeOverlay();
      this.engine.startNewGame();
    });
    this.overlayRoot.querySelector('#btn-pro-next').addEventListener('click', () => {
      this.audio.playSFX('button');
      if (isLast) {
        this.closeOverlay();
        this.engine.startNewGame();
      } else {
        this.openPrologue(slideIndex + 1);
      }
    });
  }

  _stopTTS() {
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {}
    this.ttsState = { activeArcId: null, paraIdx: -1, paused: false };
    this.overlayRoot.querySelectorAll('.story-para.is-reading').forEach((el) => el.classList.remove('is-reading'));
    this.overlayRoot.querySelectorAll('.tts-status').forEach((el) => { el.textContent = ''; });
  }

  _playStoryTTS(entry, cardEl) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.showToast('Maaf, fitur Bacakan Cerita belum didukung di browser ini.', false);
      return;
    }
    this._stopTTS();
    const synth = window.speechSynthesis;
    const statusEl = cardEl.querySelector('.tts-status');
    const paras = entry.paragraphs || [];
    if (!paras.length) return;

    this.ttsState = { activeArcId: entry.arcId, paraIdx: 0, paused: false };
    const voices = synth.getVoices ? synth.getVoices() : [];
    const idVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('id')) || null;

    const speakIdx = (idx) => {
      if (this.ttsState.activeArcId !== entry.arcId) return;
      if (idx >= paras.length) {
        this._stopTTS();
        this.showToast('📚 Selesai membacakan cerita!', true);
        return;
      }
      this.ttsState.paraIdx = idx;
      cardEl.querySelectorAll('.story-para').forEach((el) => {
        el.classList.toggle('is-reading', Number(el.dataset.pidx) === idx);
      });
      if (statusEl) statusEl.textContent = `🔊 Membacakan paragraf ${idx + 1} dari ${paras.length}...`;

      const utt = new SpeechSynthesisUtterance(paras[idx]);
      utt.lang = 'id-ID';
      utt.rate = 0.9;
      utt.pitch = 1.04;
      if (idVoice) utt.voice = idVoice;
      utt.onend = () => {
        if (this.ttsState.activeArcId === entry.arcId && !this.ttsState.paused) {
          speakIdx(idx + 1);
        }
      };
      utt.onerror = () => {
        if (this.ttsState.activeArcId === entry.arcId) this._stopTTS();
      };
      try { synth.speak(utt); } catch { this._stopTTS(); }
    };

    speakIdx(0);
  }

  openJournal(returnMode = 'PLAYING', activeTab = 'stickers') {
    this._stopTTS();
    this.voiceStudio?.stopRecording();

    if (returnMode === 'PLAYING') {
      this.engine.setMode('SCRAPBOOK');
      this.lastJournalSeen = this.engine.stickers.length + this.engine.sketches.length;
      this.stickerBadge.classList.add('is-hidden');
    }

    const saved = this.save.load();
    const stickerSet = new Set(this.engine.stickers);
    const sketchSet = new Set(this.engine.sketches);
    if (returnMode === 'TITLE' && saved) {
      (saved.stickers || []).forEach((id) => stickerSet.add(id));
      (saved.sketches || []).forEach((id) => sketchSet.add(id));
    }
    const allStickers = this.engine.getAllStickers();
    const currentArcNum = this.engine.arc?.arcNum || 1;
    const unlockedArcIds = this.engine.unlockedArcs || ['arc-01'];
    const completedArcIds = this.engine.completedArcs || [];
    const unlockedArcNums = WORLD_ARCS.filter((a) => unlockedArcIds.includes(a.id)).map((a) => a.arcNum);
    const completedArcNums = WORLD_ARCS.filter((a) => completedArcIds.includes(a.id)).map((a) => a.arcNum);
    const unlockedAccIds = this.engine.getUnlockedAccessories();
    const equippedAcc = this.engine.equippedAccessory;

    let bodyHTML = '';
    if (activeTab === 'stickers') {
      bodyHTML = `
        <div class="sticker-grid">
          ${allStickers.map((s) => {
            const unlocked = stickerSet.has(s.id);
            return `
              <div class="sticker-slot ${unlocked ? 'is-unlocked' : ''}">
                <img class="sticker-art" src="${getStickerDataURL(s.id, unlocked, 140)}" alt="${s.name}" />
                <div class="sticker-name">${unlocked ? s.name : 'Belum Ditemukan'}</div>
                <div class="sticker-desc">${unlocked ? s.description : s.hint}</div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'sketches') {
      bodyHTML = `
        <div class="sketch-grid">
          ${SKETCHES.map((sk) => {
            const unlocked = sketchSet.has(sk.id);
            return `
              <div class="sketch-slot ${unlocked ? 'is-unlocked' : ''}">
                <img class="sketch-art" src="${getSketchDataURL(sk.id, unlocked, 260, 145)}" alt="${sk.title}" />
                <div class="sticker-name">${sk.icon} ${unlocked ? sk.title : 'Sketsa Terkunci'}</div>
                <div class="sketch-meta">${unlocked ? `Oleh ${sk.artist} • ${sk.location}` : sk.hint}</div>
                ${unlocked ? `<div class="sticker-desc">${sk.loreText}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'storybook') {
      bodyHTML = `
        <div class="storybook-list">
          ${STORYBOOK_ENTRIES.map((entry) => {
            const unlocked = completedArcIds.includes(entry.arcId);
            if (!unlocked) {
              return `
                <div class="storybook-card is-locked">
                  <div class="storybook-head">
                    <span class="arc-status">🔒 Arc ${entry.arcNum}</span>
                    <strong>${entry.title}</strong>
                  </div>
                  <div class="sticker-desc">🔒 Selesaikan seluruh 9 tahap di Arc ${entry.arcNum} untuk membuka kisah bergambar ini!</div>
                </div>
              `;
            }
            return `
              <div class="storybook-card is-unlocked" data-story-arc="${entry.arcId}">
                <div class="storybook-top">
                  <img class="storybook-art" src="${getSketchDataURL(entry.sketchId, true, 240, 130)}" alt="${entry.title}" />
                  <div class="storybook-info">
                    <div class="title-badge">${entry.badge}</div>
                    <h3 class="storybook-title">${entry.title}</h3>
                    <div class="sketch-meta">${entry.subtitle}</div>
                    <div class="tts-controls">
                      <button class="sb-btn sb-btn-primary tts-play-btn" data-arc="${entry.arcId}" type="button">🔊 Bacakan Cerita</button>
                      <button class="sb-btn tts-pause-btn" data-arc="${entry.arcId}" type="button">⏸️ Jeda</button>
                      <button class="sb-btn tts-stop-btn" type="button">⏹️ Berhenti</button>
                    </div>
                    <div class="tts-status" aria-live="polite"></div>
                  </div>
                </div>
                <div class="storybook-paras">
                  ${entry.paragraphs.map((p, idx) => `<p class="story-para" data-pidx="${idx}">${p}</p>`).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'wardrobe') {
      const previewRow = CHARACTERS.map((c) => `
        <div class="wardrobe-avatar" title="${c.name}">
          <img src="${getPortraitDataURL(c.id, 'senang', 96, equippedAcc)}" alt="${c.name}" />
          <span>${c.name}</span>
        </div>
      `).join('');

      bodyHTML = `
        <div class="wardrobe-preview">${previewRow}</div>
        <div class="wardrobe-grid">
          <div class="wardrobe-card ${!equippedAcc ? 'is-equipped' : 'is-unlocked'}">
            <div class="wardrobe-icon">✨</div>
            <div class="sticker-name">Tanpa Aksesori</div>
            <div class="sticker-desc">Tampilan asli lima penjaga cilik.</div>
            <button class="sb-btn ${!equippedAcc ? 'sb-btn-sage' : 'sb-btn-primary'} wardrobe-btn" data-acc="" type="button">${!equippedAcc ? 'Dipakai ✓' : 'Pakai'}</button>
          </div>
          ${ACCESSORIES.map((acc) => {
            const unlocked = unlockedAccIds.includes(acc.id);
            const active = equippedAcc === acc.id;
            return `
              <div class="wardrobe-card ${active ? 'is-equipped' : unlocked ? 'is-unlocked' : 'is-locked'}">
                <div class="wardrobe-icon">${unlocked ? acc.icon : '🔒'}</div>
                <div class="sticker-name">${unlocked ? acc.name : 'Terkunci'}</div>
                <div class="sticker-desc">${unlocked ? acc.desc : acc.unlockLabel}</div>
                <button class="sb-btn ${active ? 'sb-btn-sage' : unlocked ? 'sb-btn-primary' : ''} wardrobe-btn" data-acc="${acc.id}" ${unlocked ? '' : 'data-locked="1"'} type="button">
                  ${active ? 'Dipakai ✓' : unlocked ? 'Pakai' : '🔒 Terkunci'}
                </button>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else if (activeTab === 'voice') {
      const supported = this.voiceStudio?.isSupported();
      bodyHTML = `
        <div class="voice-intro">
          🎙️ Rekam suara reaksi singkat (maks. 4,5 detik) dari Mama, Papa, atau anak-anak untuk masing-masing karakter! Suara otomatis diputar saat <strong>Switch 1-Tap</strong> atau mulai berbicara di dialog.
          ${supported ? '' : '<div class="voice-warn">⚠️ Browser ini membatasi perekaman mikrofon, namun kamu tetap bisa memakai SFX bawaan.</div>'}
        </div>
        <div class="voice-grid">
          ${CHARACTERS.map((c) => {
            const hasV = this.voiceStudio?.hasVoice(c.id);
            const meta = this.voiceStudio?.getMeta(c.id);
            return `
              <div class="voice-row" data-char="${c.id}">
                <img class="voice-avatar" src="${getPortraitDataURL(c.id, 'senang', 84)}" alt="${c.name}" />
                <div class="voice-meta">
                  <strong>${c.name}</strong>
                  <span class="voice-status">${hasV ? `✅ Suara Keluarga (${meta?.duration || '?'}s)` : '🔔 SFX Bawaan'}</span>
                </div>
                <div class="voice-actions">
                  <button class="sb-btn sb-btn-coral voice-rec-btn" data-char="${c.id}" type="button">🔴 Rekam</button>
                  <button class="sb-btn voice-play-btn" data-char="${c.id}" ${hasV ? '' : 'disabled'} type="button">▶️ Putar</button>
                  <button class="sb-btn voice-del-btn" data-char="${c.id}" ${hasV ? '' : 'disabled'} type="button">🗑️ Hapus</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    } else {
      bodyHTML = `
        <div class="worldmap-wrap">
          <div class="map-toolbar">
            <span class="map-hint">🔒 Wilayah terbuka berurutan — selesaikan Arc sebelumnya untuk membuka Arc baru!</span>
            <button id="btn-map-camp" class="sb-btn sb-btn-sage" type="button" style="padding:5px 14px;font-size:12px;">⛺ Kemah Penjaga</button>
          </div>
          <img class="worldmap-img" src="${getWorldMapDataURL(currentArcNum, 680, 310, unlockedArcNums, completedArcNums)}" alt="Peta 8 Wilayah The Enchanted Wilds" />
          <div class="arc-list">
            ${WORLD_ARCS.map((a) => {
              const unlocked = unlockedArcIds.includes(a.id);
              const completed = completedArcIds.includes(a.id);
              return `
                <div class="arc-card ${unlocked ? 'is-active' : 'is-locked'}" data-arc="${a.id}" data-arc-num="${a.arcNum}">
                  <div class="arc-card-head">
                    <span class="arc-num" style="background:${unlocked ? a.color : '#9A8F85'}">${unlocked ? a.arcNum : '🔒'}</span>
                    <strong>${a.region}</strong>
                    <span class="arc-status">${completed ? '★ Selesai' : unlocked ? 'Terbuka' : '🔒 Terkunci'}</span>
                  </div>
                  <div class="arc-card-title">${a.title}</div>
                  <div class="arc-card-desc">${unlocked ? a.summary : `Selesaikan Arc ${a.arcNum - 1} untuk membuka wilayah ini.`}</div>
                  <button class="sb-btn ${unlocked ? 'sb-btn-primary' : ''} arc-play-btn" data-arc="${a.id}" data-arc-num="${a.arcNum}" data-locked="${unlocked ? '0' : '1'}" type="button" style="margin-top:6px;padding:4px 12px;font-size:11px;">
                    ${completed ? `🔄 Main Ulang Arc ${a.arcNum}` : unlocked ? `▶ Mainkan Arc ${a.arcNum}` : '🔒 Terkunci'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }

    this.overlayRoot.innerHTML = `
      <div class="overlay-screen">
        <div class="scrapbook-card">
          <div class="scrapbook-header">
            <h2>📖 Buku Jurnal</h2>
            <div class="journal-tabs">
              <button class="jtab ${activeTab === 'stickers' ? 'is-active' : ''}" data-tab="stickers" type="button">📖 Stiker (${stickerSet.size}/${allStickers.length})</button>
              <button class="jtab ${activeTab === 'sketches' ? 'is-active' : ''}" data-tab="sketches" type="button">🎨 Sketsa (${sketchSet.size}/${SKETCHES.length})</button>
              <button class="jtab ${activeTab === 'storybook' ? 'is-active' : ''}" data-tab="storybook" type="button">📚 Dongeng</button>
              <button class="jtab ${activeTab === 'wardrobe' ? 'is-active' : ''}" data-tab="wardrobe" type="button">👗 Aksesori</button>
              <button class="jtab ${activeTab === 'voice' ? 'is-active' : ''}" data-tab="voice" type="button">🎙️ Suara</button>
              <button class="jtab ${activeTab === 'map' ? 'is-active' : ''}" data-tab="map" type="button">🗺️ Peta</button>
            </div>
            <button id="btn-close-journal" class="sb-btn sb-btn-primary" type="button">Tutup</button>
          </div>
          ${bodyHTML}
        </div>
      </div>
    `;

    // Map tab handlers (Strict Sequential Arc Lock + Camp Hub button)
    this.overlayRoot.querySelector('#btn-map-camp')?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSFX('button');
      this.closeOverlay();
      this.engine.enterCampHub(returnMode === 'TITLE' ? 'TITLE' : 'PLAYING');
    });

    this.overlayRoot.querySelectorAll('.arc-play-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.unlock();
        if (btn.dataset.locked === '1') {
          const prev = Math.max(1, Number(btn.dataset.arcNum) - 1);
          this.audio.playSFX('bounce');
          this.showToast(`🔒 Selesaikan dulu petualangan di Arc ${prev} untuk membuka wilayah ini!`, false);
          return;
        }
        this.audio.playSFX('button');
        const started = this.engine.startArc(btn.dataset.arc);
        if (started) this.closeOverlay();
      });
    });

    // Storybook TTS handlers
    this.overlayRoot.querySelectorAll('.tts-play-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const entry = STORYBOOK_ENTRIES.find((e) => e.arcId === btn.dataset.arc);
        const cardEl = btn.closest('.storybook-card');
        if (entry && cardEl) this._playStoryTTS(entry, cardEl);
      });
    });
    this.overlayRoot.querySelectorAll('.tts-pause-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
        const synth = window.speechSynthesis;
        if (!this.ttsState.activeArcId) return;
        if (synth.paused) {
          synth.resume();
          this.ttsState.paused = false;
          btn.textContent = '⏸️ Jeda';
        } else {
          synth.pause();
          this.ttsState.paused = true;
          btn.textContent = '▶️ Lanjut';
        }
      });
    });
    this.overlayRoot.querySelectorAll('.tts-stop-btn').forEach((btn) => {
      btn.addEventListener('click', () => this._stopTTS());
    });

    // Wardrobe handlers
    this.overlayRoot.querySelectorAll('.wardrobe-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.locked === '1') {
          this.audio.playSFX('bounce');
          this.showToast('🔒 Selesaikan Arc terkait untuk membuka aksesori ini!', false);
          return;
        }
        this.engine.equipAccessory(btn.dataset.acc || null);
        this.openJournal(returnMode, 'wardrobe');
      });
    });

    // Voice Studio handlers
    this.overlayRoot.querySelectorAll('.voice-rec-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const charId = btn.dataset.char;
        if (!this.voiceStudio) return;
        if (this.voiceStudio.recordingCharId === charId) {
          this.voiceStudio.stopRecording();
          return;
        }
        btn.classList.add('is-recording');
        btn.textContent = '⏹️ Stop (4.5s)';
        const ok = await this.voiceStudio.startRecording(charId, {
          onTick: (remain) => { btn.textContent = `⏹️ Stop (${remain.toFixed(1)}s)`; },
          onDone: () => {
            this.showToast('✅ Suara keluarga tersimpan!', true);
            this.openJournal(returnMode, 'voice');
          },
          onError: (msg) => {
            btn.classList.remove('is-recording');
            btn.textContent = '🔴 Rekam';
            this.showToast(msg, false);
          }
        });
        if (!ok) {
          btn.classList.remove('is-recording');
          btn.textContent = '🔴 Rekam';
        }
      });
    });
    this.overlayRoot.querySelectorAll('.voice-play-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.voiceStudio?.playVoice(btn.dataset.char, this.audio.sfxVolume);
      });
    });
    this.overlayRoot.querySelectorAll('.voice-del-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        await this.voiceStudio?.deleteVoice(btn.dataset.char);
        this.showToast('Suara dikembalikan ke SFX bawaan.', false);
        this.openJournal(returnMode, 'voice');
      });
    });

    this.overlayRoot.querySelectorAll('.jtab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.audio.playSFX('button');
        this.openJournal(returnMode, btn.dataset.tab);
      });
    });

    this.overlayRoot.querySelector('#btn-close-journal').addEventListener('click', () => {
      this._stopTTS();
      this.voiceStudio?.stopRecording();
      this.audio.playSFX('button');
      if (returnMode === 'TITLE') this.openTitle();
      else if (returnMode === 'CAMP') { this.closeOverlay(); this.engine.setMode('CAMP'); }
      else { this.closeOverlay(); this.engine.setMode('PLAYING'); }
    });
  }

  openPause() {
    this.engine.setMode('PAUSED');
    this.overlayRoot.innerHTML = `
      <div class="overlay-screen">
        <div class="modal-card">
          <h2 class="modal-title">⏸️ Istirahat Sejenak</h2>
          <p class="modal-subtitle">Progres cerita, stiker, dan sketsa tersimpan otomatis!</p>
          <div class="volume-row">
            <label class="volume-control">🎵 Musik <input id="pause-bgm" type="range" min="0" max="1" step="0.05" value="${this.audio.bgmVolume}" /></label>
            <label class="volume-control">🔔 Efek <input id="pause-sfx" type="range" min="0" max="1" step="0.05" value="${this.audio.sfxVolume}" /></label>
          </div>
          <div class="guide-grid">
            <div class="guide-item">🕹️ Joystick / Ketuk Tanah / WASD: Jalan</div>
            <div class="guide-item">👧 Ketuk Potret / 1–5: Ganti Karakter</div>
            <div class="guide-item">✨ Tombol Kanan / Spasi: Kekuatan</div>
            <div class="guide-item">🎨 Aksi / E / Enter: Bicara & Sketsa</div>
          </div>
          <div class="modal-actions">
            <button id="btn-resume" class="sb-btn sb-btn-primary" type="button">▶ Lanjut Main</button>
            <button id="btn-pause-journal" class="sb-btn sb-btn-sage" type="button">📖 Buku Jurnal</button>
            <button id="btn-pause-voice" class="sb-btn" type="button">🎙️ Studio Suara</button>
            <button id="btn-pause-camp" class="sb-btn" type="button">⛺ Kemah Penjaga</button>
            <button id="btn-to-title" class="sb-btn" type="button">🏠 Layar Judul</button>
            <button id="btn-reset" class="sb-btn sb-btn-coral" type="button">🔄 Reset Progres</button>
          </div>
        </div>
      </div>
    `;
    this._bindVolumeSliders('#pause-bgm', '#pause-sfx');
    this.overlayRoot.querySelector('#btn-resume').addEventListener('click', () => {
      this.audio.playSFX('button'); this.closeOverlay(); this.engine.setMode('PLAYING');
    });
    this.overlayRoot.querySelector('#btn-pause-journal').addEventListener('click', () => {
      this.audio.playSFX('button'); this.openJournal('PLAYING', 'stickers');
    });
    this.overlayRoot.querySelector('#btn-pause-voice').addEventListener('click', () => {
      this.audio.playSFX('button'); this.openJournal('PLAYING', 'voice');
    });
    this.overlayRoot.querySelector('#btn-pause-camp').addEventListener('click', () => {
      this.audio.playSFX('button'); this.closeOverlay(); this.engine.enterCampHub('PLAYING');
    });
    this.overlayRoot.querySelector('#btn-to-title').addEventListener('click', () => {
      this.audio.playSFX('button'); this.engine.persistSave(); this.openTitle();
    });
    this.overlayRoot.querySelector('#btn-reset').addEventListener('click', () => {
      this.audio.playSFX('button');
      if (window.confirm('Yakin ingin mereset semua progres? Hanya Arc 1 yang akan terbuka kembali.')) {
        this.save.clearProgress();
        this.engine._hydrateProgressionFromSave(null);
        this.refreshSwitchPortraits();
        this.closeOverlay();
        this.openTitle();
      }
    });
  }

  openCliffhanger() {
    const arcId = this.engine.arcId;
    if (arcId === 'arc-08') {
      const allStickers = this.engine.getAllStickers();
      const stickerCount = this.engine.stickers.length;
      const sketchCount = this.engine.sketches.length;
      const portraitsHTML = CHARACTERS.map((c) => `
        <div class="title-cast-avatar finale-avatar" title="${c.name} (${c.age} th) — ${c.roleId}">
          <img src="${getPortraitDataURL(c.id, 'senang', 96)}" alt="${c.name}" />
        </div>
      `).join('');

      this.overlayRoot.innerHTML = `
        <div class="overlay-screen finale-backdrop">
          <div class="modal-card finale-card">
            <div class="title-badge is-gold-badge">👑 Tamat • The Five Guardians</div>
            <h2 class="modal-title finale-title">The Enchanted Wilds Pulih!</h2>
            <div class="title-cast finale-cast">${portraitsHTML}</div>
            <p class="modal-subtitle finale-story">
              Shadow King kini pulih sebagai <strong>Penjaga Pertama</strong> dan menobatkan Aisy, Salma, Mikayla, Fatima, dan Kana sebagai <strong>The Five Guardians of the Enchanted Wilds</strong>.<br />
              Melalui Pintu Pohon Raksasa, kelimanya pulang membawa kenangan hangat & persahabatan abadi... namun liontin Kana kembali berkilau pelan!
            </p>
            <div class="finale-stats">
              <span>📖 Stiker ${stickerCount}/${allStickers.length}</span>
              <span>🎨 Sketsa ${sketchCount}/${SKETCHES.length}</span>
              <span>🗺️ 8/8 Arc</span>
              <span>✨ 5 Pusaka Emas</span>
            </div>
            <div class="finale-tbc">
              “Petualangan kalian belum berakhir...”<br />
              <strong>— TO BE CONTINUED —</strong>
            </div>
            <div class="finale-credits">
              Terima kasih telah menemani Aisy, Salma, Mikayla, Fatima, dan Kana menjaga cahaya hutan!
            </div>
            <div class="modal-actions finale-actions">
              <button id="btn-end-map" class="sb-btn sb-btn-primary" type="button">🗺️ Pilih Ulang Arc</button>
              <button id="btn-end-journal" class="sb-btn sb-btn-sage" type="button">📖 Buku Jurnal</button>
              <button id="btn-end-explore" class="sb-btn" type="button">✨ Jelajahi Ruang Cahaya</button>
              <button id="btn-end-title" class="sb-btn" type="button">🏠 Layar Judul</button>
            </div>
          </div>
        </div>
      `;

      this.overlayRoot.querySelector('#btn-end-map').addEventListener('click', () => {
        this.audio.playSFX('button'); this.openJournal('PLAYING', 'map');
      });
      this.overlayRoot.querySelector('#btn-end-journal').addEventListener('click', () => {
        this.audio.playSFX('button'); this.openJournal('PLAYING', 'stickers');
      });
      this.overlayRoot.querySelector('#btn-end-explore').addEventListener('click', () => {
        this.audio.playSFX('button'); this.closeOverlay(); this.engine.setMode('PLAYING');
      });
      this.overlayRoot.querySelector('#btn-end-title').addEventListener('click', () => {
        this.audio.playSFX('button'); this.engine.persistSave(); this.openTitle();
      });
      return;
    }

    const isArc1 = arcId === 'arc-01';
    const isArc2 = arcId === 'arc-02';
    const isArc3 = arcId === 'arc-03';
    const isArc4 = arcId === 'arc-04';
    const isArc5 = arcId === 'arc-05';
    const isArc6 = arcId === 'arc-06';
    const nextMsg = this.engine.arc?.nextArc?.message || 'Petualangan berikutnya segera hadir!';
    const badge = isArc1 ? '🌟 Arc 1 Selesai!' : isArc2 ? '💎 Arc 2 Selesai!' : isArc3 ? '⏳ Arc 3 Selesai!' : isArc4 ? '🖼️ Arc 4 Selesai!' : isArc5 ? '👑 Arc 5 Selesai!' : isArc6 ? '🌑 Arc 6 Selesai!' : '☁️ Arc 7 Selesai!';
    const title = isArc1 ? 'Whispering Woods Pulih!' : isArc2 ? 'Crystal of Memories Bersinar!' : isArc3 ? 'Heart of the River Pulih!' : isArc4 ? 'Mural Lima Penjaga Bersinar!' : isArc5 ? 'Kerajaan Damai & 5 Pusaka Aktif!' : isArc6 ? 'Lolos dari Kastil Bayangan!' : 'Rahasia Cahaya Pertama Terungkap!';
    const body = isArc1
      ? 'Cahaya Whispering Woods telah pulih dan ramalan Sylvain menggema di dalam liontin Kana!'
      : isArc2
        ? 'Kenangan sejati hutan kini terlihat, dan butiran air mulai mengalir balik menuju Sungai Waktu...'
        : isArc3
          ? 'Chronos mengungkap rahasia Shadow King dan membuka petunjuk menuju gua kristal bawah tanah!'
          : isArc4
            ? 'Mural kuno mengungkap ramalan 5 anak perempuan, dan lorong menuju kerajaan makhluk ajaib telah terbuka!'
            : isArc5
              ? 'Raja Elf & Ratu Peri berdamai! Upgrade 5 Pusaka kini aktif (kilau emas & jangkauan power +20%) untuk menghadapi The Dark Forest of Shadows!'
              : isArc6
                ? 'Shadow King mengungkap bahwa Liontin Kana adalah kunci Gerbang Terakhir! Perisai Salma menyelamatkan tim menuju petunjuk Celestial Sanctuary!'
                : 'Shadow King ternyata adalah Penjaga Pertama yang terluka dan masih bisa disembuhkan! Celestial Gate terbuka kembali menuju Whispering Woods untuk babak terakhir!';
    const exploreLabel = isArc1 ? '🌳 Jelajahi Hutan' : isArc2 ? '🌊 Jelajahi Danau' : isArc3 ? '⏳ Jelajahi Sungai' : isArc4 ? '💎 Jelajahi Gua' : isArc5 ? '👑 Jelajahi Istana' : isArc6 ? '🌑 Jelajahi Hutan' : '☁️ Jelajahi Langit';
    const nextBtn = isArc1
      ? `<button id="btn-next-arc" class="sb-btn sb-btn-primary" data-next="arc-02" type="button">🌊 Lanjut ke Arc 2: Crystal Lake</button>`
      : isArc2
        ? `<button id="btn-next-arc" class="sb-btn sb-btn-primary" data-next="arc-03" type="button">⏳ Lanjut ke Arc 3: River of Lost Time</button>`
        : isArc3
          ? `<button id="btn-next-arc" class="sb-btn sb-btn-primary" data-next="arc-04" type="button">💎 Lanjut ke Arc 4: Whispering Caves</button>`
          : isArc4
            ? `<button id="btn-next-arc" class="sb-btn sb-btn-primary" data-next="arc-05" type="button">👑 Lanjut ke Arc 5: Forgotten Creatures</button>`
            : isArc5
              ? `<button id="btn-next-arc" class="sb-btn sb-btn-primary" data-next="arc-06" type="button">🌑 Lanjut ke Arc 6: Dark Forest</button>`
              : isArc6
                ? `<button id="btn-next-arc" class="sb-btn sb-btn-primary" data-next="arc-07" type="button">☁️ Lanjut ke Arc 7: Celestial Sanctuary</button>`
                : `<button id="btn-next-arc" class="sb-btn sb-btn-primary" data-next="arc-08" type="button">🌟 Lanjut ke Arc 8: The Last Guardian</button>`;

    this.overlayRoot.innerHTML = `
      <div class="overlay-screen">
        <div class="modal-card">
          <div class="title-badge">${badge}</div>
          <h2 class="modal-title">${title}</h2>
          <p class="modal-subtitle">${body}<br><br><strong>${nextMsg}</strong></p>
          <div class="modal-actions">
            ${nextBtn}
            <button id="btn-end-explore" class="sb-btn sb-btn-sage" type="button">${exploreLabel}</button>
            <button id="btn-end-map" class="sb-btn ${nextBtn ? '' : 'sb-btn-primary'}" type="button">🗺️ Peta 8 Wilayah</button>
            <button id="btn-end-title" class="sb-btn" type="button">🏠 Layar Judul</button>
          </div>
        </div>
      </div>
    `;
    const nb = this.overlayRoot.querySelector('#btn-next-arc');
    nb?.addEventListener('click', () => {
      this.audio.unlock();
      this.audio.playSFX('button');
      this.closeOverlay();
      this.engine.startArc(nb.dataset.next);
    });
    this.overlayRoot.querySelector('#btn-end-explore').addEventListener('click', () => {
      this.audio.playSFX('button'); this.closeOverlay(); this.engine.setMode('PLAYING');
    });
    this.overlayRoot.querySelector('#btn-end-map').addEventListener('click', () => {
      this.audio.playSFX('button'); this.openJournal('PLAYING', 'map');
    });
    this.overlayRoot.querySelector('#btn-end-title').addEventListener('click', () => {
      this.audio.playSFX('button'); this.openTitle();
    });
  }

  _bindVolumeSliders(bgmSel, sfxSel) {
    const bgmEl = this.overlayRoot.querySelector(bgmSel);
    const sfxEl = this.overlayRoot.querySelector(sfxSel);
    bgmEl?.addEventListener('input', (e) => {
      this.audio.unlock(); this.audio.setBGMVolume(e.target.value);
      this.save.saveSettings({ bgmVolume: this.audio.bgmVolume, sfxVolume: this.audio.sfxVolume, muted: this.audio.muted });
    });
    sfxEl?.addEventListener('input', (e) => {
      this.audio.unlock(); this.audio.setSFXVolume(e.target.value); this.audio.playSFX('button');
      this.save.saveSettings({ bgmVolume: this.audio.bgmVolume, sfxVolume: this.audio.sfxVolume, muted: this.audio.muted });
    });
  }
}
