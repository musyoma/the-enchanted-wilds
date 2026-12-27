// ColoringBook: Kid-friendly interactive coloring canvas from any unlocked Journal sketch.
// Features 12 pastel colors, big soft brush, fast iterative flood-fill (tap-to-fill), Undo, Reset & PNG save.

import { COLORING_PALETTE } from '../data/customization.js';
import { t } from '../data/i18n.js';
import { getSketchDataURL } from '../engine/EnvironmentArt.js';

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16)
  ];
}

export class ColoringBook {
  constructor({ overlayRoot, audioManager, onToast, sketch, onClose }) {
    this.overlayRoot = overlayRoot;
    this.audio = audioManager;
    this.onToast = onToast || (() => {});
    this.sketch = sketch;
    this.onClose = onClose || (() => {});

    this.cw = 520;
    this.ch = 300;
    this.tool = 'brush'; // 'brush' | 'fill'
    this.color = COLORING_PALETTE[0];
    this.painting = false;
    this.lastPt = null;
    this.history = [];
    this.maxHistory = 14;

    this.paintCanvas = document.createElement('canvas');
    this.paintCanvas.width = this.cw;
    this.paintCanvas.height = this.ch;
    this.paintCtx = this.paintCanvas.getContext('2d');

    this.lineCanvas = document.createElement('canvas');
    this.lineCanvas.width = this.cw;
    this.lineCanvas.height = this.ch;
    this.lineCtx = this.lineCanvas.getContext('2d');
    this.lineData = null;

    this.open();
  }

  open() {
    const swatches = COLORING_PALETTE.map((col, idx) => `
      <button class="color-dot ${idx === 0 ? 'is-active' : ''}" data-color="${col}" type="button" style="background:${col}" aria-label="${col}"></button>
    `).join('');

    this.overlayRoot.innerHTML = `
      <div class="overlay-screen">
        <div class="modal-card coloring-card">
          <div class="coloring-header">
            <h2 class="modal-title" style="margin:0;font-size:clamp(15px,2.4vw,20px);">${t('coloring_title')}: ${this.sketch.icon || '🎨'} ${this.sketch.title}</h2>
            <button id="cb-close" class="sb-btn" type="button" style="padding:4px 12px;font-size:12px;">✖️ ${t('btn_close')}</button>
          </div>
          <div class="coloring-canvas-wrap">
            <canvas id="cb-canvas" width="${this.cw}" height="${this.ch}"></canvas>
          </div>
          <div class="coloring-palette">${swatches}</div>
          <div class="coloring-tools">
            <button id="cb-brush" class="sb-btn sb-btn-sage" type="button">${t('coloring_brush')}</button>
            <button id="cb-fill" class="sb-btn" type="button">${t('coloring_fill')}</button>
            <button id="cb-undo" class="sb-btn" type="button">${t('coloring_undo')}</button>
            <button id="cb-reset" class="sb-btn" type="button">${t('coloring_reset')}</button>
            <button id="cb-save" class="sb-btn sb-btn-primary" type="button">${t('coloring_save')}</button>
          </div>
        </div>
      </div>
    `;

    this.displayCanvas = this.overlayRoot.querySelector('#cb-canvas');
    this.displayCtx = this.displayCanvas.getContext('2d');

    this._resetPaint();
    this._loadSketchLineart();
    this._bindEvents();
  }

  _resetPaint() {
    this.paintCtx.fillStyle = '#FFFFFF';
    this.paintCtx.fillRect(0, 0, this.cw, this.ch);
    this.history = [];
    this._composite();
  }

  _pushHistory() {
    try {
      const snap = this.paintCtx.getImageData(0, 0, this.cw, this.ch);
      this.history.push(snap);
      if (this.history.length > this.maxHistory) this.history.shift();
    } catch {}
  }

