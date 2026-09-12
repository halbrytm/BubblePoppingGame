// Przebieg sesji – zawsze taki sam (ok. 6 min):
// powitanie → poziom 1 → przerwa → poziom 2 → przerwa → poziom 3 → ostatnia bańka → pożegnanie → koniec.
//
// Każdy etap to funkcja async czytana z góry na dół jak scenariusz. Skróty debug
// przerywają bieżący przebieg (zmiana "tokenu") i startują od wybranego etapu.

import { CONFIG } from '../config.js';

export const PHASES = ['powitanie', 'poziom-1', 'przerwa-1', 'poziom-2', 'przerwa-2', 'poziom-3', 'ostatnia-banka', 'pozegnanie', 'koniec'];
const CANCELLED = Symbol('cancelled');

export class Session {
  constructor(scene, deps) {
    // deps: audio, voices, character, field, hourglass, waves, getPlayerBody(), onEnd()
    Object.assign(this, deps);
    this.scene = scene;
    this.W = scene.scale.width;
    this.H = scene.scale.height;
    const ch = CONFIG.character;
    this.offX = this.W + ch.size * this.H * 0.6; // punkt poza ekranem
    this.groundY = ch.groundY * this.H;

    this.token = 0;
    this.phase = 'start';
    this.inLevel = false;
    this.misses = 0;
    this.levelEndsAt = null;
    this.waving = false;
  }

  // Start (albo skok debug) od wybranego etapu.
  start(from = 'powitanie') {
    if (this.phase === 'koniec') return;
    const token = ++this.token;
    this.prepare(from);
    const guard = (promise) =>
      Promise.resolve(promise).then((value) => {
        if (token !== this.token) throw CANCELLED;
        return value;
      });
    (async () => {
      for (const phase of PHASES.slice(PHASES.indexOf(from))) {
        if (token !== this.token) return;
        this.phase = phase;
        await this.runPhase(phase, guard);
      }
    })().catch((err) => {
      if (err !== CANCELLED) console.error('[Bańki]', err);
    });
  }

  // Sprzątanie przed (ponownym) startem etapu.
  prepare(from) {
    this.audio.stopVoice();
    this.field.clear();
    this.inLevel = false;
    this.misses = 0;
    this.waving = false;
    this.levelTween?.remove();
    this.levelTween = null;
    this.levelEndsAt = null;
    this.character.reset(this.offX, this.groundY);
    const sandDown = ['przerwa-1', 'przerwa-2', 'ostatnia-banka', 'pozegnanie'].includes(from);
    this.hourglass.reset(sandDown ? 1 : 0);
  }

  runPhase(phase, g) {
    switch (phase) {
      case 'powitanie': return this.greeting(g);
      case 'poziom-1': return this.level(g, 0);
      case 'przerwa-1': return this.pause(g, 1);
      case 'poziom-2': return this.level(g, 1);
      case 'przerwa-2': return this.pause(g, 2);
      case 'poziom-3': return this.level(g, 2);
      case 'ostatnia-banka': return this.finalBubble(g);
      case 'pozegnanie': return this.farewell(g);
      case 'koniec': return this.ending(g);
    }
  }

  // Etap, do którego prowadzi skrót "przerwa" z bieżącego poziomu.
  nextPause() {
    return { 'poziom-1': 'przerwa-1', 'poziom-2': 'przerwa-2', 'poziom-3': 'ostatnia-banka' }[this.phase] ?? 'przerwa-1';
  }

  // --- etapy ---

  async greeting(g) {
    const c = this.character;
    await g(this.wait(600));
    await g(c.moveTo(this.standPosition(), CONFIG.character.walkMs));
    await g(this.say('powitanie'));
    await g(this.say('pokaz'));
    // Bańka pokazowa jest duża – tak samo jak ta, którą dziecko zaraz przebije.
    const demoSize = CONFIG.bubbles.welcomeSize * this.H;
    await g(c.demoPop(demoSize, Phaser.Utils.Array.GetRandom(CONFIG.bubbles.colors), () => this.audio.pop('welcome')));
    await g(this.say('teraz_ty'));

    // Bańka powitalna czeka; co jakiś czas Kluska zachęca.
    const popped = this.field.spawnWelcome(...this.welcomePosition());
    let done = false;
    popped.then(() => (done = true));
    while (!done) {
      const result = await g(Promise.race([popped.then(() => 'popped'), this.wait(CONFIG.welcome.promptEveryMs).then(() => 'wait')]));
      if (result === 'wait' && !done) await g(this.say(this.voices.pick('czekanie')));
    }

    await g(Promise.all([this.say(this.voices.pick('juhu')), c.celebrate()]));
    await g(this.say('pochwala_start'));
    await g(this.say('teraz_banki'));
    await g(this.sayPointing('wroce'));
    await g(c.moveTo(this.offX, CONFIG.character.walkMs));
  }

  async level(g, index) {
    const level = CONFIG.levels[index];
    this.hourglass.reset(0);
    this.inLevel = true;
    this.misses = 0;
    this.field.startLevel(level);
    await g(this.runHourglass(level.durationMs, index === CONFIG.levels.length - 1));
    // Piasek się przesypał: nowe bańki przestają się pojawiać, te na ekranie odlatują.
    this.inLevel = false;
    this.levelEndsAt = null;
    this.field.stopSpawning();
    this.field.flyAway();
    await g(this.field.whenEmpty());
  }

