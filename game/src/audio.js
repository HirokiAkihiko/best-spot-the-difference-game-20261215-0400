// Tiny WebAudio synth: a paper stamp on each find, a soft blot on a
// misclick, a page turn between scenes. No audio files, no network.
let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted || !ensure()) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const now = ctx.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
  amp.gain.setValueAtTime(gain, now);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + dur);
}

function noiseBurst(dur, gain, lowpass) {
  if (muted || !ensure()) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start();
}

export const sound = {
  toggleMute() {
    muted = !muted;
    return muted;
  },
  isMuted: () => muted,
  stamp(streak) {
    noiseBurst(0.09, 0.5, 900);
    tone(520 + Math.min(streak, 8) * 55, 0.22, 'sine', 0.22, 780 + Math.min(streak, 8) * 70);
    tone(1040 + Math.min(streak, 8) * 80, 0.3, 'triangle', 0.1);
  },
  echo() {
    tone(880, 0.35, 'sine', 0.2, 1320);
    tone(1320, 0.45, 'sine', 0.14, 1760);
  },
  blot() {
    noiseBurst(0.16, 0.35, 420);
    tone(170, 0.22, 'sawtooth', 0.08, 110);
  },
  hint() {
    tone(660, 0.18, 'triangle', 0.16, 990);
  },
  page() {
    noiseBurst(0.32, 0.22, 2400);
  },
  finish() {
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.18), i * 130));
  },
  tick() {
    tone(1180, 0.05, 'square', 0.05);
  },
};
