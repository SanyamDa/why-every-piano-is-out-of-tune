/* Drawn objects: brass, steel, wood and felt, lit from above. Canvas only, no images. */
(function () {
  "use strict";
  const T = window.Tuning, TAU = Math.PI * 2, RAD = Math.PI / 180;
  const PAPER = "#EDE6DA", MUTED = "#B9B0A1", BRASS = "#C2A25B";
  const SANS = '"Work Sans", system-ui, sans-serif', DISPLAY = '"Bodoni Moda", Didot, "Bodoni 72", Georgia, serif';

  function fit(canvas, w, h) {
    const d = Math.min(3, window.devicePixelRatio || 1);
    const W = Math.round(w * d), H = Math.round(h * d);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; canvas.style.height = h + "px"; }
    const c = canvas.getContext("2d");
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    return c;
  }
  function rng(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  // ---- felt: a tiled patch of red wool fibres
  let feltTile = null;
  function felt(c) {
    if (!feltTile) {
      feltTile = document.createElement("canvas"); feltTile.width = feltTile.height = 128;
      const g = feltTile.getContext("2d"), r = rng(45);
      g.fillStyle = "#A3202A"; g.fillRect(0, 0, 128, 128);
      for (let i = 0; i < 1500; i++) {
        const x = r() * 128, y = r() * 128, a = r() * TAU, l = 2 + r() * 6;
        g.strokeStyle = r() > 0.5 ? `rgba(224,78,78,${0.08 + r() * 0.2})` : `rgba(62,4,12,${0.1 + r() * 0.24})`;
        g.lineWidth = 0.5 + r() * 0.7;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + 1) * l, y + Math.sin(a + 1) * l); g.stroke();
      }
    }
    return c.createPattern(feltTile, "repeat");
  }
  function feltBox(c, x, y, w, h, up) {
    if (h < 0.4) return;
    c.save();
    c.shadowColor = "rgba(0,0,0,.7)"; c.shadowBlur = 7; c.shadowOffsetY = 3;
    c.fillStyle = "#7E1620"; const r = Math.min(3, h / 2);
    c.beginPath(); c.roundRect(x, y, w, h, up ? [r, r, 0, 0] : [0, 0, r, r]); c.fill();
    c.shadowColor = "transparent"; c.fillStyle = felt(c); c.fill();
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, "rgba(255,190,170,.20)"); g.addColorStop(0.3, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.42)");
    c.fillStyle = g; c.fill();
    c.fillStyle = "rgba(255,200,180,.28)"; if (h > 3) c.fillRect(x + 1, up ? y : y + h - 1, w - 2, 1);
    c.restore();
  }

  // ---- brass, as if turned on a lathe
  const STOPS = [[0, "#F6E3A8"], [0.07, "#C9A657"], [0.17, "#7D5F27"], [0.27, "#B08F46"], [0.35, "#E9D08C"], [0.43, "#9A7A36"], [0.54, "#927137"], [0.64, "#A88640"], [0.72, "#D9BC72"], [0.8, "#8A6A2C"], [0.9, "#C4A152"], [1, "#F6E3A8"]];
  function brassConic(c, x, y) {
    if (!c.createConicGradient) { const l = c.createLinearGradient(x - 200, y - 200, x + 200, y + 200); STOPS.forEach((s) => l.addColorStop(s[0], s[1])); return l; }
    const g = c.createConicGradient(-Math.PI / 2 - 0.35, x, y); STOPS.forEach((s) => g.addColorStop(s[0], s[1])); return g;
  }
  function brassV(c, y0, y1) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    [[0, "#F3DFA4"], [0.18, "#D0AF62"], [0.5, "#8E6E30"], [0.8, "#5B4319"], [1, "#A3823F"]].forEach((s) => g.addColorStop(s[0], s[1])); return g;
  }
  // a square-headed steel tuning pin, seen from the end
  function pin(c, x, y, r, turn) {
    c.save();
    c.shadowColor = "rgba(0,0,0,.65)"; c.shadowBlur = r * 0.9; c.shadowOffsetY = r * 0.5;
    let g = c.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
    g.addColorStop(0, "#E9EAEC"); g.addColorStop(0.45, "#8D9196"); g.addColorStop(1, "#2C2F33");
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.shadowColor = "transparent";
    c.translate(x, y); c.rotate(turn || 0);
    const s = r * 0.62;
    g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, "#F7F7F5"); g.addColorStop(0.5, "#A9ADB1"); g.addColorStop(1, "#54585D");
    c.fillStyle = g; c.fillRect(-s, -s, 2 * s, 2 * s);
    c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 0.7; c.strokeRect(-s, -s, 2 * s, 2 * s);
    c.restore();
  }

  // a note name with its sharp or flat tucked in close
  function noteName(c, name, x, y, fs) {
    const letter = name[0], acc = name[1];
    c.textAlign = "left"; c.font = `600 ${fs}px ${DISPLAY}`; const a = c.measureText(letter).width;
    if (!acc) { c.fillText(letter, x - a / 2, y); return; }
    c.font = `500 ${fs * 0.78}px ${SANS}`; const b = c.measureText(acc).width * 0.86, x0 = x - (a + b) / 2;
    c.fillText(acc, x0 + a - fs * 0.02, y - fs * 0.16); c.font = `600 ${fs}px ${DISPLAY}`; c.fillText(letter, x0, y);
  }

  // ---- the ring of twelve fifths
  const EXAGGERATE = 15;
  function ringGeometry(w, S) {
    const k = (S.trueSize ? 1 : EXAGGERATE) * 360 / 8400; // drawn degrees per cent
    const band = w * 0.08, R = w * 0.288, cx = w / 2;
    const ang = [0];
    for (let i = 0; i < 12; i++) ang.push(ang[i] + Math.max(1.5, 30 + (T.EVEN - S.t[i]) * k));
    const over = ang[12] - 360;
    const step = band * 1.1 * Math.max(0, Math.min(1, T.leftover(S.t) / 9));
    const cy = w * 0.89 - (R + step * 0.5 + band); // the ring always rests on the plinth
    return { k, band, R, cx, cy, ang, over, step, rad: (a) => R + step * (a / Math.max(ang[12], 1)) };
  }
  function band(c, G, a0, a1, inn, out) {
    const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 1.5));
    c.beginPath();
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, q = (a - 90) * RAD, r = G.rad(a) + out; c.lineTo(G.cx + Math.cos(q) * r, G.cy + Math.sin(q) * r); }
    for (let i = n; i >= 0; i--) { const a = a0 + (a1 - a0) * i / n, q = (a - 90) * RAD, r = Math.max(4, G.rad(a) + inn); c.lineTo(G.cx + Math.cos(q) * r, G.cy + Math.sin(q) * r); }
    c.closePath();
  }
  function ring(canvas, w, S) {
    const h = Math.round(w * 0.965), c = fit(canvas, w, h), G = ringGeometry(w, S), B = G.band;
    const at = (a, r) => { const q = (a - 90) * RAD; return [G.cx + Math.cos(q) * r, G.cy + Math.sin(q) * r]; };
    const foot = w * 0.89;
    plinth(c, w, h, foot);

    // shadow on the wall behind
    c.save(); c.globalAlpha = 0.6; c.shadowColor = "#000"; c.shadowBlur = w * 0.05; c.shadowOffsetX = w * 0.012; c.shadowOffsetY = w * 0.035;
    c.fillStyle = "#17120a"; band(c, G, 0, G.ang[12], 0, B); c.fill(); c.restore();

    // felt linings: how far each fifth is from pure. Inside the ring = narrow, outside = wide.
    const per = w * 0.0031;
    for (let i = 0; i < 12; i++) {
      const v = S.t[i]; if (Math.abs(v) < 0.02) continue;
      const room = v > 0 ? w * 0.115 : Math.max(4, w * 0.47 - G.rad(G.ang[i + 1]) - B); // stay inside the picture
      const th = Math.min(room, Math.abs(v) * per);
      c.save(); band(c, G, G.ang[i] + 0.7, G.ang[i + 1] - 0.7, v > 0 ? -th : B - 1, v > 0 ? 1 : B + th);
      c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 5; c.shadowOffsetY = 2; c.fillStyle = "#8d1a24"; c.fill();
      c.shadowColor = "transparent"; c.fillStyle = felt(c); c.fill(); c.restore();
    }
    // the gap, if the chain falls short: bare felt where brass should be
    if (G.over < -0.05) {
      c.save(); band(c, G, G.ang[12], Math.min(360, G.ang[12] - G.over), B * 0.12, B * 0.88); c.fillStyle = felt(c); c.fill();
      c.strokeStyle = "rgba(0,0,0,.5)"; c.stroke(); c.restore();
    }

    const conic = brassConic(c, G.cx, G.cy), tone = rng(7);
    for (let i = 0; i < 12; i++) {
      const a0 = G.ang[i] + (i ? 0.22 : 0), a1 = G.ang[i + 1] - (i < 11 ? 0.22 : 0), d = tone() - 0.5;
      c.save();
      if (i === 11 && G.step > 0 && G.step < B * 1.05) { c.shadowColor = "rgba(0,0,0,.8)"; c.shadowBlur = 10; c.shadowOffsetY = 3; }
      band(c, G, a0, a1, 0, B); c.fillStyle = conic; c.fill();
      c.shadowColor = "transparent"; c.clip();
      c.fillStyle = d > 0 ? `rgba(255,236,190,${d * 0.2})` : `rgba(30,16,0,${-d * 0.34})`; c.fill();
      // rounded edges: dark inside lip, light along the crown, dark outer lip
      const edge = (o, wd, col) => { c.beginPath(); for (let a = a0 - 1; a <= a1 + 1; a += 1) { const p = at(a, G.rad(a) + o); c.lineTo(p[0], p[1]); } c.lineWidth = wd; c.strokeStyle = col; c.stroke(); };
      edge(B * 0.02, B * 0.16, "rgba(28,16,2,.55)"); edge(B * 0.98, B * 0.12, "rgba(28,16,2,.5)");
      edge(B * 0.86, B * 0.05, "rgba(255,244,206,.55)"); edge(B * 0.14, B * 0.03, "rgba(255,240,196,.28)");
      for (let q = 0.24; q < 0.8; q += 0.08) edge(B * q, 0.5, "rgba(40,24,4,.13)");
      const m = (a0 + a1) / 2; // light falls from above
      const lit = Math.cos(m * RAD);
      c.fillStyle = lit > 0 ? `rgba(255,240,205,${lit * 0.1})` : `rgba(8,4,0,${-lit * 0.12})`; band(c, G, a0, a1, 0, B); c.fill();
      c.restore();
      if (S.sel === i) { c.save(); band(c, G, a0, a1, 1, B - 1); c.lineWidth = 2.5; c.strokeStyle = "#FFF8E8"; c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 4; c.stroke(); c.restore(); }
    }
    // whatever runs past the start is covered in felt
    if (G.over > 0.05) {
      c.save(); band(c, G, Math.max(360, G.ang[11]), G.ang[12], B * 0.06, B * 0.94);
      c.fillStyle = "#8d1a24"; c.fill(); c.fillStyle = felt(c); c.fill(); c.lineWidth = 1; c.strokeStyle = "rgba(40,0,4,.7)"; c.stroke(); c.restore();
    }
    // pins and engraved names
    const fs = Math.max(13, B * 0.5);
    c.textAlign = "center"; c.textBaseline = "middle";
    const closed = Math.abs(T.leftover(S.t)) < 1e-6;
    for (let i = 0; i <= 12; i++) {
      if (i === 12 && closed) break;
      const last = i === 12, a = G.ang[i], pa = last ? a - 2.4 : i === 0 ? 2.4 : a, r = G.rad(a) + B / 2;
      const P = at(pa, r); pin(c, P[0], P[1], B * 0.16, (a + S.t[Math.min(i, 11)] * 6) * RAD);
      const room = last ? 9 : Math.min(9.5, (G.ang[Math.min(i + 1, 12)] - a) * 0.5);
      const N = at(last ? a - room : pa + room, r);
      if (last && G.over > 0 && G.over < 12) continue; // the end C is labelled outside instead
      c.save(); c.translate(N[0], N[1]);
      const name = T.CHAIN[i % 12];
      c.fillStyle = "rgba(255,244,210,.5)"; noteName(c, name, 0.6, 1.2, fs);
      c.fillStyle = G.over > 0 && (last || a + room > 360) ? "#FFF3E0" : "#1E1403"; noteName(c, name, 0, 0, fs); c.restore();
    }
    if (G.over > 0 && !closed) { // tag for the far end
      const p = at(G.ang[12] + 1.5, G.rad(G.ang[12]) + B * 0.62), right = G.over < 150;
      c.font = `500 ${Math.max(12, w * 0.021)}px ${SANS}`; c.fillStyle = PAPER; c.textAlign = right ? "left" : "right";
      if (p[0] + 12 + c.measureText("the C you land on").width < w && right) c.fillText("the C you land on", p[0] + 8, p[1]);
    }
    return G;
  }
  function plinth(c, w, h, foot) {
    const y0 = foot - w * 0.02, y1 = h, a = w * 0.17, b = w * 0.1;
    let g = c.createLinearGradient(0, y0, 0, y0 + w * 0.055);
    g.addColorStop(0, "#3A342B"); g.addColorStop(1, "#5A5144");
    c.fillStyle = g; c.beginPath(); c.moveTo(a, y0); c.lineTo(w - a, y0); c.lineTo(w - b, y0 + w * 0.055); c.lineTo(b, y0 + w * 0.055); c.closePath(); c.fill();
    g = c.createRadialGradient(w / 2, y0 + w * 0.02, 2, w / 2, y0 + w * 0.02, w * 0.36);
    g.addColorStop(0, "rgba(255,232,190,.42)"); g.addColorStop(1, "rgba(0,0,0,.55)"); c.fillStyle = g; c.fill();
    g = c.createLinearGradient(0, y0 + w * 0.055, 0, y1); g.addColorStop(0, "#2C2822"); g.addColorStop(1, "#0E0E10");
    c.fillStyle = g; c.fillRect(b, y0 + w * 0.055, w - 2 * b, y1 - y0 - w * 0.055);
    c.fillStyle = "rgba(255,238,205,.4)"; c.fillRect(b, y0 + w * 0.055, w - 2 * b, 1);
    c.save(); c.translate(w / 2, y0 + w * 0.022); c.scale(1, 0.1);
    g = c.createRadialGradient(0, 0, 0, 0, 0, w * 0.2); g.addColorStop(0, "rgba(0,0,0,.95)"); g.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = g; c.fillRect(-w * 0.2, -w * 0.2, w * 0.4, w * 0.4); c.restore();
  }

  // ---- felt gauge: pads of felt measure cents from pure. Up = wide, down = narrow.
  // items: { label, v (cents), hl, ghost }. o.scale = pixels for o.max cents; o.up and o.down = room above and below the rail.
  function gauge(canvas, w, items, o) {
    const max = o.max, up = o.up, scale = o.scale || o.up, down = o.down || 0, top = 22, foot = 26 + (down ? 18 : 0), h = top + up + down + foot;
    const c = fit(canvas, w, h), n = items.length, cw = w / n, base = top + up, fs = cw < 30 ? 11 : 13;
    const pad = Math.min(cw * 0.66, o.wide || 46);
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    items.forEach((it, i) => {
      const x = cw * (i + 0.5);
      if (it.hl) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "rgba(255,236,200,.02)"); g.addColorStop(1, "rgba(255,236,200,.17)"); c.fillStyle = g; c.fillRect(cw * i + 1, 0, cw - 2, h); }
      if (it.ghost) {
        c.save(); c.setLineDash([3, 4]); c.strokeStyle = "#8d8576"; c.strokeRect(x - pad / 2, base - up * 0.5, pad, up * 0.5); c.restore();
        c.font = `500 ${fs}px ${SANS}`; c.fillStyle = MUTED; c.fillText("?", x, base - up * 0.2);
      } else {
        const room = it.v >= 0 ? up : down, px = Math.min(room, Math.abs(it.v) / max * scale);
        feltBox(c, x - pad / 2, it.v >= 0 ? base - px : base + 3, pad, px, it.v >= 0);
        if (Math.abs(it.v) / max * scale > room + 0.5) { // taller than the case: show a cut
          const y = it.v >= 0 ? base - px + 14 : base + px - 10; c.fillStyle = "#0E0E10";
          for (const q of [0, 7]) { c.beginPath(); c.moveTo(x - pad / 2 - 2, y + q + 4); c.lineTo(x + pad / 2 + 2, y + q - 4); c.lineTo(x + pad / 2 + 2, y + q - 1); c.lineTo(x - pad / 2 - 2, y + q + 7); c.fill(); }
        }
        c.font = `600 ${fs}px ${SANS}`; c.fillStyle = PAPER;
        const s = fmt(it.v, o.dp === undefined ? (cw < 34 ? 0 : 1) : o.dp);
        c.fillText(s, x, it.v >= 0 ? base - px - 7 : base + 3 + px + 14);
      }
      c.font = `500 ${Math.max(12, fs)}px ${SANS}`; c.fillStyle = it.hl ? "#FFF8E8" : MUTED; c.fillText(it.label, x, h - 6);
    });
    c.fillStyle = brassV(c, base, base + 3); c.fillRect(0, base, w, 3);
    if (o.mean !== undefined && o.mean !== null) {
      const y = base - o.mean / max * up; c.save(); c.setLineDash([7, 5]); c.strokeStyle = PAPER; c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); c.restore();
    }
  }
  function fmt(v, dp) { const s = Math.abs(v).toFixed(dp); return +s === 0 ? "0" : (v > 0 ? "+" : "−") + s; }

  // ---- two strings over a lit soundboard
  function strings(canvas, w, S, env) {
    const h = w < 560 ? 190 : 250, c = fit(canvas, w, h), r = rng(9);
    let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#6A4A2B"); g.addColorStop(1, "#38240F"); c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) { const y = r() * h; c.strokeStyle = r() > 0.5 ? `rgba(226,176,116,${r() * 0.13})` : `rgba(0,0,0,${r() * 0.2})`; c.lineWidth = 0.6 + r() * 1.4; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.3, y + r() * 8 - 4, w * 0.7, y + r() * 8 - 4, w, y + r() * 6 - 3); c.stroke(); }
    const x0 = w < 560 ? 74 : 132, x1 = w - (w < 560 ? 26 : 60), ys = [h * 0.7, h * 0.34];
    g = c.createLinearGradient(0, 0, x0 - 18, 0); g.addColorStop(0, "#0B0B0C"); g.addColorStop(1, "#1E1D1F"); c.fillStyle = g; c.fillRect(0, 0, x0 - 18, h);
    c.fillStyle = "rgba(255,240,210,.12)"; c.fillRect(x0 - 19, 0, 1, h);
    for (const x of [x0, x1]) { c.save(); c.shadowColor = "#000"; c.shadowBlur = 12; c.shadowOffsetX = 3; c.shadowOffsetY = 5; const b = c.createLinearGradient(x - 7, 0, x + 7, 0); [[0, "#6B5021"], [0.3, "#F0DA9C"], [0.6, "#A8863F"], [1, "#4A3512"]].forEach((s) => b.addColorStop(s[0], s[1])); c.fillStyle = b; c.beginPath(); c.roundRect(x - 7, h * 0.12, 14, h * 0.78, 5); c.fill(); c.restore(); }
    ys.forEach((y, i) => {
      const px = x0 * 0.36, turn = i ? S.cents * 1.6 * RAD : 0.5, th = i ? 2 : 2.8;
      // wall shadow of the string, then the string itself
      c.strokeStyle = "rgba(0,0,0,.55)"; c.lineWidth = th + 1; c.beginPath(); c.moveTo(px, y + 9); c.lineTo(w, y + 13); c.stroke();
      const amp = env === null ? 0 : (h * 0.052) * env;
      if (amp > 0.3) {
        for (let k = 3; k >= 1; k--) { const q = amp * k / 3; c.fillStyle = `rgba(235,232,222,${0.1 + 0.05 * (3 - k)})`; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y - 2 * q, x1, y); c.quadraticCurveTo((x0 + x1) / 2, y + 2 * q, x0, y); c.fill(); }
      }
      const sg = c.createLinearGradient(0, y - th, 0, y + th); sg.addColorStop(0, "#FBFAF5"); sg.addColorStop(0.45, "#B9BABA"); sg.addColorStop(1, "#4C4F52");
      c.strokeStyle = sg; c.lineWidth = th; c.beginPath(); c.moveTo(px, y - 8); c.lineTo(x0, y);
      if (amp > 0.3) { c.moveTo(x1, y); c.lineTo(w, y + 1); } else c.lineTo(w, y + 1);
      c.stroke();
      // coils round the pin
      c.strokeStyle = "#C9CACA"; c.lineWidth = 1.6; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(px, y, 12 + k * 2.2, 0, TAU); c.stroke(); }
      if (i) lever(c, px, y, turn, w < 560 ? 0.62 : 1);
      pin(c, px, y, 10, turn);
      c.font = `600 ${w < 560 ? 13 : 15}px ${SANS}`; c.textAlign = "left"; c.fillStyle = PAPER; c.shadowColor = "#000"; c.shadowBlur = 5;
      c.fillText(S.names[i], x0 + 18, y - 13); c.shadowBlur = 0; c.shadowColor = "transparent";
    });
  }
  function lever(c, x, y, turn, s) { // tuning lever on the upper pin
    c.save(); c.translate(x, y); c.rotate(turn - 1.25); c.shadowColor = "rgba(0,0,0,.7)"; c.shadowBlur = 8; c.shadowOffsetY = 5;
    c.fillStyle = "#83878B"; c.beginPath(); c.roundRect(0, -3.5 * s, 34 * s, 7 * s, 3); c.fill();
    const g = c.createLinearGradient(0, -7, 0, 7); g.addColorStop(0, "#B9793F"); g.addColorStop(0.5, "#6E3F1C"); g.addColorStop(1, "#331A09");
    c.fillStyle = g; c.beginPath(); c.roundRect(30 * s, -7 * s, 52 * s, 14 * s, 7 * s); c.fill(); c.restore();
  }

  // ---- where two partials ought to meet: comb of partials, then a lens on the pair
  function meet(canvas, w, S) {
    const small = w < 560, h = small ? 278 : 262, c = fit(canvas, w, h), L = small ? 4 : 96, X1 = w - 10;
    const fmax = S.p * S.lo * 1.22, X = (f) => L + (X1 - L) * f / fmax, yA = small ? 34 : 34, yB = small ? 102 : 86;
    c.textBaseline = "alphabetic"; c.font = `500 13px ${SANS}`; c.textAlign = "left"; c.fillStyle = MUTED;
    c.fillText(small ? S.names[0].split(" ")[0] + ": lower string" : "Lower string", 0, small ? yA - 20 : yA + 5); c.fillText(small ? S.names[1].split(" ")[0] + ": upper string" : "Upper string", 0, small ? yB - 20 : yB + 5);
    const row = (f, y, hit) => {
      c.strokeStyle = "rgba(237,230,218,.2)"; c.lineWidth = 1; c.beginPath(); c.moveTo(L, y); c.lineTo(X1, y); c.stroke();
      for (let n = 1; n * f < fmax * 0.995; n++) { const x = X(n * f), on = n === hit; c.fillStyle = on ? PAPER : "#8D8576"; c.fillRect(x - 1.5, y - 10, 3, 20); c.textAlign = "center"; c.font = `${on ? 600 : 500} 13px ${SANS}`; c.fillText(n, x, y + 25); }
    };
    row(S.lo, yA, S.p); row(S.hi, yB, S.q);
    // lens
    const xm = X(S.p * S.lo), y0 = small ? 152 : 136, y1 = h - 34, a = small ? 4 : w * 0.16, b = small ? w - 4 : w * 0.84, mid = (a + b) / 2, span = 36; // Hz either side
    c.strokeStyle = "rgba(237,230,218,.32)"; c.beginPath(); c.moveTo(xm - 6, yB + 32); c.lineTo(a, y0); c.moveTo(xm + 6, yB + 32); c.lineTo(b, y0); c.stroke();
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#211E1A"); g.addColorStop(1, "#15140F"); c.fillStyle = g; c.fillRect(a, y0, b - a, y1 - y0);
    c.strokeStyle = "rgba(194,162,91,.7)"; c.strokeRect(a + 0.5, y0 + 0.5, b - a - 1, y1 - y0 - 1);
    const Z = (d) => mid + (b - a) / 2 * d / span, d = S.q * S.hi - S.p * S.lo, xl = Z(0), xh = Z(d);
    c.save(); c.beginPath(); c.rect(a, y0, b - a, y1 - y0); c.clip();
    if (Math.abs(xh - xl) > 1) { c.fillStyle = felt(c); c.fillRect(Math.min(xl, xh), y0 + 14, Math.abs(xh - xl), y1 - y0 - 28); c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(Math.min(xl, xh), y0 + 14, Math.abs(xh - xl), y1 - y0 - 28); }
    const post = (x, light) => { const q = c.createLinearGradient(x - 2, 0, x + 2, 0); (light ? ["#8f9295", "#fff", "#5a5d60"] : ["#7c5e28", "#F4E2AC", "#5b4319"]).forEach((s, i) => q.addColorStop(i / 2, s)); c.fillStyle = q; c.fillRect(x - 2, y0 + (light ? 6 : 14), 4, y1 - y0 - (light ? 20 : 20)); };
    post(xl, false); post(xh, true); c.restore();
    c.font = `500 13px ${SANS}`; c.fillStyle = PAPER;
    const right = d >= 0; // keep the two labels on opposite sides
    c.textAlign = right ? "right" : "left"; c.fillText(`${S.p} × ${S.lo.toFixed(2)}`, xl + (right ? -10 : 10), y1 - 12); 
    c.textAlign = right ? "left" : "right"; c.fillText(`${S.q} × ${S.hi.toFixed(2)}`, xh + (right ? 10 : -10), y0 + 20);
    c.textAlign = "center"; c.fillStyle = MUTED; c.fillText(small ? "Magnified: 72 Hz across" : "Magnified: this window is 72 Hz wide", (a + b) / 2, h - 10);
  }

  // ---- loudness of the meeting pair over three seconds
  function beat(canvas, w, fb) {
    const h = 104, c = fit(canvas, w, h), mid = 42, A = 32, secs = 3;
    const g = c.createLinearGradient(0, mid - A, 0, mid + A); g.addColorStop(0, "#F5E7BE"); g.addColorStop(0.5, "#B7954E"); g.addColorStop(1, "#6B5021");
    c.fillStyle = g; c.beginPath(); const n = Math.floor(w * 2), e = (i) => Math.abs(Math.cos(Math.PI * fb * secs * i / n)) * A + 0.8;
    for (let i = 0; i <= n; i++) c.lineTo(i / 2, mid - e(i)); for (let i = n; i >= 0; i--) c.lineTo(i / 2, mid + e(i)); c.fill();
    c.font = `500 13px ${SANS}`; c.fillStyle = MUTED;
    for (let s = 0; s <= secs; s++) { const x = Math.min(w - 1, Math.max(1, w * s / secs)); c.fillRect(x - 0.5, mid + A + 5, 1, 6); c.textAlign = s === 0 ? "left" : s === secs ? "right" : "center"; c.fillText(s === 0 ? "0 s" : s + " s", x, h - 5); }
  }

  window.Draw = { fit, ring, ringGeometry, gauge, strings, meet, beat, fmt, felt, EXAGGERATE };
})();
