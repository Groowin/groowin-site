/*
  Дыбыс: файл жоқ, бәрі Web Audio-мен осы жерде жасалады.
    UBT.sound.play('coin', .5)   екінші сан: қаттылығы не деңгейі, 0..1
    UBT.sound.on / .set(true)    қосулы ма; таңдау құрылғыда сақталады
  Браузер дыбысты адам бір рет басқаннан кейін ғана рұқсат етеді, сондықтан AudioContext алғашқы басуда ашылады.
  Әр дыбыс (ctx, out, t, k) түріндегі функция: сынақ оны OfflineAudioContext-те өлшейді.
*/
(function () {
  const KEY = 'ubt-sound', { min, random, pow } = Math;
  let noiseBuf = null;
  const noise = (c, t, d) => {
    if (!noiseBuf || noiseBuf.sampleRate !== c.sampleRate) { noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = random() * 2 - 1; }
    const s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.start(t, random()); s.stop(t + d); return s;
  };
  const osc = (c, type, f, t, d) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + d); return o; };
  const flt = (c, type, f, q) => { const x = c.createBiquadFilter(); x.type = type; x.frequency.value = f; if (q) x.Q.value = q; return x; };
  // Қаттылық қисығы: [уақыт, мән], …
  const env = (c, t, pts) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); pts.forEach(([x, v]) => g.gain.linearRampToValueAtTime(v, t + x)); return g; };
  const fade = (c, t, a, v, d) => { const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); return g; };
  const chain = (...n) => { for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n[0]; };

  /* Зымыран қозғалтқышы: төмен гүріл, телефон динамигі де шығара алатын 150–800 Гц өкіріс және шатырлаған жарылыстар */
  let crackBuf = null;
  function rocket(c, out, t, D) {
    if (!crackBuf || crackBuf.sampleRate !== c.sampleRate) { const n = c.sampleRate * 4; crackBuf = c.createBuffer(1, n, c.sampleRate); const a = crackBuf.getChannelData(0); let y = 0; for (let i = 0; i < n; i++) { if (random() < 95 / c.sampleRate) y = (.35 + random() * random() * 1.5) * (random() < .75 ? 1 : -1); a[i] = Math.max(-1, min(1, y * (random() * .9 + .1))); y *= .9965; } }
    const g = c.createGain(), lp = flt(c, 'lowpass', 9000, .4), sh = c.createWaveShaper(), cv = new Float32Array(513); g.gain.value = 0; for (let i = 0; i < 513; i++) cv[i] = Math.tanh((i / 256 - 1) * 2.4); sh.curve = cv;
    const am = c.createGain(), wob = noise(c, t, D), wl = flt(c, 'lowpass', 7), wg = c.createGain(); wg.gain.value = 5; am.gain.value = .85; chain(wob, wl, wg); wg.connect(am.gain);
    const add = (src, ...n) => { const v = c.createGain(); v.gain.value = n.pop(); chain(src, ...n, v, sh); return src; };
    const nodes = [wob, add(noise(c, t, D), flt(c, 'lowpass', 130, .8), 2.2), add(noise(c, t, D), flt(c, 'bandpass', 330, .55), 1.5), add(noise(c, t, D), flt(c, 'bandpass', 760, .7), .55), add(osc(c, 'sawtooth', 47, t, D), flt(c, 'lowpass', 190), .22)];
    const cr = c.createBufferSource(); cr.buffer = crackBuf; cr.loop = true; cr.start(t, random() * 3); cr.stop(t + D); const cg = c.createGain(); cg.gain.value = .75; chain(cr, flt(c, 'highpass', 260), cg, lp); nodes.push(cr);
    chain(sh, am, lp, g, out); return { g, lp, nodes };
  }

  const S = {
    // «Гүжжж»: мотор оталып, айналымы көтеріледі
    motor(c, out, t, k = 1) {
      const D = 3.2, g = env(c, t, [[.12, .34 * k], [.5, .22 * k], [1.5, .46 * k], [2.3, .34 * k], [D, 0]]), lp = flt(c, 'lowpass', 150, 3), am = c.createGain(); am.gain.value = .62;
      lp.frequency.setValueAtTime(130, t); lp.frequency.linearRampToValueAtTime(520, t + 1.7); lp.frequency.linearRampToValueAtTime(240, t + D);
      const lfo = osc(c, 'triangle', 9, t, D), lg = c.createGain(); lg.gain.value = .38; lfo.frequency.linearRampToValueAtTime(27, t + 1.6); lfo.frequency.linearRampToValueAtTime(20, t + D); chain(lfo, lg); lg.connect(am.gain);
      [[41, 'sawtooth', .5], [41.6, 'sawtooth', .5], [82.4, 'square', .22]].forEach(([f, w, v]) => { const o = osc(c, w, f * .8, t, D), a = c.createGain(); a.gain.value = v; o.frequency.linearRampToValueAtTime(f * 1.7, t + 1.6); o.frequency.linearRampToValueAtTime(f * 1.35, t + D); chain(o, a, lp); });
      const n = c.createGain(); n.gain.value = .35; chain(noise(c, t, D), flt(c, 'lowpass', 300), n, lp); chain(lp, am, g, out);
    },
    // «Цыыык»: электр тогы секіріп өтеді
    zap(c, out, t, k = 1) {
      const D = .62, g = c.createGain(), hp = flt(c, 'bandpass', 3600, .8); g.gain.setValueAtTime(0, t);
      for (let x = 0; x < D - .04; x += .012 + random() * .03) g.gain.setValueAtTime((random() < .3 ? .02 : .1 + random() * .2) * k * (1 - x / D * .6), t + x); g.gain.setValueAtTime(0, t + D - .01);
      hp.frequency.linearRampToValueAtTime(6200, t + D); chain(noise(c, t, D), hp, g, out);
      const b = c.createGain(); b.gain.value = .3; chain(osc(c, 'sawtooth', 118, t, D), flt(c, 'highpass', 900), b, g);
    },
    // «Бип-бип»
    beep(c, out, t, k = 1) { [[0, 1318], [.16, 1760]].forEach(([x, f]) => { chain(osc(c, 'triangle', f, t + x, .12), env(c, t + x, [[.008, .2 * k], [.085, .18 * k], [.11, 0]]), out); }); },
    // «Тик»: деңгейі өскен сайын қаттырақ әрі сәл жіңішке
    tick(c, out, t, k = .5) {
      const v = .05 + .17 * k; chain(noise(c, t, .03), flt(c, 'bandpass', 2300 + 1100 * k, 4), fade(c, t, .001, v * 2.1, .026), out);
      chain(osc(c, 'sine', 1500 + 700 * k, t, .04), fade(c, t, .001, v, .035), out);
    },
    // «Дзынь»
    coin(c, out, t, k = .5) { const v = .09 + .13 * k, up = pow(2, k * 5 / 12); [[0, 1108, .1], [.075, 1661, .75]].forEach(([x, f, d]) => [[1, 1], [2.76, .28], [5.4, .1]].forEach(([m, a]) => chain(osc(c, 'sine', f * up * m, t + x, d), fade(c, t + x, .003, v * a, d / (m > 1 ? 1.8 : 1)), out))); },
    // «Та-да-дааа» және қол шапалақ
    fanfare(c, out, t, k = 1) {
      const horn = (f, x, d, v) => { const g = env(c, t + x, [[.03, v], [.1, v * .8], [d - .12, v * .75], [d, 0]]), lp = flt(c, 'lowpass', 500, 1); lp.frequency.setValueAtTime(420, t + x); lp.frequency.linearRampToValueAtTime(2700, t + x + .07); lp.frequency.linearRampToValueAtTime(1500, t + x + d); [-4, 5].forEach((dt) => { const o = osc(c, 'sawtooth', f, t + x, d); o.detune.value = dt; o.connect(lp); }); chain(lp, g, out); };
      const v = .075 * k; [[392, 0], [523.25, .17]].forEach(([f, x]) => { horn(f, x, .16, v * 1.2); horn(f / 2, x, .16, v); });
      [261.63, 392, 523.25, 659.25, 783.99].forEach((f) => horn(f, .36, 1.75, v)); horn(1046.5, .36, 1.75, v * .7);
      [0, .17, .36].forEach((x) => { const o = osc(c, 'sine', 120, t + x, .5); o.frequency.exponentialRampToValueAtTime(62, t + x + .18); chain(o, fade(c, t + x, .004, .4 * k, .45), out); });
      const g = c.createGain(), A = t + .55, D = 3.1; g.gain.setValueAtTime(0, A); chain(noise(c, A, D), flt(c, 'bandpass', 1500, .7), g, out);
      for (let x = 0; x < D - .1; x += .011) { const e = min(1, x / .5) * min(1, (D - x) / 1.6); g.gain.setValueAtTime((random() < .55 ? .02 : random() * .24) * e * k, A + x); } g.gain.setValueAtTime(0, A + D - .02);
    },
    // Жеңіл «клик» және тумблердің «щёлк» дыбысы
    click(c, out, t, k = 1) { chain(osc(c, 'sine', 1050, t, .03), fade(c, t, .001, .075 * k, .026), out); chain(noise(c, t, .012), flt(c, 'highpass', 3000), fade(c, t, .001, .05 * k, .01), out); },
    toggle(c, out, t, k = 1) { [[0, 2100, .16], [.055, 1300, .22]].forEach(([x, f, v]) => chain(noise(c, t + x, .03), flt(c, 'bandpass', f, 3), fade(c, t + x, .001, v * k, .025), out)); chain(osc(c, 'sine', 190, t + .055, .07), fade(c, t + .055, .002, .14 * k, .065), out); },
    // Кері санақтың «пип» дыбысы: соңына қарай жіңішкереді
    pip(c, out, t, k = .5) { const f = 620 + 420 * k; [[1, .16], [2, .05]].forEach(([m, v]) => chain(osc(c, 'sine', f * m, t, .16), env(c, t, [[.006, v], [.09, v * .8], [.15, 0]]), out)); },
    // Темір тіреуіштер ажырайды: «таң-ң» және гидравлика ысылы
    clamp(c, out, t, k = 1) { chain(noise(c, t, .09), flt(c, 'bandpass', 700, 1.2), fade(c, t, .002, .5 * k, .08), out); [[182, .3, .9], [431, .16, .7], [788, .1, .5], [1240, .05, .35]].forEach(([f, v, d]) => chain(osc(c, 'sine', f, t, d), fade(c, t, .002, v * k, d - .02), out)); const h = flt(c, 'bandpass', 2600, .7); h.frequency.linearRampToValueAtTime(1500, t + 1.8); chain(noise(c, t + .1, 1.8), h, env(c, t + .1, [[.15, .07 * k], [1, .05 * k], [1.75, 0]]), out); },
    // Тұтану: екпін мен бірінші соққы
    ignite(c, out, t, k = 1) { const f = flt(c, 'lowpass', 300, .8); f.frequency.setValueAtTime(220, t); f.frequency.exponentialRampToValueAtTime(3400, t + .5); f.frequency.exponentialRampToValueAtTime(500, t + 2.2); chain(noise(c, t, 2.4), f, env(c, t, [[.38, .42 * k], [.55, .6 * k], [1.2, .24 * k], [2.3, 0]]), out); const o = osc(c, 'sine', 128, t + .42, 1.2); o.frequency.exponentialRampToValueAtTime(38, t + 1.1); chain(o, fade(c, t + .42, .006, .6 * k, 1.1), out); },
    // Саты бөлінеді: екі қысқа соққы, жаңғырығы жоқ
    sep(c, out, t, k = 1) { [0, .07].forEach((x, i) => { chain(noise(c, t + x, .2), flt(c, 'lowpass', 900 - i * 350), fade(c, t + x, .002, .55 * k, .18), out); const o = osc(c, 'sine', 150, t + x, .3); o.frequency.exponentialRampToValueAtTime(48, t + x + .2); chain(o, fade(c, t + x, .002, .5 * k, .28), out); }); [310, 655].forEach((f) => chain(osc(c, 'sine', f, t + .07, .5), fade(c, t + .07, .002, .07 * k, .48), out)); },
    // Қозғалтқыш: лендингте engine() арқылы басқарылады, мұнда сынақ үшін үш секунд
    roar(c, out, t, k = 1) { const e = rocket(c, out, t, 3); e.g.gain.setValueAtTime(0, t); e.g.gain.linearRampToValueAtTime(.62 * k, t + .4); e.g.gain.setValueAtTime(.62 * k, t + 2.4); e.g.gain.linearRampToValueAtTime(0, t + 2.95); },
    good(c, out, t, k = 1) { [[0, 784], [.08, 1175]].forEach(([x, f]) => chain(osc(c, 'triangle', f, t + x, .3), fade(c, t + x, .004, .15 * k, .28), out)); },
    bad(c, out, t, k = 1) { const o = osc(c, 'triangle', 235, t, .22); o.frequency.linearRampToValueAtTime(185, t + .18); chain(o, fade(c, t, .006, .15 * k, .2), out); },
  };

  let ctx = null, bus = null, hum = null, eng = null, on = true; try { on = localStorage.getItem(KEY) !== '0'; } catch (e) { /* жеке режим */ }
  const master = (c) => { const g = c.createGain(), d = c.createDynamicsCompressor(); g.gain.value = .9; d.threshold.value = -9; d.ratio.value = 14; d.attack.value = .002; d.release.value = .14; chain(g, d, c.destination); return g; };
  function open() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
    if (!ctx) { try { ctx = new A(); bus = master(ctx); } catch (e) { ctx = null; return false; } }
    if (ctx.state !== 'running') ctx.resume().catch(() => {}); return true;
  }
  const api = {
    S, master, get on() { return on; }, get live() { return !!ctx && ctx.state === 'running'; }, log: [],
    // Тек адам басқан сәтте шақырылады
    unlock() { return on && open(); },
    play(id, k, delay = 0) { if (!on || !ctx || !S[id] || document.hidden) return false; if (ctx.state !== 'running') { if (ctx.state === 'suspended' && delay === 0) ctx.resume().catch(() => {}); } api.log.push(id); if (api.log.length > 200) api.log.shift(); S[id](ctx, bus, ctx.currentTime + .005 + delay, k); return true; },
    set(v) { on = !!v; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) { /* жеке режим */ } if (on) { open(); api.play('toggle'); } else { api.hum(false); api.engine(0); if (ctx) ctx.suspend().catch(() => {}); } document.dispatchEvent(new CustomEvent('ubt-sound')); },
    // Зертхананың өте жай гүрілі: тек лендингте, есеп шығарғанда жоқ
    hum(v) {
      if (v && on && ctx && !hum) { const g = c0(), n = noise(ctx, ctx.currentTime, 36e3), o = osc(ctx, 'sine', 55, ctx.currentTime, 36e3), a = ctx.createGain(); a.gain.value = .5; chain(n, flt(ctx, 'lowpass', 170), g); chain(o, a, g); g.connect(bus); g.gain.linearRampToValueAtTime(.035, ctx.currentTime + 2); hum = { g, n, o }; }
      if (!v && hum) { const h = hum, t = ctx.currentTime; hum = null; h.g.gain.cancelScheduledValues(t); h.g.gain.setTargetAtTime(0, t, .25); h.n.stop(t + 1.2); h.o.stop(t + 1.2); }
    },
    // Қозғалтқыш үні: k қаттылығы 0..1, air ауаның қалыңдығы 0..1 (сиреген сайын тұншығады)
    engine(k, air = 1) {
      if (!ctx || !on) { if (eng) { eng.nodes.forEach((n) => { try { n.stop(); } catch (e) { /* тоқтап қойған */ } }); eng = null; } return; }
      const t = ctx.currentTime; if (k > .004 && !eng) { eng = rocket(ctx, bus, t, 36e2); api.log.push('engine'); }
      if (!eng) return; eng.g.gain.setTargetAtTime(k * .62, t, .07); eng.lp.frequency.setTargetAtTime(170 + 8800 * air * air, t, .12);
      if (k <= .004) { const e = eng; eng = null; e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0, t, .12); e.nodes.forEach((n) => n.stop(t + .9)); }
    },
    get roaring() { return !!eng; },
    // Сан өседі: from-нан to-ға дейін тықылдап, соңында тиын түседі. draw(x) санды жазады
    count(from, to, k, draw, ms = 900) {
      if ((window.UBT.calm ? window.UBT.calm() : matchMedia('(prefers-reduced-motion: reduce)').matches) || from === to) { draw(to); if (from !== to) api.play('coin', k); return () => {}; }
      let raf = 0, t0 = 0, last = -1; const steps = min(14, Math.abs(to - from));
      const f = (now) => { t0 ||= now; const x = min(1, (now - t0) / ms), e = 1 - pow(1 - x, 2.2), s = Math.floor(e * steps); draw(Math.round(from + (to - from) * e)); if (s !== last) { last = s; if (x < 1) api.play('tick', k * (.5 + .5 * x)); } if (x < 1) raf = requestAnimationFrame(f); else api.play('coin', k); };
      raf = requestAnimationFrame(f); return () => { cancelAnimationFrame(raf); };
    },
    icon: () => (on ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15 9.2a4 4 0 0 1 0 5.6M17.5 6.7a7.5 7.5 0 0 1 0 10.6" class="w"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9.5l5 5M20.5 9.5l-5 5" class="w"/></svg>'),
    button: () => `<button type="button" class="ico snd" data-snd aria-pressed="${on}" aria-label="Дыбыс">${api.icon()}</button>`,
  };
  const c0 = () => { const g = ctx.createGain(); g.gain.value = 0; return g; };
  document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend().catch(() => {}); else if (on) ctx.resume().catch(() => {}); });
  // Кез келген бірінші басу дыбысты ашады; батырма басылса, жеңіл «клик»
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('button, a[href], summary'); if (!b) { api.unlock(); return; }
    if (b.dataset.snd != null) { api.set(!on); b.innerHTML = api.icon(); b.setAttribute('aria-pressed', on); return; }
    if (api.unlock() && b.dataset.quiet == null) api.play('click');
  }, true);
  document.addEventListener('pointerup', () => api.unlock(), true); // сырғытпаны сүйреген де есепке жүреді
  (window.UBT = window.UBT || {}).sound = api;
})();
