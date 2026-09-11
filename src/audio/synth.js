// Tymczasowe dźwięki generowane w kodzie – do czasu, aż w audio/ pojawią się pliki.
// Każda funkcja dostaje (ctx, out, opcje), planuje dźwięk i zwraca jego długość w sekundach.

const midi = (note) => 440 * Math.pow(2, (note - 69) / 12);

function tone(ctx, out, { type = 'sine', freq, freqEnd, start = 0, duration, volume = 0.3, attack = 0.005 }) {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (freqEnd) osc.frequency.exponentialRampToValueAtTime(freqEnd, t + duration);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + duration + 0.05);
}

function noise(ctx, out, { start = 0, duration, volume = 0.2, filter = 'bandpass', freq = 1000, freqEnd, q = 1, attack = 0.01 }) {
  const t = ctx.currentTime + start;
  const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * duration), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.setValueAtTime(freq, t);
  if (freqEnd) f.frequency.exponentialRampToValueAtTime(freqEnd, t + duration);
  f.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(volume, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(f).connect(gain).connect(out);
  src.start(t);
}

function chime(ctx, out, notes, gap) {
  notes.forEach((note, i) => tone(ctx, out, { freq: midi(note), start: i * gap, duration: 1.3, volume: 0.12, attack: 0.01 }));
  return notes.length * gap + 1.3;
}

// Pęknięcie bańki: krótkie "pyk" (rate zmienia wysokość).
export function pek(ctx, out, { rate = 1 } = {}) {
  tone(ctx, out, { freq: 700 * rate, freqEnd: 180 * rate, duration: 0.09, volume: 0.5 });
  noise(ctx, out, { duration: 0.04, volume: 0.15, freq: 2500 * rate, q: 0.8 });
  return 0.12;
}

export function ostatnia_pojawienie(ctx, out) {
  return chime(ctx, out, [84, 88, 91, 96], 0.12);
}

export function ostatnia_pek(ctx, out) {
  pek(ctx, out, { rate: 0.7 });
  return chime(ctx, out, [79, 84, 88, 91], 0.1);
}

export function klepsydra_obrot(ctx, out) {
  noise(ctx, out, { duration: 0.8, volume: 0.08, filter: 'lowpass', freq: 600, freqEnd: 2500, attack: 0.3 });
  tone(ctx, out, { type: 'triangle', freq: 220, freqEnd: 140, start: 0.8, duration: 0.15, volume: 0.25 });
  return 1.0;
}

export function ziewanie(ctx, out) {
  tone(ctx, out, { type: 'triangle', freq: 520, freqEnd: 230, duration: 2.2, volume: 0.18, attack: 0.4 });
  return 2.3;
}

// Jeden spokojny oddech: wdech z cichym chrapnięciem i świszczący wydech.
export function chrapanie(ctx, out) {
  noise(ctx, out, { duration: 1.4, volume: 0.25, freq: 250, freqEnd: 350, q: 4, attack: 1.0 });
  noise(ctx, out, { start: 1.6, duration: 1.4, volume: 0.1, freq: 1200, freqEnd: 700, q: 2, attack: 0.3 });
  return 3.2;
}

// Zapasowy "głos", gdy w systemie nie ma polskiego syntezatora: melodyjne mruczenie.
export function murmur(ctx, out, { syllables = 6 } = {}) {
  for (let i = 0; i < syllables; i++) {
    const freq = 380 + Math.random() * 180;
    tone(ctx, out, { freq, freqEnd: freq * 0.9, start: i * 0.17, duration: 0.14, volume: 0.2, attack: 0.02 });
  }
  return syllables * 0.17 + 0.1;
}

// Tymczasowa muzyka: spokojne arpeggio (92 BPM) na miękkich akordach, stałe tempo i głośność.
const CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]; // C, a, F, G
const ARP = [0, 1, 2, 1, 0, 1, 2, 1];

export class PlaceholderMusic {
  constructor(ctx, out) {
    this.ctx = ctx;
    this.out = out;
    this.stepSec = 60 / 92 / 2; // ósemki
  }

  start() {
    this.step = 0;
    this.next = this.ctx.currentTime + 0.1;
    this.timer = setInterval(() => this.schedule(), 100);
  }

  stop() {
    clearInterval(this.timer);
  }

  schedule() {
    while (this.next < this.ctx.currentTime + 0.5) {
      this.play(this.step, this.next - this.ctx.currentTime);
      this.step++;
      this.next += this.stepSec;
    }
  }

  play(step, start) {
    const chord = CHORDS[Math.floor(step / 8) % CHORDS.length];
    if (step % 8 === 0) {
      chord.forEach((note) => tone(this.ctx, this.out, { freq: midi(note), start, duration: this.stepSec * 8, volume: 0.05, attack: 0.5 }));
    }
    const note = chord[ARP[step % 8]] + 12;
    tone(this.ctx, this.out, { type: 'triangle', freq: midi(note), start, duration: 0.45, volume: 0.09, attack: 0.01 });
  }
}
