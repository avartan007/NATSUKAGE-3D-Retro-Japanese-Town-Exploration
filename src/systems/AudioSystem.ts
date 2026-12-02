import { RADIO_TRACKS } from '../data/worldData';
import { DistrictId, RadioTrackDefinition, TimeOfDay } from '../types';

export class AudioSystem {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private sequencerTimer: number | null = null;
  private rainNoiseNode: AudioBufferSourceNode | null = null;
  private rainGainNode: GainNode | null = null;
  private riverNoiseNode: AudioBufferSourceNode | null = null;
  private riverGainNode: GainNode | null = null;

  public isMuted = false;
  public musicVolume = 0.78;
  public ambientVolume = 0.55;
  public isRadioPlaying = true;
  public currentTrackIndex = 0;
  public singAlongVoiceEnabled = false;
  public singAlongVocalEnabled = false;

  private currentDistrict: DistrictId = 'showa_old_town';
  private currentTime: TimeOfDay = 'sunset';
  private isRaining = false;
  public stepCounter = 0;
  public currentLyricIndex = 0;
  private onLyricChangeCb: ((lyric: string) => void) | null = null;

  public onLyricChange(cb: (lyric: string) => void): void {
    this.onLyricChangeCb = cb;
  }

  public setSingAlongVocal(enabled: boolean): void {
    this.singAlongVocalEnabled = enabled;
    this.singAlongVoiceEnabled = enabled;
  }

  public getCurrentLyric(): { en: string; jp: string } {
    const raw = this.getCurrentLyricLine();
    const m = raw.match(/「(.*?)」/);
    const jp = m ? m[1] : this.getCurrentTrack().titleJp;
    const en = raw.replace(/🎤\s*/, '').replace(/「.*?」/g, '').trim();
    return { en, jp };
  }

  public getCurrentLyricLine(): string {
    const track = this.getCurrentTrack();
    if (!track.lyrics || track.lyrics.length === 0) {
      return `🎤 Sing along: "${track.titleEn}" (${track.titleJp}) ♪`;
    }
    return track.lyrics[this.currentLyricIndex % track.lyrics.length];
  }

