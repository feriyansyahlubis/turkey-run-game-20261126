// Gobble & Go — synthesised sound.
// One job: every sound effect and the little banjo-pluck tune,
// made with the Web Audio API and no audio files at all.

export function createAudio() {
  let context = null;
  let muted = false;
  let musicTimer = 0;
  let musicStep = 0;

  // A cheerful pentatonic walk, plucked like a banjo string.
  const MELODY = [392, 440, 523, 587, 659, 587, 523, 440, 392, 330, 392, 523];

  function ensureContext() {
    if (!context) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      context = new AudioContextClass();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(freq, start, duration, type, volume, slideTo) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + start + duration);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(ctx.currentTime + start);
    osc.stop(ctx.currentTime + start + duration + 0.05);
  }

  function noiseBurst(start, duration, volume) {
    const ctx = ensureContext();
    if (!ctx || muted) return;
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + duration);
    source.connect(gain).connect(ctx.destination);
    source.start(ctx.currentTime + start);
  }

  return {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    playGobble() {
      tone(320, 0, 0.09, 'square', 0.10, 520);
      tone(280, 0.09, 0.09, 'square', 0.10, 460);
      tone(340, 0.18, 0.12, 'square', 0.10, 560);
    },
    playJump() {
      tone(300, 0, 0.16, 'sine', 0.12, 640);
    },
    playFlap() {
      noiseBurst(0, 0.12, 0.10);
      tone(420, 0, 0.10, 'sine', 0.08, 700);
    },
    playDash() {
      noiseBurst(0, 0.18, 0.14);
      tone(220, 0, 0.18, 'sawtooth', 0.06, 520);
    },
    playCorn() {
      tone(880, 0, 0.09, 'sine', 0.12);
      tone(1318, 0.08, 0.14, 'sine', 0.12);
    },
    playFeather() {
      tone(660, 0, 0.10, 'sine', 0.12);
      tone(880, 0.09, 0.10, 'sine', 0.12);
      tone(1320, 0.18, 0.18, 'sine', 0.12);
    },
    playThud() {
      noiseBurst(0, 0.2, 0.20);
      tone(140, 0, 0.22, 'sawtooth', 0.14, 60);
    },
    playAlarm() {
      tone(740, 0, 0.12, 'square', 0.09, 740);
      tone(740, 0.14, 0.12, 'square', 0.09, 740);
    },
    playHide() {
      tone(520, 0, 0.10, 'sine', 0.08, 380);
      tone(380, 0.10, 0.16, 'sine', 0.08, 260);
    },
    playCaught() {
      tone(392, 0, 0.18, 'sawtooth', 0.12, 300);
      tone(311, 0.18, 0.18, 'sawtooth', 0.12, 240);
      tone(233, 0.36, 0.4, 'sawtooth', 0.12, 120);
    },
    playFanfare() {
      const notes = [523, 659, 784, 1046, 784, 1046];
      notes.forEach((freq, i) => tone(freq, i * 0.12, 0.16, 'triangle', 0.14));
    },
    updateMusic(dt, running) {
      if (!context || muted || !running) return;
      musicTimer -= dt;
      if (musicTimer > 0) return;
      musicTimer = 0.30;
      const freq = MELODY[musicStep % MELODY.length];
      musicStep += 1;
      tone(freq, 0, 0.22, 'triangle', 0.045);
    },
  };
}
