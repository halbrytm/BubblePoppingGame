// Scena gry: łączy tracking, bańki, Kluskę, klepsydrę, dźwięk i przebieg sesji.
// Przed startem widać tylko lustrzany obraz i spokojny przycisk "play" – rodzic
// klika go albo naciska spację (przeglądarka pozwala na dźwięk dopiero po geście).

import { CONFIG } from '../config.js';
import { analyzeBody } from '../tracking/body.js';
import { PlayerTracker } from '../tracking/players.js';
import { WaveDetector } from '../tracking/gestures.js';
import { DebugOverlay } from '../debug/debugOverlay.js';
import { toggleFullscreen } from '../fullscreen.js';
import { CHARACTERS } from '../characters/rigs.js';
import { Character } from '../characters/Character.js';
import { Hourglass } from '../art/hourglass.js';
import { BubbleField } from '../game/BubbleField.js';
import { ReachZone } from '../game/reachZone.js';
import { Session } from '../game/Session.js';
import { VoiceDirector } from '../audio/VoiceDirector.js';

const NIGHT = 0x1d2340;

export class GameScene extends Phaser.Scene {
  constructor({ camera, tracker, audio, options = {} }) {
    super('game');
    this.camera = camera;
    this.tracker = tracker;
    this.audio = audio;
    this.options = options; // { startPhase, debug } – z parametrów adresu, do testów
  }

  create() {
    const { width, height } = this.scale;
    this.started = false;
    this.playerTracker = new PlayerTracker(CONFIG.players, height);
    this.zone = new ReachZone(CONFIG, width, height);
    this.waves = new WaveDetector(CONFIG.farewell.wave);

    // Warstwy od spodu: noc (ekran końcowy), klepsydra, bańki, postać.
    this.night = this.buildNight();
    const hourglassLayer = this.add.container(0, 0);
    const bubbleLayer = this.add.container(0, 0);
    const characterLayer = this.add.container(0, 0);

    const hg = CONFIG.hourglass;
    this.hourglass = new Hourglass(this, hg.x * width, hg.y * height, hg.height * height, { sand: hg.sandColor });
    this.hourglass.root.setAlpha(0);
    hourglassLayer.add(this.hourglass.root);

    const ch = CONFIG.character;
    const size = ch.size * height;
    this.character = new Character(this, CHARACTERS.kluska.build(this, size), width + size, ch.groundY * height, characterLayer);

    this.field = new BubbleField(this, bubbleLayer, this.zone, {
      onPop: (bubble, palm) => this.session.handlePop(bubble, palm),
      onMiss: (bubble) => this.session.handleMiss(bubble),
    });
    this.voices = new VoiceDirector(this.audio, CONFIG.voice);
    this.session = new Session(this, {
      audio: this.audio,
      voices: this.voices,
      character: this.character,
      field: this.field,
      hourglass: this.hourglass,
      waves: this.waves,
      getPlayerBody: () => this.playerTracker.players[0]?.body ?? null,
      onEnd: () => this.goToSleep(),
    });

    this.debug = new DebugOverlay(this, CONFIG);
    if (this.options.debug) this.debug.setVisible(true);
    this.buildStartGate();
    this.bindKeys();
    if (this.options.startPhase) this.begin(this.options.startPhase);
  }

  bindKeys() {
    const kb = this.input.keyboard;
    kb.on('keydown-D', () => this.debug.toggle());
    kb.on('keydown-F', toggleFullscreen);
    kb.on('keydown-SPACE', () => this.begin());
    // Ukryty skrót rodzica: nowa sesja (ekran końcowy nie ma przycisku "jeszcze raz").
    kb.on('keydown-N', (event) => {
      if (event.shiftKey) location.reload();
    });
    // Skróty testowe – działają tylko przy włączonym debugu.
    const jumps = { ONE: 'poziom-1', TWO: 'poziom-2', THREE: 'poziom-3', K: 'ostatnia-banka', O: 'pozegnanie' };
    for (const [key, phase] of Object.entries(jumps)) kb.on(`keydown-${key}`, () => this.jump(phase));
    kb.on('keydown-P', () => this.jump(this.session.nextPause()));
  }

