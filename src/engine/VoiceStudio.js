// VoiceStudio: Family custom voiceover recorder using MediaRecorder API + IndexedDB.
// Stores short (max ~4.5s) reaction clips locally for Aisy, Salma, Mikayla, Fatima & Kana.

const DB_NAME = 'enchanted_wilds_voices_v1';
const STORE_NAME = 'voices';

export class VoiceStudio {
  constructor() {
    this.db = null;
    this.urls = new Map();
    this.meta = new Map();
    this.recordingCharId = null;
    this.mediaRecorder = null;
    this.stream = null;
    this.chunks = [];
    this.autoStopTimer = null;
    this.tickTimer = null;
    this.currentAudio = null;
    this.maxSeconds = 4.5;
    this.activeSlot = 1;
    this.initialized = false;
  }

  setSlot(slotNum) {
    this.activeSlot = slotNum === 2 || slotNum === 3 ? slotNum : 1;
  }

  _scopedKey(charId) {
    return `slot${this.activeSlot}:${charId}`;
  }

  _resolveKey(charId) {
    const scoped = this._scopedKey(charId);
    if (this.urls.has(scoped)) return scoped;
    if (this.activeSlot === 1 && this.urls.has(charId)) return charId;
    return scoped;
  }

  isSupported() {
    return Boolean(
      typeof window !== 'undefined' &&
      navigator.mediaDevices?.getUserMedia &&
      typeof MediaRecorder !== 'undefined' &&
      typeof indexedDB !== 'undefined'
    );
  }

  async init() {
    if (this.initialized) return;
    this.initialized = true;
    if (typeof indexedDB === 'undefined') return;
    try {
      this.db = await this._openDB();
      const records = await this._readAll();
      records.forEach((rec) => {
        if (rec?.charId && rec.blob) {
          this._setCache(rec.charId, rec.blob, rec.duration || 0, rec.updatedAt || Date.now());
        }
      });
    } catch {
      this.db = null;
    }
  }

  _openDB() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'charId' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  _readAll() {
    if (!this.db) return Promise.resolve([]);
    return new Promise((resolve) => {
      try {
        const tx = this.db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result : []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  }

  _putRecord(record) {
    if (!this.db) return Promise.resolve(false);
    return new Promise((resolve) => {
      try {
        const tx = this.db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(record);
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  _deleteRecord(charId) {
    if (!this.db) return Promise.resolve(false);
    return new Promise((resolve) => {
      try {
        const tx = this.db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(charId);
        req.onsuccess = () => resolve(true);
        req.onerror = () => resolve(false);
      } catch {
        resolve(false);
      }
    });
  }

  _setCache(charId, blob, duration, updatedAt) {
    const oldUrl = this.urls.get(charId);
    if (oldUrl) {
      try { URL.revokeObjectURL(oldUrl); } catch {}
    }
    try {
      const url = URL.createObjectURL(blob);
      this.urls.set(charId, url);
      this.meta.set(charId, { duration, updatedAt });
    } catch {}
  }

  hasVoice(charId) {
    return this.urls.has(this._resolveKey(charId));
  }

  getMeta(charId) {
    return this.meta.get(this._resolveKey(charId)) || null;
  }

  async startRecording(charId, { onTick, onDone, onError } = {}) {
    if (!this.isSupported()) {
      onError?.('Browser ini belum mendukung rekaman mikrofon lokal.');
      return false;
    }
    this.stopRecording();

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      onError?.('Mikrofon tidak tersedia atau izin ditolak.');
      return false;
    }

    const mimeCandidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', ''];
    const chosenMime = mimeCandidates.find((m) => !m || (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m))) || '';

    try {
      this.mediaRecorder = chosenMime
        ? new MediaRecorder(this.stream, { mimeType: chosenMime })
        : new MediaRecorder(this.stream);
    } catch {
      this._releaseStream();
      onError?.('Gagal memulai perekam suara di perangkat ini.');
      return false;
    }

    this.chunks = [];
    this.recordingCharId = charId;
    const startedAt = Date.now();

    this.mediaRecorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) this.chunks.push(ev.data);
    };

    this.mediaRecorder.onstop = async () => {
      const elapsed = Math.min(this.maxSeconds, Math.max(0.2, (Date.now() - startedAt) / 1000));
      const mimeType = this.mediaRecorder?.mimeType || chosenMime || 'audio/webm';
      const blob = new Blob(this.chunks, { type: mimeType });
      this._clearTimers();
      this._releaseStream();
      this.mediaRecorder = null;
      this.recordingCharId = null;

      if (blob.size > 0) {
        const key = this._scopedKey(charId);
        const rec = { charId: key, blob, mimeType, duration: Number(elapsed.toFixed(1)), updatedAt: Date.now() };
        this._setCache(key, blob, rec.duration, rec.updatedAt);
        await this._putRecord(rec);
        onDone?.(charId, rec);
      } else {
        onError?.('Rekaman kosong, coba ucapkan sedikit lebih dekat.');
      }
    };

    try {
      this.mediaRecorder.start();
    } catch {
      this._clearTimers();
      this._releaseStream();
      this.recordingCharId = null;
      onError?.('Tidak dapat merekam suara saat ini.');
      return false;
    }

    this.tickTimer = setInterval(() => {
      const sec = (Date.now() - startedAt) / 1000;
      const remain = Math.max(0, this.maxSeconds - sec);
      onTick?.(remain, sec);
    }, 100);

    this.autoStopTimer = setTimeout(() => {
      this.stopRecording();
    }, Math.round(this.maxSeconds * 1000));

    return true;
  }

  stopRecording() {
    this._clearTimers();
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try { this.mediaRecorder.stop(); } catch {}
    } else {
      this._releaseStream();
      this.recordingCharId = null;
    }
  }

  _clearTimers() {
    if (this.autoStopTimer) {
      clearTimeout(this.autoStopTimer);
      this.autoStopTimer = null;
    }
    if (this.tickTimer) {
      clearInterval(this.tickTimer);
      this.tickTimer = null;
    }
  }

  _releaseStream() {
    if (this.stream) {
      try {
        this.stream.getTracks().forEach((t) => t.stop());
      } catch {}
      this.stream = null;
    }
  }

  playVoice(charId, volume = 0.85) {
    const url = this.urls.get(this._resolveKey(charId));
    if (!url) return false;
    try {
      if (this.currentAudio) {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      }
      const audio = new Audio(url);
      audio.volume = Math.min(1, Math.max(0, Number(volume) || 0.8));
      this.currentAudio = audio;
      audio.play().catch(() => {});
      return true;
    } catch {
      return false;
    }
  }

  async deleteVoice(charId) {
    const key = this._resolveKey(charId);
    const oldUrl = this.urls.get(key);
    if (oldUrl) {
      try { URL.revokeObjectURL(oldUrl); } catch {}
    }
    this.urls.delete(key);
    this.meta.delete(key);
    await this._deleteRecord(key);
  }
}