  _loadSketchLineart() {
    const img = new Image();
    img.onload = () => {
      // Draw softened sketch onto lineCanvas, extracting dark outlines cleanly for coloring!
      const tmp = document.createElement('canvas');
      tmp.width = this.cw;
      tmp.height = this.ch;
      const tCtx = tmp.getContext('2d');
      tCtx.drawImage(img, 0, 0, this.cw, this.ch);
      const src = tCtx.getImageData(0, 0, this.cw, this.ch);
      const out = this.lineCtx.createImageData(this.cw, this.ch);
      const sd = src.data;
      const od = out.data;

      // Simple edge + dark-ink extraction so kids get a clean coloring page outline
      for (let y = 0; y < this.ch; y++) {
        for (let x = 0; x < this.cw; x++) {
          const i = (y * this.cw + x) * 4;
          const lum = sd[i] * 0.299 + sd[i + 1] * 0.587 + sd[i + 2] * 0.114;
          let edge = 0;
          if (x + 1 < this.cw && y + 1 < this.ch) {
            const ir = i + 4;
            const id = i + this.cw * 4;
            const lumR = sd[ir] * 0.299 + sd[ir + 1] * 0.587 + sd[ir + 2] * 0.114;
            const lumD = sd[id] * 0.299 + sd[id + 1] * 0.587 + sd[id + 2] * 0.114;
            edge = Math.abs(lum - lumR) + Math.abs(lum - lumD);
          }
          const isInk = lum < 98 || edge > 52;
          if (isInk) {
            od[i] = 62;
            od[i + 1] = 44;
            od[i + 2] = 39;
            od[i + 3] = 255;
          } else {
            od[i] = 255;
            od[i + 1] = 255;
            od[i + 2] = 255;
            od[i + 3] = 255;
          }
        }
      }
      this.lineCtx.putImageData(out, 0, 0);
      this.lineData = out.data;
      this._composite();
    };
    img.src = getSketchDataURL(this.sketch.id, true, this.cw, this.ch);
  }

  _composite() {
    if (!this.displayCtx) return;
    this.displayCtx.globalCompositeOperation = 'source-over';
    this.displayCtx.drawImage(this.paintCanvas, 0, 0);
    this.displayCtx.globalCompositeOperation = 'multiply';
    this.displayCtx.drawImage(this.lineCanvas, 0, 0);
    this.displayCtx.globalCompositeOperation = 'source-over';
  }

