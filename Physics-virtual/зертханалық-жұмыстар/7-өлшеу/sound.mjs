import { createAudio } from "../ортақ/audio.mjs";
/* Шеберхана: от шыртылы, моншақ сыңғыры, күміс дыбысы */
const crackle = (a) => { const next = () => { if (a.ready && !document.hidden) { a.burst(900 + Math.random() * 1700, 500, 0.03 + Math.random() * 0.05, 0.012 + Math.random() * 0.02, 1.6); } setTimeout(next, 160 + Math.random() * 900); }; next(); };
export function createSound() {
  const a = createAudio(crackle); let last = 0;
  return Object.assign(a, {
    clink(level = 0.09) { const f = 2300 + Math.random() * 900; a.tone("sine", f, f * 0.96, 0.09, level); a.tone("triangle", f * 1.52, f * 1.4, 0.05, level * 0.4); },
    roll() { const t = performance.now(); if (t - last < 55) return; last = t; a.burst(1500, 900, 0.07, 0.05, 2); a.clink(0.03); },
    silver() { [1567, 2093, 2637].forEach((f, i) => a.tone("sine", f, f * 0.995, 0.7, 0.05, i * 0.04)); },
    finale() { [523, 659, 784, 1047, 1319].forEach((f, i) => a.tone("sine", f, f * 1.002, 0.9, 0.08, i * 0.12)); },
  });
}
