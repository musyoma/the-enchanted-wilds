// SaveManager: 3-Slot Family Profiles (auto-migrates legacy v2.1 save into Slot 1),
// JSON Backup Export/Import, quests, stickers, sketches, custom names, outfits & settings.

import { DEFAULT_NAMES } from '../data/customization.js';

const LEGACY_SAVE_KEY = 'enchanted_wilds_save_v1';
const SLOT_KEYS = {
  1: 'enchanted_wilds_slot_1',
  2: 'enchanted_wilds_slot_2',
  3: 'enchanted_wilds_slot_3'
};
const ACTIVE_SLOT_KEY = 'enchanted_wilds_active_slot_v1';
const SETTINGS_KEY = 'enchanted_wilds_settings_v1';

export class SaveManager {
  constructor() {
    this.defaultSettings = {
      bgmVolume: 0.45,
      sfxVolume: 0.72,
      muted: false,
      language: 'id',
      magicTouch: true,
      timerMinutes: 0
    };
    this.activeSlot = this._readActiveSlot();
    this._migrateLegacyIfNeeded();
  }

  _readActiveSlot() {
    try {
      const n = Number(localStorage.getItem(ACTIVE_SLOT_KEY));
      return n === 2 || n === 3 ? n : 1;
    } catch {
      return 1;
    }
  }

  _migrateLegacyIfNeeded() {
    try {
      const slot1Raw = localStorage.getItem(SLOT_KEYS[1]);
      const legacyRaw = localStorage.getItem(LEGACY_SAVE_KEY);
      if (!slot1Raw && legacyRaw) {
        localStorage.setItem(SLOT_KEYS[1], legacyRaw);
      }
    } catch {}
  }

  _keyForSlot(slotNum) {
    const s = slotNum === 2 || slotNum === 3 ? slotNum : 1;
    return SLOT_KEYS[s];
  }

  getActiveSlot() {
    return this.activeSlot;
  }

  setActiveSlot(slotNum) {
    const s = slotNum === 2 || slotNum === 3 ? slotNum : 1;
    this.activeSlot = s;
    try {
      localStorage.setItem(ACTIVE_SLOT_KEY, String(s));
    } catch {}
    return s;
  }

  _normalize(parsed) {
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      ...parsed,
      unlockedArcs: Array.isArray(parsed.unlockedArcs) && parsed.unlockedArcs.length > 0 ? parsed.unlockedArcs : ['arc-01'],
      completedArcs: Array.isArray(parsed.completedArcs) ? parsed.completedArcs : [],
      equippedAccessory: parsed.equippedAccessory || null,
      campSouvenirs: parsed.campSouvenirs && typeof parsed.campSouvenirs === 'object' ? parsed.campSouvenirs : {},
      customNames: { ...DEFAULT_NAMES, ...(parsed.customNames || {}) },
      outfitColors: parsed.outfitColors && typeof parsed.outfitColors === 'object' ? parsed.outfitColors : {},
      completedAt: parsed.completedAt || null,
      stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
      sketches: Array.isArray(parsed.sketches) ? parsed.sketches : [],
      chaptersSeen: Array.isArray(parsed.chaptersSeen) ? parsed.chaptersSeen : []
    };
  }

  hasSave(slotNum = this.activeSlot) {
    try {
      const raw = localStorage.getItem(this._keyForSlot(slotNum));
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.zoneId && parsed.stage >= 1);
    } catch {
      return false;
    }
  }

  load(slotNum = this.activeSlot) {
    try {
      const raw = localStorage.getItem(this._keyForSlot(slotNum));
      if (!raw) return null;
      return this._normalize(JSON.parse(raw));
    } catch {
      return null;
    }
  }

  save(state, slotNum = this.activeSlot) {
    try {
      const payload = {
        ...state,
        updatedAt: Date.now()
      };
      localStorage.setItem(this._keyForSlot(slotNum), JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  clearProgress(slotNum = this.activeSlot) {
    try {
      localStorage.removeItem(this._keyForSlot(slotNum));
      if (slotNum === 1) localStorage.removeItem(LEGACY_SAVE_KEY);
      return true;
    } catch {
      return false;
    }
  }

  getSlotSummary(slotNum) {
    const data = this.load(slotNum);
    if (!data || !data.zoneId) {
      return { slot: slotNum, empty: true, arcNum: 1, stickers: 0, completed: false };
    }
    const arcMatch = String(data.arcId || 'arc-01').match(/arc-0?(\d+)/);
    const arcNum = arcMatch ? Number(arcMatch[1]) : 1;
    return {
      slot: slotNum,
      empty: false,
      arcNum,
      stickers: Array.isArray(data.stickers) ? data.stickers.length : 0,
      completed: Boolean(data.sagaCompleted || (data.completedArcs || []).includes('arc-08')),
      leadName: data.customNames?.aisy || DEFAULT_NAMES.aisy
    };
  }

  getAllSlotSummaries() {
    return [1, 2, 3].map((s) => this.getSlotSummary(s));
  }

  exportSlotJSON(slotNum = this.activeSlot) {
    const payload = {
      app: 'TheEnchantedWilds',
      version: '2.2.0',
      slot: slotNum,
      exportedAt: new Date().toISOString(),
      data: this.load(slotNum),
      settings: this.loadSettings()
    };
    return JSON.stringify(payload, null, 2);
  }

  importSlotJSON(jsonText, slotNum = this.activeSlot) {
    try {
      const parsed = JSON.parse(jsonText);
      if (!parsed || parsed.app !== 'TheEnchantedWilds' || !parsed.data || typeof parsed.data !== 'object') {
        return { ok: false, error: 'Invalid backup format' };
      }
      const normalized = this._normalize(parsed.data);
      if (!normalized) return { ok: false, error: 'Empty data' };
      this.save(normalized, slotNum);
      if (parsed.settings && typeof parsed.settings === 'object') {
        this.saveSettings({ ...this.loadSettings(), ...parsed.settings });
      }
      return { ok: true, data: normalized };
    } catch {
      return { ok: false, error: 'Parse error' };
    }
  }

  loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...this.defaultSettings };
      const parsed = JSON.parse(raw);
      return {
        ...this.defaultSettings,
        ...parsed,
        language: parsed.language === 'en' ? 'en' : 'id',
        magicTouch: parsed.magicTouch !== false,
        timerMinutes: [0, 15, 30].includes(Number(parsed.timerMinutes)) ? Number(parsed.timerMinutes) : 0
      };
    } catch {
      return { ...this.defaultSettings };
    }
  }

  saveSettings(settings) {
    try {
      const prev = this.loadSettings();
      const next = { ...prev, ...settings };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        bgmVolume: this._clamp(next.bgmVolume, 0, 1),
        sfxVolume: this._clamp(next.sfxVolume, 0, 1),
        muted: Boolean(next.muted),
        language: next.language === 'en' ? 'en' : 'id',
        magicTouch: next.magicTouch !== false,
        timerMinutes: [0, 15, 30].includes(Number(next.timerMinutes)) ? Number(next.timerMinutes) : 0
      }));
      return true;
    } catch {
      return false;
    }
  }

  _clamp(v, min, max) {
    const n = Number(v);
    if (Number.isNaN(n)) return min;
    return Math.min(max, Math.max(min, n));
  }
}
