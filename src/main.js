// Main entry point: bootstraps SaveManager, AudioManager, GameEngine, TouchControls & PWA Service Worker

import arc01Data from './data/arc-01.json';
import arc02Data from './data/arc-02.json';
import arc03Data from './data/arc-03.json';
import arc04Data from './data/arc-04.json';
import arc05Data from './data/arc-05.json';
import arc06Data from './data/arc-06.json';
import arc07Data from './data/arc-07.json';
import arc08Data from './data/arc-08.json';
import { SaveManager } from './engine/SaveManager.js';
import { AudioManager } from './engine/AudioManager.js';
import { VoiceStudio } from './engine/VoiceStudio.js';
import { GameEngine } from './engine/GameEngine.js';
import { TouchControls } from './ui/TouchControls.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  const hudRoot = document.getElementById('hud-root');
  const dialogueRoot = document.getElementById('dialogue-root');
  const toastRoot = document.getElementById('toast-root');
  const overlayRoot = document.getElementById('overlay-root');
  const rotateHint = document.getElementById('rotate-hint');
  const rotateDismiss = document.getElementById('rotate-dismiss-btn');

  rotateDismiss?.addEventListener('click', () => rotateHint?.classList.add('is-dismissed'));

  const saveManager = new SaveManager();
  const audioManager = new AudioManager(saveManager.loadSettings());
  const voiceStudio = new VoiceStudio();
  voiceStudio.init();
  let ui = null;
  let deferredInstallPrompt = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    ui?.setInstallPrompt(e);
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    ui?.setInstallPrompt(null);
  });

  const arcs = {
    'arc-01': arc01Data,
    'arc-02': arc02Data,
    'arc-03': arc03Data,
    'arc-04': arc04Data,
    'arc-05': arc05Data,
    'arc-06': arc06Data,
    'arc-07': arc07Data,
    'arc-08': arc08Data
  };

  const engine = new GameEngine({
    canvas,
    dialogueRoot,
    arcData: arc01Data,
    arcs,
    audioManager,
    saveManager,
    voiceStudio,
    onAccessoryChange: () => ui?.refreshSwitchPortraits(),
    onPersonalizationChange: () => ui?.refreshPersonalizationUI(),
    onBedtimeReached: () => ui?.openBedtimeOverlay(),
    onHUDUpdate: (hud) => ui?.updateHUD(hud),
    onToast: (msg, isGold) => ui?.showToast(msg, isGold),
    onShowCliffhanger: () => ui?.openCliffhanger(),
    onZoneBanner: (text) => ui?.showZoneBanner(text),
    onChapterCard: (chapter) => ui?.showChapterCard(chapter)
  });

  ui = new TouchControls({
    hudRoot,
    overlayRoot,
    toastRoot,
    engine,
    audioManager,
    saveManager,
    voiceStudio,
    arcData: arc01Data
  });
  if (deferredInstallPrompt) ui.setInstallPrompt(deferredInstallPrompt);

  const unlockAudio = () => {
    audioManager.unlock();
    if (!audioManager.currentTrack) audioManager.playBGM('title');
  };
  window.addEventListener('pointerdown', unlockAudio, { once: true });
  window.addEventListener('keydown', unlockAudio, { once: true });

  window.addEventListener('resize', () => engine.resize());
  window.addEventListener('orientationchange', () => setTimeout(() => engine.resize(), 150));
  document.addEventListener('visibilitychange', () => audioManager.setVisibilityPaused(document.hidden));

  engine.start();
  ui.openTitle();

  window.__GAME__ = { engine, ui, audio: audioManager, save: saveManager, voiceStudio };

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

bootstrap();
