// SaveManager: auto-save game progress, quests, stickers, sketches, chapters & audio settings

const SAVE_KEY = 'enchanted_wilds_save_v1';
const SETTINGS_KEY = 'enchanted_wilds_settings_v1';

export class SaveManager {
  constructor() {
    this.defaultSettings = {
      bgmVolume: 0.45,
      sfxVolume: 0.72,
      muted: false
    };
  }

  hasSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      return Boolean(parsed && parsed.zoneId && parsed.stage >= 1);
    } catch {
      return false;
    }
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return {
        ...parsed,
        unlockedArcs: Array.isArray(parsed.unlockedArcs) && parsed.unlockedArcs.length > 0 ? parsed.unlockedArcs : ['arc-01'],
        completedArcs: Array.isArray(parsed.completedArcs) ? parsed.completedArcs : [],
        equippedAccessory: parsed.equippedAccessory || null,
        campSouvenirs: parsed.campSouvenirs && typeof parsed.campSouvenirs === 'object' ? parsed.campSouvenirs : {},
        stickers: Array.isArray(parsed.stickers) ? parsed.stickers : [],
        sketches: Array.isArray(parsed.sketches) ? parsed.sketches : [],
        chaptersSeen: Array.isArray(parsed.chaptersSeen) ? parsed.chaptersSeen : []
      };
    } catch {
      return null;
    }
  }

  save(state) {
    try {
      const payload = {
        ...state,
        updatedAt: Date.now()
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  clearProgress() {
    try {
      localStorage.removeItem(SAVE_KEY);
      return true;
    } catch {
      return false;
    }
  }

  loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return { ...this.defaultSettings };
      return { ...this.defaultSettings, ...JSON.parse(raw) };
    } catch {
      return { ...this.defaultSettings };
    }
  }

  saveSettings(settings) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({
        bgmVolume: this._clamp(settings.bgmVolume, 0, 1),
        sfxVolume: this._clamp(settings.sfxVolume, 0, 1),
        muted: Boolean(settings.muted)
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
