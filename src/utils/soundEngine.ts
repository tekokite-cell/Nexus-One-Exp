import { ALARM_TONES, SYSTEM_AUDIO_SOURCES } from '../data/nexusData';
import { AlarmToneId, SoundKey } from '../types';

type SoundListener = (key: SoundKey, intensity: number) => void;
type PlaybackListener = (activeId: string | null) => void;

class NexusSoundEngine {
  private ctx: AudioContext | null = null;
  private volume = 0.72;
  private muted = false;
  private alarmToneId: AlarmToneId = 'argon';
  private customBuffers: Partial<Record<SoundKey, AudioBuffer>> = {};
  private audioElements: Map<string, HTMLAudioElement> = new Map();
  private currentLongAudio: HTMLAudioElement | null = null;
  private currentLongId: string | null = null;
  private listeners: Set<SoundListener> = new Set();
  private playbackListeners: Set<PlaybackListener> = new Set();

  public subscribe(listener: SoundListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  public subscribePlayback(listener: PlaybackListener): () => void {
    this.playbackListeners.add(listener);
    return () => this.playbackListeners.delete(listener);
  }

  public setVolume(volume: number) {
    this.volume = Math.max(0, Math.min(1, volume));
    if (this.currentLongAudio) {
      this.currentLongAudio.volume = this.muted ? 0 : this.volume;
    }
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopActive();
    }
  }

  public setAlarmTone(id: AlarmToneId) {
    this.alarmToneId = id;
  }

  public getActivePlaybackId(): string | null {
    return this.currentLongId;
  }

  public hasCustomSound(key: SoundKey): boolean {
    return Boolean(this.customBuffers[key]);
  }

  public hasBundledAsset(key: SoundKey): boolean {
    if (key === 'alarm') return true;
    return Boolean(SYSTEM_AUDIO_SOURCES[key]);
  }

