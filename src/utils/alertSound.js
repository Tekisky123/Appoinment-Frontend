/**
 * Web Audio API alert tone & mobile vibration utility
 * Unlocks audio context on user interaction so mobile browsers allow turn arrival chimes
 */

let sharedAudioCtx = null;

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
};

/**
 * Call during a user click/submit gesture to unlock browser audio playback
 */
export const unlockAudioContext = async () => {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      await ctx.resume();
    }
    return true;
  } catch {
    return false;
  }
};

/**
 * Plays a clear two-note government office chime
 */
const playSingleChime = (ctx, startTime) => {
  try {
    // Tone 1 (G5 - 784 Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(784, startTime);
    gain1.gain.setValueAtTime(0.001, startTime);
    gain1.gain.exponentialRampToValueAtTime(0.45, startTime + 0.03);
    gain1.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(startTime);
    osc1.stop(startTime + 0.36);

    // Tone 2 (C6 - 1046.5 Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(1046.5, startTime + 0.22);
    gain2.gain.setValueAtTime(0.001, startTime + 0.22);
    gain2.gain.exponentialRampToValueAtTime(0.55, startTime + 0.25);
    gain2.gain.exponentialRampToValueAtTime(0.001, startTime + 0.75);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(startTime + 0.22);
    osc2.stop(startTime + 0.76);
  } catch {
    // Ignore audio context restriction errors
  }
};

/**
 * Triggers repeating turn-arrival chime + mobile vibration pattern
 */
export const playTurnAlertSound = async (repeatCount = 3) => {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate([400, 150, 400, 150, 600]);
    }

    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    const now = ctx.currentTime;
    for (let i = 0; i < repeatCount; i++) {
      playSingleChime(ctx, now + i * 0.95);
    }
    return true;
  } catch {
    return false;
  }
};

/**
 * Short verification chime for "Test Alert Sound" button
 */
export const playTestAlertSound = async () => {
  return playTurnAlertSound(1);
};
