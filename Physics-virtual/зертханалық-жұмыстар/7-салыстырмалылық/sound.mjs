import { createAudio } from "../ортақ/audio.mjs";
/* Қыс түні: баяу жел. Пойыз жүргенде рельс тықылы */
const night = (a) => { const wind = () => { if (a.ready && !document.hidden) a.burst(340 + Math.random() * 180, 200, 2.6, 0.03, 0.7); setTimeout(wind, 2500 + Math.random() * 1500); }; wind(); };
export function createSound() {
  const a = createAudio(night);
  return Object.assign(a, { rail() { a.burst(180, 90, 0.09, 0.22, 1.2); setTimeout(() => a.burst(165, 85, 0.09, 0.16, 1.2), 130); }, horn() { for (const f of [311, 392]) a.tone("triangle", f, f * 0.99, 0.55, 0.05); }, toss: () => a.tone("sine", 420, 880, 0.2, 0.06) });
}
