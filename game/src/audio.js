// Gobble Run — sound effects, all synthesized with WebAudio oscillators.
// No audio files: every gobble, ding and trombone is generated on the spot,
// so the game stays fully offline with zero assets to load.
'use strict';

const SoundFX = (() => {
  let ctx = null;

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  // One little beep with an envelope; the building block for everything else.
  function tone(freq, at, dur, type, vol, slideTo) {
    if (!ctx) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    unlock() { ensureContext(); },

    // The turkey's battle cry: two fast descending squawks.
    gobble() {
      if (!ensureContext()) return;
      tone(620, 0, 0.09, 'sawtooth', 0.06, 340);
      tone(540, 0.1, 0.09, 'sawtooth', 0.06, 300);
      tone(700, 0.2, 0.12, 'sawtooth', 0.05, 260);
    },

    jump() {
      if (!ensureContext()) return;
      tone(300, 0, 0.16, 'sine', 0.09, 640);
    },

    duck() {
      if (!ensureContext()) return;
      tone(500, 0, 0.12, 'sine', 0.07, 220);
    },

    // Corn collected: a bright two-note ding.
    corn() {
      if (!ensureContext()) return;
      tone(880, 0, 0.08, 'triangle', 0.1);
      tone(1318, 0.07, 0.14, 'triangle', 0.1);
    },

    nearMiss() {
      if (!ensureContext()) return;
      tone(1200, 0, 0.07, 'sine', 0.05, 1600);
    },

    // Hit an obstacle: a squawk and a thud.
    hit() {
      if (!ensureContext()) return;
      tone(760, 0, 0.14, 'sawtooth', 0.09, 180);
      tone(110, 0.02, 0.2, 'square', 0.1, 60);
    },

    // Caught: the saddest little trombone.
    caught() {
      if (!ensureContext()) return;
      tone(392, 0, 0.28, 'triangle', 0.1);
      tone(370, 0.3, 0.28, 'triangle', 0.1);
      tone(349, 0.6, 0.28, 'triangle', 0.1);
      tone(311, 0.9, 0.6, 'triangle', 0.1, 290);
    },

    // Escaped: a rising fanfare.
    escaped() {
      if (!ensureContext()) return;
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.11, 0.22, 'triangle', 0.1));
      tone(1318, 0.48, 0.4, 'triangle', 0.1);
    },
  };
})();
