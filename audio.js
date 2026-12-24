/* One voice set at a time. Nothing sounds until a click or key press calls play(). */
(function () {
  "use strict";
  const ATTACK = 0.02, RELEASE = 0.07, MIN_GAP = 110; // s, s, ms
  const HARM = [1, 2, 3, 4, 5, 6, 7, 8];
  let ctx = null, master = null, analyser = null, wave = null;
  let cur = null, pending = null, pendingTimer = 0, lastStart = -1e9, endTimer = 0;
  let vol = 0.5;
  const subs = [];
  const tell = () => subs.forEach((f) => f(cur ? cur.spec : null));
  const gainFor = (v) => v * v * 0.6;

  function boot() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = gainFor(vol);
    const lim = ctx.createDynamicsCompressor();
    lim.threshold.value = -10; lim.ratio.value = 12; lim.attack.value = 0.003; lim.release.value = 0.2;
    analyser = ctx.createAnalyser(); analyser.fftSize = 1024;
    analyser.connect(master); master.connect(lim); lim.connect(ctx.destination);
    const re = new Float32Array(9), im = new Float32Array(9);
    HARM.forEach((n) => { im[n] = 1 / n; });
    wave = ctx.createPeriodicWave(re, im);
    return true;
  }

  // spec: { id, notes: [{ f, partials? : [ratio, ...] }], text, beat, hold }
  function start(spec) {
    lastStart = performance.now();
    release();
    const now = ctx.currentTime, out = ctx.createGain(), len = spec.hold ? 40 : 6;
    out.gain.setValueAtTime(0, now);
    out.gain.linearRampToValueAtTime(0.9 / spec.notes.length, now + ATTACK);
    if (!spec.hold) out.gain.setTargetAtTime(0.0001, now + 0.6, 2.2);
    out.connect(analyser);
    const voices = spec.notes.map((n) => {
      if (!n.partials) {
        const o = ctx.createOscillator(); o.setPeriodicWave(wave); o.frequency.value = n.f; o.connect(out); o.start(now);
        return [o];
      }
      const total = n.partials.reduce((s, _, i) => s + 1 / (i + 1), 0);
      return n.partials.map((r, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.value = n.f * r; g.gain.value = 1.3 / (i + 1) / total;
        o.connect(g); g.connect(out); o.start(now);
        return o;
      });
    });
    cur = { spec, out, voices };
    clearTimeout(endTimer);
    endTimer = setTimeout(stop, len * 1000);
    tell();
  }
  function release() {
    if (!cur) return;
    const c = cur, now = ctx.currentTime; cur = null;
    const g = c.out.gain;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(now); else { const v = g.value; g.cancelScheduledValues(now); g.setValueAtTime(v, now); }
    g.linearRampToValueAtTime(0, now + RELEASE);
    c.voices.flat().forEach((o) => o.stop(now + RELEASE + 0.02));
    setTimeout(() => c.out.disconnect(), (RELEASE + 0.1) * 1000);
  }
  function play(spec) {
    if (!boot()) return false;
    if (ctx.state !== "running") ctx.resume();
    clearTimeout(pendingTimer);
    pending = spec;
    const wait = MIN_GAP - (performance.now() - lastStart); // fast clicks: only the latest one sounds
    const go = () => { const s = pending; pending = null; if (s) start(s); };
    if (wait <= 0) go(); else pendingTimer = setTimeout(go, wait);
    return true;
  }
  function stop() {
    clearTimeout(pendingTimer); clearTimeout(endTimer); pending = null;
    if (cur) { release(); tell(); }
  }
  // Change the pitch of whatever is sounding, if it belongs to this exhibit.
  function retune(id, spec) {
    if (!cur || cur.spec.id !== id || spec.notes.length !== cur.voices.length) return;
    const now = ctx.currentTime;
    spec.notes.forEach((n, i) => cur.voices[i].forEach((o, j) => o.frequency.setTargetAtTime(n.f * (n.partials ? n.partials[j] : 1), now, 0.015)));
    cur.spec = spec; tell();
  }
  const buf = new Float32Array(1024);
  function level() {
    if (!cur || !analyser) return 0;
    analyser.getFloatTimeDomainData(buf);
    let s = 0; for (let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    return Math.sqrt(s / buf.length);
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", stop);

  window.Sound = {
    play, stop, retune, level,
    onchange: (f) => subs.push(f),
    playing: () => (cur ? cur.spec.id : null),
    voices: () => (cur ? cur.voices.flat().length : 0),
    volume(v) { vol = v; if (master) master.gain.setTargetAtTime(gainFor(v), ctx.currentTime, 0.02); }
  };
})();