  public unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx
          .resume()
          .then(() => {
            this.syncGainLevels();
          })
          .catch(() => {});
      }
      if (this.sequencerTimer === null) {
        this.startRadioSequencer();
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        if (this.sequencerTimer === null) this.startRadioSequencer();
        return;
      }
      this.ctx = new AudioCtx();
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      this.musicGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.syncGainLevels();

      this.musicGain.connect(this.ctx.destination);
      this.ambientGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);

      this.startRadioSequencer();
      this.updateRainSound();
      this.initRiverAndTrafficAmbience();
    } catch (_e) {
      if (this.sequencerTimer === null) this.startRadioSequencer();
    }
  }

  private syncGainLevels(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.musicGain) {
      const targetMusic =
        this.isMuted || !this.isRadioPlaying ? 0.0001 : Math.max(0.0001, this.musicVolume * 0.65);
      this.musicGain.gain.setTargetAtTime(targetMusic, now, 0.08);
    }
    if (this.ambientGain) {
      const targetAmb = this.isMuted ? 0.0001 : Math.max(0.0001, this.ambientVolume * 0.32);
      this.ambientGain.gain.setTargetAtTime(targetAmb, now, 0.12);
    }
    if (this.sfxGain) {
      const targetSfx = this.isMuted ? 0.0001 : Math.max(0.0001, this.musicVolume * 0.52);
      this.sfxGain.gain.setTargetAtTime(targetSfx, now, 0.06);
    }
  }

  public getCurrentTrack(): RadioTrackDefinition {
    return RADIO_TRACKS[this.currentTrackIndex] || RADIO_TRACKS[0];
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    this.syncGainLevels();
  }

  public setVolume(vol: number): void {
    this.musicVolume = Math.max(0, Math.min(1, vol));
    this.syncGainLevels();
  }

  public setAmbientVolume(vol: number): void {
    this.ambientVolume = Math.max(0, Math.min(1, vol));
    this.syncGainLevels();
  }

  public setRadioPlaying(playing: boolean): void {
    this.isRadioPlaying = playing;
    this.unlock();
    this.syncGainLevels();
  }

  public setTrackIndex(index: number): void {
    const total = RADIO_TRACKS.length;
    this.currentTrackIndex = ((index % total) + total) % total;
    this.stepCounter = 0;
    this.currentLyricIndex = 0;
    this.unlock();
    if (this.ctx && this.musicGain && !this.isMuted && this.isRadioPlaying) {
      const now = this.ctx.currentTime;
      this.musicGain.gain.setValueAtTime(0.05, now);
      this.musicGain.gain.linearRampToValueAtTime(this.musicVolume * 0.65, now + 0.25);
    }
    this.startRadioSequencer();
    if (this.onLyricChangeCb) {
      this.onLyricChangeCb(this.getCurrentLyricLine());
    }
  }

  public nextTrack(): RadioTrackDefinition {
    this.setTrackIndex(this.currentTrackIndex + 1);
    return this.getCurrentTrack();
  }

  public prevTrack(): RadioTrackDefinition {
    this.setTrackIndex(this.currentTrackIndex - 1);
    return this.getCurrentTrack();
  }

  public setAtmosphere(district: DistrictId, tod: TimeOfDay, rain: boolean): void {
    this.currentDistrict = district;
    this.currentTime = tod;
    if (this.isRaining !== rain) {
      this.isRaining = rain;
      this.updateRainSound();
    }
    if (this.riverGainNode && this.ctx) {
      const riverBoost =
        district === 'riverfront' || district === 'harukawa' || district === 'vice_bay_marina'
          ? 0.09
          : 0.02;
      this.riverGainNode.gain.setTargetAtTime(riverBoost, this.ctx.currentTime, 0.3);
    }
  }

  private startRadioSequencer(): void {
    if (this.sequencerTimer !== null) {
      window.clearInterval(this.sequencerTimer);
    }

    const track = this.getCurrentTrack();
    const stepMs = Math.max(180, Math.round(60000 / track.bpm / 2));

    this.sequencerTimer = window.setInterval(() => {
      const activeTrack = this.getCurrentTrack();
      const step = this.stepCounter++;
      const barStep = step % 8;
      const chordIdx = Math.floor(step / 8) % activeTrack.chords.length;

      if (barStep === 0 && activeTrack.lyrics && activeTrack.lyrics.length > 0) {
        this.currentLyricIndex = (this.currentLyricIndex + 1) % activeTrack.lyrics.length;
        const line = this.getCurrentLyricLine();
        if (this.onLyricChangeCb) {
          this.onLyricChangeCb(line);
        }
        if (
          this.singAlongVoiceEnabled &&
          !this.isMuted &&
          this.isRadioPlaying &&
          typeof window !== 'undefined' &&
          'speechSynthesis' in window
        ) {
          try {
            window.speechSynthesis.cancel();
            const cleanText = line.replace(/🎤\s*/g, '').replace(/「.*?」/g, '');
            const utter = new SpeechSynthesisUtterance(cleanText);
            utter.pitch = 1.08;
            utter.rate = 1.05;
            utter.volume = Math.min(1, this.musicVolume);
            window.speechSynthesis.speak(utter);
          } catch (_e) {
            // Ignore
          }
        }
      }

      if (!this.ctx || !this.musicGain || this.isMuted || !this.isRadioPlaying) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
        return;
      }

      const now = this.ctx.currentTime;
      const stepDur = stepMs / 1000;
      const isBlues = activeTrack.id.includes('blues') || activeTrack.id.includes('ballad');

      if (barStep === 0 || barStep === 4) {
        const chord = activeTrack.chords[chordIdx];
        chord.forEach((freq, i) => {
          if (!this.ctx || !this.musicGain) return;
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = activeTrack.padWave;
          osc.frequency.setValueAtTime(freq, now + i * 0.02);

          gain.gain.setValueAtTime(0.0001, now + i * 0.02);
          gain.gain.linearRampToValueAtTime(0.085, now + i * 0.02 + 0.06);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + stepDur * 3.8);

          osc.connect(gain);
          gain.connect(this.musicGain);
          osc.start(now + i * 0.02);
          osc.stop(now + stepDur * 3.9);
        });
      }

      if (barStep % 2 === 0 || (isBlues && barStep === 7)) {
        const baseBass = activeTrack.bassNotes[chordIdx % activeTrack.bassNotes.length];
        const walkMultipliers = [1.0, 1.25, 1.5, 1.78];
        const mult = isBlues
          ? walkMultipliers[Math.floor(barStep / 2) % walkMultipliers.length]
          : barStep === 6
            ? 1.5
            : 1.0;
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'triangle';
        bassOsc.frequency.setValueAtTime(baseBass * mult, now);

        bassGain.gain.setValueAtTime(0.14, now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + stepDur * 1.65);

        bassOsc.connect(bassGain);
        bassGain.connect(this.musicGain);
        bassOsc.start(now);
        bassOsc.stop(now + stepDur * 1.75);
      }

      if (barStep === 0 || barStep === 4) {
        const kickOsc = this.ctx.createOscillator();
        const kickGain = this.ctx.createGain();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(128, now);
        kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.1);
        kickGain.gain.setValueAtTime(0.16, now);
        kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        kickOsc.connect(kickGain);
        kickGain.connect(this.musicGain);
        kickOsc.start(now);
        kickOsc.stop(now + 0.13);
      } else if (barStep === 2 || barStep === 6) {
        const snareOsc = this.ctx.createOscillator();
        const snareGain = this.ctx.createGain();
        snareOsc.type = 'triangle';
        snareOsc.frequency.setValueAtTime(260, now);
        snareOsc.frequency.exponentialRampToValueAtTime(98, now + 0.07);
        snareGain.gain.setValueAtTime(0.08, now);
        snareGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
        snareOsc.connect(snareGain);
        snareGain.connect(this.musicGain);
        snareOsc.start(now);
        snareOsc.stop(now + 0.09);
      }

      if (barStep === 0 || barStep === 2 || barStep === 3 || barStep === 5 || barStep === 6) {
        const melIdx = (step + chordIdx * 2) % activeTrack.melodyNotes.length;
        const melFreq = activeTrack.melodyNotes[melIdx];
        const leadOsc = this.ctx.createOscillator();
        const leadGain = this.ctx.createGain();
        leadOsc.type = activeTrack.leadWave;

        if (isBlues && (barStep === 2 || barStep === 5)) {
          leadOsc.frequency.setValueAtTime(melFreq * 0.94, now);
          leadOsc.frequency.exponentialRampToValueAtTime(melFreq * 1.06, now + stepDur * 0.8);
          leadOsc.frequency.exponentialRampToValueAtTime(melFreq, now + stepDur * 1.5);
        } else {
          leadOsc.frequency.setValueAtTime(melFreq, now);
        }

        const peak = 0.095;
        leadGain.gain.setValueAtTime(0.0001, now);
        leadGain.gain.linearRampToValueAtTime(peak, now + 0.03);
        leadGain.gain.exponentialRampToValueAtTime(0.0001, now + stepDur * 1.85);

        leadOsc.connect(leadGain);
        leadGain.connect(this.musicGain);
        leadOsc.start(now);
        leadOsc.stop(now + stepDur * 1.95);
      }
    }, stepMs);
  }

  private initRiverAndTrafficAmbience(): void {
    if (!this.ctx || !this.ambientGain || this.riverNoiseNode) return;
    try {
      const bufferSize = this.ctx.sampleRate * 2;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 0.18;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;

      const rGain = this.ctx.createGain();
      rGain.gain.value = 0.03;

      noise.connect(filter);
      filter.connect(rGain);
      rGain.connect(this.ambientGain);
      noise.start();

      this.riverNoiseNode = noise;
      this.riverGainNode = rGain;
    } catch (_e) {
      // Ignore
    }
  }

  private updateRainSound(): void {
    if (!this.ctx || !this.ambientGain) return;
    if (this.isRaining && !this.rainNoiseNode) {
      try {
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.04 * white) / 1.04;
          lastOut = data[i];
          data[i] *= 0.25;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 950;
        filter.Q.value = 0.7;

        const rainGain = this.ctx.createGain();
        rainGain.gain.value = 0.12;

        noise.connect(filter);
        filter.connect(rainGain);
        rainGain.connect(this.ambientGain);
        noise.start();

        this.rainNoiseNode = noise;
        this.rainGainNode = rainGain;
      } catch (_e) {
        // Ignore
      }
    } else if (!this.isRaining && this.rainNoiseNode) {
      try {
        this.rainNoiseNode.stop();
        this.rainNoiseNode.disconnect();
      } catch (_e) {
        // Ignore
      }
      this.rainNoiseNode = null;
      this.rainGainNode = null;
    }
  }

  public playFootstep(running: boolean = false): void {
    if (!this.ctx || !this.ambientGain || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(running ? 145 : 115, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.055);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.connect(gain);
      gain.connect(this.ambientGain);
      osc.start(now);
      osc.stop(now + 0.065);
    } catch (_e) {
      // Ignore
    }
  }

  public playCheatActivated(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime + idx * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.34);
    });
  }

  public playTankCannonBoom(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.62);
    } catch (_e) {
      // Ignore
    }
  }

  public playRailPlaceClank(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(820, now);
      osc.frequency.exponentialRampToValueAtTime(410, now + 0.09);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.12);
    } catch (_e) {
      // Ignore
    }
  }

  public playStationAnnouncement(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const notes = [523.25, 659.25, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime + idx * 0.22;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.48);
    });
  }

  public playBicycleBell(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const notes = [1318.5, 1567.98];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  public playUiBlip(pitch: number = 620): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.18, now + 0.06);
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch (_e) {
      // Ignore
    }
  }

  public playPickupChime(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime + idx * 0.075;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.34);
    });
  }

  public playQuestCompleteFanfare(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const notes = [392.0, 493.88, 587.33, 783.99, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime + idx * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.58);
    });
  }

  public playCassetteMelody(notes: number[]): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime + idx * 0.24;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  public playGunshot(kind: 'fists' | 'pistol' | 'uzi' | 'shotgun' | 'rifle' | 'rpg'): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      if (kind === 'fists') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.08);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.1);
        return;
      }

      const dur = kind === 'shotgun' ? 0.24 : kind === 'rpg' ? 0.45 : kind === 'uzi' ? 0.08 : 0.13;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value =
        kind === 'shotgun' ? 900 : kind === 'rpg' ? 420 : kind === 'uzi' ? 2400 : 1600;

      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(kind === 'shotgun' || kind === 'rpg' ? 0.36 : 0.24, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(this.sfxGain);
      noise.start(now);

      const punch = this.ctx.createOscillator();
      const pGain = this.ctx.createGain();
      punch.type = kind === 'rpg' ? 'sawtooth' : 'square';
      punch.frequency.setValueAtTime(kind === 'uzi' ? 260 : kind === 'shotgun' ? 140 : 190, now);
      punch.frequency.exponentialRampToValueAtTime(36, now + dur * 0.9);
      pGain.gain.setValueAtTime(0.22, now);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      punch.connect(pGain);
      pGain.connect(this.sfxGain);
      punch.start(now);
      punch.stop(now + dur + 0.02);
    } catch (_e) {
      // Ignore
    }
  }

  public playExplosion(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const dur = 0.78;
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buffer = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.32));
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520, now);
      filter.frequency.exponentialRampToValueAtTime(85, now + dur);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.42, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      noise.start(now);
    } catch (_e) {
      // Ignore
    }
  }

  public playPoliceSirenPulse(): void {
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.linearRampToValueAtTime(980, now + 0.35);
      osc.frequency.linearRampToValueAtTime(640, now + 0.7);
      gain.gain.setValueAtTime(0.055, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.74);
    } catch (_e) {
      // Ignore
    }
  }

  public playCashChime(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const notes = [987.77, 1318.51];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime + idx * 0.07;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.26);
    });
  }

  public playWastedSound(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(38, now + 1.1);
      gain.gain.setValueAtTime(0.26, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 1.2);
    } catch (_e) {
      // Ignore
    }
  }

  public playMissionPassedFanfare(): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.isMuted) return;
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const now = this.ctx.currentTime + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.9);
    });
  }

  public dispose(): void {
    if (this.sequencerTimer !== null) {
      window.clearInterval(this.sequencerTimer);
      this.sequencerTimer = null;
    }
    if (this.rainNoiseNode) {
      try {
        this.rainNoiseNode.stop();
      } catch (_e) {
        // Ignore
      }
      this.rainNoiseNode = null;
    }
    if (this.riverNoiseNode) {
      try {
        this.riverNoiseNode.stop();
      } catch (_e) {
        // Ignore
      }
      this.riverNoiseNode = null;
    }
  }
}
