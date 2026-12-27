// DialogueSystem: semi-transparent storybook dialogue card with narrator styling, expressive portraits & typewriter text

import { CHARACTER_MAP, NPC_META } from '../data/characters.js';
import { getCharacterName, replaceCharacterNames, getLang } from '../data/i18n.js';
import { getPortraitDataURL } from './CharacterArt.js';

export class DialogueSystem {
  constructor(rootEl, audioManager, voiceStudio = null) {
    this.rootEl = rootEl;
    this.audio = audioManager;
    this.voiceStudio = voiceStudio;

    this.active = false;
    this.lines = [];
    this.index = 0;
    this.onComplete = null;

    this.fullText = '';
    this.visibleChars = 0;
    this.charTimer = 0;
    this.charInterval = 0.022;
    this.typingDone = false;

    this._buildDOM();
  }

  _buildDOM() {
    this.rootEl.innerHTML = '';
    this.backdropEl = document.createElement('div');
    this.backdropEl.className = 'dialogue-backdrop';
    this.backdropEl.style.display = 'none';

    this.cardEl = document.createElement('div');
    this.cardEl.className = 'dialogue-card';
    this.cardEl.style.display = 'none';
    this.cardEl.setAttribute('role', 'dialog');
    this.cardEl.setAttribute('aria-live', 'polite');

    this.portraitWrap = document.createElement('div');
    this.portraitWrap.className = 'dialogue-portrait';
    this.portraitImg = document.createElement('img');
    this.portraitImg.alt = 'Potret karakter';
    this.portraitWrap.appendChild(this.portraitImg);

    this.bodyEl = document.createElement('div');
    this.bodyEl.className = 'dialogue-body';

    this.speakerRow = document.createElement('div');
    this.speakerRow.className = 'dialogue-speaker-row';
    this.speakerEl = document.createElement('span');
    this.speakerEl.className = 'dialogue-speaker';
    this.speakerRow.appendChild(this.speakerEl);

    this.textEl = document.createElement('p');
    this.textEl.className = 'dialogue-text';

    this.bodyEl.appendChild(this.speakerRow);
    this.bodyEl.appendChild(this.textEl);

    this.nextEl = document.createElement('div');
    this.nextEl.className = 'dialogue-next';
    this.nextEl.innerHTML = 'Lanjut ▾';

    this.cardEl.appendChild(this.portraitWrap);
    this.cardEl.appendChild(this.bodyEl);
    this.cardEl.appendChild(this.nextEl);

    this.rootEl.appendChild(this.backdropEl);
    this.rootEl.appendChild(this.cardEl);

    const handleTap = (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.advance();
    };
    this.backdropEl.addEventListener('pointerdown', handleTap);
    this.cardEl.addEventListener('pointerdown', handleTap);
  }

  isActive() {
    return this.active;
  }

  start(lines, onComplete = null) {
    if (!Array.isArray(lines) || lines.length === 0) {
      if (onComplete) onComplete();
      return;
    }
    this.lines = lines;
    this.index = 0;
    this.onComplete = onComplete;
    this.active = true;
    this.backdropEl.style.display = 'block';
    this.cardEl.style.display = 'flex';
    this._showLine(0);
  }

  close() {
    this.active = false;
    this.lines = [];
    this.index = 0;
    this.onComplete = null;
    this.backdropEl.style.display = 'none';
    this.cardEl.style.display = 'none';
  }

  _showLine(idx) {
    const line = this.lines[idx];
    if (!line) return;

    const isNarrator = line.speaker === 'narrator';
    const charMeta = CHARACTER_MAP[line.speaker];
    const npcMeta = NPC_META[line.speaker];
    const name = charMeta
      ? getCharacterName(line.speaker)
      : isNarrator
        ? (getLang() === 'en' ? 'Forest Tale' : 'Kisah Hutan')
        : (npcMeta ? npcMeta.name : line.speaker);
    const color = charMeta ? charMeta.accent : (npcMeta ? npcMeta.color : '#F4C95D');

    this.cardEl.classList.toggle('is-narrator', isNarrator);
    this.speakerEl.textContent = name;
    this.speakerEl.style.background = color;
    this.speakerEl.style.color = line.speaker === 'aisy' || line.speaker === 'salma' || line.speaker === 'boar'
      ? '#FFFDF7'
      : '#3E2C27';

    this.portraitImg.src = getPortraitDataURL(line.speaker, line.expression || 'senang', 256);
    this.portraitImg.alt = name;
    // Gentle pop on portrait change
    this.portraitWrap.classList.remove('pop');
    void this.portraitWrap.offsetWidth;
    this.portraitWrap.classList.add('pop');

    if (charMeta && this.voiceStudio?.hasVoice(line.speaker) && !this.audio?.muted) {
      this.voiceStudio.playVoice(line.speaker, this.audio.sfxVolume);
    }

    this.fullText = replaceCharacterNames(line.text || '');
    this.visibleChars = 0;
    this.charTimer = 0;
    this.typingDone = false;
    this.textEl.textContent = '';
    this.nextEl.innerHTML = getLang() === 'en' ? 'Next ▾' : 'Lanjut ▾';
    this.nextEl.style.visibility = 'hidden';
  }

  update(dt) {
    if (!this.active || this.typingDone) return;
    this.charTimer += dt;
    while (this.charTimer >= this.charInterval && this.visibleChars < this.fullText.length) {
      this.charTimer -= this.charInterval;
      this.visibleChars += 1;
      const ch = this.fullText[this.visibleChars - 1];
      this.textEl.textContent = this.fullText.slice(0, this.visibleChars);
      if (ch && ch.trim() && this.audio) {
        this.audio.playSFX('dialogue');
      }
    }
    if (this.visibleChars >= this.fullText.length) {
      this.typingDone = true;
      this.nextEl.style.visibility = 'visible';
    }
  }

  advance() {
    if (!this.active) return;
    if (!this.typingDone) {
      this.visibleChars = this.fullText.length;
      this.textEl.textContent = this.fullText;
      this.typingDone = true;
      this.nextEl.style.visibility = 'visible';
      return;
    }

    this.index += 1;
    if (this.index < this.lines.length) {
      this.audio?.playSFX('button');
      this._showLine(this.index);
    } else {
      const cb = this.onComplete;
      this.close();
      if (cb) cb();
    }
  }
}
