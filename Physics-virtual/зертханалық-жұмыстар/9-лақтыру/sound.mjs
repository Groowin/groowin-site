import { createAudio } from "../ортақ/audio.mjs";
/* Дала: құс даусы */
const square = (a) => { const bird = () => { if (a.ready && !document.hidden) { const f = 1900 + Math.random() * 900; [0, 0.13, 0.27].forEach((d) => a.tone("sine", f, f * 1.25, 0.08, 0.008, d)); } setTimeout(bird, 4500 + Math.random() * 6000); }; setTimeout(bird, 1500); };
export function createSound() { const a = createAudio(square); return Object.assign(a, { shot(k) { a.burst(240, 60, 0.5, 0.3, 0.7); a.tone("sine", 92 + k, 34, 0.4, 0.3); a.burst(2200, 500, 0.12, 0.08, 0.8); }, tick: () => a.tone("sine", 1150, 1140, 0.05, 0.03), thud() { a.tone("sine", 100, 42, 0.3, 0.26); a.burst(420, 100, 0.24, 0.14, 0.8); } }); }
