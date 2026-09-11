// Krok 1: sama kamera + tracking. Nie ma jeszcze baniek ani postaci –
// ta scena tylko śledzi ciało i (w trybie debug) je rysuje.

import { CONFIG } from '../config.js';
import { analyzeBody } from '../tracking/body.js';
import { PlayerTracker } from '../tracking/players.js';
import { DebugOverlay } from '../debug/debugOverlay.js';

export class TrackingScene extends Phaser.Scene {
  constructor({ camera, tracker }) {
    super('tracking');
    this.camera = camera;
    this.tracker = tracker;
  }

  create() {
    const { height } = this.scale;
    this.playerTracker = new PlayerTracker(CONFIG.players, height);
    this.debug = new DebugOverlay(this, CONFIG);

    this.input.keyboard.on('keydown-D', () => this.debug.toggle());
    this.input.keyboard.on('keydown-F', toggleFullscreen);
  }

  update(time) {
    const { width, height } = this.scale;
    const poses = this.tracker.detect(this.camera.video, width, height);
    if (poses) {
      const bodies = poses.map((landmarks) => analyzeBody(landmarks, CONFIG)).filter(Boolean);
      this.playerTracker.update(bodies, time);
    }

    this.debug.draw({
      people: this.playerTracker.people,
      playerIds: this.playerTracker.playerIds,
      tracker: this.tracker,
      gameFps: this.game.loop.actualFps,
      screenHeight: height,
    });
  }
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen();
}
