// Kto co mówi i kiedy: wybór wariantów kwestii i zasady dla głosu zza kadru
// (bez powtórzeń dwa razy z rzędu, minimalny odstęp, nie przerywamy innej kwestii).

import { GROUPS } from './lines.js';

export class VoiceDirector {
  constructor(audio, cfg) {
    this.audio = audio;
    this.cfg = cfg;
    this.last = {}; // grupa -> ostatnio wybrany wariant
    this.used = {}; // grupa -> warianty użyte w tej sesji
    this.lastEndAt = -Infinity;
  }

  // Losowy wariant z grupy, inny niż poprzednio (albo sama kwestia, jeśli to nie grupa).
  pick(group) {
    const ids = GROUPS[group] ?? [group];
    const options = ids.length > 1 ? ids.filter((id) => id !== this.last[group]) : ids;
    const id = Phaser.Utils.Array.GetRandom(options);
    this.last[group] = id;
    return id;
  }

  // Wariant jeszcze niewykorzystany w tej sesji (np. docenienie w drugiej przerwie inne niż w pierwszej).
  pickFresh(group) {
    const used = (this.used[group] ??= new Set());
    const fresh = GROUPS[group].filter((id) => !used.has(id));
    const id = Phaser.Utils.Array.GetRandom(fresh.length ? fresh : GROUPS[group]);
    used.add(id);
    return id;
  }

  // Kwestia zza kadru – tylko gdy nikt nie mówi i minął minimalny odstęp. Zwraca, czy zagrała.
  offscreen(group) {
    if (this.audio.voiceBusy || performance.now() - this.lastEndAt < this.cfg.minGapMs) return false;
    this.lastEndAt = Infinity; // w trakcie mówienia
    this.audio.playVoice(this.pick(group), { offscreen: true }).then(() => {
      this.lastEndAt = performance.now();
    });
    return true;
  }

  // Radość przy trafieniu wysoko / nisko: zwykle słowa, czasem śmiech albo "juhu".
  react(zone) {
    const nonVerbal = Math.random() < this.cfg.nonVerbalChance;
    const group = nonVerbal ? Phaser.Utils.Array.GetRandom(['smiech', 'juhu']) : zone === 'high' ? 'wysoko' : 'nisko';
    return this.offscreen(group);
  }
}
