// Dźwięk: głos Kluski, efekty i muzyka.
// Pliki z audio/glos/ i audio/gra/ wczytują się same (nazwa pliku = nazwa kwestii / dźwięku).
// Czego brakuje, zastępuje dźwięk tymczasowy: głos z syntezatora macOS (Zosia),
// efekty i muzyka generowane w synth.js.

import { CONFIG } from '../config.js';
import { LINES } from './lines.js';
import * as synth from './synth.js';

const EXTENSIONS = ['mp3', 'm4a', 'wav', 'flac', 'ogg'];

export class AudioSystem {
  constructor() {
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.connect(this.ctx.destination);
    this.voiceBus = this.bus(1);
    this.sfxBus = this.bus(CONFIG.audio.sfxVolume);
    this.musicBus = this.bus(0);

    this.buffers = {}; // 'glos/powitanie' -> AudioBuffer
    this.currentVoice = null;
    this.voiceBusy = false;
    this.voiceToken = 0;

    this.ttsVoice = null;
    if ('speechSynthesis' in window) {
      this.findTtsVoice();
      speechSynthesis.onvoiceschanged = () => this.findTtsVoice();
    }
    this.ready = this.loadAll();
  }

  bus(volume) {
    const gain = this.ctx.createGain();
    gain.gain.value = volume;
    gain.connect(this.master);
    return gain;
  }