  async pause(g, number) {
    const c = this.character;
    await g(Promise.all([c.moveTo(this.standPosition(), CONFIG.character.walkMs), this.say(this.voices.pick('juhu'))]));
    await g(this.say(this.voices.pickFresh('docenienie')));
    await g(this.say(number === 1 ? 'zapowiedz_srednia' : 'zapowiedz_trudna'));
    await g(this.sayPointing('wroce'));
    await g(c.moveTo(this.offX, CONFIG.character.walkMs));
    this.audio.playSfx('klepsydra_obrot');
    await g(this.hourglass.flip());
    await g(this.wait(500));
  }

  async finalBubble(g) {
    this.audio.playSfx('ostatnia_pojawienie');
    const result = this.field.runFinal();
    this.audio.playVoice('ostatnia_banka', { offscreen: true });
    const first = await g(Promise.race([result, this.wait(CONFIG.bubbles.finalBubble.timeoutMs).then(() => 'timeout')]));
    if (first === 'timeout') {
      this.field.finalLeave(); // odlatuje, a Kluska i tak wraca
      await g(result);
    }
    await g(this.wait(800));
  }

  async farewell(g) {
    const c = this.character;
    await g(c.moveTo(this.standPosition(), CONFIG.character.walkMs));
    await g(this.say('pozegnanie_1'));
    await g(c.yawnUntil(this.audio.playVoice('ziewanie')));
    await g(this.say('pozegnanie_2'));

    // Kluska macha i czeka, aż dziecko odmacha (albo po kilku sekundach i tak kończy).
    this.waves.reset();
    this.waving = true;
    const waveLoop = (async () => {
      while (this.waving) await c.wave(2);
    })();
    await g(this.say('pozegnanie_3'));
    await g(Promise.race([this.until(() => this.waves.waved), this.wait(CONFIG.farewell.waveTimeoutMs)]));
    await g(this.say('pozegnanie_4'));
    this.waving = false;
    await g(waveLoop);
  }

  async ending(g) {
    const c = this.character;
    c.sleep();
    this.audio.fadeOutMusic();
    this.onEnd(); // noc, kamera się wyłącza, klepsydra znika
    await g(c.moveTo(this.W / 2, 2500));
    for (let i = 0; i < CONFIG.farewell.snoreRepeats; i++) {
      await g(this.audio.playVoice('chrapanie'));
      await g(this.wait(CONFIG.farewell.snoreGapMs));
    }
  }

  // --- zdarzenia z baniek ---

  handlePop(bubble, palm) {
    if (bubble.kind === 'final') this.audio.playSfx('ostatnia_pek');
    else this.audio.pop(bubble.sizeKey);
    if (!this.inLevel) return;
    this.misses = 0;
    // Radość tylko przy trafieniach wymagających ruchu: dłoń nad głową albo nisko.
    if (palm.zone === 'high' || palm.zone === 'low') this.voices.react(palm.zone);
  }

  handleMiss() {
    if (!this.inLevel) return;
    this.misses++;
    if (this.misses >= CONFIG.voice.missesBeforeEncouragement && this.voices.offscreen('zacheta')) this.misses = 0;
  }

  // --- pomocnicze ---

  say(id) {
    return this.character.talkUntil(this.audio.playVoice(id));
  }

  // Mówi, wskazując ręką w górę – na klepsydrę.
  async sayPointing(id) {
    this.character.raiseArm();
    await this.say(id);
    this.character.lowerArm();
  }

  wait(ms) {
    return new Promise((resolve) => this.scene.time.delayedCall(ms, resolve));
  }

  // Promise spełniony, gdy warunek stanie się prawdziwy (sprawdzane co klatkę).
  until(condition) {
    const token = this.token;
    return new Promise((resolve) => {
      const check = () => {
        if (token !== this.token) this.scene.events.off('update', check);
        else if (condition()) {
          this.scene.events.off('update', check);
          resolve();
        }
      };
      this.scene.events.on('update', check);
    });
  }

  runHourglass(durationMs, lastLevel) {
    const hg = CONFIG.hourglass;
    let faded = false;
    this.levelEndsAt = this.scene.time.now + durationMs;
    return new Promise((resolve) => {
      this.levelTween = this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: durationMs,
        onUpdate: (tween) => {
          const progress = tween.getValue();
          this.hourglass.setProgress(progress);
          // Na ostatnim poziomie ostatnia porcja piasku zmienia kolor (tempo gry bez zmian).
          if (lastLevel && !faded && progress >= 1 - hg.finalPortion) {
            faded = true;
            this.hourglass.fadeTopColor(hg.finalColor, 1500);
          }
        },
        onComplete: () => resolve(),
      });
    });
  }

  // Bańka powitalna: obok dziecka, na wysokości barków, po drugiej stronie niż Kluska.
  welcomePosition() {
    const body = this.getPlayerBody();
    if (!body) return [this.W * 0.4, this.H * 0.45];
    const x = Phaser.Math.Clamp(body.center.x - this.standSide(body) * 1.1 * body.torso, this.W * 0.1, this.W * 0.9);
    const y = Phaser.Math.Clamp(body.center.y - 0.1 * body.torso, this.H * 0.15, this.H * 0.75);
    return [x, y];
  }

  // Kluska staje obok dziecka, po tej stronie, gdzie jest więcej miejsca.
  standSide(body) {
    return body.center.x <= this.W / 2 ? 1 : -1;
  }

  standPosition() {
    const body = this.getPlayerBody();
    if (!body) return CONFIG.character.standX * this.W;
    const x = body.center.x + this.standSide(body) * CONFIG.character.standGapTorso * body.torso;
    return Phaser.Math.Clamp(x, this.W * 0.12, this.W * 0.88);
  }
}
