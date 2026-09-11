// Postać – gospodarz sesji. Ta klasa zna tylko "części" postaci (ciało, oczy,
// buzia, ręce), więc wygląd można podmienić w rigs.js, nie ruszając animacji.
// Metody zwracają Promise, więc przebieg sesji można pisać po kolei:
//   await postac.talkUntil(glos); await postac.wave();

import { createBubble, popEffect } from '../art/bubbles.js';

export class Character {
  constructor(scene, rig, x, y, layer) {
    this.scene = scene;
    this.rig = rig;
    this.layer = layer;
    this.sleeping = false;

    const s = rig.size;
    this.shadow = scene.add.ellipse(0, 0, s * 0.46, s * 0.05, 0x000000, 0.12);
    this.root = scene.add.container(x, y, [this.shadow, rig.body]);
    layer?.add(this.root);

    rig.armRight.rotation = rig.armAngles.rest;
    rig.armLeft.rotation = -rig.armAngles.rest;
    rig.mouthOpen.setVisible(false);
    this.setEyes(true);

    // Spokojne unoszenie się / oddychanie przez cały czas.
    this.bob = scene.tweens.add({
      targets: rig.body, y: -rig.bob * s, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
    this.scheduleBlink();
  }

  wait(ms) {
    return new Promise((resolve) => this.scene.time.delayedCall(ms, resolve));
  }

  tween(config) {
    return new Promise((resolve) => this.scene.tweens.add({ ...config, onComplete: resolve }));
  }

  setEyes(open) {
    this.rig.eyesOpen.setVisible(open);
    this.rig.eyesClosed.setVisible(!open);
  }

  scheduleBlink() {
    this.scene.time.delayedCall(Phaser.Math.Between(2500, 5000), () => {
      if (!this.sleeping) {
        this.setEyes(false);
        this.scene.time.delayedCall(140, () => {
          if (!this.sleeping) this.setEyes(true);
        });
      }
      this.scheduleBlink();
    });
  }

  // Natychmiastowy powrót do stanu wyjściowego (skoki debug między etapami).
  reset(x, y) {
    this.scene.tweens.killTweensOf(this.root);
    this.scene.tweens.killTweensOf(this.rig.armRight);
    this.demoBubble?.destroy();
    this.demoBubble = null;
    this.wake();
    this.root.setPosition(x, y).setRotation(0);
    this.rig.armRight.rotation = this.rig.armAngles.rest;
  }

  // Wejście / wyjście z ekranu: przesunięcie do punktu x.
  moveTo(x, durationMs = 1500) {
    return this.tween({ targets: this.root, x, duration: durationMs, ease: 'Sine.easeInOut' });
  }

  // Mówienie: buzia "kłapie", dopóki trwa kwestia (promise z AudioSystem.playVoice).
  async talkUntil(promise) {
    const { mouthIdle, mouthOpen } = this.rig;
    mouthIdle.setVisible(false);
    mouthOpen.setVisible(true);
    const chatter = this.scene.tweens.add({
      targets: mouthOpen, scaleY: { from: 0.3, to: 1 }, duration: 130, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
    try {
      await promise;
    } finally {
      chatter.remove();
      mouthOpen.setVisible(false).setScale(1);
      mouthIdle.setVisible(true);
    }
  }

  talk(durationMs) {
    return this.talkUntil(this.wait(durationMs));
  }

  // Ziewanie: oczy zamknięte, buzia powoli szeroko otwarta.
  async yawnUntil(promise) {
    const { mouthIdle, mouthOpen } = this.rig;
    this.setEyes(false);
    mouthIdle.setVisible(false);
    mouthOpen.setVisible(true).setScale(1.1, 0.2);
    const open = this.scene.tweens.add({ targets: mouthOpen, scaleY: 1.5, duration: 600, ease: 'Sine.easeOut' });
    try {
      await promise;
    } finally {
      open.remove();
      mouthOpen.setVisible(false).setScale(1);
      mouthIdle.setVisible(true);
      if (!this.sleeping) this.setEyes(true);
    }
  }

  // Ręka w górę (wskazuje klepsydrę) i z powrotem.
  raiseArm() {
    return this.tween({ targets: this.rig.armRight, rotation: this.rig.armAngles.raised, duration: 300, ease: 'Sine.easeOut' });
  }

  lowerArm() {
    return this.tween({ targets: this.rig.armRight, rotation: this.rig.armAngles.rest, duration: 380, ease: 'Sine.easeInOut' });
  }

  async wave(times = 3) {
    const arm = this.rig.armRight;
    const { raised } = this.rig.armAngles;
    await this.raiseArm();
    await this.tween({ targets: arm, rotation: raised + 0.5, duration: 240, yoyo: true, repeat: times - 1, ease: 'Sine.easeInOut' });
    await this.lowerArm();
  }

  // Pokaz ruchu: obok ręki pojawia się bańka, postać sięga i ją przebija.
  async demoPop(radius, color, onPop) {
    const { rig, root, scene } = this;
    const arm = rig.armRight;
    const angle = rig.armAngles.raised;
    const reach = rig.armLength + radius * 0.9;
    const bubble = createBubble(scene, root.x + arm.x + Math.cos(angle) * reach, root.y + arm.y + Math.sin(angle) * reach, radius, color);
    this.demoBubble = bubble;
    this.layer?.add(bubble);
    bubble.setScale(0);
    await this.tween({ targets: bubble, scale: 1, duration: 450, ease: 'Back.easeOut' });
    await this.wait(600);
    await this.tween({ targets: arm, rotation: angle, duration: 280, ease: 'Sine.easeOut' });
    if (this.demoBubble !== bubble) return; // przerwane (skok debug)
    popEffect(scene, bubble.x, bubble.y, radius, color, this.layer);
    onPop?.();
    bubble.destroy();
    this.demoBubble = null;
    await this.wait(350);
    await this.lowerArm();
  }

  // Radosny podskok (np. "juhu").
  celebrate() {
    return this.tween({
      targets: this.root, y: this.root.y - this.rig.size * 0.12, duration: 220, yoyo: true, repeat: 1, ease: 'Quad.easeOut',
    });
  }

  // Spanie: zamknięte oczy, lekkie przechylenie, wolniejszy oddech i unoszące się bąbelki snu.
  sleep() {
    if (this.sleeping) return;
    this.sleeping = true;
    this.setEyes(false);
    this.bob.timeScale = 0.5;
    this.scene.tweens.add({ targets: this.root, rotation: 0.08, duration: 800, ease: 'Sine.easeInOut' });
    this.dreams = this.scene.time.addEvent({ delay: 1300, loop: true, callback: () => this.sleepBubble() });
    this.sleepBubble();
  }

  wake() {
    if (!this.sleeping) return;
    this.sleeping = false;
    this.dreams.remove();
    this.bob.timeScale = 1;
    this.scene.tweens.add({ targets: this.root, rotation: 0, duration: 500, ease: 'Sine.easeInOut' });
    this.setEyes(true);
  }

  sleepBubble() {
    const s = this.rig.size;
    const { x, y } = this.rig.sleepFrom;
    const b = this.scene.add.circle(this.root.x + x, this.root.y + y, s * 0.025, 0xffffff, 0.25);
    b.setStrokeStyle(Math.max(2, s * 0.008), 0xffffff, 0.9);
    this.layer?.add(b);
    this.scene.tweens.add({
      targets: b, x: b.x + s * 0.12, y: b.y - s * 0.3, scale: 2, alpha: 0, duration: 2600, ease: 'Sine.easeOut',
      onComplete: () => b.destroy(),
    });
  }
}
