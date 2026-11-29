// Tiny synthesized sound effects with the Web Audio API — no audio
// files, so the game stays fully offline. Sounds are short envelopes:
// a swing whoosh, a hit thud, a block tick, and a bell for the round.

export function createAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, gain, slideTo) {
    const ac = ensure(); if (!ac) return;
    const o = ac.createOscillator(); const g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, ac.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
    g.gain.setValueAtTime(gain, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
  }
  return {
    unlock: () => ensure(),
    swing: () => tone(620, 0.09, 'triangle', 0.06, 180),
    heavySwing: () => tone(300, 0.16, 'triangle', 0.09, 90),
    hit: () => { tone(160, 0.12, 'square', 0.12, 60); },
    block: () => tone(880, 0.06, 'square', 0.05, 700),
    special: () => { tone(220, 0.3, 'sawtooth', 0.07, 990); },
    bell: () => { tone(1175, 0.7, 'sine', 0.1); tone(1568, 0.5, 'sine', 0.05); },
    ko: () => { tone(392, 0.5, 'sawtooth', 0.1, 49); },
  };
}
