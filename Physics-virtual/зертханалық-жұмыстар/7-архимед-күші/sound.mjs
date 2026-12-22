/* Барлық дыбыс осы жерде жасалады, сырттан файл жүктелмейді */
export function createSound() {
  let ctx = null, out, sea, motorGain, motor, on = true, gullTimer = 0;
  const noise = (sec) => { const b = ctx.createBuffer(1, ctx.sampleRate * sec, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };
  function start() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { on = false; return; }
    out = ctx.createGain(); out.gain.value = on ? 1 : 0; out.connect(ctx.destination);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
    s.buffer = noise(4); s.loop = true; f.type = "lowpass"; f.frequency.value = 520; g.gain.value = 0.035; lfo.frequency.value = 0.13; depth.gain.value = 0.022;
    s.connect(f).connect(g).connect(out); lfo.connect(depth).connect(g.gain); s.start(); lfo.start(); sea = g;
    motor = ctx.createOscillator(); const mf = ctx.createBiquadFilter(); motorGain = ctx.createGain(); motor.type = "sawtooth"; motor.frequency.value = 62; mf.type = "lowpass"; mf.frequency.value = 340; motorGain.gain.value = 0;
    motor.connect(mf).connect(motorGain).connect(out); motor.start(); gull();
  }
  const tone = (type, from, to, time, level, delay = 0) => {
    if (!ctx || !on) return; const t = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + time);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + Math.min(0.03, time / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + time);
    o.connect(g).connect(out); o.start(t); o.stop(t + time + 0.02);
  };
  const burst = (freq, to, time, level, q = 0.8) => {
    if (!ctx || !on) return; const t = ctx.currentTime, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise(time); f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + time);
    g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.0001, t + time); s.connect(f).connect(g).connect(out); s.start(t);
  };
  function gull() { clearTimeout(gullTimer); gullTimer = setTimeout(() => { if (!document.hidden) for (let i = 0; i < 3; i++) tone("triangle", 1500, 950, 0.22, 0.016, i * 0.27); gull(); }, 9000 + Math.random() * 14000); }
  return {
    start, get on() { return on; },
    toggle() { on = !on; start(); if (out) out.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.05); return on; },
    motor(speed) { if (motorGain) { motorGain.gain.setTargetAtTime(speed > 0.02 ? 0.045 : 0, ctx.currentTime, 0.07); motor.frequency.setTargetAtTime(52 + speed * 26, ctx.currentTime, 0.1); } },
    splash(size = 1) { burst(1300, 300, 0.5 + 0.3 * size, 0.3 * size); burst(380, 120, 0.7, 0.25 * size); },
    drip() { tone("sine", 900 + Math.random() * 500, 1700, 0.09, 0.05); },
    bubble() { tone("sine", 240 + Math.random() * 200, 620, 0.13, 0.05); },
    clank() { tone("square", 820, 310, 0.09, 0.05); tone("triangle", 1900, 900, 0.16, 0.05); },
    click() { tone("triangle", 700, 480, 0.06, 0.08); },
    good() { [523, 659, 784].forEach((f, i) => tone("sine", f, f * 1.005, 0.32, 0.09, i * 0.09)); },
    bad() { tone("triangle", 260, 150, 0.28, 0.13); },
    horn() { for (const d of [0, 1.15]) for (const f of [112, 141, 168]) tone("sawtooth", f, f * 0.99, 0.95, 0.055, d); },
  };
}
