// Tiny WebAudio synth for The Archivist's Study: clicks with weight,
// pickup chimes, lock clunks, a wrong-code buzz and the door's creak.
// No audio files, no network — every sound is made here.

let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, { type = "sine", at = 0, dur = 0.16, gain = 0.16, slideTo = null } = {}) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst({ at = 0, dur = 0.09, gain = 0.12, freq = 900 } = {}) {
  const ac = ensureContext();
  if (!ac || !enabled) return;
  const t0 = ac.currentTime + at;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { noiseBurst({ dur: 0.05, gain: 0.08, freq: 1600 }); tone(520, { type: "triangle", dur: 0.07, gain: 0.06 }); },
  examine() { tone(392, { type: "triangle", dur: 0.12, gain: 0.08 }); tone(587, { type: "triangle", at: 0.07, dur: 0.14, gain: 0.07 }); },
  pickup() { [659, 880, 1318].forEach((f, i) => tone(f, { at: i * 0.08, dur: 0.2, gain: 0.11 })); },
  drawer() { noiseBurst({ dur: 0.28, gain: 0.14, freq: 420 }); tone(140, { type: "sawtooth", dur: 0.28, gain: 0.05, slideTo: 90 }); },
  screw() { [0, 0.13, 0.26].forEach((at) => noiseBurst({ at, dur: 0.06, gain: 0.1, freq: 2400 })); },
  keypadBeep() { tone(1175, { type: "square", dur: 0.07, gain: 0.05 }); },
  dialTurn() { noiseBurst({ dur: 0.06, gain: 0.13, freq: 700 }); tone(220, { type: "triangle", dur: 0.09, gain: 0.09 }); },
  unlock() {
    noiseBurst({ dur: 0.1, gain: 0.2, freq: 500 });
    tone(196, { type: "triangle", dur: 0.22, gain: 0.16 });
    [784, 1046].forEach((f, i) => tone(f, { at: 0.1 + i * 0.1, dur: 0.26, gain: 0.12 }));
  },
  denied() { tone(160, { type: "sawtooth", dur: 0.24, gain: 0.1 }); tone(138, { type: "sawtooth", at: 0.05, dur: 0.26, gain: 0.1 }); },
  reveal() { [523, 659, 784, 1046].forEach((f, i) => tone(f, { at: i * 0.11, dur: 0.34, gain: 0.09 })); },
  door() {
    tone(98, { type: "sawtooth", dur: 1.1, gain: 0.09, slideTo: 164 });
    noiseBurst({ at: 0.15, dur: 0.7, gain: 0.07, freq: 300 });
    [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, { at: 0.55 + i * 0.13, dur: 0.5, gain: 0.11 }));
  },
};

export function setSoundEnabled(on) {
  enabled = on;
  if (on) ensureContext();
}
export function soundEnabled() {
  return enabled;
}
