// Skyhold: Verdant Year — tiny original sound: WebAudio plucks and chimes, no audio files.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function note(freq, dur = 0.12, type = 'sine', vol = 0.08, when = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t = ac.currentTime + when;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(ac.destination);
  o.start(t); o.stop(t + dur + 0.02);
}

export const sfx = {
  plant() { note(330, 0.1, 'triangle'); note(495, 0.12, 'triangle', 0.06, 0.06); },
  water() { note(220, 0.15, 'sine', 0.05); note(180, 0.18, 'sine', 0.05, 0.08); },
  harvest() { note(523, 0.1, 'triangle'); note(659, 0.1, 'triangle', 0.07, 0.07); note(784, 0.16, 'triangle', 0.07, 0.14); },
  coin() { note(880, 0.09, 'square', 0.04); note(1318, 0.14, 'square', 0.04, 0.07); },
  error() { note(160, 0.16, 'sawtooth', 0.05); },
  festival() { [523, 659, 784, 1046].forEach((f, i) => note(f, 0.18, 'triangle', 0.07, i * 0.1)); },
  dawn() { note(392, 0.14, 'sine', 0.05); note(587, 0.2, 'sine', 0.05, 0.1); },
};