  _canvasCoords(e) {
    const rect = this.displayCanvas.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * this.cw),
      y: Math.round(((e.clientY - rect.top) / rect.height) * this.ch)
    };
  }

  _strokeTo(pt) {
    this.paintCtx.strokeStyle = this.color;
    this.paintCtx.fillStyle = this.color;
    this.paintCtx.lineWidth = 20;
    this.paintCtx.lineCap = 'round';
    this.paintCtx.lineJoin = 'round';
    this.paintCtx.beginPath();
    if (this.lastPt) {
      this.paintCtx.moveTo(this.lastPt.x, this.lastPt.y);
      this.paintCtx.lineTo(pt.x, pt.y);
      this.paintCtx.stroke();
    } else {
      this.paintCtx.arc(pt.x, pt.y, 10, 0, Math.PI * 2);
      this.paintCtx.fill();
    }
    this.lastPt = pt;
    this._composite();
  }

  _floodFill(startX, startY) {
    const sx = Math.max(0, Math.min(this.cw - 1, startX));
    const sy = Math.max(0, Math.min(this.ch - 1, startY));
    const imgData = this.paintCtx.getImageData(0, 0, this.cw, this.ch);
    const data = imgData.data;
    const ld = this.lineData;
    const [fr, fg, fb] = hexToRgb(this.color);

    const startIdx = (sy * this.cw + sx) * 4;
    if (ld && ld[startIdx] < 140) return; // clicked directly on an outline
    const tr = data[startIdx];
    const tg = data[startIdx + 1];
    const tb = data[startIdx + 2];
    if (Math.abs(tr - fr) < 6 && Math.abs(tg - fg) < 6 && Math.abs(tb - fb) < 6) return;

    const visited = new Uint8Array(this.cw * this.ch);
    const stack = new Int32Array(this.cw * this.ch);
    let top = 0;
    stack[top++] = sy * this.cw + sx;
    visited[sy * this.cw + sx] = 1;
    let filled = 0;

    while (top > 0 && filled < this.cw * this.ch) {
      const pos = stack[--top];
      const px = pos % this.cw;
      const py = (pos - px) / this.cw;
      const idx = pos * 4;
      if (ld && ld[idx] < 140) continue;
      if (
        Math.abs(data[idx] - tr) > 28 ||
        Math.abs(data[idx + 1] - tg) > 28 ||
        Math.abs(data[idx + 2] - tb) > 28
      ) continue;

      data[idx] = fr;
      data[idx + 1] = fg;
      data[idx + 2] = fb;
      data[idx + 3] = 255;
      filled++;

      if (px > 0 && !visited[pos - 1]) { visited[pos - 1] = 1; stack[top++] = pos - 1; }
      if (px < this.cw - 1 && !visited[pos + 1]) { visited[pos + 1] = 1; stack[top++] = pos + 1; }
      if (py > 0 && !visited[pos - this.cw]) { visited[pos - this.cw] = 1; stack[top++] = pos - this.cw; }
      if (py < this.ch - 1 && !visited[pos + this.cw]) { visited[pos + this.cw] = 1; stack[top++] = pos + this.cw; }
    }

    this.paintCtx.putImageData(imgData, 0, 0);
    this._composite();
  }

  _bindEvents() {
    this.displayCanvas.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.audio?.unlock();
      const pt = this._canvasCoords(e);
      this._pushHistory();
      if (this.tool === 'fill') {
        this._floodFill(pt.x, pt.y);
        this.audio?.playSFX('place');
      } else {
        this.painting = true;
        this.lastPt = null;
        this.displayCanvas.setPointerCapture?.(e.pointerId);
        this._strokeTo(pt);
      }
    });
    this.displayCanvas.addEventListener('pointermove', (e) => {
      if (!this.painting) return;
      e.preventDefault();
      this._strokeTo(this._canvasCoords(e));
    });
    const endPaint = () => {
      this.painting = false;
      this.lastPt = null;
    };
    this.displayCanvas.addEventListener('pointerup', endPaint);
    this.displayCanvas.addEventListener('pointercancel', endPaint);

    this.overlayRoot.querySelectorAll('.color-dot').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.color = btn.dataset.color;
        this.audio?.playSFX('button');
        this.overlayRoot.querySelectorAll('.color-dot').forEach((b) => b.classList.toggle('is-active', b === btn));
      });
    });

    const brushBtn = this.overlayRoot.querySelector('#cb-brush');
    const fillBtn = this.overlayRoot.querySelector('#cb-fill');
    brushBtn.addEventListener('click', () => {
      this.tool = 'brush';
      brushBtn.classList.add('sb-btn-sage');
      fillBtn.classList.remove('sb-btn-sage');
      this.audio?.playSFX('button');
    });
    fillBtn.addEventListener('click', () => {
      this.tool = 'fill';
      fillBtn.classList.add('sb-btn-sage');
      brushBtn.classList.remove('sb-btn-sage');
      this.audio?.playSFX('button');
    });

    this.overlayRoot.querySelector('#cb-undo').addEventListener('click', () => {
      if (!this.history.length) return;
      const snap = this.history.pop();
      this.paintCtx.putImageData(snap, 0, 0);
      this._composite();
      this.audio?.playSFX('button');
    });

    this.overlayRoot.querySelector('#cb-reset').addEventListener('click', () => {
      this._pushHistory();
      this.paintCtx.fillStyle = '#FFFFFF';
      this.paintCtx.fillRect(0, 0, this.cw, this.ch);
      this._composite();
      this.audio?.playSFX('place');
    });

    this.overlayRoot.querySelector('#cb-save').addEventListener('click', () => {
      try {
        this._composite();
        const url = this.displayCanvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `mewarnai-${this.sketch.id}.png`;
        link.href = url;
        document.body.appendChild(link);
        link.click();
        link.remove();
        this.audio?.playSFX('shutter');
        this.onToast(t('coloring_saved'), true);
      } catch {}
    });

    this.overlayRoot.querySelector('#cb-close').addEventListener('click', () => {
      this.audio?.playSFX('button');
      this.onClose();
    });
  }
}
