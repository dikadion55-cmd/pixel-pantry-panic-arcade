// Pixel Pantry Panic — sound. Tiny WebAudio synth, no audio files.
// One clear job: short bleeps for catch, bonus, rotten and wave-up.

export function createSound() {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, dur, type = 'square', vol = 0.05, when = 0) {
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }
  return {
    unlock() { ensure(); },
    catch() { tone(660, 0.09); tone(880, 0.1, 'square', 0.04, 0.06); },
    recipe() { tone(523, 0.1); tone(659, 0.1, 'square', 0.05, 0.08); tone(784, 0.16, 'square', 0.05, 0.16); },
    rotten() { tone(140, 0.28, 'sawtooth', 0.07); tone(90, 0.3, 'sawtooth', 0.06, 0.08); },
    wave() { tone(392, 0.12); tone(523, 0.12, 'square', 0.05, 0.1); tone(659, 0.2, 'square', 0.05, 0.2); },
    gameover() { tone(330, 0.2, 'triangle', 0.06); tone(262, 0.25, 'triangle', 0.06, 0.18); tone(196, 0.4, 'triangle', 0.06, 0.36); },
  };
}
