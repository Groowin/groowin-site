// 3D сапар: табиғат дыбысы мен қадам дыбысы (WebAudio). Жазбалар CC0, қар мен жапырақ сықыры синтезделген.
const A = new URL('./a/', import.meta.url).href, V = '?v=' + (new URL(import.meta.url).searchParams.get('v') || '1');
// мезгіл → [дыбыс, қаттылығы, жылдамдығы]
const MIX = { spring: { birds: .55, wind: .10, cricket: 0, stream: 1 }, summer: { birds: .34, wind: .07, cricket: .16, stream: .9 }, autumn: { birds: .05, wind: .42, cricket: 0, stream: .8 }, winter: { birds: 0, wind: .50, cricket: 0, stream: 0 } };
export async function createSound(on) {
  const C = new (window.AudioContext || window.webkitAudioContext)(), out = C.createGain(), comp = C.createDynamicsCompressor(); out.gain.value = on ? 1 : 0; out.connect(comp).connect(C.destination);
  const buf = {}, G = {}, load = async n => { try { buf[n] = await C.decodeAudioData(await (await fetch(A + 's-' + n + '.mp3' + V)).arrayBuffer()); } catch (e) { } };
  let season = 'summer', night = 0, dead = false;
  const loop = (n, rate = 1) => { if (!buf[n] || dead) return; const s = C.createBufferSource(), g = C.createGain(), p = C.createStereoPanner ? C.createStereoPanner() : C.createGain(); s.buffer = buf[n]; s.loop = true; s.playbackRate.value = rate; if (buf[n].duration > 2) { s.loopStart = .06; s.loopEnd = buf[n].duration - .06; } g.gain.value = 0; s.connect(g).connect(p).connect(out); s.start(0, Math.random() * buf[n].duration * .5); G[n] = { g, p, s }; };
  const noise = (() => { const b = C.createBuffer(1, C.sampleRate * 1.5, C.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })();
  const nz = (t, dur, f, q, vol, type = 'bandpass', atk = .004) => { const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(.0004, t + dur); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + dur + .02); };
  const shot = (n, at, dur, vol, rate = 1, dt = 0) => { if (!buf[n]) return; const s = C.createBufferSource(), g = C.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(out); s.start(C.currentTime + dt, at, dur); return g; };
  const ready = Promise.all(['steps', 'birds', 'wind', 'stream', 'fire', 'cricket', 'bell'].map(n => load(n).then(() => { if (!['steps', 'bell'].includes(n)) loop(n); }))); let last = -1;
  return {
    C, ready, resume: () => C.state === 'suspended' && C.resume().catch(() => { }), set on(v) { out.gain.setTargetAtTime(v ? 1 : 0, C.currentTime, .12); }, setSeason(s) { season = s; }, setNight(v) { night = v; },
    // орта: өзенге және отқа дейінгі қашықтық, оңға/солға бағыты
    tick(river, rp, fire, fp, gust) { const m = MIX[season], t = C.currentTime, s = (n, v, pan) => { if (!G[n]) return; G[n].g.gain.setTargetAtTime(v, t, .5); if (pan !== undefined && G[n].p.pan) G[n].p.pan.setTargetAtTime(pan * .7, t, .3); }; s('birds', m.birds * (1 - night)); s('cricket', Math.max(m.cricket, night * (season === 'winter' ? 0 : .3))); s('wind', m.wind * (.7 + .5 * gust)); s('stream', m.stream * .62 * Math.exp(-Math.max(0, river - 5) / 11), rp); s('fire', .75 * Math.exp(-Math.max(0, fire - 1.5) / 4.5), fp); },
    // қадам: surf = grass | road | wood | snow | leaf
    step(surf, run) {
      const t = C.currentTime + .005, v = .8 + Math.random() * .4 + run * .35; let k; do k = Math.random() * 6 | 0; while (k === last); last = k; const r = .92 + Math.random() * .16;
      if (surf === 'snow') { for (let i = 0; i < 7; i++) nz(t + i * .021 + Math.random() * .012, .045, 1500 + Math.random() * 2300, 2.4, .20 * v * (1 - i * .09)); nz(t, .17, 520, .8, .20 * v, 'bandpass', .02); if (Math.random() < .5) nz(t + .05, .11, 3100, 9, .10 * v, 'bandpass', .03); return; }
      if (surf === 'wood') { shot('steps', (6 + (Math.random() * 3 | 0)) * .5, .46, .75 * v, r * .94); return; }
      if (surf === 'leaf') { for (let i = 0; i < 9; i++) nz(t + Math.random() * .17, .03, 3200 + Math.random() * 4200, 1.2, .17 * v); shot('steps', k * .5, .46, .35 * v, r); return; }
      if (surf === 'road') { nz(t, .07, 1750, .9, .16 * v); nz(t + .035, .06, 2900, 1.3, .10 * v); shot('steps', k * .5, .46, .32 * v, r * .9); nz(t, .08, 130, .8, .5 * v, 'lowpass'); return; }
      shot('steps', k * .5, .46, .62 * v, r);
    },
    thud(v = 1) { shot('steps', 4.5, .48, v, 1); }, bell(v = .5) { shot('bell', 0, 5, v); }, splash() { const t = C.currentTime; nz(t, .5, 900, .7, .5, 'bandpass', .01); nz(t + .06, .4, 2600, .8, .25); },
    clap(v = 1, dt = 0) { const t = C.currentTime + dt; nz(t, .06, 1500, .9, 1.1 * v, 'bandpass', .001); nz(t + .008, .05, 2300, 1, .5 * v, 'bandpass', .001); }, tick2() { nz(C.currentTime, .025, 2600, 6, .35); },
    tone(ok) { [523, ok ? 784 : 440].forEach((f, i) => { const o = C.createOscillator(), g = C.createGain(), t = C.currentTime + i * .11; o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .015); g.gain.exponentialRampToValueAtTime(.0005, t + .5); o.connect(g).connect(out); o.start(t); o.stop(t + .55); }); },
    close() { dead = true; out.gain.setTargetAtTime(0, C.currentTime, .05); setTimeout(() => C.close().catch(() => { }), 250); }
  };
}
