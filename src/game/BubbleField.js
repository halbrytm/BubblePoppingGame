// Bańki w grze: wlatywanie, lot z falowaniem, trafienia dłonią, wylatywanie.
// Rodzaje: 'flying' (zwykła w poziomie), 'welcome' (nieruchoma na powitanie),
// 'final' (ostatnia – nietrafiona wlatuje ponownie, dopóki nie każemy jej odlecieć).

import { CONFIG } from '../config.js';
import { createBubble, createFinalBubble, popEffect } from '../art/bubbles.js';

const rand = (lo, hi) => Phaser.Math.FloatBetween(lo, hi);

export class BubbleField {
  constructor(scene, layer, zone, handlers) {
    this.scene = scene;
    this.layer = layer;
    this.zone = zone;
    this.handlers = handlers; // { onPop(bubble, palm), onMiss(bubble) }
    this.W = scene.scale.width;
    this.H = scene.scale.height;
    this.bubbles = [];
    this.emptyWaiters = [];
    this.spawning = false;
    this.level = null;
    this.spawnTimer = 0;
    this.target = 0;
  }

  // --- sterowanie z przebiegu sesji ---

  startLevel(level) {
    this.level = level;
    this.spawning = true;
    this.spawnTimer = 0;
    this.target = Phaser.Math.Between(...level.concurrent);
  }

  stopSpawning() {
    this.spawning = false;
  }

  // Koniec poziomu: bańki na ekranie odlatują szybciej.
  flyAway() {
    for (const b of this.bubbles) if (b.kind === 'flying') b.speed *= CONFIG.field.flyAwaySpeedFactor;
  }

  // Promise: wszystkie zwykłe bańki zniknęły z ekranu.
  whenEmpty() {
    return new Promise((resolve) => this.emptyWaiters.push(resolve));
  }

  clear() {
    for (const b of this.bubbles) b.view.destroy();
    this.bubbles = [];
    this.emptyWaiters = [];
    this.spawning = false;
    this.level = null;
  }

