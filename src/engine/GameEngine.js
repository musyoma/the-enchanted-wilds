// GameEngine: 60 FPS loop, smooth camera, full 9-stage Arc 1 state machine,
// Ogu-inspired Scenic Sketching, Chapter Cards & Story Bible integration.

import { CHARACTER_MAP } from '../data/characters.js';
import { DEFAULT_NAMES } from '../data/customization.js';
import { setCustomNames, setLang, getLang, t } from '../data/i18n.js';
import { CHAPTERS, SKETCHES } from '../data/world-lore.js';
import { ARC_ORDER, ACCESSORIES, CAMP_SOUVENIRS, CAMP_VISITORS, CAMP_ZONE } from '../data/family-features.js';
import { PartySystem } from './PartySystem.js';
import { Renderer } from './Renderer.js';
import { DialogueSystem } from './DialogueSystem.js';
import { setGlobalAccessory, setGlobalOutfitColors } from './CharacterArt.js';

export class GameEngine {
  constructor({
    canvas, dialogueRoot, arcData, arcs, audioManager, saveManager,
    voiceStudio = null, onAccessoryChange = null,
    onBedtimeReached = null, onPersonalizationChange = null,
    onHUDUpdate, onToast, onShowCliffhanger, onZoneBanner, onChapterCard
  }) {
    this.arcs = arcs || { [arcData.id]: arcData };
    this.arcId = arcData ? arcData.id : 'arc-01';
    this.arc = this.arcs[this.arcId] || arcData;
    this.unlockedArcs = ['arc-01'];
    this.completedArcs = [];
    this.equippedAccessory = null;
    this.customNames = { ...DEFAULT_NAMES };
    this.outfitColors = {};
    this.completedAt = null;
    this.campSouvenirs = {};
    this.campVisitors = [];
    this.campSelectedSouvenir = null;
    this.campDragging = false;
    this.campReturnState = null;
    this.photoMode = { active: false, pose: 'senang', frame: 'storybook', returnMode: 'PLAYING' };

    this.audio = audioManager;
    this.save = saveManager;
    this.voiceStudio = voiceStudio;
    this.onAccessoryChange = onAccessoryChange || (() => {});
    this.onBedtimeReached = onBedtimeReached || (() => {});
    this.onPersonalizationChange = onPersonalizationChange || (() => {});
    this.onHUDUpdate = onHUDUpdate || (() => {});
    this.onToast = onToast || (() => {});
    this.onShowCliffhanger = onShowCliffhanger || (() => {});
    this.onZoneBanner = onZoneBanner || (() => {});
    this.onChapterCard = onChapterCard || (() => {});

    const settings = this.save.loadSettings();
    setLang(settings.language || 'id');
    this.magicTouchEnabled = settings.magicTouch !== false;
    this.bedtimeMinutes = Number(settings.timerMinutes) || 0;
    this.bedtimeRemaining = this.bedtimeMinutes * 60;
    this.bedtimeTriggered = false;
    this.voiceStudio?.setSlot(this.save.getActiveSlot());

    this.party = new PartySystem();
    this.renderer = new Renderer(canvas);
    this.dialogue = new DialogueSystem(dialogueRoot, audioManager, voiceStudio);

    this.mode = 'TITLE'; // TITLE | PROLOGUE | PLAYING | PAUSED | SCRAPBOOK | CLIFFHANGER
    this.zoneId = this.arc.startZone;
    this.stage = 1;
    this.stickers = [];
    this.sketches = [];
    this.chaptersSeen = [];
    this.flags = this._createDefaultFlags();
    this.arc2Flags = this._createDefaultArc2Flags();
    this.arc3Flags = this._createDefaultArc3Flags();
    this.arc4Flags = this._createDefaultArc4Flags();
    this.arc5Flags = this._createDefaultArc5Flags();
    this.arc6Flags = this._createDefaultArc6Flags();
    this.arc7Flags = this._createDefaultArc7Flags();
    this.arc8Flags = this._createDefaultArc8Flags();
    this.relicsUpgraded = false;
    this.sagaCompleted = false;

    this.boarState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.altarState = { phase: 'insight', sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2, firefliesDone: false, vinesDone: false };
    this.turtleState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.mirrorState = { phase: 'insight', sequenceVisible: false, litMirrors: [], windHits: 0, windTelegraph: 2.2, bubblesDone: false, vinesDone: false };
    this.golemState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.chronosState = { phase: 'insight', sequenceVisible: false, litHourglasses: [], windHits: 0, windTelegraph: 2.2, birdsDone: false, vinesDone: false };
    this.echoGolemState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.muralState = { phase: 'insight', sequenceVisible: false, litCrystals: [], windHits: 0, windTelegraph: 2.2, glowDone: false, mossDone: false };
    this.griffinState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.councilState = { phase: 'insight', sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2, whisperDone: false, bloomDone: false };
    this.knightState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.kingState = { step: 'shield', hits: 0, telegraph: 2.2, finished: false };
    this.sentinelState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.gateState = { phase: 'insight', sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2, whisperDone: false, bloomDone: false };
    this.tempestState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.finaleState = { phase: 'waves', windHits: 0, windTelegraph: 2.2, sequenceVisible: false, litSeals: [], whisperDone: false, bloomDone: false };
    this.windActive = false;
    this.windClock = 0;

    this.joyVec = { x: 0, y: 0 };
    this.keys = new Set();
    this.tapTarget = null;

    this.cam = { x: 700, y: 500, shake: 0, shakeX: 0, shakeY: 0 };
    this.fadeAlpha = 0;
    this.transition = null;
    this.portalCooldown = 0;

    this.idleTimer = 0;
    this.pipHelper = { active: false, x: 0, y: 0, icon: '✨' };
    this.currentHintChar = 'kana';
    this.interactTarget = null;

    this.rafId = null;
    this.lastTime = 0;
    this.elapsedTime = 0;
    this.hudThrottle = 0;

    this._hydrateProgressionFromSave(this.save.load());
    this._loadTitleBackdrop();
    this.renderer.resize();
  }

  _hydrateProgressionFromSave(saved) {
    if (!saved) {
      this.unlockedArcs = ['arc-01'];
      this.completedArcs = [];
      this.equippedAccessory = null;
      this.customNames = { ...DEFAULT_NAMES };
      this.outfitColors = {};
      this.completedAt = null;
      this.campSouvenirs = {};
      this.stickers = [];
      this.sketches = [];
      this.chaptersSeen = [];
      this.relicsUpgraded = false;
      this.sagaCompleted = false;
      this.flags = this._createDefaultFlags();
      this.arc2Flags = this._createDefaultArc2Flags();
      this.arc3Flags = this._createDefaultArc3Flags();
      this.arc4Flags = this._createDefaultArc4Flags();
      this.arc5Flags = this._createDefaultArc5Flags();
      this.arc6Flags = this._createDefaultArc6Flags();
      this.arc7Flags = this._createDefaultArc7Flags();
      this.arc8Flags = this._createDefaultArc8Flags();
      setGlobalAccessory(null);
      setCustomNames(this.customNames);
      setGlobalOutfitColors({});
      return;
    }
    const unlocked = new Set(['arc-01']);
    const completed = new Set(Array.isArray(saved.completedArcs) ? saved.completedArcs : []);
    if (Array.isArray(saved.unlockedArcs)) saved.unlockedArcs.forEach((id) => unlocked.add(id));

    // Legacy save migration without breaking existing v1/v2.0 saves
    const legacyFlags = [
      ['arc-01', saved.flags?.arcCompleted],
      ['arc-02', saved.arc2Flags?.arcCompleted],
      ['arc-03', saved.arc3Flags?.arcCompleted],
      ['arc-04', saved.arc4Flags?.arcCompleted],
      ['arc-05', saved.arc5Flags?.arcCompleted],
      ['arc-06', saved.arc6Flags?.arcCompleted],
      ['arc-07', saved.arc7Flags?.arcCompleted],
      ['arc-08', saved.arc8Flags?.arcCompleted || saved.sagaCompleted]
    ];
    legacyFlags.forEach(([id, done]) => { if (done) completed.add(id); });
    if (saved.arcId && ARC_ORDER.includes(saved.arcId)) {
      const idx = ARC_ORDER.indexOf(saved.arcId);
      for (let i = 0; i <= idx; i++) unlocked.add(ARC_ORDER[i]);
    }
    completed.forEach((id) => {
      unlocked.add(id);
      const nextIdx = ARC_ORDER.indexOf(id) + 1;
      if (nextIdx > 0 && nextIdx < ARC_ORDER.length) unlocked.add(ARC_ORDER[nextIdx]);
    });

    this.unlockedArcs = ARC_ORDER.filter((id) => unlocked.has(id));
    this.completedArcs = ARC_ORDER.filter((id) => completed.has(id));
    this.equippedAccessory = saved.equippedAccessory || null;
    this.customNames = { ...DEFAULT_NAMES, ...(saved.customNames || {}) };
    this.outfitColors = saved.outfitColors && typeof saved.outfitColors === 'object' ? { ...saved.outfitColors } : {};
    this.completedAt = saved.completedAt || null;
    this.campSouvenirs = saved.campSouvenirs && typeof saved.campSouvenirs === 'object' ? { ...saved.campSouvenirs } : {};
    this.stickers = Array.isArray(saved.stickers) ? saved.stickers : [];
    this.sketches = Array.isArray(saved.sketches) ? saved.sketches : [];
    this.sagaCompleted = Boolean(saved.sagaCompleted || completed.has('arc-08'));
    setGlobalAccessory(this.equippedAccessory);
    setCustomNames(this.customNames);
    setGlobalOutfitColors(this.outfitColors);
  }

  isArcUnlocked(arcId) {
    return this.unlockedArcs.includes(arcId);
  }

  isArcCompleted(arcId) {
    return this.completedArcs.includes(arcId);
  }

  completeArc(arcId) {
    if (!ARC_ORDER.includes(arcId)) return;
    if (!this.completedArcs.includes(arcId)) {
      this.completedArcs.push(arcId);
      this.completedArcs = ARC_ORDER.filter((id) => this.completedArcs.includes(id));
    }
    if (!this.unlockedArcs.includes(arcId)) this.unlockedArcs.push(arcId);

    const idx = ARC_ORDER.indexOf(arcId);
    if (idx >= 0 && idx + 1 < ARC_ORDER.length) {
      const nextId = ARC_ORDER[idx + 1];
      if (!this.unlockedArcs.includes(nextId)) {
        this.unlockedArcs.push(nextId);
        this.onToast(`🔓 Wilayah Baru Terbuka: Arc ${idx + 2}!`, true);
      }
    }
    const acc = ACCESSORIES.find((a) => a.unlockArc === arcId);
    if (acc) {
      this.onToast(`🎀 Aksesori Baru di Lemari: ${acc.name}!`, true);
    }
    if (arcId === 'arc-08') {
      this.sagaCompleted = true;
      this.completedAt = this.completedAt || new Date().toISOString();
    }
    this.persistSave();
  }

  // === ULTIMATE FAMILY EDITION APIs (v2.2) ===
  switchProfileSlot(slotNum) {
    if (this.mode === 'PLAYING') this.persistSave();
    this.save.setActiveSlot(slotNum);
    this.voiceStudio?.setSlot(slotNum);
    this._hydrateProgressionFromSave(this.save.load());
    this.onPersonalizationChange();
    this.onAccessoryChange(this.equippedAccessory);
    this.onToast(t('slot_switched', { slot: slotNum }), false);
    this.emitHUD();
  }

  updatePersonalization({ customNames, outfitColors }) {
    this.customNames = setCustomNames(customNames);
    this.outfitColors = outfitColors && typeof outfitColors === 'object' ? { ...outfitColors } : {};
    setGlobalOutfitColors(this.outfitColors);
    this.persistMetaOnly();
    this.onPersonalizationChange();
    this.onAccessoryChange(this.equippedAccessory);
    this.audio.playSFX('switch');
    this.onToast(t('saved_personalize'), true);
    this.emitHUD();
  }

  setLanguage(lang) {
    const next = setLang(lang);
    this.save.saveSettings({ language: next });
    this.onPersonalizationChange();
    this.emitHUD();
  }

  setMagicTouch(enabled) {
    this.magicTouchEnabled = Boolean(enabled);
    this.save.saveSettings({ magicTouch: this.magicTouchEnabled });
    this.emitHUD();
  }

  setBedtimeTimer(minutes) {
    const m = [0, 15, 30].includes(Number(minutes)) ? Number(minutes) : 0;
    this.bedtimeMinutes = m;
    this.bedtimeRemaining = m * 60;
    this.bedtimeTriggered = false;
    this.save.saveSettings({ timerMinutes: m });
    this.emitHUD();
  }

  extendBedtime(extraMinutes = 15) {
    this.bedtimeMinutes = extraMinutes;
    this.bedtimeRemaining = extraMinutes * 60;
    this.bedtimeTriggered = false;
    this.mode = 'PLAYING';
    this.audio.playSFX('button');
    this.emitHUD();
  }

  triggerMagicTouch(screenX, screenY) {
    if (!this.magicTouchEnabled) return;
    this.audio.unlock();
    const w = this.renderer.screenToWorld(screenX, screenY, this.cam);
    this.renderer.spawnMagicTouch(w.x, w.y);
    this.audio.playSFX('magic_touch');
  }

