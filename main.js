(function () {
  "use strict";
  const T = window.Tuning, D = window.Draw, A = window.Sound;
  const $ = (id) => document.getElementById(id), $$ = (q, r) => [...(r || document).querySelectorAll(q)];
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const width = (c) => Math.max(200, Math.floor(c.parentNode.getBoundingClientRect().width - parseFloat(getComputedStyle(c.parentNode).paddingLeft) - parseFloat(getComputedStyle(c.parentNode).paddingRight)));
  const say = (id) => { let last = ""; return (m) => { if (m !== last) { last = m; $(id).textContent = m; } }; };
  // cents for prose: no trailing noise, three decimals only for the equal-tempered 1.955
  const c2 = (v) => { const a = Math.abs(v); return Math.abs(a - T.EVEN) < 1e-6 ? "1.955" : a.toFixed(2).replace(/\.00$/, ""); };
  const miss = (v, word) => (Math.abs(v) < 0.005 ? "pure" : `${c2(v)} cents ${word || (v > 0 ? "wide" : "narrow")}`);
  const hz = (f) => f.toFixed(1);
  const acc = (s) => s.replace(/[♯♭]/g, (m) => `<span class="acc">${m}</span>`);
  const spoken = (s) => s.replace(/♯/g, " sharp").replace(/♭/g, " flat").replace(/–/g, " to ");

  // ================================================================ 45.1 the ring
  const S = { t: T.preset("pure"), sel: 0, preset: "pure", trueSize: false };
  let shown = S.t.slice(), tween = 0, ringG = null;
  const ringSay = say("ring-live");

  function thirdsFacts() {
    const closed = T.closed(S.t), errs = [];
    for (let k = 0; k < 12; k++) errs.push(!closed && k + 4 > 12 ? null : T.thirdErr(S.t, k));
    return { closed, errs };
  }
  const worst = (list) => list.reduce((b, v, i) => (v !== null && (b < 0 || Math.abs(v) > Math.abs(list[b]) + 1e-9) ? i : b), -1);

  // On an open ring the last three thirds straddle the break, so those chords have no fixed size.
  const chordReady = () => T.closed(S.t) || S.sel + 4 <= 12;

  function drawRing() {
    ringG = D.ring($("ring-c"), width($("ring-c")), { t: shown, sel: S.sel, trueSize: S.trueSize });
    $("ring-stage").style.setProperty("--cy", ringG.cy + "px");
  }
  function drawThirds() {
    const f = thirdsFacts(), cv = $("thirds-c"), w = width(cv), roomy = w > 560;
    D.gauge(cv, w, T.CHAIN.map((n, k) => ({ label: n, v: f.errs[k] === null ? 0 : f.errs[k], ghost: f.errs[k] === null, hl: k === S.sel })),
      { max: 45, up: roomy ? 150 : 120, down: f.errs.some((v) => v < -0.05) ? (roomy ? 60 : 50) : 0, mean: f.closed ? T.sum(f.errs) / 12 : null });
  }
  function paintRing(msg) {
    const left = T.leftover(S.t), f = thirdsFacts();
    $("rr-n").textContent = f.closed ? "Closed" : c2(left); $("rr-n").classList.toggle("word", f.closed || Math.abs(left) >= 100);
    $("rr-u").textContent = f.closed ? "no cents left over" : left > 0 ? "cents left over" : "cents short";
    $("ring-stage").style.setProperty("--settle", f.closed ? 1 : 0);
    $("rr-s").textContent = f.closed ? "" : S.trueSize ? "drawn at true size" : "drawn 15 times too large";
    $("r-left").textContent = f.closed ? "nothing" : `${c2(left)} cents${left < 0 ? " short" : ""}`;
    const fe = S.t.map((v) => -v), i5 = worst(fe), i3 = worst(f.errs), same = (l, i) => l.every((v) => v !== null && Math.abs(Math.abs(v) - Math.abs(l[i])) < 0.005);
    $("r-w5").textContent = same(fe, i5) ? (Math.abs(fe[i5]) < 0.005 ? "all pure" : `all ${miss(fe[i5])}`) : `${T.FIFTH_NAMES[i5]}, ${miss(fe[i5])}`;
    const third = (k) => `${T.CHAIN[k]}–${T.CHAIN[(k + 4) % 12]}`;
    $("r-w3").textContent = same(f.errs.filter((v) => v !== null), i3 > 8 ? 0 : i3) ? `all ${miss(f.errs[i3])}` : `${third(i3)}, ${miss(f.errs[i3])}`;
    $("thirds-mean").innerHTML = f.closed
      ? `<strong>${c2(T.sum(f.errs) / 12)}</strong> cents wide on average (dashed line), counting narrow as minus.`
      : "Three thirds straddle the break, so they have no fixed size yet. Close the ring to see the average.";

    $("r-avg").textContent = f.closed ? miss(T.sum(f.errs) / 12) : "close the ring first";

    const all = S.t.every((v) => Math.abs(v - S.t[0]) < 1e-9), sAll = $("s-all");
    if (all) sAll.value = S.t[0]; else sAll.value = clamp(T.sum(S.t) / 12, 0, 6);
    $("o-all").textContent = all ? `${S.t[0] < 0 ? "−" : ""}${c2(S.t[0])} cents` : "uneven";
    sAll.setAttribute("aria-valuetext", all ? `${c2(S.t[0])} cents each` : "the fifths are uneven; moving this makes them all alike");

    const v = S.t[S.sel], name = T.FIFTH_NAMES[S.sel];
    $("sel-name").innerHTML = acc(name);
    $("s-one").value = clamp(v, -45, 25);
    $("o-one").textContent = miss(-v);
    $("s-one").setAttribute("aria-valuetext", `${spoken(name)}: ${miss(-v)}`);
    const want = v + left, fits = want >= -45 && want <= 25;
    $("b-dump").disabled = f.closed || !fits;
    $("b-dump").textContent = f.closed ? "Nothing left to put anywhere" : fits ? (left > 0 ? "Put the whole leftover here" : "Let this one make up the shortfall") : "Too much for one fifth to take";
    $("h-fifth").textContent = `The fifth ${name}`;
    $("h-chord").textContent = chordReady() ? `Major chord on ${T.CHAIN[S.sel]}` : "Close the ring to hear this chord";
    $("b-chord").disabled = !chordReady();
    $$("#ring-presets button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.p === S.preset)));
    drawThirds();
    resound();
    if (msg) ringSay(`${msg} ${f.closed ? "The ring is closed." : `The ring is open: ${$("rr-n").textContent} ${$("rr-u").textContent}.`} Worst fifth: ${spoken($("r-w5").textContent)}. Worst major third: ${spoken($("r-w3").textContent)}.`);
  }
  function setRing(t, o) {
    S.t = t; S.preset = (o && o.preset) || null;
    cancelAnimationFrame(tween);
    if (o && o.glide && !still.matches) {
      const from = shown.slice(), t0 = performance.now();
      const step = (now) => {
        const u = clamp((now - t0) / 520, 0, 1), e = 1 - Math.pow(1 - u, 3);
        shown = u >= 1 ? S.t.slice() : from.map((a, i) => a + (S.t[i] - a) * e); drawRing();
        if (u < 1) tween = requestAnimationFrame(step);
      };
      tween = requestAnimationFrame(step);
    } else { shown = S.t.slice(); drawRing(); }
    paintRing(o && o.say);
  }
  function select(i, talk) { S.sel = T.mod(i, 12); drawRing(); paintRing(talk ? `Chosen: ${spoken(T.FIFTH_NAMES[S.sel])}.` : ""); }

  // Snapping helps a dragging finger; for arrow keys it must be smaller than one step or the slider sticks.
  let dragging = false;
  addEventListener("pointerdown", () => { dragging = true; }, true);
  addEventListener("keydown", () => { dragging = false; }, true);
  addEventListener("change", () => { dragging = false; });
  const snap = (v, to, now, reach) => (Math.abs(v - to) < (dragging ? reach : 0.0501) && (dragging || to !== now) ? to : v);

  $("s-all").addEventListener("input", (e) => {
    let v = +e.target.value; if (Math.abs(v - T.EVEN) < 0.03) v = T.EVEN;
    setRing(new Array(12).fill(v), { preset: v === 0 ? "pure" : v === T.EVEN ? "even" : null });
  });
  $("s-all").addEventListener("change", () => paintRing("All fifths alike."));
  $("s-one").addEventListener("input", (e) => {
    let v = +e.target.value; const t = S.t.slice(), left = T.leftover(S.t), target = S.t[S.sel] + left;
    v = snap(snap(v, 0, S.t[S.sel], 0.25), target, S.t[S.sel], 0.25);
    t[S.sel] = v; setRing(t);
  });
  $("s-one").addEventListener("change", () => paintRing(`${spoken(T.FIFTH_NAMES[S.sel])} changed.`));
  $("b-prev").addEventListener("click", () => select(S.sel - 1, true));
  $("b-next").addEventListener("click", () => select(S.sel + 1, true));
  $("b-dump").addEventListener("click", () => { const t = S.t.slice(); t[S.sel] += T.leftover(S.t); setRing(t, { glide: true, say: "Leftover placed." }); });
  $$("#ring-presets button").forEach((b) => b.addEventListener("click", () => {
    const p = b.dataset.p; if (p === "pyth" || p === "mean") S.sel = T.WOLF;
    setRing(T.preset(p), { preset: p, glide: true, say: `${b.textContent}.` });
  }));
  $("b-true").addEventListener("click", () => {
    S.trueSize = !S.trueSize; $("b-true").setAttribute("aria-pressed", String(S.trueSize));
    $("scale-note").textContent = S.trueSize ? "This is true size: on a ring seven octaves round, the leftover is only 1 degree wide. The far end is stepped outward so you can see it at all." : "On a ring this size the leftover is really 1 degree wide. It is drawn 15 times larger here, and so is every change you make.";
    drawRing(); paintRing();
  });
  $("ring-c").addEventListener("click", (e) => {
    if (!ringG) return;
    const r = e.currentTarget.getBoundingClientRect(), x = e.clientX - r.left - ringG.cx, y = e.clientY - r.top - ringG.cy, d = Math.hypot(x, y);
    if (d < ringG.R * 0.72 || d > ringG.R + ringG.band * 2.6) return;
    const a = T.mod(Math.atan2(y, x) * 180 / Math.PI + 90, 360);
    let i = ringG.ang.findIndex((q, k) => k < 12 && a >= q && a < ringG.ang[k + 1]);
    if (ringG.over > 0 && a < ringG.over && d > ringG.R + ringG.band * 1.05) i = 11;
    if (i >= 0) select(i, true);
  });

  // ================================================================ the climb by fifths, as a keyboard
  function drawPath() {
    const svg = $("path-svg"), w = Math.max(280, Math.floor(svg.parentNode.getBoundingClientRect().width)), small = w < 640;
    const kw = w / 50, kh = small ? 52 : 92, top = small ? 66 : 104, h = top + kh + (small ? 28 : 40);
    const wh = [0, 2, 4, 5, 7, 9, 11];
    const X = (s) => { const o = Math.floor(s / 12), p = s % 12, i = wh.indexOf(p); return i >= 0 ? (o * 7 + i + 0.5) * kw : (o * 7 + wh.filter((q) => q < p).length) * kw; };
    let s = `<defs><linearGradient id="iv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#857d6e"/><stop offset=".2" stop-color="#D9D0BF"/><stop offset=".9" stop-color="#F8F2E6"/><stop offset="1" stop-color="#a99f8c"/></linearGradient><linearGradient id="eb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b0b0c"/><stop offset=".8" stop-color="#39373a"/><stop offset="1" stop-color="#0b0b0c"/></linearGradient><linearGradient id="br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3DFA4"/><stop offset="1" stop-color="#A3823F"/></linearGradient></defs>`;
    for (let i = 0; i < 50; i++) s += `<rect x="${(i * kw + 0.4).toFixed(2)}" y="${top}" width="${(kw - 0.8).toFixed(2)}" height="${kh}" rx="${small ? 1 : 2.5}" fill="url(#iv)"/>`;
    for (let n = 0; n < 84; n++) if (!wh.includes(n % 12)) s += `<rect x="${(X(n) - kw * 0.31).toFixed(2)}" y="${top}" width="${(kw * 0.62).toFixed(2)}" height="${kh * 0.6}" rx="1.2" fill="url(#eb)"/>`;
    const arc = (a, b, y, r, cls) => `<path d="M${X(a).toFixed(1)} ${y} Q${((X(a) + X(b)) / 2).toFixed(1)} ${y + r} ${X(b).toFixed(1)} ${y}" fill="none" stroke="${cls}" stroke-width="${small ? 1.6 : 2.4}"/>`;
    for (let i = 0; i < 12; i++) s += arc(i * 7, i * 7 + 7, top - 3, small ? -44 : -76, "url(#br)");
    for (let i = 0; i < 7; i++) s += arc(i * 12, i * 12 + 12, top + kh + 3, small ? 42 : 66, "#CFC7B8");
    for (let i = 0; i <= 12; i++) {
      const x = X(i * 7), an = i === 0 ? "start" : i === 12 ? "end" : "middle", tx = i === 0 ? 0 : i === 12 ? w : x;
      s += `<circle cx="${x.toFixed(1)}" cy="${top - 2}" r="${small ? 2.6 : 4}" fill="#F3DFA4"/><text x="${tx.toFixed(1)}" y="${top - (small ? 38 : 62)}" text-anchor="${an}" fill="#EDE6DA" font-family="Bodoni Moda, Didot, Georgia, serif" font-weight="600" font-size="${small ? 13 : 20}">${T.CHAIN[i % 12].replace(/[♯♭]/, (m) => `<tspan font-family="Work Sans, sans-serif" font-weight="500" font-size="${small ? 10 : 15}" dy="${small ? -2 : -4}">${m}</tspan>`)}</text>`;
    }
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.setAttribute("height", h); svg.innerHTML = s;
  }

  // ================================================================ 45.2 beats
  const IV = {
    oct: { p: 2, q: 1, et: 1200, name: "octave", up: "A, an octave up" },
    fifth: { p: 3, q: 2, et: 700, name: "fifth", up: "E" },
    third: { p: 5, q: 4, et: 400, name: "major third", up: "C♯" }
  };
  const B = { iv: "fifth", cents: 700 - T.FIFTH, t0: 0 };
  const beatsSay = say("beats-live");
  const pairF = () => { const v = IV[B.iv], lo = 220; return { v, lo, hi: lo * v.p / v.q * T.ratio(B.cents) }; };
  const beatHz = () => { const f = pairF(); return T.beats(f.lo, f.hi, f.v.p, f.v.q); };
  function drawStrings(env) {
    const f = pairF();
    D.strings($("str-c"), width($("str-c")), { cents: B.cents, names: [`A  ${hz(f.lo)} Hz`, `${f.v.up}  ${hz(f.hi)} Hz`] }, env === undefined ? null : env);
  }
  function paintBeats(talk) {
    const f = pairF(), b = beatHz(), pure = b < 0.005;
    $("o-det").textContent = pure ? "pure" : miss(B.cents);
    $("s-det").value = B.cents; $("s-det").setAttribute("aria-valuetext", pure ? "pure" : miss(B.cents));
    $("beat-n").textContent = pure ? "No beats" : b.toFixed(2);
    $("beat-u").textContent = pure ? "The two partials match." : "beats a second";
    const x = f.v.p * f.lo, y = f.v.q * f.hi;
    $("beat-sum").textContent = `Partial ${f.v.p} of the lower string is ${x.toFixed(2)} Hz (vibrations a second). Partial ${f.v.q} of the upper string is ${y.toFixed(2)} Hz. The difference is ${b.toFixed(2)}.`;
    $$("[data-iv]").forEach((n) => n.setAttribute("aria-pressed", String(n.dataset.iv === B.iv)));
    $("beats-stage").style.setProperty("--settle", pure ? 1 : 0);
    const w = width($("meet-c"));
    D.meet($("meet-c"), w, { p: f.v.p, q: f.v.q, lo: f.lo, hi: f.hi, names: ["A", f.v.up.replace(", an octave up", "")] });
    D.beat($("beat-c"), w, b);
    if (A.playing() !== "pair") drawStrings();
    resound();
    if (talk) beatsSay(`${f.v.name}, ${$("o-det").textContent}. ${pure ? "No beats." : `${b.toFixed(2)} beats a second.`}`);
  }
  $$("[data-iv]").forEach((n) => n.addEventListener("click", () => { B.iv = n.dataset.iv; paintBeats(true); }));
  $("s-det").addEventListener("input", (e) => { B.cents = snap(+e.target.value, 0, B.cents, 0.15); paintBeats(); });
  $("s-det").addEventListener("change", () => paintBeats(true));
  $("b-det-pure").addEventListener("click", () => { B.cents = 0; paintBeats(true); });
  $("b-det-et").addEventListener("click", () => { const v = IV[B.iv]; B.cents = v.et - T.cents(v.p / v.q); paintBeats(true); });

  // ================================================================ 45.3 one chord, three tunings
  const PC = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"], WHITE = [0, 2, 4, 5, 7, 9, 11];
  const TUN = [{ id: "pyth", name: "Pythagorean" }, { id: "mean", name: "Quarter-comma meantone" }, { id: "even", name: "Equal temperament" }];
  let root = 0; // position in the chain of fifths
  const chordsSay = say("chords-live");
  const kb = $("kb");
  [...WHITE, 1, 3, 6, 8, 10].forEach((pc) => {
    const b = document.createElement("button"), w = WHITE.includes(pc);
    b.type = "button"; b.className = "key " + (w ? "w" : "b"); b.dataset.pc = pc; b.innerHTML = "<span></span>";
    if (!w) b.style.left = `${WHITE.filter((q) => q < pc).length / 7 * 100}%`;
    b.addEventListener("click", () => { root = T.CHAIN.indexOf(PC[pc]); paintChords(true); });
    kb.append(b);
  });
  TUN.forEach((t) => {
    const d = document.createElement("div"); d.className = "tuning"; d.id = "tn-" + t.id;
    d.innerHTML = `<div><h3>${t.name}</h3><button type="button" class="tn-hear hear" data-snd="c-${t.id}" aria-label="Hear the chord in ${t.name}">Hear it</button></div>
      <div><p class="cap">This chord</p><canvas role="img" aria-label="Misses of this chord’s fifth and major third in ${t.name}"></canvas></div>
      <div><p class="cap">All twelve major thirds</p><canvas role="img" aria-label="Misses of all twelve major thirds in ${t.name}"></canvas></div>`;
    $("tunings").append(d);
  });
  function paintChords(talk) {
    const names = [T.CHAIN[root], T.CHAIN[(root + 4) % 12], T.CHAIN[(root + 1) % 12]], role = ["root", "third", "fifth"];
    $$(".key", kb).forEach((b) => {
      const n = PC[b.dataset.pc], i = names.indexOf(n);
      b.classList.toggle("lit", i >= 0); b.setAttribute("aria-pressed", String(i === 0));
      b.setAttribute("aria-label", spoken(n) + (i >= 0 ? `, ${role[i]} of the chord` : ""));
      b.firstChild.innerHTML = (i >= 0 ? `<small>${role[i]}</small>` : "") + n;
    });
    $("chord-name").innerHTML = acc(`${names[0]} major: ${names.join(", ")}`);
    const parts = [];
    TUN.forEach((t) => {
      const te = T.preset(t.id), e5 = T.fifthErr(te, root), e3 = T.thirdErr(te, root), d = $("tn-" + t.id), cv = $$("canvas", d), up = innerWidth <= 640 ? 66 : 84, neg = Math.round(up * 0.56);
      D.gauge(cv[0], width(cv[0]), [{ label: "fifth", v: e5 }, { label: "third", v: e3 }], { max: 45, up, down: neg, dp: 1, wide: 58 });
      D.gauge(cv[1], width(cv[1]), T.CHAIN.map((n, k) => ({ label: n, v: T.thirdErr(te, k), hl: k === root })), { max: 45, up, down: neg, dp: 0 });
      d.style.setProperty("--settle", Math.exp(-(Math.abs(e5) + Math.abs(e3)) / 7).toFixed(3));
      parts.push(`${t.name}: fifth ${miss(e5)}, third ${miss(e3)}`);
    });
    const short = { pyth: "Pythagorean", mean: "Meantone", even: "Equal" };
    $("chord-sum").innerHTML = TUN.map((t) => { const te = T.preset(t.id); return `<li>${short[t.id]}<b>third ${D.fmt(T.thirdErr(te, root), 1)}</b><b>fifth ${D.fmt(T.fifthErr(te, root), 1)}</b></li>`; }).join("");
    resound();
    if (talk) chordsSay(spoken($("chord-name").textContent) + ". " + parts.join(". ") + ".");
  }
  $("b-up5").addEventListener("click", () => { root = (root + 1) % 12; paintChords(true); });
  $("b-down5").addEventListener("click", () => { root = (root + 11) % 12; paintChords(true); });

  // ================================================================ 45.4 stiff strings
  const L = { s: 0, up: 0, guess: null };
  const labSay = say("lab-live"), KEYN = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];
  function drawPartials() {
    const cv = $("part-c"), w = width(cv), items = [];
    for (let n = 1; n <= 12; n++) items.push({ label: String(n), v: T.sharpness(n, T.B_C4) });
    D.gauge(cv, w, items, { max: 45, up: 150, dp: w < 420 ? 0 : 1 });
  }
  function labFacts() {
    const f = T.C4 * Math.pow(2, L.s / 12), Bl = T.stiffB(L.s), Bh = T.stiffB(L.s + 12), hi = 2 * f * T.ratio(L.up);
    return { f, hi, Bl, Bh, pairs: [1, 2, 3].map((m) => ({ m, gap: T.stretch(m, Bl, Bh) - L.up, beat: Math.abs(T.partial(f, 2 * m, Bl) - T.partial(hi, m, Bh)) })) };
  }
  const keyName = (s) => KEYN[s % 12] + (s === 0 ? ", middle C" : s < 12 ? ` above middle C` : s === 24 ? ", two octaves above middle C" : `, ${s === 12 ? "one octave" : "over an octave"} above middle C`);
  function paintLab(talk) {
    const x = labFacts(), cv = $("lab-c");
    $("o-str").textContent = keyName(L.s); $("s-str").value = L.s; $("s-str").setAttribute("aria-valuetext", spoken(keyName(L.s)));
    $("s-up").value = L.up; const up = L.up < 0.005 ? "0 cents" : `${L.up.toFixed(2)} cents`; $("o-up").textContent = up; $("s-up").setAttribute("aria-valuetext", `${up} above double`);
    // Room for the pads and no more. The height holds still until the upper string goes well past the last match.
    const top3 = T.stretch(3, x.Bl, x.Bh), max = Math.max(9, top3 * 1.08), px = 130 / max;
    const above = Math.max(0, ...x.pairs.map((p) => p.gap)) * px, tall = Math.min(130, Math.max(top3, L.up - T.stretch(1, x.Bl, x.Bh)) * px);
    D.gauge(cv, width(cv), x.pairs.map((p) => ({ label: `${2 * p.m} with ${p.m}`, v: p.gap })), { max, scale: 130, up: above, down: tall - above + 1, dp: 2, wide: 90 });
    $("pairs").innerHTML = x.pairs.map((p) => `<li>${p.beat < 0.005 ? "no beats" : p.beat > 15 ? "over 15 beats a second" : p.beat.toFixed(2) + " beats a second"}</li>`).join("");
    resound();
    if (talk) labSay(`Lower string ${spoken(keyName(L.s))}, upper string ${up} above double. ` + x.pairs.map((p) => `${2 * p.m} with ${p.m}: ${Math.abs(p.gap) < 0.005 ? "matched" : Math.abs(p.gap).toFixed(2) + " cents apart"}`).join(", ") + ".");
  }
  const VERDICT = {
    high: (a, b) => `<strong>Yes, a little above.</strong> Middle C’s second partial is ${a} cents sharp of double, so the upper string has to come up ${a} cents to meet it.`,
    same: (a, b) => `<strong>That would still beat,</strong> about ${b} times a second. Middle C’s second partial is ${a} cents sharp of double, so the upper string has to come up a little to meet it.`,
    skip: (a, b) => `<strong>A little above double.</strong> Middle C’s second partial is ${a} cents sharp of double, so the upper string has to come up ${a} cents to meet it.`,
    low: (a, b) => `<strong>Going down makes the miss bigger.</strong> Middle C’s second partial is already ${a} cents sharp of double. The upper string has to come up to meet it.`
  };
  $$("[data-g]").forEach((b) => b.addEventListener("click", () => {
    L.guess = b.dataset.g;
    $$("[data-g]").forEach((n) => n.setAttribute("aria-pressed", String(n === b)));
    const B0 = T.stiffB(0), a = T.stretch(1, B0, T.stiffB(12)).toFixed(2), bt = Math.abs(T.partial(T.C4, 2, B0) - 2 * T.C4).toFixed(2);
    const v = $("quiz-v"); v.innerHTML = VERDICT[L.guess](a, bt); v.hidden = false;
    $("lab").hidden = false; $("after-quiz").hidden = false; drawPartials(); paintLab(); v.focus({ preventScroll: true });
  }));
  $("s-str").addEventListener("input", (e) => { L.s = +e.target.value; paintLab(); });
  $("s-up").addEventListener("input", (e) => { L.up = +e.target.value; paintLab(); });
  ["s-str", "s-up"].forEach((i) => $(i).addEventListener("change", () => paintLab(true)));
  $$("[data-m]").forEach((b) => b.addEventListener("click", () => { const m = +b.dataset.m; L.up = m ? T.stretch(m, T.stiffB(L.s), T.stiffB(L.s + 12)) : 0; paintLab(true); }));

  // ================================================================ 45.5 Ellis's measurements, p. 485
  const NOTES = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B", "C"];
  const ELLIS = { a: [0, 101, 199, 299, 399, 500, 598, 696, 800, 899, 999, 1100, 1200], b: [0, 99, 200, 305, 411, 497, 602, 707, 805, 902, 1003, 1102, 1206] };
  function drawEllis() {
    for (const k of ["a", "b"]) { 
      const cv = $("ellis-" + k), off = ELLIS[k].map((v, i) => v - 100 * i), px = 88 / 12; // same scale for both pianos
      D.gauge(cv, width(cv), off.map((v, i) => ({ label: NOTES[i], v })), { max: 12, scale: 88, up: Math.max(...off) * px, down: -Math.min(...off) * px, dp: 0 });
    }
  }

  // ================================================================ sound
  const HARMONICS = 8;
  const fold = (c) => T.mod(c + 300, 1200) - 300; // put a note between A below and A above middle C
  function specFor(id) {
    if (id === "ends") {
      const end = T.sum(S.t.map((v) => T.FIFTH - v)) - 8400, f = T.C4 * T.ratio(end), b = Math.abs(f - T.C4);
      return { id, notes: [{ f: T.C4 }, { f }], text: `The two Cs: ${hz(T.C4)} and ${hz(f)} Hz, ${b < 0.005 ? "no beats" : b.toFixed(2) + " beats a second"}` };
    }
    if (id === "fifth") {
      const p = T.chain(S.t), lo = T.C4 * T.ratio(fold(p[S.sel])), hi = lo * T.ratio(T.FIFTH - S.t[S.sel]), b = T.beats(lo, hi, 3, 2);
      return { id, notes: [{ f: lo }, { f: hi }], text: `${T.FIFTH_NAMES[S.sel]}: ${hz(lo)} and ${hz(hi)} Hz, ${b < 0.005 ? "no beats" : b.toFixed(2) + " beats a second"}` };
    }
    if (id === "chord") {
      const p = T.chain(S.t), n = (k) => p[k <= 12 ? k : k - 12], lo = fold(n(S.sel)), up = (k) => lo + T.mod(n(S.sel + k) - n(S.sel), 1200);
      const e5 = up(1) - lo - T.FIFTH, e3 = up(4) - lo - T.THIRD;
      return { id, notes: [lo, up(4), up(1)].map((c) => ({ f: T.C4 * T.ratio(c) })), text: `${T.CHAIN[S.sel]} major: third ${miss(e3)}, fifth ${miss(e5)}` };
    }
    if (id === "pair") { const f = pairF(), b = beatHz(); return { id, hold: true, notes: [{ f: f.lo }, { f: f.hi }], text: `A and ${f.v.up}: ${b < 0.005 ? "no beats" : b.toFixed(2) + " beats a second"}` }; }
    if (id === "oct") {
      const x = labFacts(), P = (B) => Array.from({ length: HARMONICS }, (_, i) => T.partial(1, i + 1, B));
      return { id, hold: true, notes: [{ f: x.f, partials: P(x.Bl) }, { f: x.hi, partials: P(x.Bh) }], text: `Octave on ${KEYN[L.s % 12]}: upper string ${L.up.toFixed(2)} cents above double` };
    }
    const k = id.slice(2), pure = k === "pure", te = T.preset(pure ? "pure" : k), p = T.chain(te);
    const lo = fold(pure ? T.chain(T.preset("even"))[root] : p[root]), e5 = pure ? 0 : T.fifthErr(te, root), e3 = pure ? 0 : T.thirdErr(te, root);
    return { id, notes: [lo, lo + T.THIRD + e3, lo + T.FIFTH + e5].map((c) => ({ f: T.C4 * T.ratio(c) })), text: `${T.CHAIN[root]} major, ${pure ? "pure" : TUN.find((t) => t.id === k).name}: third ${miss(e3)}, fifth ${miss(e5)}` };
  }
  function resound() { const id = A.playing(); if (id === "chord" && !chordReady()) A.stop(); else if (id) A.retune(id, specFor(id)); }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-snd]"); if (!b) return;
    if (!A.play(specFor(b.dataset.snd))) $("snd-text").textContent = "This browser can’t make sound here. The pictures show the same thing.";
  });
  $("snd-stop").addEventListener("click", () => A.stop());
  $("snd-vol").addEventListener("input", (e) => { A.volume(e.target.value / 100); e.target.setAttribute("aria-valuetext", `${e.target.value} percent`); });

  // The bar's trace shows the measured loudness of what is playing; strings swell at the computed beat rate.
  const trace = []; let loop = 0, seenStrings = true;
  function meter() {
    loop = 0;
    const id = A.playing();
    if (!id) { trace.length = 0; drawTrace(); drawStrings(); return; }
    trace.push(A.level()); if (trace.length > 150) trace.shift();
    drawTrace();
    if (id === "pair" && seenStrings) { const b = beatHz(), t = (performance.now() - B.t0) / 1000; drawStrings(b > 3 ? 0.55 : 0.2 + 0.8 * Math.abs(Math.cos(Math.PI * b * t))); }
    loop = requestAnimationFrame(meter);
  }
  function drawTrace() {
    const c = D.fit($("snd-c"), 150, 34); c.fillStyle = "rgba(237,230,218,.25)"; c.fillRect(0, 16.5, 150, 1); c.fillStyle = "#E9D49A";
    trace.forEach((v, i) => { const a = Math.min(16, v * 42); c.fillRect(i, 17 - a, 1, 2 * a); });
  }
  let lastId = null;
  A.onchange((spec) => {
    const id = spec ? spec.id : null;
    $("snd-stop").disabled = !id; document.querySelector(".soundbar").classList.toggle("idle", !id);
    $("snd-text").textContent = spec ? spec.text : "Silent";
    if (id !== lastId) { if (id === "pair") B.t0 = performance.now(); trace.length = 0; $$("[data-snd]").forEach((b) => b.classList.toggle("on", b.dataset.snd === id)); lastId = id; }
    if (still.matches) { drawTrace(); drawStrings(id === "pair" ? 0.55 : undefined); return; }
    if (id && !loop) loop = requestAnimationFrame(meter);
    if (!id) { cancelAnimationFrame(loop); loop = 0; trace.length = 0; drawTrace(); drawStrings(); }
  });
  if (window.IntersectionObserver) new IntersectionObserver((es) => { seenStrings = es[0].isIntersecting; }).observe($("str-c"));

  // ================================================================ start and resize
  function drawAll() { drawRing(); paintRing(); drawPath(); paintBeats(); paintChords(); drawEllis(); if (!$("lab").hidden) { drawPartials(); paintLab(); } }
  drawTrace(); drawAll();
  let lastW = innerWidth, rt = 0;
  addEventListener("resize", () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(drawAll, 80); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawAll);
})();