  public async loadCustomFile(key: SoundKey, file: File): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      const arrayBuf = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuf);
      this.customBuffers[key] = decoded;
      return true;
    } catch {
      return false;
    }
  }

  public clearCustomSound(key: SoundKey) {
    delete this.customBuffers[key];
  }

  public stopActive() {
    if (this.currentLongAudio) {
      this.currentLongAudio.pause();
      this.currentLongAudio.currentTime = 0;
      this.currentLongAudio = null;
    }
    if (this.currentLongId !== null) {
      this.currentLongId = null;
      this.emitPlayback(null);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
    return this.ctx;
  }

  private emit(key: SoundKey, intensity: number) {
    this.listeners.forEach((fn) => fn(key, intensity));
  }

  private emitPlayback(id: string | null) {
    this.playbackListeners.forEach((fn) => fn(id));
  }

  private playMp3(src: string, key: SoundKey, trackId: string | null, isLong: boolean) {
    if (typeof window === 'undefined') return;
    if (isLong && this.currentLongId === trackId) {
      this.stopActive();
      return;
    }
    if (isLong) {
      this.stopActive();
    }

    let audio = this.audioElements.get(src);
    if (!audio) {
      audio = new Audio(src);
      audio.preload = 'auto';
      this.audioElements.set(src, audio);
    }

    audio.currentTime = 0;
    audio.volume = this.volume;

    if (isLong) {
      this.currentLongAudio = audio;
      this.currentLongId = trackId;
      this.emitPlayback(trackId);
      audio.onended = () => {
        if (this.currentLongAudio === audio) {
          this.currentLongAudio = null;
          this.currentLongId = null;
          this.emitPlayback(null);
        }
      };
    }

    audio.play().catch(() => {
      if (isLong && this.currentLongAudio === audio) {
        this.currentLongAudio = null;
        this.currentLongId = null;
        this.emitPlayback(null);
      }
      // Fallback subtle synth cue if browser blocks autoplay
      this.playSynth(key);
    });
  }

  public playAlarm(toneId: AlarmToneId = this.alarmToneId) {
    const tone = ALARM_TONES.find((t) => t.id === toneId) || ALARM_TONES[0];
    this.emit('alarm', 0.95);
    if (this.muted || this.volume <= 0.01) return;
    this.playMp3(tone.src, 'alarm', `alarm:${tone.id}`, true);
  }

  public play(key: SoundKey) {
    this.emit(
      key,
      key === 'ring' || key === 'alarm' || key === 'boot' ? 1 : key === 'tick' ? 0.35 : 0.78
    );
    if (this.muted || this.volume <= 0.01) return;

    // 1. User-uploaded custom override takes priority
    const custom = this.customBuffers[key];
    if (custom) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const src = ctx.createBufferSource();
      src.buffer = custom;
      const gain = ctx.createGain();
      gain.gain.value = this.volume;
      src.connect(gain);
      gain.connect(ctx.destination);
      src.start();
      return;
    }

    // 2. Real uploaded alarm tone
    if (key === 'alarm') {
      this.playAlarm(this.alarmToneId);
      return;
    }

    // 3. Real uploaded system MP3s (Ui_Lock, Ui_Undock, Notifications_Adara, samsung_tune_2008)
    const assetSrc = SYSTEM_AUDIO_SOURCES[key];
    if (assetSrc) {
      const isLong = key === 'ring';
      this.playMp3(assetSrc, key, isLong ? 'ring' : null, isLong);
      return;
    }

    // 4. Clean synth fallback for ticks, shutter, and boot swell
    this.playSynth(key);
  }

  private playSynth(key: SoundKey) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const master = ctx.createGain();
    master.gain.value = this.volume * 0.42;
    master.connect(ctx.destination);

    switch (key) {
      case 'tick': {
        this.playClick(ctx, master, now, 1150, 0.022, 0.5);
        break;
      }
      case 'key': {
        this.playClick(ctx, master, now, 860, 0.03, 0.42);
        break;
      }
      case 'lock': {
        this.playClick(ctx, master, now, 980, 0.035, 0.65);
        this.playClick(ctx, master, now + 0.042, 520, 0.05, 0.45);
        break;
      }
      case 'unlock': {
        this.playTone(ctx, master, now, 620, 1280, 0.07, 'sine', 0.35);
        this.playClick(ctx, master, now + 0.02, 1480, 0.03, 0.5);
        break;
      }
      case 'notification': {
        const notes = [880, 1174.66, 1567.98];
        notes.forEach((freq, i) => {
          this.playBell(ctx, master, now + i * 0.075, freq, 0.34, 0.4);
        });
        break;
      }
      case 'sms': {
        this.playBell(ctx, master, now, 1046.5, 0.24, 0.42);
        this.playBell(ctx, master, now + 0.095, 1396.91, 0.32, 0.38);
        break;
      }
      case 'ring':
      case 'alarm': {
        const seq = [523.25, 659.25, 783.99, 659.25, 1046.5];
        seq.forEach((f, idx) => {
          this.playBell(ctx, master, now + idx * 0.13, f, 0.38, 0.35);
        });
        break;
      }
      case 'camera': {
        this.playNoise(ctx, master, now, 0.045, 0.65);
        this.playClick(ctx, master, now + 0.055, 420, 0.04, 0.5);
        break;
      }
      case 'boot': {
        [261.63, 392.0, 523.25, 659.25].forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + i * 0.11);
          g.gain.setValueAtTime(0.001, now + i * 0.11);
          g.gain.exponentialRampToValueAtTime(0.22, now + i * 0.11 + 0.18);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.95);
          osc.connect(g);
          g.connect(master);
          osc.start(now + i * 0.11);
          osc.stop(now + i * 0.11 + 1.0);
        });
        break;
      }
    }
  }

  public playDtmf(digit: string) {
    this.emit('key', 0.45);
    if (this.muted || this.volume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const map: Record<string, [number, number]> = {
      '1': [697, 1209],
      '2': [697, 1336],
      '3': [697, 1477],
      '4': [770, 1209],
      '5': [770, 1336],
      '6': [770, 1477],
      '7': [852, 1209],
      '8': [852, 1336],
      '9': [852, 1477],
      '*': [941, 1209],
      '0': [941, 1336],
      '#': [941, 1477],
    };
    const freqs = map[digit];
    if (!freqs) return;
    const now = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(this.volume * 0.11, now + 0.01);
    g.gain.setValueAtTime(this.volume * 0.11, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    g.connect(ctx.destination);

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.connect(g);
      osc.start(now);
      osc.stop(now + 0.15);
    });
  }

  private playClick(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    freq: number,
    dur: number,
    gainVal: number
  ) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    osc.frequency.exponentialRampToValueAtTime(Math.max(120, freq * 0.25), time + dur);
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.005);
  }

  private playTone(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    fStart: number,
    fEnd: number,
    dur: number,
    type: OscillatorType,
    gainVal: number
  ) {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(fStart, time);
    osc.frequency.exponentialRampToValueAtTime(fEnd, time + dur);
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(g);
    g.connect(dest);
    osc.start(time);
    osc.stop(time + dur + 0.01);
  }

  private playBell(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    freq: number,
    dur: number,
    gainVal: number
  ) {
    const osc = ctx.createOscillator();
    const harm = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    harm.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    harm.frequency.setValueAtTime(freq * 2, time);
    const hg = ctx.createGain();
    hg.gain.value = 0.22;

    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(gainVal, time + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(g);
    harm.connect(hg);
    hg.connect(g);
    g.connect(dest);
    osc.start(time);
    harm.start(time);
    osc.stop(time + dur + 0.02);
    harm.stop(time + dur + 0.02);
  }

  private playNoise(
    ctx: AudioContext,
    dest: AudioNode,
    time: number,
    dur: number,
    gainVal: number
  ) {
    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gainVal, time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(dest);
    src.start(time);
  }
}

export const soundEngine = new NexusSoundEngine();
