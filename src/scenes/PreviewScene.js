// Podgląd do kroku 2: trzy propozycje postaci, bańki i klepsydra.
// Otwórz: http://127.0.0.1:8000/preview.html
// Klawisze: 1 – postacie, 2 – bańki i klepsydra, K – kamera wł./wył., F – pełny ekran.

import { CONFIG } from '../config.js';
import { CHARACTERS } from '../characters/rigs.js';
import { Character } from '../characters/Character.js';
import { createBubble, createFinalBubble, popEffect } from '../art/bubbles.js';
import { Hourglass } from '../art/hourglass.js';
import { toggleFullscreen } from '../fullscreen.js';

const FLY_SPEED = 0.22; // tylko w podglądzie: wysokości ekranu na sekundę
const HOURGLASS_DEMO_MS = 12000; // w grze: czas poziomu (1,5 min)

const LABEL_STYLE = {
  fontFamily: '-apple-system, system-ui, sans-serif',
  fontSize: '20px',
  color: '#3a3a3a',
  backgroundColor: 'rgba(255,255,255,0.85)',
  padding: { x: 10, y: 6 },
};

const wait = (scene, ms) => new Promise((resolve) => scene.time.delayedCall(ms, resolve));

export class PreviewScene extends Phaser.Scene {
  constructor(startPage = 1) {
    super('preview');
    this.startPage = startPage;
  }

  create() {
    this.flying = [];
    this.spawnTimer = 0;
    this.pages = { 1: this.buildCharactersPage(), 2: this.buildBubblesPage() };

    this.add.text(12, 12, '1 – postacie    2 – bańki i klepsydra    K – kamera    F – pełny ekran', LABEL_STYLE).setDepth(10);
    this.input.keyboard.on('keydown-ONE', () => this.showPage(1));
    this.input.keyboard.on('keydown-TWO', () => this.showPage(2));
    this.input.keyboard.on('keydown-K', () => {
      const video = document.getElementById('camera');
      video.hidden = !video.hidden;
    });
    this.input.keyboard.on('keydown-F', toggleFullscreen);
    this.showPage(this.startPage);
  }

  showPage(page) {
    this.page = page;
    for (const [key, layer] of Object.entries(this.pages)) layer.setVisible(Number(key) === page);
  }

  // Strona 1: trzy postacie robią po kolei to, co będą robić w grze.
  buildCharactersPage() {
    const layer = this.add.container(0, 0);
    const { width, height } = this.scale;
    const size = CONFIG.character.size * height;
    const xs = [0.19, 0.5, 0.81].map((f) => f * width);
    const groundY = height * 0.84;

    this.characters = Object.values(CHARACTERS).map((def, i) => {
      const character = new Character(this, def.build(this, size), xs[i], groundY, layer);
      layer.add(this.add.text(xs[i], groundY + 22, `${'ABC'[i]} · ${def.name}`, LABEL_STYLE).setOrigin(0.5, 0));
      return character;
    });
    this.runCharacterLoop();
    return layer;
  }

  async runCharacterLoop() {
    const all = (fn) => Promise.all(this.characters.map(fn));
    const radius = CONFIG.bubbles.sizes.small * this.scale.height;
    for (;;) {
      await wait(this, 1200);
      await all((c) => c.talk(2200)); // mówi
      await wait(this, 400);
      await all((c) => c.demoPop(radius, Phaser.Utils.Array.GetRandom(CONFIG.bubbles.colors))); // pokazuje ruch
      await all((c) => c.celebrate()); // cieszy się
      await wait(this, 500);
      await all((c) => c.wave(3)); // macha na pożegnanie
      await wait(this, 400);
      this.characters.forEach((c) => c.sleep()); // śpi
      await wait(this, 4500);
      this.characters.forEach((c) => c.wake());
    }
  }

