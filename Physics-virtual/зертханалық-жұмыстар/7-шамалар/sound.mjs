import { createAudio } from "../ортақ/audio.mjs";
/* Көл: судың шылпылы, құс үні, тақтай дыбысы */
const lake = (a) => { const wave = () => { if (a.ready && !document.hidden) a.burst(420 + Math.random() * 260, 240, 0.9 + Math.random() * 0.5, 0.03, 0.7); setTimeout(wave, 1300 + Math.random() * 1500); }, bird = () => { if (a.ready && !document.hidden) { const f = 2300 + Math.random() * 1100; for (let i = 0; i < 2 + Math.random() * 3; i++) a.tone("sine", f, f * (i % 2 ? 0.86 : 1.16), 0.09, 0.018, i * 0.13); } setTimeout(bird, 2600 + Math.random() * 5200); }; wave(); bird(); };
export function createSound() {
  const a = createAudio(lake);
  return Object.assign(a, { step: (low) => a.burst(low ? 210 : 340, low ? 120 : 200, 0.08, 0.2, 1.4), oar: () => a.burst(700, 300, 0.32, 0.06, 0.9), bump: () => { a.burst(160, 70, 0.3, 0.4, 0.8); }, tape: () => a.burst(2600, 3400, 0.5, 0.03, 3), coins() { for (let i = 0; i < 9; i++) a.tone("sine", 2200 + Math.random() * 1800, 2000 + Math.random() * 1500, 0.22, 0.045, i * 0.07); } });
}
