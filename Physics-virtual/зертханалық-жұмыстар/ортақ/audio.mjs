/* Ортақ дыбыс өзегі: файл жүктелмейді, бәрі браузерде жасалады */
export function createAudio(ambience) {
  let ctx = null, out = null, on = true;
  const a = {
    get on() { return on; }, get ready() { return Boolean(ctx) && on; },
    start() { if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; } try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { on = false; return; } out = ctx.createGain(); out.gain.value = on ? 1 : 0; out.connect(ctx.destination); ambience?.(a); },
    toggle() { on = !on; a.start(); if (out) out.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05); return on; },
    tone(type, from, to, time, level, delay = 0) { if (!a.ready) return; const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + time); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + Math.min(0.012, time / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + time); o.connect(g).connect(out); o.start(t); o.stop(t + time + 0.02); },
    burst(freq, to, time, level, q = 0.8) { if (!a.ready) return; const t = ctx.currentTime, n = Math.ceil(ctx.sampleRate * time), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + time); g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0001, t + time); s.connect(f).connect(g).connect(out); s.start(t); },
    /* Үздіксіз дыбыс: voice(жиілігі, қаттылығы); қаттылығы 0 болса, үнсіз */
    voice(freq, level) { if (!ctx) return; if (!a.held) { if (!level) return; const o = ctx.createOscillator(), v = ctx.createGain(); o.type = "sine"; o.frequency.value = Math.max(20, freq); v.gain.value = 0; o.connect(v).connect(out); o.start(); a.held = { o, v }; } if (level) a.held.o.frequency.setTargetAtTime(Math.max(20, freq), ctx.currentTime, 0.03); a.held.v.gain.setTargetAtTime(level, ctx.currentTime, 0.05); },
    click() { a.tone("triangle", 700, 480, 0.06, 0.07); },
    good() { [587, 740, 880].forEach((f, i) => a.tone("sine", f, f * 1.004, 0.34, 0.085, i * 0.085)); },
    bad() { a.tone("triangle", 250, 150, 0.28, 0.12); },
  };
  return a;
}