  // Strona 2: wielkości baniek, bańki w locie z pęknięciami, ostatnia bańka i klepsydra.
  buildBubblesPage() {
    const layer = this.add.container(0, 0);
    this.bubbleLayer = layer;
    const { width, height } = this.scale;
    const b = CONFIG.bubbles;

    const rowY = height * 0.74;
    const samples = [['mała', b.sizes.small], ['średnia', b.sizes.medium], ['duża', b.sizes.large], ['powitalna', b.welcomeSize]];
    let x = width * 0.06;
    samples.forEach(([name, fraction], i) => {
      const r = fraction * height;
      x += r;
      layer.add(createBubble(this, x, rowY, r, b.colors[i % b.colors.length]));
      layer.add(this.add.text(x, height * 0.94, name, LABEL_STYLE).setOrigin(0.5));
      x += r + width * 0.025;
    });
    const finalR = b.finalSize * height;
    x += finalR;
    layer.add(createFinalBubble(this, x, height * 0.72, finalR, b.finalBubble));
    layer.add(this.add.text(x, height * 0.94, 'ostatnia', LABEL_STYLE).setOrigin(0.5));

    const hg = CONFIG.hourglass;
    this.hourglass = new Hourglass(this, hg.x * width, hg.y * height, hg.height * height, { sand: hg.sandColor });
    layer.add(this.hourglass.root);
    this.runHourglassLoop();
    return layer;
  }

  // Klepsydra w pętli: przesypuje się (pod koniec zmienia kolor jak na poziomie trudnym) i obraca.
  async runHourglassLoop() {
    const hg = CONFIG.hourglass;
    for (;;) {
      let faded = false;
      await new Promise((resolve) =>
        this.tweens.addCounter({
          from: 0,
          to: 1,
          duration: HOURGLASS_DEMO_MS,
          onUpdate: (tween) => {
            const progress = tween.getValue();
            this.hourglass.setProgress(progress);
            if (!faded && progress >= 1 - hg.finalPortion) {
              faded = true;
              this.hourglass.fadeTopColor(hg.finalColor, 1200);
            }
          },
          onComplete: resolve,
        }),
      );
      await wait(this, 1000);
      await this.hourglass.flip();
      await wait(this, 800);
    }
  }

  update(time, delta) {
    if (this.page !== 2) return;
    this.spawnTimer -= delta;
    if (this.spawnTimer <= 0 && this.flying.length < 3) {
      this.spawnFlying();
      this.spawnTimer = 1400;
    }
    for (const f of [...this.flying]) {
      f.t += delta / 1000;
      const distance = f.t * f.speed;
      const along = distance / f.length;
      const wave = Math.sin((f.t / f.period) * Math.PI * 2) * f.amp;
      f.bubble.setPosition(f.x0 + f.dx * distance + f.px * wave, f.y0 + f.dy * distance + f.py * wave);
      if (along >= f.popAt || along >= 1) {
        if (along < 1) popEffect(this, f.bubble.x, f.bubble.y, f.r, f.color, this.bubbleLayer);
        f.bubble.destroy();
        this.flying.splice(this.flying.indexOf(f), 1);
      }
    }
  }

  // Bańka wlatuje z losowej krawędzi i leci na przeciwną stronę.
  spawnFlying() {
    const { width, height } = this.scale;
    const b = CONFIG.bubbles;
    const r = Phaser.Utils.Array.GetRandom(Object.values(b.sizes)) * height;
    const color = Phaser.Utils.Array.GetRandom(b.colors);
    const rand = Phaser.Math.FloatBetween;
    const [ylo, yhi, xlo, xhi] = [0.15 * height, 0.55 * height, 0.2 * width, 0.8 * width];
    const edges = [
      [{ x: -r, y: rand(ylo, yhi) }, { x: width + r, y: rand(ylo, yhi) }],
      [{ x: width + r, y: rand(ylo, yhi) }, { x: -r, y: rand(ylo, yhi) }],
      [{ x: rand(xlo, xhi), y: -r }, { x: rand(xlo, xhi), y: height + r }],
      [{ x: rand(xlo, xhi), y: height + r }, { x: rand(xlo, xhi), y: -r }],
    ];
    const [start, end] = Phaser.Utils.Array.GetRandom(edges);
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    const bubble = createBubble(this, start.x, start.y, r, color);
    this.bubbleLayer.add(bubble);
    this.flying.push({
      bubble, r, color, t: 0, length,
      x0: start.x, y0: start.y,
      dx: dx / length, dy: dy / length, // kierunek lotu
      px: -dy / length, py: dx / length, // kierunek falowania (w poprzek lotu)
      speed: FLY_SPEED * height,
      amp: b.pathWave.amplitude * height,
      period: b.pathWave.periodMs / 1000,
      popAt: Math.random() < 0.6 ? rand(0.35, 0.7) : 2, // część baniek pęka w locie, reszta wylatuje
    });
  }
}