  buildNight() {
    const { width, height } = this.scale;
    const night = this.add.container(0, 0).setAlpha(0);
    night.add(this.add.rectangle(width / 2, height / 2, width, height, NIGHT));
    // Kilka nieruchomych, przygaszonych gwiazdek (bez migania).
    for (let i = 0; i < 18; i++) {
      night.add(this.add.circle(Phaser.Math.Between(0, width), Phaser.Math.Between(0, height * 0.6), Phaser.Math.FloatBetween(1.5, 3), 0xffffff, 0.5));
    }
    return night;
  }

  buildStartGate() {
    const { width, height } = this.scale;
    const r = height * 0.08;
    const gate = this.add.graphics({ x: width / 2, y: height / 2 });
    gate.fillStyle(0xffffff, 0.6);
    gate.fillCircle(0, 0, r);
    gate.fillStyle(0x6d5bd0, 0.9);
    gate.fillTriangle(-r * 0.3, -r * 0.45, -r * 0.3, r * 0.45, r * 0.5, 0);
    this.tweens.add({ targets: gate, scale: 1.08, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.startGate = gate;
    this.input.once('pointerdown', () => this.begin());
  }

  async begin(fromPhase = 'powitanie') {
    if (this.started) return;
    this.started = true;
    this.tweens.killTweensOf(this.startGate);
    this.startGate.destroy();
    await this.audio.unlock();
    this.audio.startMusic();
    this.tweens.add({ targets: this.hourglass.root, alpha: 1, duration: 800 });
    this.session.start(fromPhase);
  }

  jump(phase) {
    if (!this.debug.visible) return;
    if (!this.started) this.begin(phase);
    else this.session.start(phase);
  }

  // Ekran końcowy: noc, klepsydra znika, obraz z kamery gaśnie, a kamera się wyłącza.
  goToSleep() {
    this.tweens.add({ targets: this.night, alpha: 1, duration: 2500 });
    this.tweens.add({ targets: this.hourglass.root, alpha: 0, duration: 1500 });
    document.getElementById('stage').style.background = '#1d2340';
    if (!this.camera) return;
    const video = this.camera.video;
    video.style.transition = 'opacity 2.5s';
    video.style.opacity = '0';
    this.time.delayedCall(2600, () => this.camera.stop());
  }

  update(time, delta) {
    const { width, height } = this.scale;
    const poses = this.camera ? this.tracker.detect(this.camera.video, width, height) : null;
    if (poses) {
      const bodies = poses.map((landmarks) => analyzeBody(landmarks, CONFIG)).filter(Boolean);
      this.playerTracker.update(bodies, time);
    }
    const players = this.playerTracker.players;
    const body = players[0]?.body ?? null;
    this.zone.update(body);
    if (this.session.phase === 'pozegnanie') this.waves.update(body, time);
    this.field.update(delta, players.flatMap((p) => p.body.palms));

    this.debug.draw({
      people: this.playerTracker.people,
      playerIds: this.playerTracker.playerIds,
      tracker: this.tracker,
      gameFps: this.game.loop.actualFps,
      screenHeight: height,
      hitboxes: this.field.hitboxes,
      zone: this.zone.current(),
      info: this.debugInfo(time),
    });
  }

  debugInfo(time) {
    const s = this.session;
    const lines = [`Etap: ${s.phase}`];
    if (s.levelEndsAt) lines.push(`Do końca poziomu: ${Math.max(0, Math.ceil((s.levelEndsAt - time) / 1000))} s   Pudła z rzędu: ${s.misses}`);
    const tts = this.audio.ttsVoice ? this.audio.ttsVoice.name : 'brak (mruczenie)';
    lines.push(`Dźwięki z plików: ${this.audio.fileCount}   Głos tymczasowy: ${tts}`);
    return lines;
  }
}