  exportProgressJSON() {
    try {
      const slot = this.save.getActiveSlot();
      if (this.mode === 'PLAYING') this.persistSave();
      const json = this.save.exportSlotJSON(slot);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.download = `the-enchanted-wilds-slot-${slot}.json`;
      link.href = url;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 500);
      this.audio.playSFX('shutter');
      this.onToast(t('export_ok'), true);
      return true;
    } catch {
      return false;
    }
  }

  importProgressJSON(jsonText) {
    const slot = this.save.getActiveSlot();
    const res = this.save.importSlotJSON(jsonText, slot);
    if (!res.ok) {
      this.audio.playSFX('bounce');
      this.onToast(t('import_fail'), false);
      return false;
    }
    const settings = this.save.loadSettings();
    setLang(settings.language || 'id');
    this.magicTouchEnabled = settings.magicTouch !== false;
    this._hydrateProgressionFromSave(this.save.load(slot));
    this.onPersonalizationChange();
    this.onAccessoryChange(this.equippedAccessory);
    this.audio.playSFX('puzzle_solve');
    this.onToast(t('import_ok', { slot }), true);
    this.emitHUD();
    return true;
  }

  getUnlockedAccessories() {
    return ACCESSORIES.filter((a) => this.completedArcs.includes(a.unlockArc)).map((a) => a.id);
  }

  equipAccessory(accId) {
    if (accId && !this.getUnlockedAccessories().includes(accId)) {
      this.audio.playSFX('bounce');
      this.onToast('🔒 Selesaikan Arc terkait untuk membuka aksesori ini!', false);
      return false;
    }
    this.equippedAccessory = accId || null;
    setGlobalAccessory(this.equippedAccessory);
    this.onAccessoryChange(this.equippedAccessory);
    this.audio.playSFX('switch');
    this.renderer.spawnSparkles(this.party.leader.x, this.party.leader.y - 24, '#FFE066', 14);
    this.persistMetaOnly();
    this.emitHUD();
    return true;
  }

  persistMetaOnly() {
    const existing = this.save.load();
    if (existing) {
      this.save.save({
        ...existing,
        unlockedArcs: this.unlockedArcs,
        completedArcs: this.completedArcs,
        equippedAccessory: this.equippedAccessory,
        customNames: this.customNames,
        outfitColors: this.outfitColors,
        completedAt: this.completedAt,
        campSouvenirs: this.campSouvenirs,
        sagaCompleted: this.sagaCompleted
      });
    } else if (this.mode !== 'TITLE' && this.mode !== 'PROLOGUE') {
      this.persistSave();
    }
  }

  // === STORYBOOK PHOTO MODE (v2.1) ===
  enterPhotoMode() {
    if (this.mode === 'TITLE' || this.mode === 'PROLOGUE' || this.dialogue.isActive()) return;
    this.audio.unlock();
    this.audio.playSFX('button');
    const returnMode = this.mode === 'CAMP' ? 'CAMP' : 'PLAYING';
    this.photoMode = { active: true, pose: 'senang', frame: 'storybook', returnMode };
    this.mode = 'PHOTO';
    this.tapTarget = null;
    this.joyVec = { x: 0, y: 0 };
    this.party.members.forEach((m) => { m.dir = 'down'; m.state = 'idle'; });
    this.emitHUD();
  }

  setPhotoPose(pose) {
    if (!this.photoMode.active) return;
    this.photoMode.pose = pose;
    this.audio.playSFX('button');
    this.emitHUD();
  }

  cyclePhotoFrame() {
    if (!this.photoMode.active) return;
    const order = ['storybook', 'gold', 'none'];
    const idx = order.indexOf(this.photoMode.frame);
    this.photoMode.frame = order[(idx + 1) % order.length];
    this.audio.playSFX('button');
    this.emitHUD();
  }

  capturePhoto() {
    if (!this.photoMode.active) return false;
    this.render();
    try {
      const dataURL = this.renderer.canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = 'the-enchanted-wilds-kenangan.png';
      link.href = dataURL;
      document.body.appendChild(link);
      link.click();
      link.remove();
      this.audio.playSFX('shutter');
      this.onToast('📸 Foto kenangan berhasil disimpan!', true);
      return true;
    } catch {
      this.onToast('Maaf, tidak dapat menyimpan foto di browser ini.', false);
      return false;
    }
  }

  exitPhotoMode() {
    if (!this.photoMode.active) return;
    this.audio.playSFX('button');
    const back = this.photoMode.returnMode || 'PLAYING';
    this.photoMode.active = false;
    this.mode = back;
    this.emitHUD();
  }

  // === COZY CAMP HUB (v2.1) ===
  enterCampHub(returnTo = 'TITLE') {
    this.audio.unlock();
    this.campReturnState = {
      returnTo,
      arcId: this.arcId,
      zoneId: this.zoneId,
      x: this.party.leader.x,
      y: this.party.leader.y
    };
    this.mode = 'CAMP';
    this.campSelectedSouvenir = null;
    this.campDragging = false;
    this.tapTarget = null;
    this.joyVec = { x: 0, y: 0 };
    this.party.resetFormation(CAMP_ZONE.spawn.x, CAMP_ZONE.spawn.y, 'down', { width: CAMP_ZONE.width, height: CAMP_ZONE.height });
    this.cam.x = 640;
    this.cam.y = 445;
    this.campVisitors = CAMP_VISITORS
      .filter((v) => !v.unlockArc || this.completedArcs.includes(v.unlockArc))
      .map((v) => ({ ...v, x: v.homeX, y: v.homeY, targetX: v.homeX, targetY: v.homeY, wait: 1 + Math.random() * 2 }));
    this.audio.playBGM('village');
    this.emitHUD();
  }

  leaveCampHub() {
    this.persistMetaOnly();
    this.campSelectedSouvenir = null;
    this.campDragging = false;
    const ret = this.campReturnState?.returnTo || 'TITLE';
    if (ret === 'PLAYING' && this.campReturnState) {
      this.mode = 'PLAYING';
      const z = this.arc.zones[this.campReturnState.zoneId] || this.getCurrentZone();
      this.party.resetFormation(this.campReturnState.x, this.campReturnState.y, 'down', { width: z.width, height: z.height });
      this.audio.playBGM(z.music || 'explore');
      this.emitHUD();
      return 'PLAYING';
    }
    this.setMode('TITLE');
    return 'TITLE';
  }

  getUnlockedCampSouvenirs() {
    return CAMP_SOUVENIRS
      .filter((s) => this.completedArcs.includes(s.arcId))
      .map((s) => {
        const saved = this.campSouvenirs[s.id];
        return {
          ...s,
          x: typeof saved?.x === 'number' ? saved.x : s.defaultPos.x,
          y: typeof saved?.y === 'number' ? saved.y : s.defaultPos.y
        };
      });
  }

  resetCampSouvenirLayout() {
    this.campSouvenirs = {};
    this.campSelectedSouvenir = null;
    this.audio.playSFX('place');
    this.persistMetaOnly();
    this.onToast('⛺ Tata letak suvenir dirapikan!', true);
    this.emitHUD();
  }

  handleCampPointerDown(sx, sy) {
    if (this.mode !== 'CAMP') return false;
    const w = this.renderer.screenToWorld(sx, sy, this.cam);
    const items = this.getUnlockedCampSouvenirs();
    for (let i = items.length - 1; i >= 0; i--) {
      const s = items[i];
      if (Math.hypot(w.x - s.x, w.y - s.y) < 42) {
        this.campSelectedSouvenir = s.id;
        this.campDragging = true;
        this.audio.playSFX('button');
        return true;
      }
    }
    if (this.campSelectedSouvenir) {
      const nx = Math.max(165, Math.min(1115, w.x));
      const ny = Math.max(185, Math.min(720, w.y));
      this.campSouvenirs[this.campSelectedSouvenir] = { x: Math.round(nx), y: Math.round(ny) };
      this.renderer.spawnSparkles(nx, ny - 16, '#FFE066', 14);
      this.audio.playSFX('place');
      this.campSelectedSouvenir = null;
      this.campDragging = false;
      this.persistMetaOnly();
      return true;
    }
    return false;
  }

  handleCampPointerMove(sx, sy) {
    if (this.mode !== 'CAMP' || !this.campDragging || !this.campSelectedSouvenir) return false;
    const w = this.renderer.screenToWorld(sx, sy, this.cam);
    this.campSouvenirs[this.campSelectedSouvenir] = {
      x: Math.round(Math.max(165, Math.min(1115, w.x))),
      y: Math.round(Math.max(185, Math.min(720, w.y)))
    };
    return true;
  }

  handleCampPointerUp() {
    if (!this.campDragging || !this.campSelectedSouvenir) return;
    const pos = this.campSouvenirs[this.campSelectedSouvenir];
    this.campDragging = false;
    if (pos) this.renderer.spawnSparkles(pos.x, pos.y - 16, '#FFE066', 12);
    this.audio.playSFX('place');
    this.persistMetaOnly();
  }

  _createDefaultFlags() {
    return {
      introShown: false,
      pipMet: false,
      doorOpen: false,
      woodsIntroShown: false,
      hasGear: false,
      mazeRevealed: false,
      mazeLoopWarned: false,
      fairyIntroShown: false,
      lotuses: ['mist', 'mist', 'mist'],
      lotusDone: false,
      villageBorderShown: false,
      rootGateHinted: false,
      rootGateAwake: false,
      okiMet: false,
      sq1: false,
      sq2: false,
      sq3: false,
      squirrelsRescued: 0,
      bridgeSeed: false,
      bridgeBuilt: false,
      boarIntroShown: false,
      boarCalmed: false,
      altarIntroShown: false,
      forestHealed: false,
      sylvainGreeted: false,
      arcCompleted: false
    };
  }

  _createDefaultArc2Flags() {
    return {
      openingShown: false,
      marinaMet: false,
      beaconLit: false,
      islandsIntroShown: false,
      islandsRevealed: false,
      islandsLoopWarned: false,
      gardenIntroShown: false,
      corals: ['mist', 'mist', 'mist'],
      coralDone: false,
      fish1: false,
      fish2: false,
      fish3: false,
      fishRescued: 0,
      pearlKey: false,
      palaceIntroShown: false,
      clamHinted: false,
      clamAwake: false,
      turtleIntroShown: false,
      turtleCalmed: false,
      mirrorIntroShown: false,
      crystalFreed: false,
      arcCompleted: false
    };
  }

  _createDefaultArc3Flags() {
    return {
      openingShown: false,
      clockRead: false,
      boatUnfrozen: false,
      marshIntroShown: false,
      crocs: ['restless', 'restless', 'restless'],
      crocsDone: false,
      waterfallIntroShown: false,
      waterfallVines: false,
      waterfallOpen: false,
      canyonIntroShown: false,
      canyonRevealed: false,
      bird1: false,
      bird2: false,
      bird3: false,
      birdsRescued: 0,
      villageIntroShown: false,
      golemCalmed: false,
      chronosIntroShown: false,
      riverFreed: false,
      arcCompleted: false
    };
  }

  _createDefaultArc4Flags() {
    return {
      openingShown: false,
      illusionRevealed: false,
      glowwormIntroShown: false,
      nests: ['mist', 'mist', 'mist'],
      glowwormDone: false,
      lakeIntroShown: false,
      moss: ['bare', 'bare', 'bare'],
      mossDone: false,
      dwarvenIntroShown: false,
      sprite1: false,
      sprite2: false,
      sprite3: false,
      spritesRescued: 0,
      echoIntroShown: false,
      echoCalmed: false,
      muralIntroShown: false,
      muralRevealed: false,
      arcCompleted: false
    };
  }

  _createDefaultArc5Flags() {
    return {
      openingShown: false,
      nests: ['mist', 'mist'],
      dragonDone: false,
      unicornIntroShown: false,
      unicornTrail: false,
      unicornMet: false,
      phoenixIntroShown: false,
      lanterns: [false, false, false],
      lanternsDone: false,
      phoenixDone: false,
      fairyIntroShown: false,
      rainbow: ['bare', 'bare', 'bare'],
      rainbowDone: false,
      friend1: false,
      friend2: false,
      friend3: false,
      friendsReconciled: 0,
      palaceIntroShown: false,
      griffinCalmed: false,
      councilIntroShown: false,
      peaceRestored: false,
      arcCompleted: false
    };
  }

  _createDefaultArc6Flags() {
    return {
      openingShown: false,
      fogs: [false, false],
      blackwoodTrail: false,
      blackwoodDone: false,
      valleyIntroShown: false,
      wisps: ['scared', 'scared', 'scared'],
      valleyDone: false,
      swampIntroShown: false,
      swampTrail: false,
      swamp: ['mist', 'mist', 'mist'],
      swampDone: false,
      graveIntroShown: false,
      lantern1: false,
      lantern2: false,
      lantern3: false,
      lanternsLit: 0,
      ravenOpened: false,
      castleIntroShown: false,
      knightCalmed: false,
      kingIntroShown: false,
      escapedCastle: false,
      arcCompleted: false
    };
  }

  _createDefaultArc7Flags() {
    return {
      openingShown: false,
      clouds: ['faded', 'faded', 'faded'],
      cloudsDone: false,
      templeIntroShown: false,
      torches: [false, false],
      templeDone: false,
      gardenIntroShown: false,
      starMapRevealed: false,
      stars: ['mist', 'mist', 'mist'],
      gardenDone: false,
      hallIntroShown: false,
      crystal1: false,
      crystal2: false,
      crystal3: false,
      crystalsLit: 0,
      gateIntroShown: false,
      sentinelCalmed: false,
      trialIntroShown: false,
      truthRevealed: false,
      arcCompleted: false
    };
  }

  _createDefaultArc8Flags() {
    return {
      openingShown: false,
      woodsTrail: false,
      fogs: [false, false],
      fadingDone: false,
      gatheringIntroShown: false,
      ally1: false,
      ally2: false,
      ally3: false,
      alliesUnited: 0,
      lastGateIntroShown: false,
      gatePads: ['mist', 'mist', 'mist'],
      gateBridgeDone: false,
      gateDecoded: false,
      gateUnlocked: false,
      heartIntroShown: false,
      tempestCalmed: false,
      chamberIntroShown: false,
      shadowHealed: false,
      arcCompleted: false
    };
  }

  getPowerRange(base) {
    return Math.round(base * (this.relicsUpgraded ? 1.2 : 1));
  }

  getAllStickers() {
    return Object.values(this.arcs).flatMap((a) => a.stickers || []);
  }

  _loadTitleBackdrop() {
    this.zoneId = this.arc.startZone;
    const z = this.getCurrentZone();
    this.party.resetFormation(z.spawn.x, z.spawn.y, 'up', { width: z.width, height: z.height });
    this.cam.x = z.props.pip.x;
    this.cam.y = z.props.pip.y + 120;
  }

  getCurrentZone() {
    if (this.mode === 'CAMP' || (this.mode === 'PHOTO' && this.photoMode.returnMode === 'CAMP')) {
      return CAMP_ZONE;
    }
    return this.arc.zones[this.zoneId];
  }

  getCurrentQuest() {
    return this.arc.quests.find((q) => q.stage === this.stage) || this.arc.quests[this.arc.quests.length - 1];
  }

  start() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  resize() { this.renderer.resize(); }

  startNewGame() {
    this.audio.unlock();
    this.arcId = 'arc-01';
    this.arc = this.arcs['arc-01'];
    this.unlockedArcs = ['arc-01'];
    this.completedArcs = [];
    this.equippedAccessory = null;
    this.completedAt = null;
    this.campSouvenirs = {};
    setGlobalAccessory(null);
    this.onAccessoryChange(null);
    // Keep family's custom names & outfit colors on New Adventure!
    setCustomNames(this.customNames);
    setGlobalOutfitColors(this.outfitColors);
    this.stage = 1;
    this.stickers = [];
    this.sketches = [];
    this.chaptersSeen = [];
    this.flags = this._createDefaultFlags();
    this.arc2Flags = this._createDefaultArc2Flags();
    this.arc3Flags = this._createDefaultArc3Flags();
    this.arc4Flags = this._createDefaultArc4Flags();
    this.arc5Flags = this._createDefaultArc5Flags();
    this.arc6Flags = this._createDefaultArc6Flags();
    this.arc7Flags = this._createDefaultArc7Flags();
    this.arc8Flags = this._createDefaultArc8Flags();
    this.relicsUpgraded = false;
    this.sagaCompleted = false;
    this.boarState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.altarState = { phase: 'insight', sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2, firefliesDone: false, vinesDone: false };
    this.turtleState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.mirrorState = { phase: 'insight', sequenceVisible: false, litMirrors: [], windHits: 0, windTelegraph: 2.2, bubblesDone: false, vinesDone: false };
    this.griffinState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.councilState = { phase: 'insight', sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2, whisperDone: false, bloomDone: false };
    this.knightState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.kingState = { step: 'shield', hits: 0, telegraph: 2.2, finished: false };
    this.sentinelState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.gateState = { phase: 'insight', sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2, whisperDone: false, bloomDone: false };
    this.tempestState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
    this.finaleState = { phase: 'waves', windHits: 0, windTelegraph: 2.2, sequenceVisible: false, litSeals: [], whisperDone: false, bloomDone: false };
    this.party.leaderId = 'aisy';
    this.party.order = ['aisy', 'salma', 'mikayla', 'fatima', 'kana'];
    this.mode = 'PLAYING';
    this.enterZone(this.arc.startZone, this.arc.startPosition.x, this.arc.startPosition.y, 'up', false);
    this.persistSave();
    this.emitHUD();

    if (!this.flags.introShown) {
      this.flags.introShown = true;
      this.playDialogue('intro_opening');
    }
  }

  startArc(targetArcId) {
    const nextArc = this.arcs[targetArcId];
    if (!nextArc) return false;
    if (!this.isArcUnlocked(targetArcId)) {
      const idx = ARC_ORDER.indexOf(targetArcId);
      const prevNum = Math.max(1, idx);
      this.audio.unlock();
      this.audio.playSFX('bounce');
      this.onToast(`🔒 Selesaikan dulu petualangan di Arc ${prevNum} untuk membuka wilayah ini!`, false);
      return false;
    }
    this.audio.unlock();
    this.arcId = targetArcId;
    this.arc = nextArc;
    this.stage = 1;
    this.mode = 'PLAYING';

    if (targetArcId === 'arc-02') {
      // Carry over the 5 magical items & all collected stickers/sketches from Arc 1!
      this.flags.hasGear = true;
      this.arc2Flags = this._createDefaultArc2Flags();
      this.turtleState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
      this.mirrorState = { phase: 'insight', sequenceVisible: false, litMirrors: [], windHits: 0, windTelegraph: 2.2, bubblesDone: false, vinesDone: false };
      this.enterZone(nextArc.startZone, nextArc.startPosition.x, nextArc.startPosition.y, 'right', false);
      if (!this.arc2Flags.openingShown) {
        this.arc2Flags.openingShown = true;
        this.playDialogue('arc2_opening');
      }
    } else if (targetArcId === 'arc-03') {
      this.flags.hasGear = true;
      this.arc3Flags = this._createDefaultArc3Flags();
      this.golemState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
      this.chronosState = { phase: 'insight', sequenceVisible: false, litHourglasses: [], windHits: 0, windTelegraph: 2.2, birdsDone: false, vinesDone: false };
      this.enterZone(nextArc.startZone, nextArc.startPosition.x, nextArc.startPosition.y, 'right', false);
      if (!this.arc3Flags.openingShown) {
        this.arc3Flags.openingShown = true;
        this.playDialogue('arc3_opening');
      }
    } else if (targetArcId === 'arc-04') {
      this.flags.hasGear = true;
      this.arc4Flags = this._createDefaultArc4Flags();
      this.echoGolemState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
      this.muralState = { phase: 'insight', sequenceVisible: false, litCrystals: [], windHits: 0, windTelegraph: 2.2, glowDone: false, mossDone: false };
      this.enterZone(nextArc.startZone, nextArc.startPosition.x, nextArc.startPosition.y, 'right', false);
      if (!this.arc4Flags.openingShown) {
        this.arc4Flags.openingShown = true;
        this.playDialogue('arc4_opening');
      }
    } else if (targetArcId === 'arc-05') {
      this.flags.hasGear = true;
      this.arc5Flags = this._createDefaultArc5Flags();
      this.griffinState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
      this.councilState = { phase: 'insight', sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2, whisperDone: false, bloomDone: false };
      this.enterZone(nextArc.startZone, nextArc.startPosition.x, nextArc.startPosition.y, 'right', false);
      if (!this.arc5Flags.openingShown) {
        this.arc5Flags.openingShown = true;
        this.playDialogue('arc5_opening');
      }
    } else if (targetArcId === 'arc-06') {
      this.flags.hasGear = true;
      this.relicsUpgraded = true;
      this.arc6Flags = this._createDefaultArc6Flags();
      this.knightState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
      this.kingState = { step: 'shield', hits: 0, telegraph: 2.2, finished: false };
      this.enterZone(nextArc.startZone, nextArc.startPosition.x, nextArc.startPosition.y, 'right', false);
      if (!this.arc6Flags.openingShown) {
        this.arc6Flags.openingShown = true;
        this.playDialogue('arc6_opening');
      }
    } else if (targetArcId === 'arc-07') {
      this.flags.hasGear = true;
      this.relicsUpgraded = true;
      this.arc7Flags = this._createDefaultArc7Flags();
      this.sentinelState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
      this.gateState = { phase: 'insight', sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2, whisperDone: false, bloomDone: false };
      this.enterZone(nextArc.startZone, nextArc.startPosition.x, nextArc.startPosition.y, 'right', false);
      if (!this.arc7Flags.openingShown) {
        this.arc7Flags.openingShown = true;
        this.playDialogue('arc7_opening');
      }
    } else if (targetArcId === 'arc-08') {
      this.flags.hasGear = true;
      this.relicsUpgraded = true;
      this.arc8Flags = this._createDefaultArc8Flags();
      this.tempestState = { step: 'shield', hits: 0, telegraph: 2.2, sleeping: false };
      this.finaleState = { phase: 'waves', windHits: 0, windTelegraph: 2.2, sequenceVisible: false, litSeals: [], whisperDone: false, bloomDone: false };
      this.enterZone(nextArc.startZone, nextArc.startPosition.x, nextArc.startPosition.y, 'right', false);
      if (!this.arc8Flags.openingShown) {
        this.arc8Flags.openingShown = true;
        this.playDialogue('arc8_opening');
      }
    } else {
      this.enterZone(nextArc.startZone, nextArc.startPosition.x, nextArc.startPosition.y, 'up', false);
    }
    this.persistSave();
    this.emitHUD();
    return true;
  }

  continueGame() {
    this.audio.unlock();
    const saved = this.save.load();
    if (!saved) {
      this.startNewGame();
      return;
    }
    this._hydrateProgressionFromSave(saved);
    const savedArcId = saved.arcId && this.arcs[saved.arcId] && this.isArcUnlocked(saved.arcId) ? saved.arcId : 'arc-01';
    this.arcId = savedArcId;
    this.arc = this.arcs[savedArcId];

    this.stage = saved.stage || 1;
    this.stickers = Array.isArray(saved.stickers) ? saved.stickers : [];
    this.sketches = Array.isArray(saved.sketches) ? saved.sketches : [];
    this.chaptersSeen = Array.isArray(saved.chaptersSeen) ? saved.chaptersSeen : [];
    this.flags = { ...this._createDefaultFlags(), ...(saved.flags || {}) };
    this.arc2Flags = { ...this._createDefaultArc2Flags(), ...(saved.arc2Flags || {}) };
    this.arc3Flags = { ...this._createDefaultArc3Flags(), ...(saved.arc3Flags || {}) };
    this.arc4Flags = { ...this._createDefaultArc4Flags(), ...(saved.arc4Flags || {}) };
    this.arc5Flags = { ...this._createDefaultArc5Flags(), ...(saved.arc5Flags || {}) };
    this.arc6Flags = { ...this._createDefaultArc6Flags(), ...(saved.arc6Flags || {}) };
    this.arc7Flags = { ...this._createDefaultArc7Flags(), ...(saved.arc7Flags || {}) };
    this.arc8Flags = { ...this._createDefaultArc8Flags(), ...(saved.arc8Flags || {}) };
    this.relicsUpgraded = Boolean(saved.relicsUpgraded || this.arc5Flags.peaceRestored || this.arcId === 'arc-06' || this.arcId === 'arc-07' || this.arcId === 'arc-08');
    this.sagaCompleted = Boolean(saved.sagaCompleted || this.arc8Flags.shadowHealed);
    this.boarState = saved.boarState || { step: 'shield', hits: 0, telegraph: 2.2, sleeping: Boolean(this.flags.boarCalmed) };
    this.altarState = saved.altarState || {
      phase: this.flags.forestHealed ? 'done' : 'insight',
      sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2,
      firefliesDone: this.flags.forestHealed, vinesDone: this.flags.forestHealed
    };
    this.turtleState = saved.turtleState || { step: 'shield', hits: 0, telegraph: 2.2, sleeping: Boolean(this.arc2Flags.turtleCalmed) };
    this.mirrorState = saved.mirrorState || {
      phase: this.arc2Flags.crystalFreed ? 'done' : 'insight',
      sequenceVisible: false, litMirrors: [], windHits: 0, windTelegraph: 2.2,
      bubblesDone: this.arc2Flags.crystalFreed, vinesDone: this.arc2Flags.crystalFreed
    };
    this.golemState = saved.golemState || { step: 'shield', hits: 0, telegraph: 2.2, sleeping: Boolean(this.arc3Flags.golemCalmed) };
    this.chronosState = saved.chronosState || {
      phase: this.arc3Flags.riverFreed ? 'done' : 'insight',
      sequenceVisible: false, litHourglasses: [], windHits: 0, windTelegraph: 2.2,
      birdsDone: this.arc3Flags.riverFreed, vinesDone: this.arc3Flags.riverFreed
    };
    this.echoGolemState = saved.echoGolemState || { step: 'shield', hits: 0, telegraph: 2.2, sleeping: Boolean(this.arc4Flags.echoCalmed) };
    this.muralState = saved.muralState || {
      phase: this.arc4Flags.muralRevealed ? 'done' : 'insight',
      sequenceVisible: false, litCrystals: [], windHits: 0, windTelegraph: 2.2,
      glowDone: this.arc4Flags.muralRevealed, mossDone: this.arc4Flags.muralRevealed
    };
    this.griffinState = saved.griffinState || { step: 'shield', hits: 0, telegraph: 2.2, sleeping: Boolean(this.arc5Flags.griffinCalmed) };
    this.councilState = saved.councilState || {
      phase: this.arc5Flags.peaceRestored ? 'done' : 'insight',
      sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2,
      whisperDone: this.arc5Flags.peaceRestored, bloomDone: this.arc5Flags.peaceRestored
    };
    this.knightState = saved.knightState || { step: 'shield', hits: 0, telegraph: 2.2, sleeping: Boolean(this.arc6Flags.knightCalmed) };
    this.kingState = saved.kingState || { step: 'shield', hits: 0, telegraph: 2.2, finished: Boolean(this.arc6Flags.escapedCastle) };
    this.sentinelState = saved.sentinelState || { step: 'shield', hits: 0, telegraph: 2.2, sleeping: Boolean(this.arc7Flags.sentinelCalmed) };
    this.gateState = saved.gateState || {
      phase: this.arc7Flags.truthRevealed ? 'done' : 'insight',
      sequenceVisible: false, litPillars: [], windHits: 0, windTelegraph: 2.2,
      whisperDone: this.arc7Flags.truthRevealed, bloomDone: this.arc7Flags.truthRevealed
    };
    this.tempestState = saved.tempestState || { step: 'shield', hits: 0, telegraph: 2.2, sleeping: Boolean(this.arc8Flags.tempestCalmed) };
    this.finaleState = saved.finaleState || {
      phase: this.arc8Flags.shadowHealed ? 'done' : 'waves',
      windHits: 0, windTelegraph: 2.2, sequenceVisible: false, litSeals: [],
      whisperDone: this.arc8Flags.shadowHealed, bloomDone: this.arc8Flags.shadowHealed
    };

    const zid = saved.zoneId && this.arc.zones[saved.zoneId] ? saved.zoneId : this.arc.startZone;
    const z = this.arc.zones[zid];
    this.mode = 'PLAYING';
    this.enterZone(zid, saved.pos?.x ?? z.spawn.x, saved.pos?.y ?? z.spawn.y, 'right', false);
    this.emitHUD();
  }

  setMode(newMode) {
    this.mode = newMode;
    this.tapTarget = null;
    this.joyVec = { x: 0, y: 0 };
    if (newMode === 'TITLE') {
      this.dialogue.close();
      this.audio.playBGM('title');
      this._loadTitleBackdrop();
    }
    this.emitHUD();
  }

  persistSave() {
    if (this.mode === 'TITLE' || this.mode === 'PROLOGUE' || this.mode === 'CAMP') return;
    this.save.save({
      arcId: this.arcId,
      unlockedArcs: this.unlockedArcs,
      completedArcs: this.completedArcs,
      equippedAccessory: this.equippedAccessory,
      customNames: this.customNames,
      outfitColors: this.outfitColors,
      completedAt: this.completedAt,
      campSouvenirs: this.campSouvenirs,
      zoneId: this.zoneId,
      stage: this.stage,
      stickers: this.stickers,
      sketches: this.sketches,
      chaptersSeen: this.chaptersSeen,
      flags: this.flags,
      arc2Flags: this.arc2Flags,
      arc3Flags: this.arc3Flags,
      arc4Flags: this.arc4Flags,
      arc5Flags: this.arc5Flags,
      arc6Flags: this.arc6Flags,
      arc7Flags: this.arc7Flags,
      arc8Flags: this.arc8Flags,
      relicsUpgraded: this.relicsUpgraded,
      sagaCompleted: this.sagaCompleted,
      boarState: this.boarState,
      altarState: this.altarState,
      turtleState: this.turtleState,
      mirrorState: this.mirrorState,
      golemState: this.golemState,
      chronosState: this.chronosState,
      echoGolemState: this.echoGolemState,
      muralState: this.muralState,
      griffinState: this.griffinState,
      councilState: this.councilState,
      knightState: this.knightState,
      kingState: this.kingState,
      sentinelState: this.sentinelState,
      gateState: this.gateState,
      tempestState: this.tempestState,
      finaleState: this.finaleState,
      pos: { x: Math.round(this.party.leader.x), y: Math.round(this.party.leader.y) }
    });
  }

  _maybeShowChapter(chapterId) {
    if (!chapterId || this.chaptersSeen.includes(chapterId)) return;
    const ch = CHAPTERS[chapterId];
    if (!ch) return;
    this.chaptersSeen.push(chapterId);
    this.audio.playSFX('chapter');
    this.onChapterCard(ch);
  }

  enterZone(zoneId, x, y, dir = 'right', withFade = true) {
    const z = this.arc.zones[zoneId];
    if (!z) return;

    const doSwitch = () => {
      this.zoneId = zoneId;
      this.portalCooldown = 0.9;
      this.tapTarget = null;
      this.idleTimer = 0;
      this.pipHelper.active = false;
      this.party.resetFormation(x ?? z.spawn.x, y ?? z.spawn.y, dir, { width: z.width, height: z.height });
      this.cam.x = this.party.leader.x;
      this.cam.y = this.party.leader.y;

      const bgm = (this.arc8Flags.shadowHealed && zoneId === 'first_light_chamber')
        ? 'finale_victory'
        : (this.arc8Flags.tempestCalmed && zoneId === 'heart_of_forest')
          ? 'kingdom_fairy'
          : (this.flags.forestHealed && zoneId === 'broken_bridge_altar') || (this.arc6Flags.escapedCastle && zoneId === 'shadow_castle')
            ? 'resolution'
            : this.arc5Flags.peaceRestored && zoneId === 'royal_tree_palace'
              ? 'kingdom_fairy'
              : this.arc7Flags.truthRevealed && zoneId === 'celestial_gate'
                ? 'celestial_sky'
                : z.bgm;
      this.audio.playBGM(bgm);
      if (z.chapter && !this.chaptersSeen.includes(z.chapter)) {
        this._maybeShowChapter(z.chapter);
      } else {
        this.onZoneBanner(`${z.name} — ${z.subtitle}`);
      }
      this._onZoneEnteredStory(zoneId);
      this.persistSave();
      this.emitHUD();
    };

    if (withFade) {
      this.transition = { phase: 'out', alpha: 0, callback: doSwitch };
    } else {
      doSwitch();
    }
  }

  _onZoneEnteredStory(zoneId) {
    if (zoneId === 'whispering_woods' && !this.flags.woodsIntroShown) {
      this.flags.woodsIntroShown = true;
      this.stage = Math.max(this.stage, 2);
      this.playDialogue('woods_enter');
    } else if (zoneId === 'fairy_meadow' && !this.flags.fairyIntroShown) {
      this.flags.fairyIntroShown = true;
      this.stage = Math.max(this.stage, 3);
      this.unlockSticker('luma');
      this.playDialogue('fairy_enter');
    } else if (zoneId === 'old_tree_village' && !this.flags.villageBorderShown) {
      this.flags.villageBorderShown = true;
      this.stage = Math.max(this.stage, 4);
      this.playDialogue('village_border');
    } else if (zoneId === 'broken_bridge_altar') {
      this.stage = Math.max(this.stage, 6);
    } else if (zoneId === 'floating_islands' && !this.arc2Flags.islandsIntroShown) {
      this.arc2Flags.islandsIntroShown = true;
      this.stage = Math.max(this.stage, 2);
      this.playDialogue('islands_enter');
    } else if (zoneId === 'mermaids_garden' && !this.arc2Flags.gardenIntroShown) {
      this.arc2Flags.gardenIntroShown = true;
      this.stage = Math.max(this.stage, 3);
      this.playDialogue('garden_enter');
    } else if (zoneId === 'sunken_palace' && !this.arc2Flags.palaceIntroShown) {
      this.arc2Flags.palaceIntroShown = true;
      this.stage = Math.max(this.stage, 4);
      this.playDialogue('palace_enter');
    } else if (zoneId === 'mirror_lake') {
      this.stage = Math.max(this.stage, 7);
    } else if (zoneId === 'crocodile_marsh' && !this.arc3Flags.marshIntroShown) {
      this.arc3Flags.marshIntroShown = true;
      this.stage = Math.max(this.stage, 3);
      this.playDialogue('marsh_enter');
    } else if (zoneId === 'waterfall_secrets' && !this.arc3Flags.waterfallIntroShown) {
      this.arc3Flags.waterfallIntroShown = true;
      this.stage = Math.max(this.stage, 4);
      this.playDialogue('waterfall_enter');
    } else if (zoneId === 'timebend_canyon' && !this.arc3Flags.canyonIntroShown) {
      this.arc3Flags.canyonIntroShown = true;
      this.stage = Math.max(this.stage, 5);
      this.playDialogue('canyon_enter');
    } else if (zoneId === 'lost_village' && !this.arc3Flags.villageIntroShown) {
      this.arc3Flags.villageIntroShown = true;
      this.stage = Math.max(this.stage, 6);
      this.playDialogue('village_enter');
    } else if (zoneId === 'glowworm_cavern' && !this.arc4Flags.glowwormIntroShown) {
      this.arc4Flags.glowwormIntroShown = true;
      this.stage = Math.max(this.stage, 3);
      this.playDialogue('glowworm_enter');
    } else if (zoneId === 'underground_lake' && !this.arc4Flags.lakeIntroShown) {
      this.arc4Flags.lakeIntroShown = true;
      this.stage = Math.max(this.stage, 4);
      this.playDialogue('lake_enter');
    } else if (zoneId === 'dwarven_city' && !this.arc4Flags.dwarvenIntroShown) {
      this.arc4Flags.dwarvenIntroShown = true;
      this.stage = Math.max(this.stage, 5);
      this.playDialogue('dwarven_enter');
    } else if (zoneId === 'hall_of_echoes' && !this.arc4Flags.echoIntroShown) {
      this.arc4Flags.echoIntroShown = true;
      this.stage = Math.max(this.stage, 6);
      this.playDialogue('echo_enter');
    } else if (zoneId === 'unicorn_forest' && !this.arc5Flags.unicornIntroShown) {
      this.arc5Flags.unicornIntroShown = true;
      this.stage = Math.max(this.stage, 3);
      this.playDialogue('unicorn_enter');
    } else if (zoneId === 'phoenix_mountain' && !this.arc5Flags.phoenixIntroShown) {
      this.arc5Flags.phoenixIntroShown = true;
      this.stage = Math.max(this.stage, 4);
      this.playDialogue('phoenix_enter');
    } else if (zoneId === 'fairy_kingdom' && !this.arc5Flags.fairyIntroShown) {
      this.arc5Flags.fairyIntroShown = true;
      this.stage = Math.max(this.stage, 5);
      this.playDialogue('fairy_kingdom_enter');
    } else if (zoneId === 'royal_tree_palace' && !this.arc5Flags.palaceIntroShown) {
      this.arc5Flags.palaceIntroShown = true;
      this.stage = Math.max(this.stage, 6);
      this.playDialogue('palace_enter');
    } else if (zoneId === 'valley_lost_souls' && !this.arc6Flags.valleyIntroShown) {
      this.arc6Flags.valleyIntroShown = true;
      this.stage = Math.max(this.stage, 3);
      this.playDialogue('valley_enter');
    } else if (zoneId === 'silent_swamp' && !this.arc6Flags.swampIntroShown) {
      this.arc6Flags.swampIntroShown = true;
      this.stage = Math.max(this.stage, 4);
      this.playDialogue('swamp_enter');
    } else if (zoneId === 'forgotten_graveyard' && !this.arc6Flags.graveIntroShown) {
      this.arc6Flags.graveIntroShown = true;
      this.stage = Math.max(this.stage, 5);
      this.playDialogue('graveyard_enter');
    } else if (zoneId === 'shadow_castle' && !this.arc6Flags.castleIntroShown) {
      this.arc6Flags.castleIntroShown = true;
      this.stage = Math.max(this.stage, 6);
      this.playDialogue('castle_enter');
    } else if (zoneId === 'temple_first_light' && !this.arc7Flags.templeIntroShown) {
      this.arc7Flags.templeIntroShown = true;
      this.stage = Math.max(this.stage, 3);
      this.playDialogue('temple_enter');
    } else if (zoneId === 'garden_of_stars' && !this.arc7Flags.gardenIntroShown) {
      this.arc7Flags.gardenIntroShown = true;
      this.stage = Math.max(this.stage, 4);
      this.playDialogue('garden_stars_enter');
    } else if (zoneId === 'hall_of_creation' && !this.arc7Flags.hallIntroShown) {
      this.arc7Flags.hallIntroShown = true;
      this.stage = Math.max(this.stage, 5);
      this.playDialogue('hall_enter');
    } else if (zoneId === 'celestial_gate' && !this.arc7Flags.gateIntroShown) {
      this.arc7Flags.gateIntroShown = true;
      this.stage = Math.max(this.stage, 6);
      this.playDialogue('gate_enter');
    } else if (zoneId === 'ancient_gathering' && !this.arc8Flags.gatheringIntroShown) {
      this.arc8Flags.gatheringIntroShown = true;
      this.stage = Math.max(this.stage, 3);
      this.playDialogue('gathering_enter');
    } else if (zoneId === 'the_last_gate' && !this.arc8Flags.lastGateIntroShown) {
      this.arc8Flags.lastGateIntroShown = true;
      this.stage = Math.max(this.stage, 4);
      this.playDialogue('last_gate_enter');
    } else if (zoneId === 'heart_of_forest' && !this.arc8Flags.heartIntroShown) {
      this.arc8Flags.heartIntroShown = true;
      this.stage = Math.max(this.stage, 6);
      this.playDialogue('heart_enter');
    } else if (zoneId === 'first_light_chamber' && !this.arc8Flags.chamberIntroShown) {
      this.arc8Flags.chamberIntroShown = true;
      this.stage = Math.max(this.stage, 7);
      this.playDialogue('chamber_enter');
    }
  }

  playDialogue(key, onComplete = null) {
    const lines = this.arc.dialogues[key];
    if (!lines) { if (onComplete) onComplete(); return; }
    this.tapTarget = null;
    this.idleTimer = 0;
    this.pipHelper.active = false;
    this.dialogue.start(lines, () => {
      if (onComplete) onComplete();
      this.emitHUD();
    });
    this.emitHUD();
  }

  unlockSticker(id) {
    if (this.stickers.includes(id)) return false;
    this.stickers.push(id);
    const meta = this.getAllStickers().find((s) => s.id === id);
    this.audio.playSFX('sticker');
    this.onToast(`📖 Stiker Baru: ${meta ? meta.name : id}!`, true);
    this.persistSave();
    this.emitHUD();
    return true;
  }

  unlockSketch(id, x, y) {
    if (this.sketches.includes(id)) return false;
    this.sketches.push(id);
    const meta = SKETCHES.find((s) => s.id === id);
    this.audio.playSFX('sketch');
    this.renderer.spawnSparkles(x, y - 20, '#FFE066', 24);
    this.onToast(`🎨 Sketsa Baru: ${meta ? meta.title : id}!`, true);
    this.playDialogue(id);
    this.persistSave();
    this.emitHUD();
    return true;
  }

  switchLeader(charId) {
    this.audio.unlock();
    if (this.dialogue.isActive() || (this.mode !== 'PLAYING' && this.mode !== 'CAMP')) return;
    const changed = this.party.switchLeader(charId, (x, y, color) => {
      this.renderer.spawnSparkles(x, y - 16, color, 16);
      if (this.voiceStudio?.hasVoice(charId) && !this.audio.muted) {
        this.voiceStudio.playVoice(charId, this.audio.sfxVolume);
      } else {
        this.audio.playSFX('switch');
      }
    });
    if (changed) {
      this.idleTimer = 0;
      this.pipHelper.active = false;
      this.emitHUD();
    }
  }

  setJoystick(x, y) {
    this.joyVec.x = x;
    this.joyVec.y = y;
    if (Math.hypot(x, y) > 0.1) {
      this.tapTarget = null;
      this.idleTimer = 0;
      this.pipHelper.active = false;
    }
  }

  setTapMove(screenX, screenY) {
    this.audio.unlock();
    if ((this.mode !== 'PLAYING' && this.mode !== 'CAMP') || this.dialogue.isActive()) return;
    const w = this.renderer.screenToWorld(screenX, screenY, this.cam);
    this.tapTarget = { x: w.x, y: w.y };
    if (this.magicTouchEnabled) {
      this.renderer.spawnMagicTouch(w.x, w.y);
      this.audio.playSFX('magic_touch');
    } else {
      this.renderer.spawnTapRing(w.x, w.y);
    }
    this.idleTimer = 0;
    this.pipHelper.active = false;
  }

  setKey(code, isDown) {
    if (isDown) {
      this.keys.add(code);
      if (this.dialogue.isActive()) {
        if (code === 'Space' || code === 'Enter' || code === 'KeyE') this.dialogue.advance();
        return;
      }
      if (this.mode === 'PLAYING') {
        if (code === 'Digit1') this.switchLeader('aisy');
        if (code === 'Digit2') this.switchLeader('salma');
        if (code === 'Digit3') this.switchLeader('mikayla');
        if (code === 'Digit4') this.switchLeader('fatima');
        if (code === 'Digit5') this.switchLeader('kana');
        if (code === 'Space' || code === 'KeyF') this.usePower();
        if (code === 'KeyE' || code === 'Enter') this.useAction();
      }
    } else {
      this.keys.delete(code);
    }
  }

  usePower() {
    this.audio.unlock();
    if (this.mode !== 'PLAYING' || this.dialogue.isActive()) return;
    const result = this.party.triggerPower();
    if (!result) return;

    this.idleTimer = 0;
    this.pipHelper.active = false;
    const { charId, x, y } = result;
    const meta = CHARACTER_MAP[charId];

    this.audio.playSFX(`power_${charId}`);
    this.renderer.spawnSparkles(x, y - 20, meta.aura, 18);

    const waveMul = this.relicsUpgraded ? 1.2 : 1;
    if (charId === 'aisy') this.renderer.spawnWave(x, y - 16, Math.round(260 * waveMul), '#FFE066', 6);
    if (charId === 'salma') this.renderer.spawnWave(x, y - 16, Math.round(125 * waveMul), '#5BC0EB', 6);
    if (charId === 'mikayla') this.renderer.spawnWave(x, y - 16, Math.round(280 * waveMul), '#FFADAD', 7);
    if (charId === 'fatima') this.renderer.spawnWave(x, y - 16, Math.round(260 * waveMul), '#95D5B2', 6);
    if (charId === 'kana') {
      this.renderer.spawnWave(x, y - 16, Math.round(310 * waveMul), '#FFF3B0', 10);
      // GDD: Ancient Light also gently heals & recovers the team
      if (this.party.isBouncing()) {
        this.party.bounceTimer = 0;
        this.party.leader.state = 'idle';
      }
      this.party.healFlashTimer = 1.1;
    }
    if (this.relicsUpgraded) {
      this.renderer.spawnWave(x, y - 16, Math.round(320 * waveMul), '#F4D35E', 5);
      this.renderer.spawnSparkles(x, y - 20, '#F4D35E', 12);
    }

    this._applyPowerToWorld(charId, x, y);
    this.emitHUD();
  }

  useAction() {
    this.audio.unlock();
    if (this.mode !== 'PLAYING') return;
    if (this.dialogue.isActive()) { this.dialogue.advance(); return; }
    this.idleTimer = 0;
    this.pipHelper.active = false;

    const target = this.interactTarget;
    if (!target) { this.audio.playSFX('button'); return; }
    target.onInteract();
  }

  _applyPowerToWorld(charId, x, y) {
    if (this.arcId === 'arc-08') {
      this._applyArc8Power(charId, x, y);
      return;
    }
    if (this.arcId === 'arc-07') {
      this._applyArc7Power(charId, x, y);
      return;
    }
    if (this.arcId === 'arc-06') {
      this._applyArc6Power(charId, x, y);
      return;
    }
    if (this.arcId === 'arc-05') {
      this._applyArc5Power(charId, x, y);
      return;
    }
    if (this.arcId === 'arc-04') {
      this._applyArc4Power(charId, x, y);
      return;
    }
    if (this.arcId === 'arc-03') {
      this._applyArc3Power(charId, x, y);
      return;
    }
    if (this.arcId === 'arc-02') {
      this._applyArc2Power(charId, x, y);
      return;
    }
    const z = this.getCurrentZone();

    if (this.zoneId === 'forgotten_entrance' && charId === 'kana' && !this.flags.doorOpen) {
      const door = z.props.door;
      if (Math.hypot(x - door.x, y - (door.y + 70)) < 260) {
        this.flags.doorOpen = true;
        this.unlockSticker('pip');
        this.audio.playSFX('door');
        this.cam.shake = 7;
        this.renderer.spawnSparkles(door.x, door.y, '#FFE066', 28);
        this.playDialogue('door_open', () => {
          this.stage = 2;
          this.enterZone('whispering_woods', 245, 480, 'right');
        });
      }
    }

    if (this.zoneId === 'whispering_woods' && charId === 'aisy') {
      if (!this.flags.mazeRevealed) {
        this.flags.mazeRevealed = true;
        this.audio.playSFX('puzzle_solve');
        this.playDialogue('maze_revealed');
      }
    }

    if (this.zoneId === 'fairy_meadow') {
      let changed = false;
      let playBloomHint = false;
      let allBloomedNow = false;
      z.props.lotuses.forEach((lot, idx) => {
        if (Math.hypot(x - lot.x, y - lot.y) < 390) {
          const st = this.flags.lotuses[idx];
          if (charId === 'kana' && st === 'mist') {
            this.flags.lotuses[idx] = 'wilted';
            changed = true;
            this.renderer.spawnSparkles(lot.x, lot.y, '#FFF3B0', 20);
            if (idx === 0) playBloomHint = true;
          } else if (charId === 'mikayla' && st === 'wilted') {
            this.flags.lotuses[idx] = 'bloom';
            changed = true;
            this.renderer.spawnSparkles(lot.x, lot.y, '#FFADAD', 24);
            if (this.flags.lotuses.every((v) => v === 'bloom')) {
              this.flags.lotusDone = true;
              allBloomedNow = true;
            }
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allBloomedNow) this.playDialogue('lotus_done');
        else if (playBloomHint) this.playDialogue('lotus_hint_bloom');
        this.persistSave();
      }
    }

    if (this.zoneId === 'old_tree_village') {
      const rg = z.props.rootGate;
      if (!this.flags.rootGateAwake && charId === 'fatima' && Math.hypot(x - rg.x, y - rg.y) < 245) {
        this.flags.rootGateAwake = true;
        this.stage = Math.max(this.stage, 5);
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(rg.x, rg.y, '#95D5B2', 26);
        this.playDialogue('root_gate_awake');
        this.persistSave();
      }
      if (charId === 'aisy' && !this.flags.sq1 && Math.hypot(x - z.props.squirrel1Bush.x, y - z.props.squirrel1Bush.y) < 235) {
        this.flags.sq1 = true;
        this._recordSquirrelRescued('squirrel_1', z.props.squirrel1Bush);
      }
      if (charId === 'fatima' && !this.flags.sq2 && Math.hypot(x - z.props.squirrel2Hollow.x, y - z.props.squirrel2Hollow.y) < 235) {
        this.flags.sq2 = true;
        this._recordSquirrelRescued('squirrel_2', z.props.squirrel2Hollow);
      }
      if (charId === 'mikayla' && !this.flags.sq3 && Math.hypot(x - z.props.squirrel3Scared.x, y - z.props.squirrel3Scared.y) < 235) {
        this.flags.sq3 = true;
        this._recordSquirrelRescued('squirrel_3', z.props.squirrel3Scared);
      }
    }

    if (this.zoneId === 'broken_bridge_altar') {
      const bs = z.props.bridgeSpot;
      if (!this.flags.bridgeBuilt && charId === 'mikayla' && (Math.hypot(x - bs.x, y - bs.y) < 260 || Math.hypot(x - bs.x, y - (bs.y + 85)) < 260)) {
        this.flags.bridgeBuilt = true;
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(bs.x, bs.y, '#74C69D', 28);
        this.playDialogue('bridge_grow');
        this.persistSave();
      }
      const bp = z.props.boar;
      if (!this.boarState.sleeping && this.flags.bridgeBuilt && Math.hypot(x - bp.x, y - bp.y) < 290) {
        if (this.boarState.step === 'light' && charId === 'kana') {
          this.boarState.step = 'bloom';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(bp.x, bp.y - 20, '#FFF3B0', 22);
          if (this.boarState.hits === 0) this.playDialogue('boar_light_ok');
        } else if (this.boarState.step === 'bloom' && charId === 'mikayla') {
          this.boarState.hits += 1;
          this.renderer.spawnSparkles(bp.x, bp.y - 20, '#FFADAD', 26);
          if (this.boarState.hits >= 3) {
            this.boarState.sleeping = true;
            this.flags.boarCalmed = true;
            this.stage = Math.max(this.stage, 7);
            this.audio.playSFX('puzzle_solve');
            this.unlockSticker('boar');
            this.playDialogue('boar_calmed');
            this.persistSave();
          } else {
            this.boarState.step = 'shield';
            this.boarState.telegraph = 2.0;
            this.onToast(`Bramble Boar mulai tenang (${this.boarState.hits}/3)!`);
          }
        }
      }

      const ac = z.props.altarCenter;
      if (this.boarState.sleeping && !this.flags.forestHealed && Math.hypot(x - ac.x, y - ac.y) < 400) {
        if (this.altarState.phase === 'insight' && charId === 'aisy') {
          this.altarState.sequenceVisible = true;
          this.audio.playSFX('puzzle_solve');
          this.onToast('Aktifkan pilar sesuai urutan: 1 → 2 → 3 → 4!');
        } else if (this.altarState.phase === 'fireflies' && charId === 'fatima') {
          this.altarState.firefliesDone = true;
          this.altarState.phase = 'vines';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#FFE66D', 36);
          this.playDialogue('altar_fireflies_done');
        } else if (this.altarState.phase === 'vines' && charId === 'mikayla') {
          this.altarState.vinesDone = true;
          this.altarState.phase = 'light';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#FFADAD', 36);
          this.playDialogue('altar_vines_done');
        } else if (this.altarState.phase === 'light' && charId === 'kana' && (Math.hypot(x - ac.x, y - (ac.y + 88)) < 205 || Math.hypot(x - ac.x, y - ac.y) < 205)) {
          this._completeAltarFinale();
        }
      }
    }
  }

  _applyArc8Power(charId, x, y) {
    const z = this.getCurrentZone();

    if (this.zoneId === 'fading_woods') {
      if (charId === 'aisy' && !this.arc8Flags.woodsTrail) {
        this.arc8Flags.woodsTrail = true;
        this.audio.playSFX('puzzle_solve');
        this.persistSave();
      }
      if (charId === 'kana') {
        let changed = false;
        let allClearedNow = false;
        z.props.dimFogs.forEach((df, idx) => {
          if (!this.arc8Flags.fogs[idx] && Math.hypot(x - df.x, y - df.y) < this.getPowerRange(290)) {
            this.arc8Flags.fogs[idx] = true;
            changed = true;
            this.stage = Math.max(this.stage, 2);
            this.renderer.spawnSparkles(df.x, df.y, '#FFD166', 24);
            if (this.arc8Flags.fogs.every(Boolean)) {
              this.arc8Flags.fadingDone = true;
              allClearedNow = true;
            }
          }
        });
        if (changed) {
          this.audio.playSFX('puzzle_solve');
          if (allClearedNow) this.playDialogue('fading_cleared');
          this.persistSave();
        }
      }
    }

    if (this.zoneId === 'ancient_gathering') {
      if (charId === 'mikayla' && !this.arc8Flags.ally1 && Math.hypot(x - z.props.group1Forest.x, y - z.props.group1Forest.y) < this.getPowerRange(260)) {
        this.arc8Flags.ally1 = true;
        this._recordAllyUnited('ally_group_1', z.props.group1Forest);
      }
      if (charId === 'aisy' && !this.arc8Flags.ally2 && Math.hypot(x - z.props.group2TimeCave.x, y - z.props.group2TimeCave.y) < this.getPowerRange(260)) {
        this.arc8Flags.ally2 = true;
        this._recordAllyUnited('ally_group_2', z.props.group2TimeCave);
      }
      if (charId === 'fatima' && !this.arc8Flags.ally3 && Math.hypot(x - z.props.group3KingdomSky.x, y - z.props.group3KingdomSky.y) < this.getPowerRange(260)) {
        this.arc8Flags.ally3 = true;
        this._recordAllyUnited('ally_group_3', z.props.group3KingdomSky);
      }
    }

    if (this.zoneId === 'the_last_gate') {
      let changed = false;
      let allDoneNow = false;
      z.props.gatePads.forEach((pad, idx) => {
        if (Math.hypot(x - pad.x, y - pad.y) < this.getPowerRange(390)) {
          const st = this.arc8Flags.gatePads[idx];
          if (charId === 'kana' && st === 'mist') {
            this.arc8Flags.gatePads[idx] = 'glow';
            changed = true;
            this.renderer.spawnSparkles(pad.x, pad.y, '#90E0EF', 20);
          } else if (charId === 'mikayla' && st === 'glow') {
            this.arc8Flags.gatePads[idx] = 'bloom';
            changed = true;
            this.renderer.spawnSparkles(pad.x, pad.y, '#FFD166', 24);
            if (this.arc8Flags.gatePads.every((v) => v === 'bloom')) {
              this.arc8Flags.gateBridgeDone = true;
              this.stage = Math.max(this.stage, 5);
              allDoneNow = true;
            }
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allDoneNow) this.playDialogue('gate_bridge_done');
        this.persistSave();
      }

      const lg = z.props.lastGate;
      if (Math.hypot(x - lg.x, y - lg.y) < this.getPowerRange(270)) {
        if (charId === 'aisy' && !this.arc8Flags.gateDecoded) {
          this.arc8Flags.gateDecoded = true;
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(lg.x, lg.y - 40, '#FFE066', 26);
          this.playDialogue('last_gate_decoded');
          this.persistSave();
        } else if (charId === 'kana' && this.arc8Flags.gateDecoded && !this.arc8Flags.gateUnlocked) {
          this.arc8Flags.gateUnlocked = true;
          this.audio.playSFX('door');
          this.renderer.spawnSparkles(lg.x, lg.y - 40, '#70E088', 36);
          this.playDialogue('last_gate_opened');
          this.persistSave();
        }
      }
    }

    if (this.zoneId === 'heart_of_forest') {
      const tp = z.props.shadowTempest;
      if (!this.tempestState.sleeping && Math.hypot(x - tp.x, y - tp.y) < this.getPowerRange(310)) {
        if (this.tempestState.step === 'nature' && (charId === 'fatima' || charId === 'mikayla')) {
          this.tempestState.step = 'light';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(tp.x, tp.y - 20, '#70E088', 26);
          if (this.tempestState.hits === 0) this.playDialogue('tempest_nature_ok');
        } else if (this.tempestState.step === 'light' && charId === 'kana') {
          this.tempestState.hits += 1;
          this.renderer.spawnSparkles(tp.x, tp.y - 20, '#FFD166', 32);
          if (this.tempestState.hits >= 3) {
            this.tempestState.sleeping = true;
            this.arc8Flags.tempestCalmed = true;
            this.audio.playSFX('puzzle_solve');
            this.audio.playBGM('kingdom_fairy');
            this.unlockSticker('mother_tree');
            this.playDialogue('tempest_calmed');
            this.persistSave();
          } else {
            this.tempestState.step = 'shield';
            this.tempestState.telegraph = 2.0;
            this.onToast(`Shadow Tempest mereda (${this.tempestState.hits}/3)!`);
          }
        }
      }
    }

    if (this.zoneId === 'first_light_chamber' && !this.arc8Flags.shadowHealed) {
      const ac = z.props.altarCenter;
      if (Math.hypot(x - ac.x, y - ac.y) < this.getPowerRange(420)) {
        if (this.finaleState.phase === 'insight' && charId === 'aisy') {
          this.finaleState.sequenceVisible = true;
          this.audio.playSFX('puzzle_solve');
          this.onToast('Aktifkan 4 Segel Ingatan: 1 → 2 → 3 → 4!');
        } else if (this.finaleState.phase === 'whisper' && charId === 'fatima') {
          this.finaleState.whisperDone = true;
          this.finaleState.phase = 'bloom';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#70E088', 40);
          this.playDialogue('finale_whisper_done');
        } else if (this.finaleState.phase === 'bloom' && charId === 'mikayla') {
          this.finaleState.bloomDone = true;
          this.finaleState.phase = 'light';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#F9C6D0', 40);
          this.playDialogue('finale_bloom_done');
        } else if (this.finaleState.phase === 'light' && charId === 'kana' && Math.hypot(x - ac.x, y - ac.y) < this.getPowerRange(240)) {
          this._completeGrandFinale();
        }
      }
    }
  }

  _recordAllyUnited(dialogueKey, pos) {
    this.arc8Flags.alliesUnited = [this.arc8Flags.ally1, this.arc8Flags.ally2, this.arc8Flags.ally3].filter(Boolean).length;
    this.audio.playSFX('puzzle_solve');
    this.renderer.spawnSparkles(pos.x, pos.y - 20, '#FFD166', 28);
    this.playDialogue(dialogueKey, () => {
      if (this.arc8Flags.alliesUnited >= 3) {
        this.unlockSticker('forest_allies');
        this.playDialogue('allies_united');
      }
    });
    this.persistSave();
  }

  _completeGrandFinale() {
    this.finaleState.phase = 'done';
    this.arc8Flags.shadowHealed = true;
    this.sagaCompleted = true;
    this.stage = 8;
    this.audio.playSFX('relic_upgrade');
    this.audio.playBGM('finale_victory');
    this.cam.shake = 12;
    const ac = this.getCurrentZone().props.altarCenter;
    this.renderer.spawnWave(ac.x, ac.y - 30, 500, '#FFD166', 18);
    this.renderer.spawnWave(ac.x, ac.y - 30, 420, '#70E088', 14);
    this.renderer.spawnSparkles(ac.x, ac.y - 30, '#FFFDF0', 60);
    this.unlockSticker('first_guardian');
    this.unlockSticker('five_guardians_crown');
    this._maybeShowChapter('epilog_8');
    this.onToast('👑 THE FIVE GUARDIANS OF THE ENCHANTED WILDS!', true);
    this.playDialogue('finale_healed', () => {
      this.playDialogue('coronation_five_guardians', () => this.persistSave());
    });
  }

  _applyArc7Power(charId, x, y) {
    const z = this.getCurrentZone();

    if (this.zoneId === 'sky_islands' && charId === 'fatima') {
      let changed = false;
      let allSolidNow = false;
      z.props.cloudPads.forEach((pad, idx) => {
        if (this.arc7Flags.clouds[idx] !== 'solid' && Math.hypot(x - pad.x, y - pad.y) < this.getPowerRange(390)) {
          this.arc7Flags.clouds[idx] = 'solid';
          changed = true;
          this.stage = Math.max(this.stage, 2);
          this.renderer.spawnSparkles(pad.x, pad.y, '#FFFFFF', 20);
          if (this.arc7Flags.clouds.every((v) => v === 'solid')) {
            this.arc7Flags.cloudsDone = true;
            allSolidNow = true;
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allSolidNow) this.playDialogue('clouds_bridged');
        this.persistSave();
      }
    }

    if (this.zoneId === 'temple_first_light' && charId === 'kana') {
      let changed = false;
      let allLitNow = false;
      z.props.torches.forEach((t, idx) => {
        if (!this.arc7Flags.torches[idx] && Math.hypot(x - t.x, y - t.y) < this.getPowerRange(280)) {
          this.arc7Flags.torches[idx] = true;
          changed = true;
          this.renderer.spawnSparkles(t.x, t.y - 30, '#FFE066', 26);
          if (this.arc7Flags.torches.every(Boolean)) {
            this.arc7Flags.templeDone = true;
            allLitNow = true;
            this.unlockSticker('elder_lumina');
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        this.playDialogue(allLitNow ? 'temple_done' : 'torch_hint');
        this.persistSave();
      }
    }

    if (this.zoneId === 'garden_of_stars') {
      if (charId === 'aisy' && !this.arc7Flags.starMapRevealed) {
        this.arc7Flags.starMapRevealed = true;
        this.audio.playSFX('puzzle_solve');
        this.playDialogue('star_map_found');
        this.persistSave();
      }
      let changed = false;
      let playHint = false;
      let allDoneNow = false;
      z.props.starPads.forEach((pad, idx) => {
        if (Math.hypot(x - pad.x, y - pad.y) < this.getPowerRange(390)) {
          const st = this.arc7Flags.stars[idx];
          if (charId === 'kana' && st === 'mist') {
            this.arc7Flags.stars[idx] = 'bud';
            changed = true;
            this.renderer.spawnSparkles(pad.x, pad.y, '#FFF3B0', 20);
            if (idx === 0) playHint = true;
          } else if (charId === 'mikayla' && st === 'bud') {
            this.arc7Flags.stars[idx] = 'bloom';
            changed = true;
            this.renderer.spawnSparkles(pad.x, pad.y, '#FFE066', 24);
            if (this.arc7Flags.stars.every((v) => v === 'bloom')) {
              this.arc7Flags.gardenDone = true;
              allDoneNow = true;
            }
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allDoneNow) this.playDialogue('garden_stars_done');
        else if (playHint) this.playDialogue('star_mist_hint');
        this.persistSave();
      }
    }

    if (this.zoneId === 'hall_of_creation') {
      if (charId === 'aisy' && !this.arc7Flags.crystal1 && Math.hypot(x - z.props.crystal1Order.x, y - z.props.crystal1Order.y) < this.getPowerRange(250)) {
        this.arc7Flags.crystal1 = true;
        this._recordHistoryCrystal('hist_crystal_1', z.props.crystal1Order);
      }
      if (charId === 'fatima' && !this.arc7Flags.crystal2 && Math.hypot(x - z.props.crystal2Starling.x, y - z.props.crystal2Starling.y) < this.getPowerRange(250)) {
        this.arc7Flags.crystal2 = true;
        this.unlockSticker('starling');
        this._recordHistoryCrystal('hist_crystal_2', z.props.crystal2Starling);
      }
      if (charId === 'kana' && !this.arc7Flags.crystal3 && Math.hypot(x - z.props.crystal3Memory.x, y - z.props.crystal3Memory.y) < this.getPowerRange(250)) {
        this.arc7Flags.crystal3 = true;
        this._recordHistoryCrystal('hist_crystal_3', z.props.crystal3Memory);
      }
    }

    if (this.zoneId === 'celestial_gate') {
      const sp = z.props.sentinel;
      if (!this.sentinelState.sleeping && Math.hypot(x - sp.x, y - sp.y) < this.getPowerRange(290)) {
        if (this.sentinelState.step === 'light' && charId === 'kana') {
          this.sentinelState.step = 'bloom';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(sp.x, sp.y - 20, '#FFF3B0', 22);
          if (this.sentinelState.hits === 0) this.playDialogue('sentinel_light_ok');
        } else if (this.sentinelState.step === 'bloom' && charId === 'mikayla') {
          this.sentinelState.hits += 1;
          this.renderer.spawnSparkles(sp.x, sp.y - 20, '#FFADAD', 26);
          if (this.sentinelState.hits >= 3) {
            this.sentinelState.sleeping = true;
            this.arc7Flags.sentinelCalmed = true;
            this.stage = Math.max(this.stage, 7);
            this.audio.playSFX('puzzle_solve');
            this.unlockSticker('starlight_sentinel');
            this.playDialogue('sentinel_calmed');
            this.persistSave();
          } else {
            this.sentinelState.step = 'shield';
            this.sentinelState.telegraph = 2.0;
            this.onToast(`Starlight Sentinel tersenyum (${this.sentinelState.hits}/3)!`);
          }
        }
      }

      const ac = z.props.altarCenter;
      if (this.sentinelState.sleeping && !this.arc7Flags.truthRevealed && Math.hypot(x - ac.x, y - ac.y) < this.getPowerRange(400)) {
        if (this.gateState.phase === 'insight' && charId === 'aisy') {
          this.gateState.sequenceVisible = true;
          this.audio.playSFX('puzzle_solve');
          this.onToast('Selaraskan 5 Segel Langit: 1 → 2 → 3 → 4 → 5!');
        } else if (this.gateState.phase === 'whisper' && charId === 'fatima') {
          this.gateState.whisperDone = true;
          this.gateState.phase = 'bloom';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#90E0EF', 36);
          this.playDialogue('gate_whisper_done');
        } else if (this.gateState.phase === 'bloom' && charId === 'mikayla') {
          this.gateState.bloomDone = true;
          this.gateState.phase = 'light';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#FFE066', 36);
          this.playDialogue('gate_bloom_done');
        } else if (this.gateState.phase === 'light' && charId === 'kana' && Math.hypot(x - ac.x, y - ac.y) < this.getPowerRange(220)) {
          this._completeCelestialFinale();
        }
      }
    }
  }

  _recordHistoryCrystal(dialogueKey, pos) {
    this.arc7Flags.crystalsLit = [this.arc7Flags.crystal1, this.arc7Flags.crystal2, this.arc7Flags.crystal3].filter(Boolean).length;
    this.audio.playSFX('puzzle_solve');
    this.renderer.spawnSparkles(pos.x, pos.y - 20, '#FFE066', 24);
    this.playDialogue(dialogueKey, () => {
      if (this.arc7Flags.crystalsLit >= 3) this.playDialogue('hall_done');
    });
    this.persistSave();
  }

  _completeCelestialFinale() {
    this.gateState.phase = 'done';
    this.arc7Flags.truthRevealed = true;
    this.stage = 8;
    this.audio.playSFX('relic_upgrade');
    this.audio.playBGM('celestial_sky');
    this.cam.shake = 10;
    const ac = this.getCurrentZone().props.altarCenter;
    this.renderer.spawnWave(ac.x, ac.y - 30, 420, '#FFE066', 14);
    this.renderer.spawnSparkles(ac.x, ac.y - 30, '#FFFFFF', 48);
    this.unlockSticker('first_light_truth');
    this._maybeShowChapter('epilog_7');
    this.playDialogue('celestial_truth', () => {
      this.playDialogue('celestial_resolution', () => this.persistSave());
    });
  }

  _applyArc6Power(charId, x, y) {
    const z = this.getCurrentZone();

    if (this.zoneId === 'blackwood_forest') {
      if (charId === 'aisy' && !this.arc6Flags.blackwoodTrail) {
        this.arc6Flags.blackwoodTrail = true;
        this.audio.playSFX('puzzle_solve');
        this.persistSave();
      }
      if (charId === 'kana') {
        let changed = false;
        let allClearedNow = false;
        z.props.shadowFogs.forEach((sf, idx) => {
          if (!this.arc6Flags.fogs[idx] && Math.hypot(x - sf.x, y - sf.y) < this.getPowerRange(290)) {
            this.arc6Flags.fogs[idx] = true;
            changed = true;
            this.stage = Math.max(this.stage, 2);
            this.renderer.spawnSparkles(sf.x, sf.y, '#FFD166', 24);
            if (this.arc6Flags.fogs.every(Boolean)) {
              this.arc6Flags.blackwoodDone = true;
              allClearedNow = true;
            }
          }
        });
        if (changed) {
          this.audio.playSFX('puzzle_solve');
          if (allClearedNow) this.playDialogue('blackwood_fog_cleared');
          this.persistSave();
        }
      }
    }

    if (this.zoneId === 'valley_lost_souls') {
      let changed = false;
      let playHint = false;
      let allShiningNow = false;
      z.props.wisps.forEach((w, idx) => {
        if (Math.hypot(x - w.x, y - w.y) < this.getPowerRange(260)) {
          const st = this.arc6Flags.wisps[idx];
          if (charId === 'mikayla' && st === 'scared') {
            this.arc6Flags.wisps[idx] = 'calm';
            changed = true;
            this.renderer.spawnSparkles(w.x, w.y, '#FFADAD', 20);
            if (idx === 0) playHint = true;
          } else if (charId === 'fatima' && st === 'calm') {
            this.arc6Flags.wisps[idx] = 'shining';
            changed = true;
            this.renderer.spawnSparkles(w.x, w.y, '#FFD166', 24);
            this.unlockSticker('friendly_wisp');
            if (this.arc6Flags.wisps.every((v) => v === 'shining')) {
              this.arc6Flags.valleyDone = true;
              allShiningNow = true;
            }
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allShiningNow) this.playDialogue('valley_done');
        else if (playHint) this.playDialogue('wisp_calm_hint');
        this.persistSave();
      }
    }

    if (this.zoneId === 'silent_swamp') {
      if (charId === 'aisy' && !this.arc6Flags.swampTrail) {
        this.arc6Flags.swampTrail = true;
        this.audio.playSFX('puzzle_solve');
        this.persistSave();
      }
      let changed = false;
      let playHint = false;
      let allDoneNow = false;
      z.props.swampPads.forEach((pad, idx) => {
        if (Math.hypot(x - pad.x, y - pad.y) < this.getPowerRange(390)) {
          const st = this.arc6Flags.swamp[idx];
          if (charId === 'kana' && st === 'mist') {
            this.arc6Flags.swamp[idx] = 'bare';
            changed = true;
            this.renderer.spawnSparkles(pad.x, pad.y, '#FFD166', 20);
            if (idx === 0) playHint = true;
          } else if (charId === 'mikayla' && st === 'bare') {
            this.arc6Flags.swamp[idx] = 'bloom';
            changed = true;
            this.renderer.spawnSparkles(pad.x, pad.y, '#FFADAD', 24);
            if (this.arc6Flags.swamp.every((v) => v === 'bloom')) {
              this.arc6Flags.swampDone = true;
              allDoneNow = true;
            }
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allDoneNow) this.playDialogue('swamp_done');
        else if (playHint) this.playDialogue('swamp_mist_hint');
        this.persistSave();
      }
    }

    if (this.zoneId === 'forgotten_graveyard') {
      if (charId === 'aisy' && !this.arc6Flags.lantern1 && Math.hypot(x - z.props.lantern1Map.x, y - z.props.lantern1Map.y) < this.getPowerRange(250)) {
        this.arc6Flags.lantern1 = true;
        this._recordGraveLantern('grave_lantern_1', z.props.lantern1Map);
      }
      if (charId === 'kana' && !this.arc6Flags.lantern2 && Math.hypot(x - z.props.lantern2Mist.x, y - z.props.lantern2Mist.y) < this.getPowerRange(250)) {
        this.arc6Flags.lantern2 = true;
        this._recordGraveLantern('grave_lantern_2', z.props.lantern2Mist);
      }
      if (charId === 'mikayla' && !this.arc6Flags.lantern3 && Math.hypot(x - z.props.lantern3Wisp.x, y - z.props.lantern3Wisp.y) < this.getPowerRange(250)) {
        this.arc6Flags.lantern3 = true;
        this._recordGraveLantern('grave_lantern_3', z.props.lantern3Wisp);
      }
      if (charId === 'fatima' && this.arc6Flags.lanternsLit >= 3 && !this.arc6Flags.ravenOpened && Math.hypot(x - z.props.gateRaven.x, y - z.props.gateRaven.y) < this.getPowerRange(260)) {
        this.arc6Flags.ravenOpened = true;
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(z.props.gateRaven.x, z.props.gateRaven.y - 20, '#FFD166', 28);
        this.unlockSticker('gate_raven');
        this.playDialogue('raven_opened');
        this.persistSave();
      }
    }

    if (this.zoneId === 'shadow_castle') {
      const kp = z.props.shadowKnight;
      if (!this.knightState.sleeping && Math.hypot(x - kp.x, y - kp.y) < this.getPowerRange(290)) {
        if (this.knightState.step === 'light' && charId === 'kana') {
          this.knightState.step = 'bloom';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(kp.x, kp.y - 20, '#FFD166', 22);
          if (this.knightState.hits === 0) this.playDialogue('knight_light_ok');
        } else if (this.knightState.step === 'bloom' && charId === 'mikayla') {
          this.knightState.hits += 1;
          this.renderer.spawnSparkles(kp.x, kp.y - 20, '#FFADAD', 26);
          if (this.knightState.hits >= 3) {
            this.knightState.sleeping = true;
            this.arc6Flags.knightCalmed = true;
            this.stage = Math.max(this.stage, 7);
            this.audio.playSFX('puzzle_solve');
            this.unlockSticker('shadow_knight');
            this.playDialogue('knight_calmed');
            this.persistSave();
          } else {
            this.knightState.step = 'shield';
            this.knightState.telegraph = 2.0;
            this.onToast(`Shadow Knight mulai tenang (${this.knightState.hits}/3)!`);
          }
        }
      }

      const ac = z.props.altarCenter;
      if (this.knightState.sleeping && !this.kingState.finished && Math.hypot(x - ac.x, y - ac.y) < this.getPowerRange(340)) {
        if (this.kingState.step === 'light' && charId === 'kana') {
          this.kingState.step = 'team';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#FFD166', 32);
          const nextName = this.kingState.hits === 0 ? 'Aisy' : this.kingState.hits === 1 ? 'Fatima' : 'Mikayla';
          this.onToast(`Cahaya Kana menahan bayangan! Sekarang giliran ${nextName}!`);
        } else if (this.kingState.step === 'team' && (charId === 'aisy' || charId === 'fatima' || charId === 'mikayla')) {
          this.kingState.hits += 1;
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#F4D35E', 34);
          if (this.kingState.hits >= 3) {
            this._completeShadowEncounter();
          } else {
            this.kingState.step = 'shield';
            this.kingState.telegraph = 2.0;
            this.playDialogue(this.kingState.hits === 1 ? 'king_cycle_1' : 'king_cycle_2');
          }
        }
      }
    }
  }

  _recordGraveLantern(dialogueKey, pos) {
    this.arc6Flags.lanternsLit = [this.arc6Flags.lantern1, this.arc6Flags.lantern2, this.arc6Flags.lantern3].filter(Boolean).length;
    this.audio.playSFX('puzzle_solve');
    this.renderer.spawnSparkles(pos.x, pos.y - 20, '#FFD166', 24);
    this.playDialogue(dialogueKey, () => {
      if (this.arc6Flags.lanternsLit >= 3) this.playDialogue('grave_lanterns_done');
    });
    this.persistSave();
  }

  _completeShadowEncounter() {
    this.kingState.finished = true;
    this.arc6Flags.escapedCastle = true;
    this.stage = 8;
    this.audio.playSFX('shatter');
    this.audio.playBGM('resolution');
    this.cam.shake = 10;
    const ac = this.getCurrentZone().props.altarCenter;
    this.renderer.spawnWave(ac.x, ac.y - 30, 420, '#5BC0EB', 16);
    this.renderer.spawnWave(ac.x, ac.y - 30, 360, '#FFD166', 12);
    this.renderer.spawnSparkles(ac.x, ac.y - 30, '#FFD166', 44);
    this.unlockSticker('shadow_king');
    this._maybeShowChapter('epilog_6');
    this.playDialogue('king_reveal_escape', () => {
      this.playDialogue('escape_resolution', () => this.persistSave());
    });
  }

  _applyArc5Power(charId, x, y) {
    const z = this.getCurrentZone();

    if (this.zoneId === 'dragon_valley') {
      let changed = false;
      let playHint = false;
      let allHappyNow = false;
      z.props.dragonNests.forEach((dn, idx) => {
        if (Math.hypot(x - dn.x, y - dn.y) < this.getPowerRange(260)) {
          const st = this.arc5Flags.nests[idx];
          if (charId === 'kana' && st === 'mist') {
            this.arc5Flags.nests[idx] = 'clear';
            changed = true;
            this.stage = Math.max(this.stage, 2);
            this.renderer.spawnSparkles(dn.x, dn.y, '#FFF3B0', 22);
            if (idx === 0) playHint = true;
          } else if (charId === 'fatima' && st === 'clear') {
            this.arc5Flags.nests[idx] = 'happy';
            changed = true;
            this.renderer.spawnSparkles(dn.x, dn.y, '#F4D35E', 24);
            this.unlockSticker('baby_dragon');
            if (this.arc5Flags.nests.every((v) => v === 'happy')) {
              this.arc5Flags.dragonDone = true;
              allHappyNow = true;
            }
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allHappyNow) this.playDialogue('dragon_done');
        else if (playHint) this.playDialogue('dragon_smoke_hint');
        this.persistSave();
      }
    }

    if (this.zoneId === 'unicorn_forest') {
      const tb = z.props.tablet;
      if (charId === 'aisy' && !this.arc5Flags.unicornTrail && Math.hypot(x - tb.x, y - tb.y) < this.getPowerRange(320)) {
        this.arc5Flags.unicornTrail = true;
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(tb.x, tb.y - 20, '#F9C6D0', 28);
        this.playDialogue('unicorn_trail_found');
        this.persistSave();
      }
      const up = z.props.unicornPos;
      if (charId === 'fatima' && this.arc5Flags.unicornTrail && !this.arc5Flags.unicornMet && Math.hypot(x - up.x, y - up.y) < this.getPowerRange(270)) {
        this.arc5Flags.unicornMet = true;
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(up.x, up.y - 20, '#E8D6FF', 28);
        this.unlockSticker('unicorn');
        this.playDialogue('unicorn_met');
        this.persistSave();
      }
    }

    if (this.zoneId === 'phoenix_mountain') {
      if (charId === 'kana') {
        let changed = false;
        let allLitNow = false;
        z.props.lanterns.forEach((ln, idx) => {
          if (!this.arc5Flags.lanterns[idx] && Math.hypot(x - ln.x, y - ln.y) < this.getPowerRange(280)) {
            this.arc5Flags.lanterns[idx] = true;
            changed = true;
            this.renderer.spawnSparkles(ln.x, ln.y - 24, '#FFE066', 22);
            if (this.arc5Flags.lanterns.every(Boolean)) {
              this.arc5Flags.lanternsDone = true;
              allLitNow = true;
            }
          }
        });
        if (changed) {
          this.audio.playSFX('puzzle_solve');
          if (allLitNow) this.playDialogue('phoenix_lanterns_lit');
          this.persistSave();
        }
      }
      const pp = z.props.phoenixPos;
      if (charId === 'fatima' && this.arc5Flags.lanternsDone && !this.arc5Flags.phoenixDone && Math.hypot(x - pp.x, y - pp.y) < this.getPowerRange(270)) {
        this.arc5Flags.phoenixDone = true;
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(pp.x, pp.y - 20, '#F4D35E', 28);
        this.unlockSticker('phoenix_chick');
        this.playDialogue('phoenix_done');
        this.persistSave();
      }
    }

    if (this.zoneId === 'fairy_kingdom') {
      if (charId === 'mikayla') {
        let changed = false;
        let allDoneNow = false;
        z.props.rainbowPads.forEach((pad, idx) => {
          if (this.arc5Flags.rainbow[idx] !== 'bloom' && Math.hypot(x - pad.x, y - pad.y) < this.getPowerRange(390)) {
            this.arc5Flags.rainbow[idx] = 'bloom';
            changed = true;
            this.renderer.spawnSparkles(pad.x, pad.y, '#F9C6D0', 22);
            if (this.arc5Flags.rainbow.every((v) => v === 'bloom')) {
              this.arc5Flags.rainbowDone = true;
              allDoneNow = true;
            }
          }
        });
        if (changed) {
          this.audio.playSFX('puzzle_solve');
          if (allDoneNow) this.playDialogue('rainbow_bridge_done');
          this.persistSave();
        }
      }
      if (charId === 'mikayla' && !this.arc5Flags.friend1 && Math.hypot(x - z.props.quarrelDragon.x, y - z.props.quarrelDragon.y) < this.getPowerRange(240)) {
        this.arc5Flags.friend1 = true;
        this._recordFriendReconciled('friend_dragon', z.props.quarrelDragon);
      }
      if (charId === 'fatima' && !this.arc5Flags.friend2 && Math.hypot(x - z.props.quarrelFairy.x, y - z.props.quarrelFairy.y) < this.getPowerRange(240)) {
        this.arc5Flags.friend2 = true;
        this._recordFriendReconciled('friend_fairy', z.props.quarrelFairy);
      }
      if (charId === 'aisy' && !this.arc5Flags.friend3 && Math.hypot(x - z.props.quarrelElf.x, y - z.props.quarrelElf.y) < this.getPowerRange(240)) {
        this.arc5Flags.friend3 = true;
        this._recordFriendReconciled('friend_elf', z.props.quarrelElf);
      }
    }

    if (this.zoneId === 'royal_tree_palace') {
      const gp = z.props.griffin;
      if (!this.griffinState.sleeping && Math.hypot(x - gp.x, y - gp.y) < this.getPowerRange(290)) {
        if (this.griffinState.step === 'light' && charId === 'kana') {
          this.griffinState.step = 'bloom';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(gp.x, gp.y - 20, '#FFF3B0', 22);
          if (this.griffinState.hits === 0) this.playDialogue('griffin_light_ok');
        } else if (this.griffinState.step === 'bloom' && charId === 'mikayla') {
          this.griffinState.hits += 1;
          this.renderer.spawnSparkles(gp.x, gp.y - 20, '#FFADAD', 26);
          if (this.griffinState.hits >= 3) {
            this.griffinState.sleeping = true;
            this.arc5Flags.griffinCalmed = true;
            this.stage = Math.max(this.stage, 7);
            this.audio.playSFX('puzzle_solve');
            this.unlockSticker('tempest_griffin');
            this.playDialogue('griffin_calmed');
            this.persistSave();
          } else {
            this.griffinState.step = 'shield';
            this.griffinState.telegraph = 2.0;
            this.onToast(`Tempest Griffin mulai tenang (${this.griffinState.hits}/3)!`);
          }
        }
      }

      const ac = z.props.altarCenter;
      if (this.griffinState.sleeping && !this.arc5Flags.peaceRestored && Math.hypot(x - ac.x, y - ac.y) < this.getPowerRange(400)) {
        if (this.councilState.phase === 'insight' && charId === 'aisy') {
          this.councilState.sequenceVisible = true;
          this.audio.playSFX('puzzle_solve');
          this.onToast('Satukan 5 Pilar Persatuan: 1 → 2 → 3 → 4 → 5!');
        } else if (this.councilState.phase === 'whisper' && charId === 'fatima') {
          this.councilState.whisperDone = true;
          this.councilState.phase = 'bloom';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#95D5B2', 36);
          this.playDialogue('council_whisper_done');
        } else if (this.councilState.phase === 'bloom' && charId === 'mikayla') {
          this.councilState.bloomDone = true;
          this.councilState.phase = 'light';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#F9C6D0', 36);
          this.playDialogue('council_bloom_done');
        } else if (this.councilState.phase === 'light' && charId === 'kana' && Math.hypot(x - ac.x, y - ac.y) < this.getPowerRange(220)) {
          this._completeKingdomFinale();
        }
      }
    }
  }

  _recordFriendReconciled(dialogueKey, pos) {
    this.arc5Flags.friendsReconciled = [this.arc5Flags.friend1, this.arc5Flags.friend2, this.arc5Flags.friend3].filter(Boolean).length;
    this.audio.playSFX('puzzle_solve');
    this.renderer.spawnSparkles(pos.x, pos.y - 16, '#F9C6D0', 24);
    this.playDialogue(dialogueKey, () => {
      if (this.arc5Flags.friendsReconciled >= 3) {
        this.playDialogue('friends_complete');
      }
    });
    this.persistSave();
  }

  _completeKingdomFinale() {
    this.councilState.phase = 'done';
    this.arc5Flags.peaceRestored = true;
    this.relicsUpgraded = true;
    this.stage = 8;
    this.audio.playSFX('relic_upgrade');
    this.audio.playBGM('kingdom_fairy');
    this.cam.shake = 10;
    const ac = this.getCurrentZone().props.altarCenter;
    this.renderer.spawnWave(ac.x, ac.y - 30, 420, '#F4D35E', 14);
    this.renderer.spawnSparkles(ac.x, ac.y - 30, '#F9C6D0', 48);
    this.unlockSticker('five_relics');
    this._maybeShowChapter('epilog_5');
    this.onToast('👑 5 Pusaka Resmi Aktif! Jangkauan Power +20%!', true);
    this.playDialogue('council_peace', () => {
      this.playDialogue('relics_bestowed', () => this.persistSave());
    });
  }

  _applyArc4Power(charId, x, y) {
    const z = this.getCurrentZone();

    if (this.zoneId === 'crystal_entrance' && charId === 'aisy' && !this.arc4Flags.illusionRevealed) {
      const iw = z.props.illusionWall;
      if (Math.hypot(x - iw.x, y - iw.y) < 340) {
        this.arc4Flags.illusionRevealed = true;
        this.stage = Math.max(this.stage, 2);
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(iw.x, iw.y, '#4CE0D2', 28);
        this.playDialogue('illusion_revealed');
        this.persistSave();
      }
    }

    if (this.zoneId === 'glowworm_cavern') {
      let changed = false;
      let playHint = false;
      let allLitNow = false;
      z.props.nests.forEach((n, idx) => {
        if (Math.hypot(x - n.x, y - n.y) < 260) {
          const st = this.arc4Flags.nests[idx];
          if (charId === 'kana' && st === 'mist') {
            this.arc4Flags.nests[idx] = 'clear';
            changed = true;
            this.renderer.spawnSparkles(n.x, n.y, '#FFF3B0', 20);
            if (idx === 0) playHint = true;
          } else if (charId === 'fatima' && st === 'clear') {
            this.arc4Flags.nests[idx] = 'lit';
            changed = true;
            this.renderer.spawnSparkles(n.x, n.y, '#4CE0D2', 24);
            this.unlockSticker('glowworm');
            if (this.arc4Flags.nests.every((v) => v === 'lit')) {
              this.arc4Flags.glowwormDone = true;
              allLitNow = true;
            }
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allLitNow) this.playDialogue('glowworm_done');
        else if (playHint) this.playDialogue('glowworm_hint_call');
        this.persistSave();
      }
    }

    if (this.zoneId === 'underground_lake' && charId === 'mikayla') {
      let changed = false;
      let allDoneNow = false;
      z.props.mossPads.forEach((pad, idx) => {
        if (this.arc4Flags.moss[idx] !== 'bloom' && Math.hypot(x - pad.x, y - pad.y) < 390) {
          this.arc4Flags.moss[idx] = 'bloom';
          changed = true;
          this.renderer.spawnSparkles(pad.x, pad.y, '#4CE0D2', 22);
          if (this.arc4Flags.moss.every((v) => v === 'bloom')) {
            this.arc4Flags.mossDone = true;
            allDoneNow = true;
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allDoneNow) this.playDialogue('moss_done');
        this.persistSave();
      }
    }

    if (this.zoneId === 'dwarven_city') {
      if (charId === 'aisy' && !this.arc4Flags.sprite1 && Math.hypot(x - z.props.sprite1Rune.x, y - z.props.sprite1Rune.y) < 240) {
        this.arc4Flags.sprite1 = true;
        this._recordSpriteRescued('sprite_1', z.props.sprite1Rune);
      }
      if (charId === 'fatima' && !this.arc4Flags.sprite2 && Math.hypot(x - z.props.sprite2Cart.x, y - z.props.sprite2Cart.y) < 240) {
        this.arc4Flags.sprite2 = true;
        this._recordSpriteRescued('sprite_2', z.props.sprite2Cart);
      }
      if (charId === 'mikayla' && !this.arc4Flags.sprite3 && Math.hypot(x - z.props.sprite3Echo.x, y - z.props.sprite3Echo.y) < 240) {
        this.arc4Flags.sprite3 = true;
        this._recordSpriteRescued('sprite_3', z.props.sprite3Echo);
      }
    }

    if (this.zoneId === 'hall_of_echoes') {
      const ep = z.props.echoGolem;
      if (!this.echoGolemState.sleeping && Math.hypot(x - ep.x, y - ep.y) < 290) {
        if (this.echoGolemState.step === 'light' && charId === 'kana') {
          this.echoGolemState.step = 'bloom';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ep.x, ep.y - 20, '#FFF3B0', 22);
          if (this.echoGolemState.hits === 0) this.playDialogue('echo_light_ok');
        } else if (this.echoGolemState.step === 'bloom' && charId === 'mikayla') {
          this.echoGolemState.hits += 1;
          this.renderer.spawnSparkles(ep.x, ep.y - 20, '#FFADAD', 26);
          if (this.echoGolemState.hits >= 3) {
            this.echoGolemState.sleeping = true;
            this.arc4Flags.echoCalmed = true;
            this.stage = Math.max(this.stage, 7);
            this.audio.playSFX('puzzle_solve');
            this.unlockSticker('echo_golem');
            this.playDialogue('echo_calmed');
            this.persistSave();
          } else {
            this.echoGolemState.step = 'shield';
            this.echoGolemState.telegraph = 2.0;
            this.onToast(`Echo Golem mulai tenang (${this.echoGolemState.hits}/3)!`);
          }
        }
      }

      const ac = z.props.altarCenter;
      if (this.echoGolemState.sleeping && !this.arc4Flags.muralRevealed && Math.hypot(x - ac.x, y - ac.y) < 395) {
        if (this.muralState.phase === 'insight' && charId === 'aisy') {
          this.muralState.sequenceVisible = true;
          this.audio.playSFX('puzzle_solve');
          this.onToast('Selaraskan 5 Kristal Gema: 1 → 2 → 3 → 4 → 5!');
        } else if (this.muralState.phase === 'glow' && charId === 'fatima') {
          this.muralState.glowDone = true;
          this.muralState.phase = 'moss';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#4CE0D2', 36);
          this.playDialogue('mural_glow_done');
        } else if (this.muralState.phase === 'moss' && charId === 'mikayla') {
          this.muralState.mossDone = true;
          this.muralState.phase = 'light';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#C8A2FF', 36);
          this.playDialogue('mural_moss_done');
        } else if (this.muralState.phase === 'light' && charId === 'kana' && Math.hypot(x - ac.x, y - ac.y) < 215) {
          this._completeMuralFinale();
        }
      }
    }
  }

  _recordSpriteRescued(dialogueKey, pos) {
    this.arc4Flags.spritesRescued = [this.arc4Flags.sprite1, this.arc4Flags.sprite2, this.arc4Flags.sprite3].filter(Boolean).length;
    this.audio.playSFX('puzzle_solve');
    this.renderer.spawnSparkles(pos.x, pos.y - 16, '#C8A2FF', 24);
    this.playDialogue(dialogueKey, () => {
      if (this.arc4Flags.spritesRescued >= 3) {
        this.unlockSticker('crystal_sprite');
        this.playDialogue('sprites_complete');
      }
    });
    this.persistSave();
  }

  _completeMuralFinale() {
    this.muralState.phase = 'done';
    this.arc4Flags.muralRevealed = true;
    this.stage = 8;
    this.audio.playSFX('shatter');
    this.audio.playBGM('cave_crystal');
    this.cam.shake = 10;
    const ac = this.getCurrentZone().props.altarCenter;
    this.renderer.spawnWave(ac.x, ac.y - 30, 380, '#FFE066', 14);
    this.renderer.spawnSparkles(ac.x, ac.y - 30, '#4CE0D2', 44);
    this.unlockSticker('mural_five');
    this._maybeShowChapter('epilog_4');
    this.playDialogue('mural_revealed', () => {
      this.playDialogue('mural_resolution', () => this.persistSave());
    });
  }

  _applyArc3Power(charId, x, y) {
    const z = this.getCurrentZone();

    // 1. Singing River: Aisy reads clock stone & Kana unfreezes leaf boat
    if (this.zoneId === 'singing_river') {
      const cs = z.props.clockStone;
      if (charId === 'aisy' && !this.arc3Flags.clockRead && Math.hypot(x - cs.x, y - cs.y) < 265) {
        this.arc3Flags.clockRead = true;
        this.stage = Math.max(this.stage, 2);
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(cs.x, cs.y - 24, '#FFE066', 24);
        this.playDialogue('clock_stone_read');
        this.persistSave();
      }
      const lb = z.props.leafBoat;
      if (charId === 'kana' && !this.arc3Flags.boatUnfrozen && Math.hypot(x - lb.x, y - lb.y) < 320) {
        this.arc3Flags.boatUnfrozen = true;
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(lb.x, lb.y, '#FFE066', 30);
        this.playDialogue('boat_unfrozen');
        this.persistSave();
      }
    }

    // 2. Crocodile Marsh: Mikayla calms crocs -> Fatima talks to form safe bridge
    if (this.zoneId === 'crocodile_marsh') {
      let changed = false;
      let playCalmHint = false;
      let allBridgedNow = false;
      z.props.crocs.forEach((c, idx) => {
        if (Math.hypot(x - c.x, y - c.y) < 390) {
          const st = this.arc3Flags.crocs[idx];
          if (charId === 'mikayla' && st === 'restless') {
            this.arc3Flags.crocs[idx] = 'calmed';
            changed = true;
            this.renderer.spawnSparkles(c.x, c.y, '#FFADAD', 20);
            if (idx === 0) playCalmHint = true;
          } else if (charId === 'fatima' && st === 'calmed') {
            this.arc3Flags.crocs[idx] = 'bridge';
            changed = true;
            this.renderer.spawnSparkles(c.x, c.y, '#95D5B2', 24);
            this.unlockSticker('marsh_croc');
            if (this.arc3Flags.crocs.every((v) => v === 'bridge')) {
              this.arc3Flags.crocsDone = true;
              allBridgedNow = true;
            }
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allBridgedNow) this.playDialogue('croc_bridge_done');
        else if (playCalmHint) this.playDialogue('croc_calm_hint');
        this.persistSave();
      }
    }

    // 3. Waterfall of Secrets: Mikayla grows vines -> Kana parts water curtain
    if (this.zoneId === 'waterfall_secrets') {
      const vs = z.props.vineSpot;
      if (charId === 'mikayla' && !this.arc3Flags.waterfallVines && Math.hypot(x - vs.x, y - vs.y) < 260) {
        this.arc3Flags.waterfallVines = true;
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(vs.x, vs.y, '#74C69D', 24);
        this.playDialogue('waterfall_vines');
        this.persistSave();
      }
      const sd = z.props.secretDoor;
      if (charId === 'kana' && this.arc3Flags.waterfallVines && !this.arc3Flags.waterfallOpen && Math.hypot(x - sd.x, y - sd.y) < 280) {
        this.arc3Flags.waterfallOpen = true;
        this.audio.playSFX('door');
        this.renderer.spawnSparkles(sd.x, sd.y, '#FFE066', 32);
        this.playDialogue('waterfall_open');
        this.persistSave();
      }
    }

    // 4. Timebend Canyon: Aisy reveals echo path + rescue 3 Hourglass Birds
    if (this.zoneId === 'timebend_canyon') {
      if (charId === 'aisy' && !this.arc3Flags.canyonRevealed) {
        this.arc3Flags.canyonRevealed = true;
        this.audio.playSFX('puzzle_solve');
        this.playDialogue('canyon_revealed');
        this.persistSave();
      }
      if (charId === 'kana' && !this.arc3Flags.bird1 && Math.hypot(x - z.props.bird1.x, y - z.props.bird1.y) < 240) {
        this.arc3Flags.bird1 = true;
        this._recordBirdRescued('bird_1', z.props.bird1);
      }
      if (charId === 'fatima' && !this.arc3Flags.bird2 && Math.hypot(x - z.props.bird2.x, y - z.props.bird2.y) < 240) {
        this.arc3Flags.bird2 = true;
        this._recordBirdRescued('bird_2', z.props.bird2);
      }
      if (charId === 'mikayla' && !this.arc3Flags.bird3 && Math.hypot(x - z.props.bird3.x, y - z.props.bird3.y) < 240) {
        this.arc3Flags.bird3 = true;
        this._recordBirdRescued('bird_3', z.props.bird3);
      }
    }

    // 5. The Lost Village: Tide Golem 3-cycle + Chronos 5-sister finale
    if (this.zoneId === 'lost_village') {
      const gp = z.props.golem;
      if (!this.golemState.sleeping && Math.hypot(x - gp.x, y - gp.y) < 290) {
        if (this.golemState.step === 'light' && charId === 'kana') {
          this.golemState.step = 'bloom';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(gp.x, gp.y - 20, '#FFF3B0', 22);
          if (this.golemState.hits === 0) this.playDialogue('golem_light_ok');
        } else if (this.golemState.step === 'bloom' && charId === 'mikayla') {
          this.golemState.hits += 1;
          this.renderer.spawnSparkles(gp.x, gp.y - 20, '#FFADAD', 26);
          if (this.golemState.hits >= 3) {
            this.golemState.sleeping = true;
            this.arc3Flags.golemCalmed = true;
            this.stage = Math.max(this.stage, 7);
            this.audio.playSFX('puzzle_solve');
            this.unlockSticker('tide_golem');
            this.playDialogue('golem_calmed');
            this.persistSave();
          } else {
            this.golemState.step = 'shield';
            this.golemState.telegraph = 2.0;
            this.onToast(`Tide Golem mulai tenang (${this.golemState.hits}/3)!`);
          }
        }
      }

      const ac = z.props.altarCenter;
      if (this.golemState.sleeping && !this.arc3Flags.riverFreed && Math.hypot(x - ac.x, y - ac.y) < 390) {
        if (this.chronosState.phase === 'insight' && charId === 'aisy') {
          this.chronosState.sequenceVisible = true;
          this.audio.playSFX('puzzle_solve');
          this.onToast('Selaraskan Jam Pasir sesuai urutan: 1 → 2 → 3 → 4!');
        } else if (this.chronosState.phase === 'birds' && charId === 'fatima') {
          this.chronosState.birdsDone = true;
          this.chronosState.phase = 'vines';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#E8A85A', 36);
          this.playDialogue('chronos_birds_done');
        } else if (this.chronosState.phase === 'vines' && charId === 'mikayla') {
          this.chronosState.vinesDone = true;
          this.chronosState.phase = 'light';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#FFADAD', 36);
          this.playDialogue('chronos_vines_done');
        } else if (this.chronosState.phase === 'light' && charId === 'kana' && (Math.hypot(x - ac.x, y - (ac.y + 92)) < 210 || Math.hypot(x - ac.x, y - ac.y) < 210)) {
          this._completeChronosFinale();
        }
      }
    }
  }

  _recordBirdRescued(dialogueKey, pos) {
    this.arc3Flags.birdsRescued = [this.arc3Flags.bird1, this.arc3Flags.bird2, this.arc3Flags.bird3].filter(Boolean).length;
    this.audio.playSFX('puzzle_solve');
    this.renderer.spawnSparkles(pos.x, pos.y - 16, '#E8A85A', 24);
    this.playDialogue(dialogueKey, () => {
      if (this.arc3Flags.birdsRescued >= 3) {
        this.unlockSticker('hourglass_bird');
        this.playDialogue('birds_complete');
      }
    });
    this.persistSave();
  }

  _completeChronosFinale() {
    this.chronosState.phase = 'done';
    this.arc3Flags.riverFreed = true;
    this.stage = 8;
    this.audio.playSFX('shatter');
    this.audio.playBGM('time_river');
    this.cam.shake = 10;
    const ac = this.getCurrentZone().props.altarCenter;
    this.renderer.spawnWave(ac.x, ac.y - 30, 380, '#FFE8A3', 14);
    this.renderer.spawnSparkles(ac.x, ac.y - 30, '#72EFDD', 44);
    this.unlockSticker('chronos');
    this.unlockSticker('heart_river');
    this._maybeShowChapter('epilog_3');
    this.playDialogue('river_freed', () => {
      this.playDialogue('chronos_resolution', () => this.persistSave());
    });
  }

  _applyArc2Power(charId, x, y) {
    const z = this.getCurrentZone();

    // 1. Moonlight Shore: Kana lights Moon Beacon -> crystal bridge opens
    if (this.zoneId === 'moonlight_shore' && charId === 'kana' && !this.arc2Flags.beaconLit) {
      const b = z.props.beacon;
      if (Math.hypot(x - b.x, y - b.y) < 275) {
        this.arc2Flags.beaconLit = true;
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(b.x, b.y - 60, '#CCF8FF', 30);
        this.playDialogue('beacon_lit');
        this.persistSave();
      }
    }

    // 2. Floating Islands: Aisy reveals star-bridge
    if (this.zoneId === 'floating_islands' && charId === 'aisy') {
      if (!this.arc2Flags.islandsRevealed) {
        this.arc2Flags.islandsRevealed = true;
        this.audio.playSFX('puzzle_solve');
        this.playDialogue('islands_revealed');
        this.persistSave();
      }
    }

    // 3. Mermaid's Garden: 3 coral lotus pads + 3 Lumi-Fish
    if (this.zoneId === 'mermaids_garden') {
      let changed = false;
      let playBloomHint = false;
      let allBloomedNow = false;
      z.props.lotuses.forEach((lot, idx) => {
        if (Math.hypot(x - lot.x, y - lot.y) < 390) {
          const st = this.arc2Flags.corals[idx];
          if (charId === 'kana' && st === 'mist') {
            this.arc2Flags.corals[idx] = 'wilted';
            changed = true;
            this.renderer.spawnSparkles(lot.x, lot.y, '#FFF3B0', 20);
            if (idx === 0) playBloomHint = true;
          } else if (charId === 'mikayla' && st === 'wilted') {
            this.arc2Flags.corals[idx] = 'bloom';
            changed = true;
            this.renderer.spawnSparkles(lot.x, lot.y, '#FFD6E0', 24);
            if (this.arc2Flags.corals.every((v) => v === 'bloom')) {
              this.arc2Flags.coralDone = true;
              allBloomedNow = true;
            }
          }
        }
      });
      if (changed) {
        this.audio.playSFX('puzzle_solve');
        if (allBloomedNow) this.playDialogue('coral_done');
        else if (playBloomHint) this.playDialogue('coral_hint_bloom');
        this.persistSave();
      }

      if (charId === 'aisy' && !this.arc2Flags.fish1 && Math.hypot(x - z.props.fish1Kelp.x, y - z.props.fish1Kelp.y) < 235) {
        this.arc2Flags.fish1 = true;
        this._recordFishRescued('fish_1', z.props.fish1Kelp);
      }
      if (charId === 'fatima' && !this.arc2Flags.fish2 && Math.hypot(x - z.props.fish2Shell.x, y - z.props.fish2Shell.y) < 235) {
        this.arc2Flags.fish2 = true;
        this._recordFishRescued('fish_2', z.props.fish2Shell);
      }
      if (charId === 'mikayla' && !this.arc2Flags.fish3 && Math.hypot(x - z.props.fish3Bubble.x, y - z.props.fish3Bubble.y) < 235) {
        this.arc2Flags.fish3 = true;
        this._recordFishRescued('fish_3', z.props.fish3Bubble);
      }
    }

    // 4. Sunken Palace: Clam Gate + Tide Turtle 3-cycle calm battle
    if (this.zoneId === 'sunken_palace') {
      const cg = z.props.clamGate;
      if (!this.arc2Flags.clamAwake && charId === 'fatima' && Math.hypot(x - cg.x, y - cg.y) < 245) {
        this.arc2Flags.clamAwake = true;
        this.stage = Math.max(this.stage, 6);
        this.audio.playSFX('puzzle_solve');
        this.renderer.spawnSparkles(cg.x, cg.y, '#90E0EF', 26);
        this.playDialogue('clam_awake');
        this.persistSave();
      }
      const tp = z.props.turtle;
      if (this.arc2Flags.clamAwake && !this.turtleState.sleeping && Math.hypot(x - tp.x, y - tp.y) < 290) {
        if (this.turtleState.step === 'light' && charId === 'kana') {
          this.turtleState.step = 'bloom';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(tp.x, tp.y - 20, '#FFF3B0', 22);
          if (this.turtleState.hits === 0) this.playDialogue('turtle_light_ok');
        } else if (this.turtleState.step === 'bloom' && charId === 'mikayla') {
          this.turtleState.hits += 1;
          this.renderer.spawnSparkles(tp.x, tp.y - 20, '#FFD6E0', 26);
          if (this.turtleState.hits >= 3) {
            this.turtleState.sleeping = true;
            this.arc2Flags.turtleCalmed = true;
            this.stage = Math.max(this.stage, 7);
            this.audio.playSFX('puzzle_solve');
            this.unlockSticker('tide_turtle');
            this.playDialogue('turtle_calmed');
            this.persistSave();
          } else {
            this.turtleState.step = 'shield';
            this.turtleState.telegraph = 2.0;
            this.onToast(`Penyu Arus mulai tenang (${this.turtleState.hits}/3)!`);
          }
        }
      }
    }

    // 5. Mirror Lake: 5-sister finale for Crystal of Memories
    if (this.zoneId === 'mirror_lake' && !this.arc2Flags.crystalFreed) {
      const ac = z.props.altarCenter;
      if (Math.hypot(x - ac.x, y - ac.y) < 390) {
        if (this.mirrorState.phase === 'insight' && charId === 'aisy') {
          this.mirrorState.sequenceVisible = true;
          this.audio.playSFX('puzzle_solve');
          this.onToast('Aktifkan cermin sesuai urutan: 1 → 2 → 3 → 4!');
        } else if (this.mirrorState.phase === 'bubbles' && charId === 'fatima') {
          this.mirrorState.bubblesDone = true;
          this.mirrorState.phase = 'vines';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#72EFDD', 36);
          this.playDialogue('mirror_bubbles_done');
        } else if (this.mirrorState.phase === 'vines' && charId === 'mikayla') {
          this.mirrorState.vinesDone = true;
          this.mirrorState.phase = 'light';
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(ac.x, ac.y - 20, '#FFD6E0', 36);
          this.playDialogue('mirror_vines_done');
        } else if (this.mirrorState.phase === 'light' && charId === 'kana' && (Math.hypot(x - ac.x, y - (ac.y + 92)) < 210 || Math.hypot(x - ac.x, y - ac.y) < 210)) {
          this._completeMirrorFinale();
        }
      }
    }
  }

  _recordFishRescued(dialogueKey, pos) {
    this.arc2Flags.fishRescued = [this.arc2Flags.fish1, this.arc2Flags.fish2, this.arc2Flags.fish3].filter(Boolean).length;
    this.audio.playSFX('puzzle_solve');
    this.renderer.spawnSparkles(pos.x, pos.y - 16, '#72EFDD', 24);
    this.playDialogue(dialogueKey, () => {
      if (this.arc2Flags.fishRescued >= 3 && !this.arc2Flags.pearlKey) {
        this.arc2Flags.pearlKey = true;
        this.stage = Math.max(this.stage, 5);
        this.unlockSticker('lumi_fish');
        this.playDialogue('fish_complete');
      }
    });
    this.persistSave();
  }

  _completeMirrorFinale() {
    this.mirrorState.phase = 'done';
    this.arc2Flags.crystalFreed = true;
    this.stage = 8;
    this.audio.playSFX('shatter');
    this.audio.playBGM('crystal_lake');
    this.cam.shake = 10;
    const ac = this.getCurrentZone().props.altarCenter;
    this.renderer.spawnWave(ac.x, ac.y - 30, 380, '#CCF8FF', 14);
    this.renderer.spawnSparkles(ac.x, ac.y - 30, '#FFE066', 44);
    this.unlockSticker('crystal_memory');
    this._maybeShowChapter('epilog_2');
    this.playDialogue('mirror_freed', () => {
      this.playDialogue('mirror_resolution', () => this.persistSave());
    });
  }

  _recordSquirrelRescued(dialogueKey, pos) {
    this.flags.squirrelsRescued = [this.flags.sq1, this.flags.sq2, this.flags.sq3].filter(Boolean).length;
    this.audio.playSFX('puzzle_solve');
    this.renderer.spawnSparkles(pos.x, pos.y - 16, '#FFE066', 24);
    this.playDialogue(dialogueKey, () => {
      if (this.flags.squirrelsRescued >= 3 && !this.flags.bridgeSeed) {
        this.flags.bridgeSeed = true;
        this.unlockSticker('squirrels');
        this.playDialogue('squirrels_complete');
      }
    });
    this.persistSave();
  }

  _completeAltarFinale() {
    this.altarState.phase = 'done';
    this.flags.forestHealed = true;
    this.stage = 8;
    this.audio.playSFX('shatter');
    this.audio.playBGM('resolution');
    this.cam.shake = 10;
    const ac = this.getCurrentZone().props.altarCenter;
    this.renderer.spawnWave(ac.x, ac.y - 30, 380, '#FFF3B0', 14);
    this.renderer.spawnSparkles(ac.x, ac.y - 30, '#FFE066', 44);
    this.unlockSticker('sylvain');
    this._maybeShowChapter('epilog');
    this.playDialogue('altar_freed', () => {
      this.playDialogue('resolution_sylvain', () => {
        this.flags.sylvainGreeted = true;
        this.persistSave();
      });
    });
  }

  _computeInteractTarget() {
    const z = this.getCurrentZone();
    const l = this.party.leader;
    const d = (x, y) => Math.hypot(l.x - x, l.y - y);

    // Scenic Sketch viewpoint stone (Ogu-style watercolor drawing!)
    if (z.props?.sketchSpot && !this.sketches.includes(z.props.sketchSpot.id)) {
      const sp = z.props.sketchSpot;
      if (d(sp.x, sp.y) < 95) {
        return {
          x: sp.x, y: sp.y, label: `🎨 ${sp.label}`,
          onInteract: () => this.unlockSketch(sp.id, sp.x, sp.y)
        };
      }
    }

    if (this.arcId === 'arc-08') {
      return this._computeArc8InteractTarget(z, d);
    }
    if (this.arcId === 'arc-07') {
      return this._computeArc7InteractTarget(z, d);
    }
    if (this.arcId === 'arc-06') {
      return this._computeArc6InteractTarget(z, d);
    }
    if (this.arcId === 'arc-05') {
      return this._computeArc5InteractTarget(z, d);
    }
    if (this.arcId === 'arc-04') {
      return this._computeArc4InteractTarget(z, d);
    }
    if (this.arcId === 'arc-03') {
      return this._computeArc3InteractTarget(z, d);
    }
    if (this.arcId === 'arc-02') {
      return this._computeArc2InteractTarget(z, d);
    }

    if (this.zoneId === 'forgotten_entrance') {
      if (!this.flags.pipMet && d(z.props.pip.x, z.props.pip.y) < 120) {
        return {
          x: z.props.pip.x, y: z.props.pip.y, label: 'Bicara Pip',
          onInteract: () => {
            this.flags.pipMet = true;
            this.unlockSticker('pip');
            this.playDialogue('pip_met');
          }
        };
      }
    }

    if (this.zoneId === 'whispering_woods') {
      if (!this.flags.hasGear && d(z.props.shrine.x, z.props.shrine.y) < 115) {
        return {
          x: z.props.shrine.x, y: z.props.shrine.y, label: 'Ambil Benda Ajaib',
          onInteract: () => {
            this.flags.hasGear = true;
            this.audio.playSFX('puzzle_solve');
            this.renderer.spawnSparkles(z.props.shrine.x, z.props.shrine.y - 16, '#FFE066', 32);
            this.playDialogue('gear_found');
            this.persistSave();
          }
        };
      }
    }

    if (this.zoneId === 'fairy_meadow') {
      if (d(z.props.luma.x, z.props.luma.y) < 105) {
        return {
          x: z.props.luma.x, y: z.props.luma.y, label: 'Bicara Luma',
          onInteract: () => this.playDialogue('fairy_enter')
        };
      }
    }

    if (this.zoneId === 'old_tree_village') {
      if (!this.flags.rootGateAwake && d(z.props.rootGate.x, z.props.rootGate.y) < 130) {
        return {
          x: z.props.rootGate.x, y: z.props.rootGate.y, label: 'Akar Penjaga',
          onInteract: () => {
            this.flags.rootGateHinted = true;
            this.playDialogue('root_gate_hint');
          }
        };
      }
      if (d(z.props.oki.x, z.props.oki.y) < 120) {
        return {
          x: z.props.oki.x, y: z.props.oki.y, label: 'Kakek Oki',
          onInteract: () => {
            this.flags.okiMet = true;
            this.playDialogue(this.flags.squirrelsRescued >= 3 ? 'squirrels_complete' : 'oki_meet');
          }
        };
      }
    }

    if (this.zoneId === 'broken_bridge_altar') {
      if (this.boarState.sleeping && this.altarState.phase === 'insight' && this.altarState.sequenceVisible) {
        for (const p of z.props.pillars) {
          if (!this.altarState.litPillars.includes(p.id) && d(p.x, p.y) < 95) {
            return {
              x: p.x, y: p.y, label: `Pilar ${p.id}`,
              onInteract: () => {
                const expected = this.altarState.litPillars.length + 1;
                if (p.id === expected) {
                  this.altarState.litPillars.push(p.id);
                  this.audio.playSFX('puzzle_solve');
                  this.renderer.spawnSparkles(p.x, p.y - 40, '#FFE066', 20);
                  if (this.altarState.litPillars.length === 4) {
                    this.altarState.phase = 'winds';
                    this.altarState.windTelegraph = 2.2;
                    this.playDialogue('altar_pillars_done');
                  }
                } else {
                  this.audio.playSFX('bounce');
                  this.onToast(`Coba Pilar nomor ${expected} dulu, ya!`);
                }
              }
            };
          }
        }
      }

      if (this.flags.forestHealed && d(z.props.campfire.x, z.props.campfire.y) < 115) {
        return {
          x: z.props.campfire.x, y: z.props.campfire.y, label: 'Istirahat Kemah',
          onInteract: () => {
            this.stage = 9;
            this.flags.arcCompleted = true;
            this.completeArc('arc-01');
            this.playDialogue('campfire_cliffhanger', () => {
              this.mode = 'CLIFFHANGER';
              this.onShowCliffhanger();
              this.emitHUD();
            });
          }
        };
      }
    }

    return null;
  }

  _computeArc8InteractTarget(z, d) {
    if (this.zoneId === 'first_light_chamber') {
      if (!this.arc8Flags.shadowHealed && this.finaleState.phase === 'insight' && this.finaleState.sequenceVisible) {
        for (const s of z.props.memorySeals) {
          if (!this.finaleState.litSeals.includes(s.id) && d(s.x, s.y) < 95) {
            return {
              x: s.x, y: s.y, label: `Segel ${s.id}`,
              onInteract: () => {
                const expected = this.finaleState.litSeals.length + 1;
                if (s.id === expected) {
                  this.finaleState.litSeals.push(s.id);
                  this.audio.playSFX('puzzle_solve');
                  this.renderer.spawnSparkles(s.x, s.y - 30, '#FFD166', 24);
                  if (this.finaleState.litSeals.length === 4) {
                    this.finaleState.phase = 'whisper';
                    this.playDialogue('finale_seals_done');
                  }
                } else {
                  this.audio.playSFX('bounce');
                  this.onToast(`Aktifkan Segel Ingatan nomor ${expected} dulu, ya!`);
                }
              }
            };
          }
        }
      }
      if (this.arc8Flags.shadowHealed && d(z.props.returnDoor.x, z.props.returnDoor.y) < 120) {
        return {
          x: z.props.returnDoor.x, y: z.props.returnDoor.y, label: 'Pintu Pulang',
          onInteract: () => {
            this.stage = 9;
            this.arc8Flags.arcCompleted = true;
            this.sagaCompleted = true;
            this.completeArc('arc-08');
            this.playDialogue('epilog_return_home', () => {
              this.mode = 'CLIFFHANGER';
              this.onShowCliffhanger();
              this.emitHUD();
            });
          }
        };
      }
    }
    return null;
  }

  _computeArc7InteractTarget(z, d) {
    if (this.zoneId === 'celestial_gate') {
      if (this.sentinelState.sleeping && !this.arc7Flags.truthRevealed && this.gateState.phase === 'insight' && this.gateState.sequenceVisible) {
        for (const p of z.props.starPillars) {
          if (!this.gateState.litPillars.includes(p.id) && d(p.x, p.y) < 95) {
            return {
              x: p.x, y: p.y, label: `Segel ${p.id} ${p.label}`,
              onInteract: () => {
                const expected = this.gateState.litPillars.length + 1;
                if (p.id === expected) {
                  this.gateState.litPillars.push(p.id);
                  this.audio.playSFX('puzzle_solve');
                  this.renderer.spawnSparkles(p.x, p.y - 40, '#FFE066', 22);
                  if (this.gateState.litPillars.length === 5) {
                    this.gateState.phase = 'waves';
                    this.gateState.windTelegraph = 2.2;
                    this.playDialogue('star_pillars_done');
                  }
                } else {
                  this.audio.playSFX('bounce');
                  this.onToast(`Coba Segel Langit nomor ${expected} dulu, ya!`);
                }
              }
            };
          }
        }
      }
      if (this.arc7Flags.truthRevealed && d(z.props.campfire.x, z.props.campfire.y) < 115) {
        return {
          x: z.props.campfire.x, y: z.props.campfire.y, label: 'Kemah Awan',
          onInteract: () => {
            this.stage = 9;
            this.arc7Flags.arcCompleted = true;
            this.completeArc('arc-07');
            this.playDialogue('celestial_cliffhanger', () => {
              this.mode = 'CLIFFHANGER';
              this.onShowCliffhanger();
              this.emitHUD();
            });
          }
        };
      }
    }
    return null;
  }

  _computeArc6InteractTarget(z, d) {
    if (this.zoneId === 'shadow_castle' && this.arc6Flags.escapedCastle && d(z.props.campfire.x, z.props.campfire.y) < 115) {
      return {
        x: z.props.campfire.x, y: z.props.campfire.y, label: 'Kemah Pelarian',
        onInteract: () => {
          this.stage = 9;
          this.arc6Flags.arcCompleted = true;
          this.completeArc('arc-06');
          this.playDialogue('shadow_cliffhanger', () => {
            this.mode = 'CLIFFHANGER';
            this.onShowCliffhanger();
            this.emitHUD();
          });
        }
      };
    }
    return null;
  }

  _computeArc5InteractTarget(z, d) {
    if (this.zoneId === 'royal_tree_palace') {
      if (this.griffinState.sleeping && !this.arc5Flags.peaceRestored && this.councilState.phase === 'insight' && this.councilState.sequenceVisible) {
        for (const p of z.props.unityPillars) {
          if (!this.councilState.litPillars.includes(p.id) && d(p.x, p.y) < 95) {
            return {
              x: p.x, y: p.y, label: `Pilar ${p.id} ${p.label}`,
              onInteract: () => {
                const expected = this.councilState.litPillars.length + 1;
                if (p.id === expected) {
                  this.councilState.litPillars.push(p.id);
                  this.audio.playSFX('puzzle_solve');
                  this.renderer.spawnSparkles(p.x, p.y - 40, '#F4D35E', 22);
                  if (this.councilState.litPillars.length === 5) {
                    this.councilState.phase = 'waves';
                    this.councilState.windTelegraph = 2.2;
                    this.playDialogue('unity_pillars_done');
                  }
                } else {
                  this.audio.playSFX('bounce');
                  this.onToast(`Coba Pilar Persatuan nomor ${expected} dulu, ya!`);
                }
              }
            };
          }
        }
      }
      if (this.arc5Flags.peaceRestored && d(z.props.campfire.x, z.props.campfire.y) < 115) {
        return {
          x: z.props.campfire.x, y: z.props.campfire.y, label: 'Kemah Istana',
          onInteract: () => {
            this.stage = 9;
            this.arc5Flags.arcCompleted = true;
            this.completeArc('arc-05');
            this.playDialogue('kingdom_cliffhanger', () => {
              this.mode = 'CLIFFHANGER';
              this.onShowCliffhanger();
              this.emitHUD();
            });
          }
        };
      }
    }
    return null;
  }

  _computeArc4InteractTarget(z, d) {
    if (this.zoneId === 'hall_of_echoes') {
      if (this.echoGolemState.sleeping && !this.arc4Flags.muralRevealed && this.muralState.phase === 'insight' && this.muralState.sequenceVisible) {
        for (const p of z.props.crystals) {
          if (!this.muralState.litCrystals.includes(p.id) && d(p.x, p.y) < 95) {
            return {
              x: p.x, y: p.y, label: `Kristal ${p.id}`,
              onInteract: () => {
                const expected = this.muralState.litCrystals.length + 1;
                if (p.id === expected) {
                  this.muralState.litCrystals.push(p.id);
                  this.audio.playSFX('puzzle_solve');
                  this.renderer.spawnSparkles(p.x, p.y - 40, '#C8A2FF', 20);
                  if (this.muralState.litCrystals.length === 5) {
                    this.muralState.phase = 'waves';
                    this.muralState.windTelegraph = 2.2;
                    this.playDialogue('crystals_done');
                  }
                } else {
                  this.audio.playSFX('bounce');
                  this.onToast(`Coba Kristal Gema nomor ${expected} dulu, ya!`);
                }
              }
            };
          }
        }
      }
      if (this.arc4Flags.muralRevealed && d(z.props.campfire.x, z.props.campfire.y) < 115) {
        return {
          x: z.props.campfire.x, y: z.props.campfire.y, label: 'Kemah Gua',
          onInteract: () => {
            this.stage = 9;
            this.arc4Flags.arcCompleted = true;
            this.completeArc('arc-04');
            this.playDialogue('cave_cliffhanger', () => {
              this.mode = 'CLIFFHANGER';
              this.onShowCliffhanger();
              this.emitHUD();
            });
          }
        };
      }
    }
    return null;
  }

  _computeArc3InteractTarget(z, d) {
    if (this.zoneId === 'singing_river' && !this.arc3Flags.clockRead && d(z.props.clockStone.x, z.props.clockStone.y) < 120) {
      return {
        x: z.props.clockStone.x, y: z.props.clockStone.y, label: 'Batu Jam Kuno',
        onInteract: () => {
          this.arc3Flags.clockRead = true;
          this.stage = Math.max(this.stage, 2);
          this.playDialogue('clock_stone_read');
          this.persistSave();
        }
      };
    }
    if (this.zoneId === 'lost_village') {
      if (this.golemState.sleeping && !this.arc3Flags.riverFreed && this.chronosState.phase === 'insight' && this.chronosState.sequenceVisible) {
        for (const p of z.props.hourglasses) {
          if (!this.chronosState.litHourglasses.includes(p.id) && d(p.x, p.y) < 95) {
            return {
              x: p.x, y: p.y, label: `Jam ${p.id}`,
              onInteract: () => {
                const expected = this.chronosState.litHourglasses.length + 1;
                if (p.id === expected) {
                  this.chronosState.litHourglasses.push(p.id);
                  this.audio.playSFX('puzzle_solve');
                  this.renderer.spawnSparkles(p.x, p.y - 40, '#FFE066', 20);
                  if (this.chronosState.litHourglasses.length === 4) {
                    this.chronosState.phase = 'waves';
                    this.chronosState.windTelegraph = 2.2;
                    this.playDialogue('hourglasses_done');
                  }
                } else {
                  this.audio.playSFX('bounce');
                  this.onToast(`Coba Jam Pasir nomor ${expected} dulu, ya!`);
                }
              }
            };
          }
        }
      }
      if (this.arc3Flags.riverFreed && d(z.props.campfire.x, z.props.campfire.y) < 115) {
        return {
          x: z.props.campfire.x, y: z.props.campfire.y, label: 'Kemah Senja',
          onInteract: () => {
            this.stage = 9;
            this.arc3Flags.arcCompleted = true;
            this.completeArc('arc-03');
            this.playDialogue('time_cliffhanger', () => {
              this.mode = 'CLIFFHANGER';
              this.onShowCliffhanger();
              this.emitHUD();
            });
          }
        };
      }
    }
    return null;
  }

  _computeArc2InteractTarget(z, d) {
    if (this.zoneId === 'moonlight_shore') {
      if (d(z.props.marina.x, z.props.marina.y) < 120) {
        return {
          x: z.props.marina.x, y: z.props.marina.y, label: 'Bicara Marina',
          onInteract: () => {
            this.arc2Flags.marinaMet = true;
            this.unlockSticker('marina');
            this.playDialogue('marina_meet');
          }
        };
      }
    }
    if (this.zoneId === 'mermaids_garden' && d(z.props.coralina.x, z.props.coralina.y) < 125) {
      return {
        x: z.props.coralina.x, y: z.props.coralina.y, label: 'Ratu Coralina',
        onInteract: () => this.playDialogue(this.arc2Flags.fishRescued >= 3 ? 'fish_complete' : 'garden_enter')
      };
    }
    if (this.zoneId === 'sunken_palace' && !this.arc2Flags.clamAwake && d(z.props.clamGate.x, z.props.clamGate.y) < 130) {
      return {
        x: z.props.clamGate.x, y: z.props.clamGate.y, label: 'Kerang Penjaga',
        onInteract: () => {
          this.arc2Flags.clamHinted = true;
          this.playDialogue('clam_hint');
        }
      };
    }
    if (this.zoneId === 'mirror_lake') {
      if (!this.arc2Flags.crystalFreed && this.mirrorState.phase === 'insight' && this.mirrorState.sequenceVisible) {
        for (const p of z.props.mirrors) {
          if (!this.mirrorState.litMirrors.includes(p.id) && d(p.x, p.y) < 95) {
            return {
              x: p.x, y: p.y, label: `Cermin ${p.id}`,
              onInteract: () => {
                const expected = this.mirrorState.litMirrors.length + 1;
                if (p.id === expected) {
                  this.mirrorState.litMirrors.push(p.id);
                  this.audio.playSFX('puzzle_solve');
                  this.renderer.spawnSparkles(p.x, p.y - 40, '#CCF8FF', 20);
                  if (this.mirrorState.litMirrors.length === 4) {
                    this.mirrorState.phase = 'waves';
                    this.mirrorState.windTelegraph = 2.2;
                    this.playDialogue('mirrors_done');
                  }
                } else {
                  this.audio.playSFX('bounce');
                  this.onToast(`Coba Cermin nomor ${expected} dulu, ya!`);
                }
              }
            };
          }
        }
      }
      if (this.arc2Flags.crystalFreed && d(z.props.campfire.x, z.props.campfire.y) < 115) {
        return {
          x: z.props.campfire.x, y: z.props.campfire.y, label: 'Kemah Bulan',
          onInteract: () => {
            this.stage = 9;
            this.arc2Flags.arcCompleted = true;
            this.completeArc('arc-02');
            this.playDialogue('mirror_cliffhanger', () => {
              this.mode = 'CLIFFHANGER';
              this.onShowCliffhanger();
              this.emitHUD();
            });
          }
        };
      }
    }
    return null;
  }

  _computeSmartHint() {
    if (this.arcId === 'arc-08') {
      if (this.zoneId === 'fading_woods') return this.arc8Flags.fadingDone ? { char: 'aisy', icon: '➡️' } : { char: 'kana', icon: '✨' };
      if (this.zoneId === 'ancient_gathering') {
        if (!this.arc8Flags.ally1) return { char: 'mikayla', icon: '🌸' };
        if (!this.arc8Flags.ally2) return { char: 'aisy', icon: '🧭' };
        if (!this.arc8Flags.ally3) return { char: 'fatima', icon: '🔔' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'the_last_gate') {
        if (!this.arc8Flags.gateBridgeDone) {
          const idx = this.arc8Flags.gatePads.findIndex((s) => s !== 'bloom');
          return this.party.leader.x < 500 ? { char: 'salma', icon: '🛡️' } : (this.arc8Flags.gatePads[idx] === 'mist' ? { char: 'kana', icon: '✨' } : { char: 'mikayla', icon: '🌸' });
        }
        if (!this.arc8Flags.gateDecoded) return { char: 'aisy', icon: '🧭' };
        if (!this.arc8Flags.gateUnlocked) return { char: 'kana', icon: '✨' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'heart_of_forest') {
        if (!this.tempestState.sleeping) {
          if (this.tempestState.step === 'shield') return { char: 'salma', icon: '🛡️' };
          if (this.tempestState.step === 'nature') return { char: 'fatima', icon: '🔔' };
          return { char: 'kana', icon: '✨' };
        }
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'first_light_chamber') {
        if (!this.arc8Flags.shadowHealed) {
          if (this.finaleState.phase === 'waves') return { char: 'salma', icon: '🛡️' };
          if (this.finaleState.phase === 'insight') return { char: 'aisy', icon: '🧭' };
          if (this.finaleState.phase === 'whisper') return { char: 'fatima', icon: '🔔' };
          if (this.finaleState.phase === 'bloom') return { char: 'mikayla', icon: '🌸' };
          return { char: 'kana', icon: '✨' };
        }
        return { char: 'kana', icon: '🚪' };
      }
    }
    if (this.arcId === 'arc-07') {
      if (this.zoneId === 'sky_islands') {
        if (!this.arc7Flags.cloudsDone) return this.party.leader.x < 500 ? { char: 'salma', icon: '🛡️' } : { char: 'fatima', icon: '🔔' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'temple_first_light') return this.arc7Flags.templeDone ? { char: 'aisy', icon: '➡️' } : { char: 'kana', icon: '✨' };
      if (this.zoneId === 'garden_of_stars') {
        if (!this.arc7Flags.starMapRevealed) return { char: 'aisy', icon: '🧭' };
        const idx = this.arc7Flags.stars.findIndex((s) => s !== 'bloom');
        if (idx >= 0) return this.arc7Flags.stars[idx] === 'mist' ? { char: 'kana', icon: '✨' } : { char: 'mikayla', icon: '🌸' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'hall_of_creation') {
        if (!this.arc7Flags.crystal1) return { char: 'aisy', icon: '🧭' };
        if (!this.arc7Flags.crystal2) return { char: 'fatima', icon: '🔔' };
        if (!this.arc7Flags.crystal3) return { char: 'kana', icon: '✨' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'celestial_gate') {
        if (!this.sentinelState.sleeping) {
          if (this.sentinelState.step === 'shield') return { char: 'salma', icon: '🛡️' };
          if (this.sentinelState.step === 'light') return { char: 'kana', icon: '✨' };
          return { char: 'mikayla', icon: '🌸' };
        }
        if (!this.arc7Flags.truthRevealed) {
          if (this.gateState.phase === 'insight') return { char: 'aisy', icon: '🧭' };
          if (this.gateState.phase === 'waves') return { char: 'salma', icon: '🛡️' };
          if (this.gateState.phase === 'whisper') return { char: 'fatima', icon: '🔔' };
          if (this.gateState.phase === 'bloom') return { char: 'mikayla', icon: '🌸' };
          return { char: 'kana', icon: '✨' };
        }
        return { char: 'kana', icon: '🔥' };
      }
    }
    if (this.arcId === 'arc-06') {
      if (this.zoneId === 'blackwood_forest') return this.arc6Flags.blackwoodDone ? { char: 'aisy', icon: '➡️' } : { char: 'kana', icon: '✨' };
      if (this.zoneId === 'valley_lost_souls') {
        const idx = this.arc6Flags.wisps.findIndex((s) => s !== 'shining');
        if (idx >= 0) return this.arc6Flags.wisps[idx] === 'scared' ? { char: 'mikayla', icon: '🌸' } : { char: 'fatima', icon: '🔔' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'silent_swamp') {
        const idx = this.arc6Flags.swamp.findIndex((s) => s !== 'bloom');
        if (idx >= 0) return this.party.leader.x < 500 ? { char: 'salma', icon: '🛡️' } : (this.arc6Flags.swamp[idx] === 'mist' ? { char: 'kana', icon: '✨' } : { char: 'mikayla', icon: '🌸' });
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'forgotten_graveyard') {
        if (!this.arc6Flags.lantern1) return { char: 'aisy', icon: '🧭' };
        if (!this.arc6Flags.lantern2) return { char: 'kana', icon: '✨' };
        if (!this.arc6Flags.lantern3) return { char: 'mikayla', icon: '🌸' };
        if (!this.arc6Flags.ravenOpened) return { char: 'fatima', icon: '🔔' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'shadow_castle') {
        if (!this.knightState.sleeping) {
          if (this.knightState.step === 'shield') return { char: 'salma', icon: '🛡️' };
          if (this.knightState.step === 'light') return { char: 'kana', icon: '✨' };
          return { char: 'mikayla', icon: '🌸' };
        }
        if (!this.kingState.finished) {
          if (this.kingState.step === 'shield') return { char: 'salma', icon: '🛡️' };
          if (this.kingState.step === 'light') return { char: 'kana', icon: '✨' };
          return this.kingState.hits === 0 ? { char: 'aisy', icon: '🧭' } : this.kingState.hits === 1 ? { char: 'fatima', icon: '🔔' } : { char: 'mikayla', icon: '🌸' };
        }
        return { char: 'kana', icon: '🔥' };
      }
    }
    if (this.arcId === 'arc-05') {
      if (this.zoneId === 'dragon_valley') {
        if (this.arc5Flags.nests.some((s) => s === 'mist')) return this.party.leader.x > 500 ? { char: 'kana', icon: '✨' } : { char: 'salma', icon: '🛡️' };
        if (this.arc5Flags.nests.some((s) => s === 'clear')) return { char: 'fatima', icon: '🔔' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'unicorn_forest') {
        if (!this.arc5Flags.unicornTrail) return { char: 'aisy', icon: '🧭' };
        if (!this.arc5Flags.unicornMet) return { char: 'fatima', icon: '🔔' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'phoenix_mountain') {
        if (!this.arc5Flags.lanternsDone) return this.party.leader.x > 520 ? { char: 'kana', icon: '✨' } : { char: 'salma', icon: '🛡️' };
        if (!this.arc5Flags.phoenixDone) return { char: 'fatima', icon: '🔔' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'fairy_kingdom') {
        if (!this.arc5Flags.rainbowDone) return { char: 'mikayla', icon: '🌸' };
        if (!this.arc5Flags.friend1) return { char: 'mikayla', icon: '🌸' };
        if (!this.arc5Flags.friend2) return { char: 'fatima', icon: '🔔' };
        if (!this.arc5Flags.friend3) return { char: 'aisy', icon: '🧭' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'royal_tree_palace') {
        if (!this.griffinState.sleeping) {
          if (this.griffinState.step === 'shield') return { char: 'salma', icon: '🛡️' };
          if (this.griffinState.step === 'light') return { char: 'kana', icon: '✨' };
          return { char: 'mikayla', icon: '🌸' };
        }
        if (!this.arc5Flags.peaceRestored) {
          if (this.councilState.phase === 'insight') return { char: 'aisy', icon: '🧭' };
          if (this.councilState.phase === 'waves') return { char: 'salma', icon: '🛡️' };
          if (this.councilState.phase === 'whisper') return { char: 'fatima', icon: '🔔' };
          if (this.councilState.phase === 'bloom') return { char: 'mikayla', icon: '🌸' };
          return { char: 'kana', icon: '✨' };
        }
        return { char: 'kana', icon: '🔥' };
      }
    }
    if (this.arcId === 'arc-04') {
      if (this.zoneId === 'crystal_entrance') return { char: 'aisy', icon: '🧭' };
      if (this.zoneId === 'glowworm_cavern') {
        const idx = this.arc4Flags.nests.findIndex((s) => s !== 'lit');
        if (idx >= 0) return this.arc4Flags.nests[idx] === 'mist' ? { char: 'kana', icon: '✨' } : { char: 'fatima', icon: '🔔' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'underground_lake') return this.arc4Flags.mossDone ? { char: 'aisy', icon: '➡️' } : { char: 'mikayla', icon: '🌸' };
      if (this.zoneId === 'dwarven_city') {
        if (!this.arc4Flags.sprite1) return { char: 'aisy', icon: '🧭' };
        if (!this.arc4Flags.sprite2) return { char: 'fatima', icon: '🔔' };
        if (!this.arc4Flags.sprite3) return { char: 'mikayla', icon: '🌸' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'hall_of_echoes') {
        if (!this.echoGolemState.sleeping) {
          if (this.echoGolemState.step === 'shield') return { char: 'salma', icon: '🛡️' };
          if (this.echoGolemState.step === 'light') return { char: 'kana', icon: '✨' };
          return { char: 'mikayla', icon: '🌸' };
        }
        if (!this.arc4Flags.muralRevealed) {
          if (this.muralState.phase === 'insight') return { char: 'aisy', icon: '🧭' };
          if (this.muralState.phase === 'waves') return { char: 'salma', icon: '🛡️' };
          if (this.muralState.phase === 'glow') return { char: 'fatima', icon: '🔔' };
          if (this.muralState.phase === 'moss') return { char: 'mikayla', icon: '🌸' };
          return { char: 'kana', icon: '✨' };
        }
        return { char: 'kana', icon: '🔥' };
      }
    }
    if (this.arcId === 'arc-03') {
      if (this.zoneId === 'singing_river') return this.arc3Flags.clockRead ? { char: 'kana', icon: '✨' } : { char: 'aisy', icon: '🧭' };
      if (this.zoneId === 'crocodile_marsh') {
        const nextIdx = this.arc3Flags.crocs.findIndex((s) => s !== 'bridge');
        if (nextIdx >= 0) return this.arc3Flags.crocs[nextIdx] === 'restless' ? { char: 'mikayla', icon: '🌸' } : { char: 'fatima', icon: '🔔' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'waterfall_secrets') {
        if (!this.arc3Flags.waterfallVines) return this.party.leader.x > 640 ? { char: 'mikayla', icon: '🌸' } : { char: 'salma', icon: '🛡️' };
        if (!this.arc3Flags.waterfallOpen) return { char: 'kana', icon: '✨' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'timebend_canyon') {
        if (!this.arc3Flags.canyonRevealed) return { char: 'aisy', icon: '🧭' };
        if (!this.arc3Flags.bird1) return { char: 'kana', icon: '✨' };
        if (!this.arc3Flags.bird2) return { char: 'fatima', icon: '🔔' };
        if (!this.arc3Flags.bird3) return { char: 'mikayla', icon: '🌸' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'lost_village') {
        if (!this.golemState.sleeping) {
          if (this.golemState.step === 'shield') return { char: 'salma', icon: '🛡️' };
          if (this.golemState.step === 'light') return { char: 'kana', icon: '✨' };
          return { char: 'mikayla', icon: '🌸' };
        }
        if (!this.arc3Flags.riverFreed) {
          if (this.chronosState.phase === 'insight') return { char: 'aisy', icon: '🧭' };
          if (this.chronosState.phase === 'waves') return { char: 'salma', icon: '🛡️' };
          if (this.chronosState.phase === 'birds') return { char: 'fatima', icon: '🔔' };
          if (this.chronosState.phase === 'vines') return { char: 'mikayla', icon: '🌸' };
          return { char: 'kana', icon: '✨' };
        }
        return { char: 'kana', icon: '🔥' };
      }
    }
    if (this.arcId === 'arc-02') {
      if (this.zoneId === 'moonlight_shore') return { char: 'kana', icon: '✨' };
      if (this.zoneId === 'floating_islands') return { char: 'aisy', icon: '🧭' };
      if (this.zoneId === 'mermaids_garden') {
        const nextIdx = this.arc2Flags.corals.findIndex((s) => s !== 'bloom');
        if (nextIdx >= 0) return this.arc2Flags.corals[nextIdx] === 'mist' ? { char: 'kana', icon: '✨' } : { char: 'mikayla', icon: '🌸' };
        if (!this.arc2Flags.fish1) return { char: 'aisy', icon: '🧭' };
        if (!this.arc2Flags.fish2) return { char: 'fatima', icon: '🔔' };
        if (!this.arc2Flags.fish3) return { char: 'mikayla', icon: '🌸' };
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'sunken_palace') {
        if (!this.arc2Flags.clamAwake) return this.party.leader.x > 500 ? { char: 'fatima', icon: '🔔' } : { char: 'salma', icon: '🛡️' };
        if (!this.turtleState.sleeping) {
          if (this.turtleState.step === 'shield') return { char: 'salma', icon: '🛡️' };
          if (this.turtleState.step === 'light') return { char: 'kana', icon: '✨' };
          return { char: 'mikayla', icon: '🌸' };
        }
        return { char: 'aisy', icon: '➡️' };
      }
      if (this.zoneId === 'mirror_lake') {
        if (!this.arc2Flags.crystalFreed) {
          if (this.mirrorState.phase === 'insight') return { char: 'aisy', icon: '🧭' };
          if (this.mirrorState.phase === 'waves') return { char: 'salma', icon: '🛡️' };
          if (this.mirrorState.phase === 'bubbles') return { char: 'fatima', icon: '🔔' };
          if (this.mirrorState.phase === 'vines') return { char: 'mikayla', icon: '🌸' };
          return { char: 'kana', icon: '✨' };
        }
        return { char: 'kana', icon: '🔥' };
      }
    }
    if (this.zoneId === 'forgotten_entrance') return { char: 'kana', icon: '✨' };
    if (this.zoneId === 'whispering_woods') return { char: 'aisy', icon: '🧭' };
    if (this.zoneId === 'fairy_meadow') {
      const nextIdx = this.flags.lotuses.findIndex((s) => s !== 'bloom');
      if (nextIdx >= 0) return this.flags.lotuses[nextIdx] === 'mist' ? { char: 'kana', icon: '✨' } : { char: 'mikayla', icon: '🌸' };
      return { char: 'mikayla', icon: '➡️' };
    }
    if (this.zoneId === 'old_tree_village') {
      if (!this.flags.rootGateAwake) return this.party.leader.x > 490 ? { char: 'fatima', icon: '🔔' } : { char: 'salma', icon: '🛡️' };
      if (!this.flags.sq1) return { char: 'aisy', icon: '🧭' };
      if (!this.flags.sq2) return { char: 'fatima', icon: '🔔' };
      if (!this.flags.sq3) return { char: 'mikayla', icon: '🌸' };
      return { char: 'aisy', icon: '➡️' };
    }
    if (this.zoneId === 'broken_bridge_altar') {
      if (!this.flags.bridgeBuilt) return { char: 'mikayla', icon: '🌸' };
      if (!this.boarState.sleeping) {
        if (this.boarState.step === 'shield') return { char: 'salma', icon: '🛡️' };
        if (this.boarState.step === 'light') return { char: 'kana', icon: '✨' };
        return { char: 'mikayla', icon: '🌸' };
      }
      if (!this.flags.forestHealed) {
        if (this.altarState.phase === 'insight') return { char: 'aisy', icon: '🧭' };
        if (this.altarState.phase === 'winds') return { char: 'salma', icon: '🛡️' };
        if (this.altarState.phase === 'fireflies') return { char: 'fatima', icon: '🔔' };
        if (this.altarState.phase === 'vines') return { char: 'mikayla', icon: '🌸' };
        return { char: 'kana', icon: '✨' };
      }
      return { char: 'kana', icon: '🔥' };
    }
    return { char: 'aisy', icon: '✨' };
  }

  _resolveSteppingRiverCollision(x, y, radius, river, pads, unlockedList, prevX) {
    const westEdge = river.x - radius;
    const eastEdge = river.x + river.w + radius;
    if (x <= westEdge || x >= eastEdge) return { x, y };

    const padY = pads[0].y;
    const bandHalfH = (pads[0].r || 58) + 14;
    const yMin = padY - bandHalfH;
    const yMax = padY + bandHalfH;

    let maxWestX = westEdge;
    for (let i = 0; i < pads.length; i++) {
      if (unlockedList[i]) {
        maxWestX = i === pads.length - 1 ? eastEdge : Math.max(maxWestX, pads[i].x + pads[i].r - 4);
      } else {
        break;
      }
    }

    let minEastX = eastEdge;
    for (let i = pads.length - 1; i >= 0; i--) {
      if (unlockedList[i]) {
        minEastX = i === 0 ? westEdge : Math.min(minEastX, pads[i].x - pads[i].r + 4);
      } else {
        break;
      }
    }

    const wasInRiver = prevX > westEdge + 2 && prevX < eastEdge - 2;
    if (wasInRiver) {
      y = Math.max(yMin, Math.min(yMax, y));
      if (maxWestX < minEastX) {
        if (prevX <= maxWestX + 8) x = Math.min(x, maxWestX);
        else if (prevX >= minEastX - 8) x = Math.max(x, minEastX);
        else x = Math.abs(x - maxWestX) <= Math.abs(x - minEastX) ? maxWestX : minEastX;
      }
      return { x, y };
    }

    if (y >= yMin && y <= yMax) {
      if (maxWestX >= minEastX) return { x, y };
      if (prevX <= westEdge + 2) x = Math.min(x, maxWestX);
      else x = Math.max(x, minEastX);
      return { x, y };
    }

    x = prevX <= river.x + river.w / 2 ? westEdge : eastEdge;
    return { x, y };
  }

  _resolveBridgeRiverCollision(x, y, radius, river, unlocked, y1, y2, prevX) {
    const westEdge = river.x - radius;
    const eastEdge = river.x + river.w + radius;
    if (x <= westEdge || x >= eastEdge) return { x, y };

    const yMin = y1 - 8;
    const yMax = y2 + 8;
    if (unlocked) {
      if (prevX > westEdge + 2 && prevX < eastEdge - 2) {
        y = Math.max(yMin, Math.min(yMax, y));
        return { x, y };
      }
      if (y >= yMin && y <= yMax) return { x, y };
    }

    x = prevX <= river.x + river.w / 2 ? westEdge : eastEdge;
    return { x, y };
  }

  _resolveCollision(tx, ty, radius) {
    const z = this.getCurrentZone();
    const prevX = this.party.leader.x;
    let x = Math.max(radius + 14, Math.min(z.width - radius - 14, tx));
    let y = Math.max(radius + 14, Math.min(z.height - radius - 14, ty));
    const boxes = [...(z.walls || [])];

    if (this.zoneId === 'the_last_gate' && z.river) {
      ({ x, y } = this._resolveSteppingRiverCollision(
        x, y, radius, z.river, z.props.gatePads, this.arc8Flags.gatePads.map((s) => s === 'bloom'), prevX
      ));
    }
    if (this.zoneId === 'sky_islands' && z.river) {
      ({ x, y } = this._resolveSteppingRiverCollision(
        x, y, radius, z.river, z.props.cloudPads, this.arc7Flags.clouds.map((s) => s === 'solid'), prevX
      ));
    }
    if (this.zoneId === 'garden_of_stars' && z.river) {
      ({ x, y } = this._resolveSteppingRiverCollision(
        x, y, radius, z.river, z.props.starPads, this.arc7Flags.stars.map((s) => s === 'bloom'), prevX
      ));
    }
    if (this.zoneId === 'celestial_gate' && !this.sentinelState.sleeping) {
      const tb = z.props.thornBarrier;
      boxes.push({ x: tb.x - tb.w / 2, y: tb.y - tb.h / 2, w: tb.w, h: tb.h });
    }
    if (this.zoneId === 'silent_swamp' && z.river) {
      ({ x, y } = this._resolveSteppingRiverCollision(
        x, y, radius, z.river, z.props.swampPads, this.arc6Flags.swamp.map((s) => s === 'bloom'), prevX
      ));
    }
    if (this.zoneId === 'shadow_castle' && !this.knightState.sleeping) {
      const tb = z.props.thornBarrier;
      boxes.push({ x: tb.x - tb.w / 2, y: tb.y - tb.h / 2, w: tb.w, h: tb.h });
    }
    if (this.zoneId === 'fairy_kingdom' && z.river) {
      ({ x, y } = this._resolveSteppingRiverCollision(
        x, y, radius, z.river, z.props.rainbowPads, this.arc5Flags.rainbow.map((s) => s === 'bloom'), prevX
      ));
    }
    if (this.zoneId === 'royal_tree_palace' && !this.griffinState.sleeping) {
      const tb = z.props.thornBarrier;
      boxes.push({ x: tb.x - tb.w / 2, y: tb.y - tb.h / 2, w: tb.w, h: tb.h });
    }
    if (this.zoneId === 'old_tree_village' && !this.flags.rootGateAwake) {
      const rg = z.props.rootGate;
      boxes.push({ x: rg.x - rg.w / 2, y: rg.y - rg.h / 2, w: rg.w, h: rg.h });
    }
    if (this.zoneId === 'crystal_entrance' && !this.arc4Flags.illusionRevealed) {
      const iw = z.props.illusionWall;
      boxes.push({ x: iw.x - iw.w / 2, y: iw.y - iw.h / 2, w: iw.w, h: iw.h });
    }
    if (this.zoneId === 'underground_lake' && z.river) {
      ({ x, y } = this._resolveSteppingRiverCollision(
        x, y, radius, z.river, z.props.mossPads, this.arc4Flags.moss.map((s) => s === 'bloom'), prevX
      ));
    }
    if (this.zoneId === 'hall_of_echoes' && !this.echoGolemState.sleeping) {
      const tb = z.props.thornBarrier;
      boxes.push({ x: tb.x - tb.w / 2, y: tb.y - tb.h / 2, w: tb.w, h: tb.h });
    }
    if (this.zoneId === 'singing_river' && z.river) {
      const lb = z.props.leafBoat;
      ({ x, y } = this._resolveBridgeRiverCollision(
        x, y, radius, z.river, this.arc3Flags.boatUnfrozen, lb.y1, lb.y2, prevX
      ));
    }
    if (this.zoneId === 'crocodile_marsh' && z.river) {
      ({ x, y } = this._resolveSteppingRiverCollision(
        x, y, radius, z.river, z.props.crocs, this.arc3Flags.crocs.map((s) => s === 'bridge'), prevX
      ));
    }
    if (this.zoneId === 'lost_village' && !this.golemState.sleeping) {
      const tb = z.props.thornBarrier;
      boxes.push({ x: tb.x - tb.w / 2, y: tb.y - tb.h / 2, w: tb.w, h: tb.h });
    }
    if (this.zoneId === 'sunken_palace' && !this.arc2Flags.clamAwake) {
      const cg = z.props.clamGate;
      boxes.push({ x: cg.x - cg.w / 2, y: cg.y - cg.h / 2, w: cg.w, h: cg.h });
    }
    if (this.zoneId === 'moonlight_shore' && z.river) {
      const br = z.props.bridgeRect;
      ({ x, y } = this._resolveBridgeRiverCollision(
        x, y, radius, z.river, this.arc2Flags.beaconLit, br.y, br.y + br.h, prevX
      ));
    }
    if (this.zoneId === 'mermaids_garden' && z.river) {
      ({ x, y } = this._resolveSteppingRiverCollision(
        x, y, radius, z.river, z.props.lotuses, this.arc2Flags.corals.map((s) => s === 'bloom'), prevX
      ));
    }
    if (this.zoneId === 'broken_bridge_altar') {
      if (!this.flags.bridgeBuilt) {
        boxes.push({ x: 0, y: z.chasm.y, w: z.width, h: z.chasm.h });
      } else {
        const bx = z.props.bridgeSpot.x;
        boxes.push({ x: 0, y: z.chasm.y, w: bx - 84, h: z.chasm.h });
        boxes.push({ x: bx + 84, y: z.chasm.y, w: z.width - (bx + 84), h: z.chasm.h });
      }
      if (!this.boarState.sleeping) {
        const tb = z.props.thornBarrier;
        boxes.push({ x: tb.x - tb.w / 2, y: tb.y - tb.h / 2, w: tb.w, h: tb.h });
      }
    }

    if (this.zoneId === 'fairy_meadow') {
      ({ x, y } = this._resolveSteppingRiverCollision(
        x, y, radius, z.river, z.props.lotuses, this.flags.lotuses.map((s) => s === 'bloom'), prevX
      ));
    }

    for (const b of boxes) {
      const nearestX = Math.max(b.x, Math.min(x, b.x + b.w));
      const nearestY = Math.max(b.y, Math.min(y, b.y + b.h));
      const dx = x - nearestX;
      const dy = y - nearestY;
      const dist = Math.hypot(dx, dy);
      if (dist < radius && dist > 0.0001) {
        x += (dx / dist) * (radius - dist);
        y += (dy / dist) * (radius - dist);
      } else if (dist === 0) {
        y = b.y - radius;
      }
    }
    return { x, y };
  }

  _getMoveVector() {
    let mx = this.joyVec.x;
    let my = this.joyVec.y;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) mx -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) mx += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) my -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) my += 1;

    if (Math.hypot(mx, my) > 0.08) { this.tapTarget = null; return { x: mx, y: my }; }
    if (this.tapTarget) {
      const dx = this.tapTarget.x - this.party.leader.x;
      const dy = this.tapTarget.y - this.party.leader.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 14) { this.tapTarget = null; return { x: 0, y: 0 }; }
      return { x: dx / dist, y: dy / dist };
    }
    return { x: 0, y: 0 };
  }

  update(dt) {
    this.elapsedTime += dt;
    this.renderer.updateFX(dt, this.elapsedTime);
    this.dialogue.update(dt);

    if (this.transition) {
      if (this.transition.phase === 'out') {
        this.transition.alpha += dt * 3.2;
        if (this.transition.alpha >= 1) {
          this.transition.alpha = 1;
          this.transition.callback?.();
          this.transition.phase = 'in';
        }
      } else {
        this.transition.alpha -= dt * 2.8;
        if (this.transition.alpha <= 0) {
          this.transition.alpha = 0;
          this.transition = null;
        }
      }
      this.fadeAlpha = this.transition ? this.transition.alpha : 0;
    }

    if (this.mode === 'TITLE' || this.mode === 'PROLOGUE') {
      this.party.members.forEach((m) => { m.animTime += dt * 2.2; });
      const z = this.getCurrentZone();
      this.cam.x = z.props.pip.x + Math.sin(this.elapsedTime * 0.25) * 45;
      this.cam.y = z.props.pip.y + 130 + Math.cos(this.elapsedTime * 0.2) * 18;
      return;
    }

    if (this.mode === 'PHOTO') {
      this.party.members.forEach((m) => { m.animTime += dt * 1.4; });
      return;
    }

    if ((this.mode === 'PLAYING' || this.mode === 'CAMP') && this.bedtimeMinutes > 0 && !this.bedtimeTriggered) {
      this.bedtimeRemaining -= dt;
      if (this.bedtimeRemaining <= 0) {
        this.bedtimeRemaining = 0;
        this.bedtimeTriggered = true;
        this.persistMetaOnly();
        if (this.mode === 'PLAYING') this.persistSave();
        this.mode = 'BEDTIME';
        this.audio.playSFX('heal');
        this.onBedtimeReached();
        this.emitHUD();
        return;
      }
    }

    if (this.mode === 'CAMP') {
      const mv = this._getMoveVector();
      const { moved, spawnDust } = this.party.update(dt, mv.x, mv.y, (x, y, r) => {
        let nx = Math.max(150 + r, Math.min(CAMP_ZONE.width - 150 - r, x));
        let ny = Math.max(175 + r, Math.min(CAMP_ZONE.height - 130 - r, y));
        const cf = CAMP_ZONE.props.campfire;
        const dx = nx - cf.x;
        const dy = ny - cf.y;
        const d = Math.hypot(dx, dy);
        if (d < 56 && d > 0.01) {
          nx = cf.x + (dx / d) * 56;
          ny = cf.y + (dy / d) * 56;
        }
        return { x: nx, y: ny };
      });
      if (moved) {
        this.audio.playSFX('footstep');
        if (spawnDust) this.renderer.spawnDust(this.party.leader.x, this.party.leader.y);
      }
      // Gentle wandering for visiting animal friends
      this.campVisitors.forEach((v) => {
        const dx = v.targetX - v.x;
        const dy = v.targetY - v.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 6) {
          v.wait -= dt;
          if (v.wait <= 0) {
            v.targetX = Math.max(210, Math.min(1070, v.homeX + (Math.random() - 0.5) * 150));
            v.targetY = Math.max(210, Math.min(685, v.homeY + (Math.random() - 0.5) * 110));
            v.wait = 2.0 + Math.random() * 2.5;
          }
        } else {
          const spd = 28 * dt;
          v.x += (dx / dist) * Math.min(spd, dist);
          v.y += (dy / dist) * Math.min(spd, dist);
        }
      });
      const halfW = (this.renderer.width / 2) / this.renderer.scale;
      const halfH = (this.renderer.height / 2) / this.renderer.scale;
      const targetX = Math.max(halfW, Math.min(Math.max(halfW, CAMP_ZONE.width - halfW), this.party.leader.x));
      const targetY = Math.max(halfH, Math.min(Math.max(halfH, CAMP_ZONE.height - halfH), this.party.leader.y - 12));
      this.cam.x += (targetX - this.cam.x) * Math.min(1, dt * 6);
      this.cam.y += (targetY - this.cam.y) * Math.min(1, dt * 6);
      this.interactTarget = null;
      this.hudThrottle += dt;
      if (this.hudThrottle >= 0.15) { this.hudThrottle = 0; this.emitHUD(); }
      return;
    }

    if (this.mode !== 'PLAYING') return;

    if (this.portalCooldown > 0) this.portalCooldown = Math.max(0, this.portalCooldown - dt);

    const canMove = !this.dialogue.isActive();
    const mv = canMove ? this._getMoveVector() : { x: 0, y: 0 };
    const { moved, healed, spawnDust } = this.party.update(dt, mv.x, mv.y, (x, y, r) => this._resolveCollision(x, y, r));

    if (moved) {
      this.audio.playSFX('footstep');
      if (spawnDust) this.renderer.spawnDust(this.party.leader.x, this.party.leader.y);
      this.idleTimer = 0;
      this.pipHelper.active = false;
    } else if (canMove) {
      this.idleTimer += dt;
      if (this.idleTimer >= 15 && !this.pipHelper.active) {
        this.pipHelper.active = true;
        this.pipHelper.x = this.party.leader.x + 56;
        this.pipHelper.y = this.party.leader.y - 10;
        this.audio.playSFX('button');
      }
    }

    if (healed) {
      this.audio.playSFX('heal');
      this.renderer.spawnSparkles(this.party.leader.x, this.party.leader.y - 20, '#FFADAD', 14);
    }

    if (canMove) this._updateZoneTriggers(dt);

    const z = this.getCurrentZone();
    const halfW = (this.renderer.width / 2) / this.renderer.scale;
    const halfH = (this.renderer.height / 2) / this.renderer.scale;
    const targetX = Math.max(halfW, Math.min(Math.max(halfW, z.width - halfW), this.party.leader.x));
    const targetY = Math.max(halfH, Math.min(Math.max(halfH, z.height - halfH), this.party.leader.y - 18));
    this.cam.x += (targetX - this.cam.x) * Math.min(1, dt * 6.5);
    this.cam.y += (targetY - this.cam.y) * Math.min(1, dt * 6.5);

    if (this.cam.shake > 0) {
      this.cam.shake = Math.max(0, this.cam.shake - dt * 24);
      this.cam.shakeX = (Math.random() - 0.5) * this.cam.shake * 2;
      this.cam.shakeY = (Math.random() - 0.5) * this.cam.shake * 2;
    } else {
      this.cam.shakeX = 0; this.cam.shakeY = 0;
    }

    this.interactTarget = canMove ? this._computeInteractTarget() : null;
    const hint = this._computeSmartHint();
    this.currentHintChar = hint.char;
    this.pipHelper.icon = hint.icon;
    if (this.pipHelper.active) {
      this.pipHelper.x += (this.party.leader.x + 54 - this.pipHelper.x) * Math.min(1, dt * 4);
      this.pipHelper.y += (this.party.leader.y - 8 - this.pipHelper.y) * Math.min(1, dt * 4);
    }

    this.hudThrottle += dt;
    if (this.hudThrottle >= 0.12) { this.hudThrottle = 0; this.emitHUD(); }
  }

  _updateZoneTriggers(dt) {
    if (this.arcId === 'arc-08') {
      this._updateArc8Triggers(dt);
      return;
    }
    if (this.arcId === 'arc-07') {
      this._updateArc7Triggers(dt);
      return;
    }
    if (this.arcId === 'arc-06') {
      this._updateArc6Triggers(dt);
      return;
    }
    if (this.arcId === 'arc-05') {
      this._updateArc5Triggers(dt);
      return;
    }
    if (this.arcId === 'arc-04') {
      this._updateArc4Triggers(dt);
      return;
    }
    if (this.arcId === 'arc-03') {
      this._updateArc3Triggers(dt);
      return;
    }
    if (this.arcId === 'arc-02') {
      this._updateArc2Triggers(dt);
      return;
    }
    const z = this.getCurrentZone();
    const l = this.party.leader;

    if (this.zoneId === 'whispering_woods' && this.portalCooldown <= 0) {
      if (Math.hypot(l.x - z.props.loopTop.x, l.y - z.props.loopTop.y) < z.props.loopTop.r ||
          Math.hypot(l.x - z.props.loopBottom.x, l.y - z.props.loopBottom.y) < z.props.loopBottom.r) {
        this.portalCooldown = 1.0;
        this.audio.playSFX('wind');
        this.party.resetFormation(580, 480, 'right', { width: z.width, height: z.height });
        if (!this.flags.mazeLoopWarned) {
          this.flags.mazeLoopWarned = true;
          this.playDialogue('maze_loop');
        }
      }
      if (Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
        this.enterZone('fairy_meadow', 245, 450, 'right');
      }
    }

    if (this.zoneId === 'fairy_meadow' && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('old_tree_village', 245, 510, 'right');
    }

    if (this.zoneId === 'old_tree_village') {
      this.windClock += dt;
      this.windActive = !this.flags.rootGateAwake && (this.windClock % 3.6) < 2.2;
      const wz = z.props.windZone;
      if (this.windActive && l.x > wz.x && l.x < wz.x + wz.w && l.y > wz.y && l.y < wz.y + wz.h) {
        if (!this.party.isShielded() && !this.party.isBouncing() && this.party.triggerBounce(-1, 0)) {
          this.audio.playSFX('bounce');
          this.cam.shake = 5;
        }
      }
      if (this.flags.squirrelsRescued >= 3 && this.portalCooldown <= 0 &&
          Math.hypot(l.x - z.props.eastGate.x, l.y - z.props.eastGate.y) < z.props.eastGate.r) {
        this.enterZone('broken_bridge_altar', 700, 1460, 'up');
      }
    }

    if (this.zoneId === 'broken_bridge_altar') {
      const bp = z.props.boar;
      if (this.flags.bridgeBuilt && !this.flags.boarIntroShown && l.y < 1140) {
        this.flags.boarIntroShown = true;
        this.playDialogue('boar_intro');
      }
      if (this.flags.boarIntroShown && !this.boarState.sleeping && this.boarState.step === 'shield') {
        this.boarState.telegraph -= dt;
        if (this.boarState.telegraph <= 0) {
          this.boarState.telegraph = 2.4;
          if (Math.hypot(l.x - bp.x, l.y - bp.y) < 260) {
            if (this.party.isShielded()) {
              this.boarState.step = 'light';
              this.audio.playSFX('puzzle_solve');
              this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 20);
              if (this.boarState.hits === 0) this.playDialogue('boar_shield_ok');
            } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - bp.x, l.y - bp.y)) {
              this.audio.playSFX('bounce');
              this.cam.shake = 6;
            }
          }
        }
      }

      const ac = z.props.altarCenter;
      if (this.boarState.sleeping && !this.flags.altarIntroShown && l.y < 640) {
        this.flags.altarIntroShown = true;
        this.playDialogue('altar_intro');
      }
      if (this.altarState.phase === 'winds') {
        this.altarState.windTelegraph -= dt;
        if (this.altarState.windTelegraph <= 0) {
          this.altarState.windTelegraph = 2.5;
          if (this.party.isShielded()) {
            this.altarState.windHits += 1;
            this.audio.playSFX('puzzle_solve');
            this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 22);
            if (this.altarState.windHits >= 2) {
              this.altarState.phase = 'fireflies';
              this.playDialogue('altar_winds_done');
            } else {
              this.onToast('Gelombang 1 tertangkis! Tahan 1 kali lagi!');
            }
          } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - ac.x, l.y - ac.y)) {
            this.audio.playSFX('bounce');
            this.cam.shake = 6;
          }
        }
      }
    }
  }

  _updateArc8Triggers(dt) {
    const z = this.getCurrentZone();
    const l = this.party.leader;

    if (this.zoneId === 'fading_woods' && this.arc8Flags.fadingDone && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('ancient_gathering', 245, 470, 'right');
    }
    if (this.zoneId === 'ancient_gathering' && this.arc8Flags.alliesUnited >= 3 && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('the_last_gate', 245, 460, 'right');
    }
    if (this.zoneId === 'the_last_gate') {
      this.windClock += dt;
      this.windActive = !this.arc8Flags.gateBridgeDone && (this.windClock % 3.6) < 2.2;
      const wz = z.props.windZone;
      if (this.windActive && l.x > wz.x && l.x < wz.x + wz.w && l.y > wz.y && l.y < wz.y + wz.h) {
        if (!this.party.isShielded() && !this.party.isBouncing() && this.party.triggerBounce(-1, 0)) {
          this.audio.playSFX('bounce'); this.cam.shake = 5;
        }
      }
      if (this.arc8Flags.gateUnlocked && this.portalCooldown <= 0 &&
          Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
        this.enterZone('heart_of_forest', 245, 480, 'right');
      }
    }
    if (this.zoneId === 'heart_of_forest') {
      const tp = z.props.shadowTempest;
      if (!this.tempestState.sleeping && this.tempestState.step === 'shield') {
        this.tempestState.telegraph -= dt;
        if (this.tempestState.telegraph <= 0) {
          this.tempestState.telegraph = 2.4;
          if (Math.hypot(l.x - tp.x, l.y - tp.y) < 300) {
            if (this.party.isShielded()) {
              this.tempestState.step = 'nature';
              this.audio.playSFX('puzzle_solve');
              this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 22);
              if (this.tempestState.hits === 0) this.playDialogue('tempest_shield_ok');
            } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - tp.x, l.y - tp.y)) {
              this.audio.playSFX('bounce'); this.cam.shake = 6;
            }
          }
        }
      }
      if (this.arc8Flags.tempestCalmed && this.portalCooldown <= 0 &&
          Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
        this.enterZone('first_light_chamber', 700, 1120, 'up');
      }
    }
    if (this.zoneId === 'first_light_chamber' && !this.arc8Flags.shadowHealed && this.finaleState.phase === 'waves' && l.y < 720) {
      const ac = z.props.altarCenter;
      this.finaleState.windTelegraph -= dt;
      if (this.finaleState.windTelegraph <= 0) {
        this.finaleState.windTelegraph = 2.4;
        if (this.party.isShielded()) {
          this.finaleState.windHits += 1;
          this.audio.playSFX('puzzle_solve');
          this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 24);
          if (this.finaleState.windHits >= 2) {
            this.finaleState.phase = 'insight';
            this.playDialogue('finale_waves_done');
          } else {
            this.onToast('Gelombang bayangan 1 tertangkis! Tahan 1 kali lagi!');
          }
        } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - ac.x, l.y - ac.y)) {
          this.audio.playSFX('bounce'); this.cam.shake = 6;
        }
      }
    }
  }

  _updateArc7Triggers(dt) {
    const z = this.getCurrentZone();
    const l = this.party.leader;

    if (this.zoneId === 'sky_islands') {
      this.windClock += dt;
      this.windActive = !this.arc7Flags.cloudsDone && (this.windClock % 3.6) < 2.2;
      const wz = z.props.windZone;
      if (this.windActive && l.x > wz.x && l.x < wz.x + wz.w && l.y > wz.y && l.y < wz.y + wz.h) {
        if (!this.party.isShielded() && !this.party.isBouncing() && this.party.triggerBounce(-1, 0)) {
          this.audio.playSFX('bounce'); this.cam.shake = 5;
        }
      }
      if (this.portalCooldown <= 0 && Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
        this.enterZone('temple_first_light', 245, 460, 'right');
      }
    }
    if (this.zoneId === 'temple_first_light' && this.arc7Flags.templeDone && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('garden_of_stars', 245, 460, 'right');
    }
    if (this.zoneId === 'garden_of_stars' && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('hall_of_creation', 245, 470, 'right');
    }
    if (this.zoneId === 'hall_of_creation' && this.arc7Flags.crystalsLit >= 3 && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('celestial_gate', 700, 1370, 'up');
    }
    if (this.zoneId === 'celestial_gate') {
      const sp = z.props.sentinel;
      if (!this.sentinelState.sleeping && this.sentinelState.step === 'shield') {
        this.sentinelState.telegraph -= dt;
        if (this.sentinelState.telegraph <= 0) {
          this.sentinelState.telegraph = 2.4;
          if (Math.hypot(l.x - sp.x, l.y - sp.y) < 260) {
            if (this.party.isShielded()) {
              this.sentinelState.step = 'light';
              this.audio.playSFX('puzzle_solve');
              this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 20);
              if (this.sentinelState.hits === 0) this.playDialogue('sentinel_shield_ok');
            } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - sp.x, l.y - sp.y)) {
              this.audio.playSFX('bounce'); this.cam.shake = 6;
            }
          }
        }
      }
      const ac = z.props.altarCenter;
      if (this.sentinelState.sleeping && !this.arc7Flags.trialIntroShown && l.y < 680) {
        this.arc7Flags.trialIntroShown = true;
        this.playDialogue('gate_trial_intro');
      }
      if (this.gateState.phase === 'waves') {
        this.gateState.windTelegraph -= dt;
        if (this.gateState.windTelegraph <= 0) {
          this.gateState.windTelegraph = 2.5;
          if (this.party.isShielded()) {
            this.gateState.windHits += 1;
            this.audio.playSFX('puzzle_solve');
            this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 22);
            if (this.gateState.windHits >= 2) {
              this.gateState.phase = 'whisper';
              this.playDialogue('gate_waves_done');
            } else {
              this.onToast('Gelombang uji 1 tertangkis! Tahan 1 kali lagi!');
            }
          } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - ac.x, l.y - ac.y)) {
            this.audio.playSFX('bounce'); this.cam.shake = 6;
          }
        }
      }
    }
  }

  _updateArc6Triggers(dt) {
    const z = this.getCurrentZone();
    const l = this.party.leader;

    if (this.zoneId === 'blackwood_forest' && this.arc6Flags.blackwoodDone && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('valley_lost_souls', 245, 460, 'right');
    }
    if (this.zoneId === 'valley_lost_souls' && this.arc6Flags.valleyDone && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('silent_swamp', 245, 460, 'right');
    }
    if (this.zoneId === 'silent_swamp') {
      this.windClock += dt;
      this.windActive = !this.arc6Flags.swampDone && (this.windClock % 3.6) < 2.2;
      const wz = z.props.windZone;
      if (this.windActive && l.x > wz.x && l.x < wz.x + wz.w && l.y > wz.y && l.y < wz.y + wz.h) {
        if (!this.party.isShielded() && !this.party.isBouncing() && this.party.triggerBounce(-1, 0)) {
          this.audio.playSFX('bounce'); this.cam.shake = 5;
        }
      }
      if (this.portalCooldown <= 0 && Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
        this.enterZone('forgotten_graveyard', 245, 470, 'right');
      }
    }
    if (this.zoneId === 'forgotten_graveyard' && this.arc6Flags.ravenOpened && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('shadow_castle', 700, 1370, 'up');
    }
    if (this.zoneId === 'shadow_castle') {
      const kp = z.props.shadowKnight;
      if (!this.knightState.sleeping && this.knightState.step === 'shield') {
        this.knightState.telegraph -= dt;
        if (this.knightState.telegraph <= 0) {
          this.knightState.telegraph = 2.4;
          if (Math.hypot(l.x - kp.x, l.y - kp.y) < 260) {
            if (this.party.isShielded()) {
              this.knightState.step = 'light';
              this.audio.playSFX('puzzle_solve');
              this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 20);
              if (this.knightState.hits === 0) this.playDialogue('knight_shield_ok');
            } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - kp.x, l.y - kp.y)) {
              this.audio.playSFX('bounce'); this.cam.shake = 6;
            }
          }
        }
      }
      const ac = z.props.altarCenter;
      if (this.knightState.sleeping && !this.arc6Flags.kingIntroShown && l.y < 680) {
        this.arc6Flags.kingIntroShown = true;
        this.playDialogue('king_intro');
      }
      if (this.arc6Flags.kingIntroShown && !this.kingState.finished && this.kingState.step === 'shield') {
        this.kingState.telegraph -= dt;
        if (this.kingState.telegraph <= 0) {
          this.kingState.telegraph = 2.5;
          if (this.party.isShielded()) {
            this.kingState.step = 'light';
            this.audio.playSFX('puzzle_solve');
            this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 24);
            this.onToast('Gelombang Shadow King tertangkis! Balas dengan Cahaya Kana!');
          } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - ac.x, l.y - ac.y)) {
            this.audio.playSFX('bounce'); this.cam.shake = 6;
          }
        }
      }
    }
  }

  _updateArc5Triggers(dt) {
    const z = this.getCurrentZone();
    const l = this.party.leader;

    if (this.zoneId === 'dragon_valley') {
      this.windClock += dt;
      this.windActive = !this.arc5Flags.dragonDone && (this.windClock % 3.6) < 2.2;
      const wz = z.props.windZone;
      if (this.windActive && l.x > wz.x && l.x < wz.x + wz.w && l.y > wz.y && l.y < wz.y + wz.h) {
        if (!this.party.isShielded() && !this.party.isBouncing() && this.party.triggerBounce(-1, 0)) {
          this.audio.playSFX('bounce'); this.cam.shake = 5;
        }
      }
      if (this.arc5Flags.dragonDone && this.portalCooldown <= 0 &&
          Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
        this.enterZone('unicorn_forest', 245, 460, 'right');
      }
    }
    if (this.zoneId === 'unicorn_forest' && this.arc5Flags.unicornMet && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('phoenix_mountain', 245, 460, 'right');
    }
    if (this.zoneId === 'phoenix_mountain') {
      this.windClock += dt;
      this.windActive = !this.arc5Flags.phoenixDone && (this.windClock % 3.6) < 2.2;
      const wz = z.props.windZone;
      if (this.windActive && l.x > wz.x && l.x < wz.x + wz.w && l.y > wz.y && l.y < wz.y + wz.h) {
        if (!this.party.isShielded() && !this.party.isBouncing() && this.party.triggerBounce(-1, 0)) {
          this.audio.playSFX('bounce'); this.cam.shake = 5;
        }
      }
      if (this.arc5Flags.phoenixDone && this.portalCooldown <= 0 &&
          Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
        this.enterZone('fairy_kingdom', 245, 470, 'right');
      }
    }
    if (this.zoneId === 'fairy_kingdom' && this.arc5Flags.friendsReconciled >= 3 && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('royal_tree_palace', 700, 1370, 'up');
    }
    if (this.zoneId === 'royal_tree_palace') {
      const gp = z.props.griffin;
      if (!this.griffinState.sleeping && this.griffinState.step === 'shield') {
        this.griffinState.telegraph -= dt;
        if (this.griffinState.telegraph <= 0) {
          this.griffinState.telegraph = 2.4;
          if (Math.hypot(l.x - gp.x, l.y - gp.y) < 260) {
            if (this.party.isShielded()) {
              this.griffinState.step = 'light';
              this.audio.playSFX('puzzle_solve');
              this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 20);
              if (this.griffinState.hits === 0) this.playDialogue('griffin_shield_ok');
            } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - gp.x, l.y - gp.y)) {
              this.audio.playSFX('bounce'); this.cam.shake = 6;
            }
          }
        }
      }
      const ac = z.props.altarCenter;
      if (this.griffinState.sleeping && !this.arc5Flags.councilIntroShown && l.y < 680) {
        this.arc5Flags.councilIntroShown = true;
        this.playDialogue('council_intro');
      }
      if (this.councilState.phase === 'waves') {
        this.councilState.windTelegraph -= dt;
        if (this.councilState.windTelegraph <= 0) {
          this.councilState.windTelegraph = 2.5;
          if (this.party.isShielded()) {
            this.councilState.windHits += 1;
            this.audio.playSFX('puzzle_solve');
            this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 22);
            if (this.councilState.windHits >= 2) {
              this.councilState.phase = 'whisper';
              this.playDialogue('council_waves_done');
            } else {
              this.onToast('Gelombang 1 tertangkis! Tahan 1 kali lagi!');
            }
          } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - ac.x, l.y - ac.y)) {
            this.audio.playSFX('bounce'); this.cam.shake = 6;
          }
        }
      }
    }
  }

  _updateArc4Triggers(dt) {
    const z = this.getCurrentZone();
    const l = this.party.leader;

    if (this.zoneId === 'crystal_entrance' && this.arc4Flags.illusionRevealed && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('glowworm_cavern', 245, 460, 'right');
    }
    if (this.zoneId === 'glowworm_cavern' && this.arc4Flags.glowwormDone && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('underground_lake', 245, 460, 'right');
    }
    if (this.zoneId === 'underground_lake') {
      this.windClock += dt;
      this.windActive = !this.arc4Flags.mossDone && (this.windClock % 3.6) < 2.2;
      const wz = z.props.windZone;
      if (this.windActive && l.x > wz.x && l.x < wz.x + wz.w && l.y > wz.y && l.y < wz.y + wz.h) {
        if (!this.party.isShielded() && !this.party.isBouncing() && this.party.triggerBounce(-1, 0)) {
          this.audio.playSFX('bounce'); this.cam.shake = 5;
        }
      }
      if (this.portalCooldown <= 0 && Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
        this.enterZone('dwarven_city', 245, 490, 'right');
      }
    }
    if (this.zoneId === 'dwarven_city' && this.arc4Flags.spritesRescued >= 3 && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('hall_of_echoes', 700, 1370, 'up');
    }
    if (this.zoneId === 'hall_of_echoes') {
      const ep = z.props.echoGolem;
      if (!this.echoGolemState.sleeping && this.echoGolemState.step === 'shield') {
        this.echoGolemState.telegraph -= dt;
        if (this.echoGolemState.telegraph <= 0) {
          this.echoGolemState.telegraph = 2.4;
          if (Math.hypot(l.x - ep.x, l.y - ep.y) < 260) {
            if (this.party.isShielded()) {
              this.echoGolemState.step = 'light';
              this.audio.playSFX('puzzle_solve');
              this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 20);
              if (this.echoGolemState.hits === 0) this.playDialogue('echo_shield_ok');
            } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - ep.x, l.y - ep.y)) {
              this.audio.playSFX('bounce'); this.cam.shake = 6;
            }
          }
        }
      }
      const ac = z.props.altarCenter;
      if (this.echoGolemState.sleeping && !this.arc4Flags.muralIntroShown && l.y < 680) {
        this.arc4Flags.muralIntroShown = true;
        this.playDialogue('mural_intro');
      }
      if (this.muralState.phase === 'waves') {
        this.muralState.windTelegraph -= dt;
        if (this.muralState.windTelegraph <= 0) {
          this.muralState.windTelegraph = 2.5;
          if (this.party.isShielded()) {
            this.muralState.windHits += 1;
            this.audio.playSFX('puzzle_solve');
            this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 22);
            if (this.muralState.windHits >= 2) {
              this.muralState.phase = 'glow';
              this.playDialogue('mural_waves_done');
            } else {
              this.onToast('Getaran 1 tertangkis! Tahan 1 kali lagi!');
            }
          } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - ac.x, l.y - ac.y)) {
            this.audio.playSFX('bounce'); this.cam.shake = 6;
          }
        }
      }
    }
  }

  _updateArc3Triggers(dt) {
    const z = this.getCurrentZone();
    const l = this.party.leader;

    if (this.zoneId === 'singing_river' && this.portalCooldown <= 0 && this.arc3Flags.boatUnfrozen &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('crocodile_marsh', 245, 460, 'right');
    }
    if (this.zoneId === 'crocodile_marsh' && this.portalCooldown <= 0 && this.arc3Flags.crocsDone &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('waterfall_secrets', 245, 540, 'right');
    }
    if (this.zoneId === 'waterfall_secrets') {
      this.windClock += dt;
      this.windActive = !this.arc3Flags.waterfallOpen && (this.windClock % 3.6) < 2.2;
      const wz = z.props.windZone;
      if (this.windActive && l.x > wz.x && l.x < wz.x + wz.w && l.y > wz.y && l.y < wz.y + wz.h) {
        if (!this.party.isShielded() && !this.party.isBouncing() && this.party.triggerBounce(-1, 0)) {
          this.audio.playSFX('bounce'); this.cam.shake = 5;
        }
      }
      if (this.arc3Flags.waterfallOpen && this.portalCooldown <= 0 &&
          Math.hypot(l.x - z.props.secretDoor.x, l.y - z.props.secretDoor.y) < z.props.secretDoor.r) {
        this.enterZone('timebend_canyon', 245, 480, 'right');
      }
    }
    if (this.zoneId === 'timebend_canyon' && this.arc3Flags.birdsRescued >= 3 && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('lost_village', 700, 1310, 'up');
    }
    if (this.zoneId === 'lost_village') {
      const gp = z.props.golem;
      if (!this.golemState.sleeping && this.golemState.step === 'shield') {
        this.golemState.telegraph -= dt;
        if (this.golemState.telegraph <= 0) {
          this.golemState.telegraph = 2.4;
          if (Math.hypot(l.x - gp.x, l.y - gp.y) < 260) {
            if (this.party.isShielded()) {
              this.golemState.step = 'light';
              this.audio.playSFX('puzzle_solve');
              this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 20);
              if (this.golemState.hits === 0) this.playDialogue('golem_shield_ok');
            } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - gp.x, l.y - gp.y)) {
              this.audio.playSFX('bounce'); this.cam.shake = 6;
            }
          }
        }
      }
      const ac = z.props.altarCenter;
      if (this.golemState.sleeping && !this.arc3Flags.chronosIntroShown && l.y < 640) {
        this.arc3Flags.chronosIntroShown = true;
        this.playDialogue('chronos_intro');
      }
      if (this.chronosState.phase === 'waves') {
        this.chronosState.windTelegraph -= dt;
        if (this.chronosState.windTelegraph <= 0) {
          this.chronosState.windTelegraph = 2.5;
          if (this.party.isShielded()) {
            this.chronosState.windHits += 1;
            this.audio.playSFX('puzzle_solve');
            this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 22);
            if (this.chronosState.windHits >= 2) {
              this.chronosState.phase = 'birds';
              this.playDialogue('chronos_waves_done');
            } else {
              this.onToast('Gelombang waktu 1 tertangkis! Tahan 1 kali lagi!');
            }
          } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - ac.x, l.y - ac.y)) {
            this.audio.playSFX('bounce'); this.cam.shake = 6;
          }
        }
      }
    }
  }

  _updateArc2Triggers(dt) {
    const z = this.getCurrentZone();
    const l = this.party.leader;

    if (this.zoneId === 'moonlight_shore' && this.portalCooldown <= 0 && this.arc2Flags.beaconLit &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('floating_islands', 245, 480, 'right');
    }
    if (this.zoneId === 'floating_islands' && this.portalCooldown <= 0) {
      if (Math.hypot(l.x - z.props.loopTop.x, l.y - z.props.loopTop.y) < z.props.loopTop.r ||
          Math.hypot(l.x - z.props.loopBottom.x, l.y - z.props.loopBottom.y) < z.props.loopBottom.r) {
        this.portalCooldown = 1.0;
        this.audio.playSFX('wind');
        this.party.resetFormation(580, 480, 'right', { width: z.width, height: z.height });
        if (!this.arc2Flags.islandsLoopWarned) {
          this.arc2Flags.islandsLoopWarned = true;
          this.playDialogue('islands_loop');
        }
      }
      if (Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
        this.enterZone('mermaids_garden', 245, 480, 'right');
      }
    }
    if (this.zoneId === 'mermaids_garden' && this.arc2Flags.fishRescued >= 3 && this.portalCooldown <= 0 &&
        Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
      this.enterZone('sunken_palace', 245, 510, 'right');
    }
    if (this.zoneId === 'sunken_palace') {
      this.windClock += dt;
      this.windActive = !this.arc2Flags.clamAwake && (this.windClock % 3.6) < 2.2;
      const wz = z.props.windZone;
      if (this.windActive && l.x > wz.x && l.x < wz.x + wz.w && l.y > wz.y && l.y < wz.y + wz.h) {
        if (!this.party.isShielded() && !this.party.isBouncing() && this.party.triggerBounce(-1, 0)) {
          this.audio.playSFX('bounce'); this.cam.shake = 5;
        }
      }
      if (this.arc2Flags.clamAwake && !this.arc2Flags.turtleIntroShown && l.x > 800) {
        this.arc2Flags.turtleIntroShown = true;
        this.playDialogue('turtle_intro');
      }
      const tp = z.props.turtle;
      if (this.arc2Flags.turtleIntroShown && !this.turtleState.sleeping && this.turtleState.step === 'shield') {
        this.turtleState.telegraph -= dt;
        if (this.turtleState.telegraph <= 0) {
          this.turtleState.telegraph = 2.4;
          if (Math.hypot(l.x - tp.x, l.y - tp.y) < 260) {
            if (this.party.isShielded()) {
              this.turtleState.step = 'light';
              this.audio.playSFX('puzzle_solve');
              this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 20);
              if (this.turtleState.hits === 0) this.playDialogue('turtle_shield_ok');
            } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - tp.x, l.y - tp.y)) {
              this.audio.playSFX('bounce'); this.cam.shake = 6;
            }
          }
        }
      }
      if (this.arc2Flags.turtleCalmed && this.portalCooldown <= 0 &&
          Math.hypot(l.x - z.props.portalExit.x, l.y - z.props.portalExit.y) < z.props.portalExit.r) {
        this.enterZone('mirror_lake', 700, 890, 'up');
      }
    }
    if (this.zoneId === 'mirror_lake') {
      const ac = z.props.altarCenter;
      if (!this.arc2Flags.mirrorIntroShown && l.y < 760) {
        this.arc2Flags.mirrorIntroShown = true;
        this.playDialogue('mirror_intro');
      }
      if (this.mirrorState.phase === 'waves') {
        this.mirrorState.windTelegraph -= dt;
        if (this.mirrorState.windTelegraph <= 0) {
          this.mirrorState.windTelegraph = 2.5;
          if (this.party.isShielded()) {
            this.mirrorState.windHits += 1;
            this.audio.playSFX('puzzle_solve');
            this.renderer.spawnSparkles(l.x, l.y - 20, '#5BC0EB', 22);
            if (this.mirrorState.windHits >= 2) {
              this.mirrorState.phase = 'bubbles';
              this.playDialogue('mirror_waves_done');
            } else {
              this.onToast('Gelombang 1 tertangkis! Tahan 1 kali lagi!');
            }
          } else if (!this.party.isBouncing() && this.party.triggerBounce(l.x - ac.x, l.y - ac.y)) {
            this.audio.playSFX('bounce'); this.cam.shake = 6;
          }
        }
      }
    }
  }

  emitHUD() {
    let bossInfo = null;
    if (this.zoneId === 'broken_bridge_altar' && this.mode === 'PLAYING') {
      if (this.flags.boarIntroShown && !this.boarState.sleeping) {
        bossInfo = { label: 'Bramble Boar', total: 3, done: this.boarState.hits };
      } else if (this.boarState.sleeping && !this.flags.forestHealed) {
        const phaseMap = { insight: 0, winds: 1, fireflies: 2, vines: 3, light: 3, done: 4 };
        bossInfo = { label: 'Altar Sylvain', total: 4, done: phaseMap[this.altarState.phase] || 0 };
      }
    } else if (this.zoneId === 'sunken_palace' && this.mode === 'PLAYING' && this.arc2Flags.turtleIntroShown && !this.turtleState.sleeping) {
      bossInfo = { label: 'Penyu Arus', total: 3, done: this.turtleState.hits };
    } else if (this.zoneId === 'mirror_lake' && this.mode === 'PLAYING' && !this.arc2Flags.crystalFreed) {
      const mMap = { insight: 0, waves: 1, bubbles: 2, vines: 3, light: 3, done: 4 };
      bossInfo = { label: 'Crystal of Memories', total: 4, done: mMap[this.mirrorState.phase] || 0 };
    } else if (this.zoneId === 'lost_village' && this.mode === 'PLAYING') {
      if (!this.golemState.sleeping) {
        bossInfo = { label: 'Tide Golem', total: 3, done: this.golemState.hits };
      } else if (!this.arc3Flags.riverFreed) {
        const cMap = { insight: 0, waves: 1, birds: 2, vines: 3, light: 3, done: 4 };
        bossInfo = { label: 'Heart of the River', total: 4, done: cMap[this.chronosState.phase] || 0 };
      }
    } else if (this.zoneId === 'hall_of_echoes' && this.mode === 'PLAYING') {
      if (!this.echoGolemState.sleeping) {
        bossInfo = { label: 'Echo Golem', total: 3, done: this.echoGolemState.hits };
      } else if (!this.arc4Flags.muralRevealed) {
        const eMap = { insight: 0, waves: 1, glow: 2, moss: 3, light: 3, done: 4 };
        bossInfo = { label: '5 Kristal Gema', total: 4, done: eMap[this.muralState.phase] || 0 };
      }
    } else if (this.zoneId === 'royal_tree_palace' && this.mode === 'PLAYING') {
      if (!this.griffinState.sleeping) {
        bossInfo = { label: 'Tempest Griffin', total: 3, done: this.griffinState.hits };
      } else if (!this.arc5Flags.peaceRestored) {
        const kMap = { insight: 0, waves: 1, whisper: 2, bloom: 3, light: 3, done: 4 };
        bossInfo = { label: '5 Pilar Persatuan', total: 4, done: kMap[this.councilState.phase] || 0 };
      }
    } else if (this.zoneId === 'shadow_castle' && this.mode === 'PLAYING') {
      if (!this.knightState.sleeping) {
        bossInfo = { label: 'Shadow Knight', total: 3, done: this.knightState.hits };
      } else if (!this.kingState.finished) {
        bossInfo = { label: 'Shadow King', total: 3, done: this.kingState.hits };
      }
    } else if (this.zoneId === 'celestial_gate' && this.mode === 'PLAYING') {
      if (!this.sentinelState.sleeping) {
        bossInfo = { label: 'Starlight Sentinel', total: 3, done: this.sentinelState.hits };
      } else if (!this.arc7Flags.truthRevealed) {
        const gMap = { insight: 0, waves: 1, whisper: 2, bloom: 3, light: 3, done: 4 };
        bossInfo = { label: '5 Segel Langit', total: 4, done: gMap[this.gateState.phase] || 0 };
      }
    } else if (this.zoneId === 'heart_of_forest' && this.mode === 'PLAYING' && !this.tempestState.sleeping) {
      bossInfo = { label: 'Shadow Tempest', total: 3, done: this.tempestState.hits };
    } else if (this.zoneId === 'first_light_chamber' && this.mode === 'PLAYING' && !this.arc8Flags.shadowHealed) {
      const fMap = { waves: 0, insight: 1, whisper: 2, bloom: 3, light: 4, done: 5 };
      bossInfo = { label: 'Sembuhkan Shadow King', total: 5, done: fMap[this.finaleState.phase] || 0 };
    }

    this.onHUDUpdate({
      arcId: this.arcId,
      mode: this.mode,
      dialogueActive: this.dialogue.isActive(),
      leaderId: this.party.leaderId,
      leaderMeta: this.party.getLeaderMeta(),
      cooldown: this.party.cooldowns[this.party.leaderId] || 0,
      hintChar: this.currentHintChar,
      quest: this.getCurrentQuest(),
      stickerCount: this.stickers.length,
      sketchCount: this.sketches.length,
      journalTotalCount: this.stickers.length + this.sketches.length,
      interactLabel: this.interactTarget ? this.interactTarget.label : null,
      relicsUpgraded: this.relicsUpgraded,
      equippedAccessory: this.equippedAccessory,
      campSouvenirCount: this.getUnlockedCampSouvenirs().length,
      photoMode: this.photoMode,
      sagaCompleted: this.sagaCompleted,
      activeSlot: this.save.getActiveSlot(),
      bedtimeLabel: (this.bedtimeMinutes > 0 && !this.bedtimeTriggered)
        ? `${String(Math.floor(this.bedtimeRemaining / 60)).padStart(2, '0')}:${String(Math.floor(this.bedtimeRemaining % 60)).padStart(2, '0')}`
        : null,
      bossInfo
    });
  }

  render() {
    const z = this.getCurrentZone();
    const inCamp = this.mode === 'CAMP' || (this.mode === 'PHOTO' && this.photoMode.returnMode === 'CAMP');
    this.renderer.render({
      zone: z,
      cam: this.cam,
      party: this.party,
      flags: this.flags,
      arc2Flags: this.arc2Flags,
      arc3Flags: this.arc3Flags,
      arc4Flags: this.arc4Flags,
      arc5Flags: this.arc5Flags,
      arc6Flags: this.arc6Flags,
      arc7Flags: this.arc7Flags,
      arc8Flags: this.arc8Flags,
      sketches: this.sketches,
      time: this.elapsedTime,
      fadeAlpha: this.fadeAlpha,
      pipHelper: inCamp || this.photoMode.active ? null : this.pipHelper,
      hintChar: this.pipHelper.icon,
      interactTarget: this.dialogue.isActive() || inCamp || this.photoMode.active ? null : this.interactTarget,
      windActive: inCamp ? false : this.windActive,
      altarState: this.altarState,
      boarState: this.boarState,
      turtleState: this.turtleState,
      mirrorState: this.mirrorState,
      golemState: this.golemState,
      chronosState: this.chronosState,
      echoGolemState: this.echoGolemState,
      muralState: this.muralState,
      griffinState: this.griffinState,
      councilState: this.councilState,
      knightState: this.knightState,
      kingState: this.kingState,
      sentinelState: this.sentinelState,
      gateState: this.gateState,
      tempestState: this.tempestState,
      finaleState: this.finaleState,
      relicsUpgraded: this.relicsUpgraded,
      equippedAccessory: this.equippedAccessory,
      campState: inCamp ? {
        souvenirs: this.getUnlockedCampSouvenirs(),
        selectedId: this.campSelectedSouvenir,
        visitors: this.campVisitors
      } : null,
      photoMode: this.photoMode.active ? {
        active: true,
        pose: this.photoMode.pose,
        frame: this.photoMode.frame,
        zoneName: z?.name || 'The Enchanted Wilds'
      } : null
    });
  }
}
