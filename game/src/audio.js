// VERDANT ACRES — tiny WebAudio pops, no audio files.
let audioCtx = null;
let unlocked = false;

export function unlockAudio() {
  if (unlocked) return;
  try {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    audioCtx = new Ctor();
    unlocked = true;
  } catch {
    audioCtx = null;
  }
}

function pop(freq, dur, gain) {
  if (!audioCtx) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 0.6), t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playPlant() { pop(520, 0.12, 0.12); }
export function playWater() { pop(300, 0.18, 0.1); }
export function playHarvest() { pop(760, 0.16, 0.14); }
export function playClick() { pop(440, 0.07, 0.08); }
export function playDay() { pop(620, 0.2, 0.1); }