  // Tylko głos lokalny (działa bez internetu), np. Zosia z macOS.
  findTtsVoice() {
    this.ttsVoice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('pl') && v.localService) ?? null;
  }

  get fileCount() {
    return Object.keys(this.buffers).length;
  }

  async loadAll() {
    await Promise.all([this.loadFolder('glos'), this.loadFolder('gra')]);
    console.log(`[Bańki] dźwięki z plików: ${this.fileCount}`, Object.keys(this.buffers));
  }

  // Lista plików z folderu – serwer (server.py) pokazuje zawartość katalogu.
  async loadFolder(folder) {
    let html;
    try {
      const res = await fetch(`audio/${folder}/`);
      if (!res.ok) return;
      html = await res.text();
    } catch {
      return;
    }
    const names = [...html.matchAll(/href="([^"?#/]+)"/g)].map((m) => decodeURIComponent(m[1]));
    await Promise.all(
      names.map(async (name) => {
        const dot = name.lastIndexOf('.');
        const id = name.slice(0, dot);
        if (dot <= 0 || !EXTENSIONS.includes(name.slice(dot + 1).toLowerCase())) return;
        try {
          const data = await (await fetch(`audio/${folder}/${encodeURIComponent(name)}`)).arrayBuffer();
          this.buffers[`${folder}/${id}`] = await this.ctx.decodeAudioData(data);
        } catch (err) {
          console.warn('[Bańki] nie udało się wczytać', name, err);
        }
      }),
    );
  }

  // Przeglądarka pozwala na dźwięk dopiero po kliknięciu / klawiszu – wołane przy starcie sesji.
  unlock() {
    return Promise.all([this.ctx.resume(), this.ready]);
  }

  // Kwestia Kluski. Zwraca Promise, który kończy się razem z kwestią.
  playVoice(id, { offscreen = false } = {}) {
    this.stopVoice();
    const token = ++this.voiceToken;
    const volume = offscreen ? CONFIG.voice.offScreenVolume : CONFIG.voice.onScreenVolume;
    const out = this.ctx.createGain();
    out.gain.value = volume;
    out.connect(this.voiceBus);

    const buffer = this.buffers[`glos/${id}`];
    let handle;
    if (buffer) handle = this.playBuffer(buffer, out, { rate: CONFIG.voice.pitch });
    else if (synth[id]) handle = this.playSynth(synth[id], out);
    else handle = this.speakPlaceholder(LINES[id] ?? '', volume, out);

    this.currentVoice = handle;
    this.voiceBusy = true;
    return handle.promise.finally(() => {
      if (token === this.voiceToken) {
        this.voiceBusy = false;
        this.currentVoice = null;
      }
    });
  }

  stopVoice() {
    this.currentVoice?.stop();
    this.currentVoice = null;
  }

  speakPlaceholder(text, volume, out) {
    if (!this.ttsVoice || !text) {
      return this.playSynth(synth.murmur, out, { syllables: Math.max(3, Math.round(text.length / 3)) });
    }
    let finish;
    const promise = new Promise((resolve) => (finish = resolve));
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = this.ttsVoice;
    utterance.lang = this.ttsVoice.lang;
    utterance.pitch = CONFIG.voice.ttsPitch;
    utterance.rate = CONFIG.voice.ttsRate;
    utterance.volume = volume;
    const timer = setTimeout(finish, 2000 + text.length * 120); // zabezpieczenie, gdyby syntezator milczał
    utterance.onend = utterance.onerror = () => {
      clearTimeout(timer);
      finish();
    };
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
    return {
      promise,
      stop: () => {
        clearTimeout(timer);
        speechSynthesis.cancel();
        finish();
      },
    };
  }

  playSfx(id, { rate = 1 } = {}) {
    const buffer = this.buffers[`gra/${id}`];
    const handle = buffer ? this.playBuffer(buffer, this.sfxBus, { rate }) : this.playSynth(synth[id], this.sfxBus, { rate });
    return handle.promise;
  }

  // "Pyk" – wysokość zależna od wielkości bańki, z lekką losową różnicą.
  pop(sizeKey) {
    const a = CONFIG.audio;
    const jitter = Phaser.Math.FloatBetween(-a.popPitchJitter, a.popPitchJitter);
    return this.playSfx('pek', { rate: (a.popPitch[sizeKey] ?? 1) * (1 + jitter) });
  }

  playBuffer(buffer, out, { rate = 1 } = {}) {
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    src.connect(out);
    const promise = new Promise((resolve) => (src.onended = resolve));
    src.start();
    return {
      promise,
      stop: () => {
        try {
          src.stop();
        } catch {
          // już zatrzymany
        }
      },
    };
  }

  playSynth(fn, dest, options) {
    const out = this.ctx.createGain();
    out.connect(dest);
    const seconds = fn(this.ctx, out, options);
    let finish;
    const promise = new Promise((resolve) => (finish = resolve));
    const timer = setTimeout(finish, seconds * 1000);
    return {
      promise,
      stop: () => {
        clearTimeout(timer);
        out.disconnect();
        finish();
      },
    };
  }

  // Muzyka: stałe tempo i głośność przez całą grę, wycisza się dopiero, gdy Kluska zasypia.
  startMusic() {
    if (this.musicStarted) return;
    this.musicStarted = true;
    this.musicBus.gain.value = CONFIG.audio.musicVolume;
    const buffer = this.buffers['gra/muzyka'];
    if (buffer) {
      this.loopBuffer(buffer, this.ctx.currentTime + 0.05);
    } else {
      this.placeholderMusic = new synth.PlaceholderMusic(this.ctx, this.musicBus);
      this.placeholderMusic.start();
    }
  }

  // Pętla z łagodnym sklejeniem: końcówka jednego odtworzenia przenika się z początkiem kolejnego.
  loopBuffer(buffer, when) {
    const crossfade = Math.min(CONFIG.audio.musicCrossfadeMs / 1000, buffer.duration / 4);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const gain = this.ctx.createGain();
    src.connect(gain).connect(this.musicBus);
    const end = when + buffer.duration;
    gain.gain.setValueAtTime(0, when);
    gain.gain.linearRampToValueAtTime(1, when + crossfade);
    gain.gain.setValueAtTime(1, end - crossfade);
    gain.gain.linearRampToValueAtTime(0, end);
    src.start(when);
    src.stop(end);
    const next = end - crossfade;
    this.musicTimer = setTimeout(() => this.loopBuffer(buffer, next), Math.max(0, (next - this.ctx.currentTime - 1) * 1000));
  }

  fadeOutMusic() {
    const fade = CONFIG.audio.musicFadeOutMs;
    const t = this.ctx.currentTime;
    const gain = this.musicBus.gain;
    gain.cancelScheduledValues(t);
    gain.setValueAtTime(gain.value, t);
    gain.linearRampToValueAtTime(0, t + fade / 1000);
    setTimeout(() => {
      clearTimeout(this.musicTimer);
      this.placeholderMusic?.stop();
    }, fade + 100);
  }
}