  // Nieruchoma bańka powitalna. Promise kończy się, gdy dziecko ją przebije.
  spawnWelcome(x, y) {
    const r = CONFIG.bubbles.welcomeSize * this.H;
    const color = Phaser.Utils.Array.GetRandom(CONFIG.bubbles.colors);
    const view = createBubble(this.scene, x, y, r, color);
    this.layer.add(view);
    const b = { kind: 'welcome', view, r, color, sizeKey: 'welcome', ready: false };
    view.setScale(0);
    this.scene.tweens.add({ targets: view, scale: 1, duration: 500, ease: 'Back.easeOut', onComplete: () => (b.ready = true) });
    this.scene.tweens.add({ targets: view, y: y - this.H * 0.012, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.bubbles.push(b);
    return new Promise((resolve) => (b.resolve = resolve));
  }

  // Ostatnia bańka. Promise kończy się wynikiem 'popped' albo 'gone' (odleciała po finalLeave).
  runFinal() {
    const cfg = CONFIG.bubbles.finalBubble;
    const r = CONFIG.bubbles.finalSize * this.H;
    const view = createFinalBubble(this.scene, 0, 0, r, cfg);
    this.layer.add(view);
    const b = { kind: 'final', view, r, color: cfg.rim, sizeKey: 'final', speed: cfg.speed * this.H, leaving: false, ready: true };
    this.assignPath(b, 'mid');
    this.bubbles.push(b);
    return new Promise((resolve) => (b.resolve = resolve));
  }

  // Czas minął: ostatnia bańka kończy przelot i już nie wraca.
  finalLeave() {
    const b = this.bubbles.find((x) => x.kind === 'final');
    if (b) b.leaving = true;
  }

  // --- co klatkę ---

  update(delta, palms) {
    if (this.spawning && this.level) {
      this.spawnTimer -= delta;
      const flying = this.bubbles.filter((b) => b.kind === 'flying').length;
      if (flying < this.target && this.spawnTimer <= 0) {
        this.spawnFlying();
        this.spawnTimer = CONFIG.field.spawnGapMs;
      }
    }

    const dt = delta / 1000;
    const palmR = CONFIG.hands.palmRadius * this.H;
    for (const b of [...this.bubbles]) {
      if (b.kind !== 'welcome') {
        b.t += dt;
        b.dist += b.speed * dt;
        const wave = Math.sin((b.t / b.period) * Math.PI * 2 + b.phase) * b.amp;
        b.view.setPosition(b.x0 + b.dx * b.dist + b.px * wave, b.y0 + b.dy * b.dist + b.py * wave);
      }
      const hitR = b.r * CONFIG.bubbles.hitboxScale + palmR;
      const palm = b.ready && palms.find((p) => Math.hypot(p.x - b.view.x, p.y - b.view.y) < hitR);
      if (palm) this.pop(b, palm);
      else if (b.kind !== 'welcome' && b.dist >= b.length) this.exit(b);
    }

    if (this.emptyWaiters.length && !this.bubbles.some((b) => b.kind === 'flying')) {
      this.emptyWaiters.forEach((resolve) => resolve());
      this.emptyWaiters = [];
    }
  }

  // Obszary trafień do trybu debug.
  get hitboxes() {
    return this.bubbles.map((b) => ({ x: b.view.x, y: b.view.y, r: b.r * CONFIG.bubbles.hitboxScale }));
  }

  // --- wewnętrzne ---

  spawnFlying() {
    const sizes = CONFIG.bubbles.sizes;
    const sizeKey = Phaser.Utils.Array.GetRandom(Object.keys(sizes));
    const r = sizes[sizeKey] * this.H;
    const color = Phaser.Utils.Array.GetRandom(CONFIG.bubbles.colors);
    const view = createBubble(this.scene, 0, 0, r, color);
    this.layer.add(view);
    const b = { kind: 'flying', view, r, color, sizeKey, speed: this.level.speed * this.H, ready: true };
    this.assignPath(b);
    this.bubbles.push(b);
  }

  // Tor: z losowej krawędzi na przeciwną, przez losowy punkt w strefie zasięgu dziecka.
  // Bańka na wysokości tułowia leci pionowo i z boku – inaczej wpadałaby prosto
  // w ręce dziecka stojącego nieruchomo. Wysoko i nisko lecą też w poprzek ekranu,
  // bo tam i tak trzeba sięgnąć w górę albo kucnąć.
  assignPath(b, band) {
    const { W, H } = this;
    const r = b.r;
    const p = this.zone.pickPoint(band);
    const vertical = p.band === 'mid' || Math.random() < CONFIG.field.verticalChance;
    let start;
    let end;
    if (!vertical) {
      const fromLeft = Math.random() < 0.5;
      const xs = fromLeft ? -r : W + r;
      const xe = fromLeft ? W + r : -r;
      const ys = Phaser.Math.Clamp(p.y + rand(-0.15, 0.15) * H, r, H - r);
      const ye = Phaser.Math.Clamp(ys + ((p.y - ys) * (xe - xs)) / (p.x - xs), r, H - r);
      start = { x: xs, y: ys };
      end = { x: xe, y: ye };
    } else {
      const fromTop = Math.random() < 0.5;
      const ys = fromTop ? -r : H + r;
      const ye = fromTop ? H + r : -r;
      // Na wysokości tułowia bez skosu – tor cały czas trzyma się z dala od dziecka.
      const drift = p.band === 'mid' ? 0 : rand(-0.2, 0.2) * W;
      const xs = Phaser.Math.Clamp(p.x + drift, r, W - r);
      const xe = Phaser.Math.Clamp(xs + ((p.x - xs) * (ye - ys)) / (p.y - ys), r, W - r);
      start = { x: xs, y: ys };
      end = { x: xe, y: ye };
    }
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    Object.assign(b, {
      t: 0,
      dist: 0,
      length,
      x0: start.x,
      y0: start.y,
      dx: dx / length, // kierunek lotu
      dy: dy / length,
      px: -dy / length, // kierunek falowania (w poprzek lotu)
      py: dx / length,
      amp: CONFIG.bubbles.pathWave.amplitude * H,
      period: CONFIG.bubbles.pathWave.periodMs / 1000,
      phase: rand(0, Math.PI * 2),
    });
    b.view.setPosition(start.x, start.y);
  }

  pop(b, palm) {
    popEffect(this.scene, b.view.x, b.view.y, b.r, b.color, this.layer);
    this.remove(b);
    this.handlers.onPop(b, palm);
    b.resolve?.('popped');
  }

  exit(b) {
    if (b.kind === 'final' && !b.leaving) {
      this.assignPath(b, 'mid'); // nietrafiona ostatnia bańka wlatuje ponownie
      return;
    }
    this.remove(b);
    if (b.kind === 'flying') this.handlers.onMiss(b);
    b.resolve?.('gone');
  }

  remove(b) {
    this.scene.tweens.killTweensOf(b.view);
    b.view.destroy();
    this.bubbles.splice(this.bubbles.indexOf(b), 1);
    if (b.kind === 'flying' && this.level) {
      // po każdej bańce chwila przerwy; na poziomie trudnym nowa liczba baniek naraz (2–3)
      this.spawnTimer = Math.max(this.spawnTimer, CONFIG.field.spawnGapMs);
      this.target = Phaser.Math.Between(...this.level.concurrent);
    }
  }
}
