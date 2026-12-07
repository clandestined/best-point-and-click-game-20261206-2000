// audio.js — tiny sounds, synthesized with WebAudio, no audio files.
// A soft click for every step, a warm chime when a puzzle step lands,
// and a short rising arpeggio when the lamp lights. Nothing loads
// over the network; the first user gesture starts the audio context.

let ctx = null;

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// One short tone: frequency, duration, volume, and a wave shape.
function tone(freq, dur, vol, type = 'sine', when = 0) {
  const ac = audio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function clickSound() {
  tone(620, 0.07, 0.08, 'triangle');
}

export function stepSound() {
  tone(330, 0.12, 0.1, 'sine');
  tone(494, 0.18, 0.1, 'sine', 0.09);
}

export function chimeSound() {
  tone(523, 0.25, 0.12, 'sine');
  tone(659, 0.3, 0.12, 'sine', 0.1);
  tone(784, 0.4, 0.12, 'sine', 0.2);
}

export function winSound() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, 0.12, 'sine', i * 0.14));
}
