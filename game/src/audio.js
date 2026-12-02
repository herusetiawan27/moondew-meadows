// audio.js — tiny sounds made with the WebAudio API at the moment they
// are needed. No audio files, nothing loaded: a soft pop for planting, a
// splash for watering, a little chime for a harvest.

let context = null;

function audioContext() {
  if (!context) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    context = new Ctor();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, duration, type = 'sine', gainPeak = 0.08) {
  const ctx = audioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function soundPlant() {
  tone(220, 0, 0.12, 'triangle', 0.1);
  tone(330, 0.05, 0.12, 'triangle', 0.07);
}

export function soundWater() {
  tone(620, 0, 0.1, 'sine', 0.05);
  tone(520, 0.07, 0.1, 'sine', 0.05);
  tone(430, 0.14, 0.12, 'sine', 0.05);
}

export function soundHarvest() {
  tone(523, 0, 0.14, 'sine', 0.08);
  tone(659, 0.08, 0.14, 'sine', 0.08);
  tone(784, 0.16, 0.22, 'sine', 0.09);
}

export function soundCoin() {
  tone(988, 0, 0.1, 'square', 0.04);
  tone(1319, 0.07, 0.18, 'square', 0.04);
}

export function soundSleep() {
  tone(392, 0, 0.3, 'sine', 0.06);
  tone(330, 0.22, 0.4, 'sine', 0.06);
}
