/* Tuning arithmetic for "Why every piano is slightly out of tune on purpose".
   Works in the browser (window.Tuning) and in node (module.exports). No drawing, no sound. */
(function (root) {
  "use strict";
  const cents = (ratio) => 1200 * Math.log2(ratio);
  const ratio = (c) => Math.pow(2, c / 1200);

  const FIFTH = cents(3 / 2);          // 701.955...
  const THIRD = cents(5 / 4);          // 386.314...
  const COMMA = 12 * FIFTH - 8400;     // twelve fifths minus seven octaves, 23.460...
  const SYN = 4 * FIFTH - 2400 - THIRD; // four fifths minus two octaves minus a pure third, 21.506...
  const EVEN = COMMA / 12;             // 1.955: how much each fifth gives up in equal temperament

  // The chain of fifths. t[i] is how many cents fifth i is NARROWER than pure; negative means wider.
  const CHAIN = ["C", "G", "D", "A", "E", "B", "F♯", "C♯", "G♯", "E♭", "B♭", "F"];
  const FIFTH_NAMES = CHAIN.map((n, i) => `${n}–${CHAIN[(i + 1) % 12]}`);
  const WOLF = 8; // G♯–E♭, the usual home of the leftover in old tunings

  const fill = (v) => new Array(12).fill(v);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  function preset(name) {
    if (name === "pure") return fill(0);
    if (name === "even") return fill(EVEN);
    if (name === "pyth") { const t = fill(0); t[WOLF] = COMMA; return t; }
    if (name === "mean") { const t = fill(SYN / 4); t[WOLF] = COMMA - 11 * SYN / 4; return t; }
    throw new Error("unknown preset " + name);
  }
  // cents still left over: positive = the chain overshoots, negative = it falls short
  const leftover = (t) => COMMA - sum(t);
  const closed = (t) => Math.abs(leftover(t)) < 1e-6;
  // position of note k of the chain (0..12), in cents above the first C, octaves not removed
  function chain(t) { const p = [0]; for (let i = 0; i < 12; i++) p.push(p[i] + FIFTH - t[i]); return p; }
  // error of the major third built on chain note k: + = wider than 5:4
  const thirdErr = (t, k) => SYN - (t[k % 12] + t[(k + 1) % 12] + t[(k + 2) % 12] + t[(k + 3) % 12]);
  const fifthErr = (t, k) => -t[k % 12]; // + = wider than 3:2
  const mod = (x, m) => ((x % m) + m) % m;

  // Beats between the nearly matching partials of two harmonic tones.
  // For a pure ratio p:q (3:2, 5:4, 2:1), partial p of the low note meets partial q of the high one.
  const beats = (fLow, fHigh, p, q) => Math.abs(p * fLow - q * fHigh);

  // ---- stiff strings. f_n = n f0 sqrt(1 + B n^2), f0 = the same string with no stiffness.
  // Young 1952: about 1.2 cents at mode 2 of middle C, doubling every 8 semitones above.
  const B_C4 = (Math.pow(2, 2 * 1.2 / 1200) - 1) / 4;
  const stiffB = (semis) => B_C4 * Math.pow(2, semis / 8);
  const partial = (f1, n, B) => n * f1 * Math.sqrt((1 + B * n * n) / (1 + B)); // f1 = the sounding first partial
  const sharpness = (n, B) => cents(partial(1, n, B) / n); // cents above n x f1
  // cents above 2:1 at which partial m of the upper string meets partial 2m of the lower one
  function stretch(m, Blow, Bhigh) { return cents(partial(1, 2 * m, Blow) / partial(2, m, Bhigh)); }

  const C4 = 440 * Math.pow(2, -9 / 12);
  root.Tuning = { cents, ratio, FIFTH, THIRD, COMMA, SYN, EVEN, CHAIN, FIFTH_NAMES, WOLF, preset, leftover, closed, chain, thirdErr, fifthErr, beats, stiffB, partial, sharpness, stretch, C4, B_C4, mod, sum };
  if (typeof module !== "undefined") module.exports = root.Tuning;
})(typeof window !== "undefined" ? window : globalThis);
