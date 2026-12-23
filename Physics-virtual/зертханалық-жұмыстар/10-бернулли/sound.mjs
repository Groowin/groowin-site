import { createAudio } from "../ортақ/audio.mjs";
/* Жоңғар қақпасының желі: екпіні ауысып тұрады */
const pass = (a) => { const gust = () => { if (a.ready && !document.hidden) { a.burst(380, 640, 2.4, 0.03, 0.7); a.burst(640, 360, 2.2, 0.022, 0.7); } setTimeout(gust, 2300 + Math.random() * 1500); }; setTimeout(gust, 700); };
export function createSound() { const a = createAudio(pass); return Object.assign(a, { flow: () => a.burst(760, 560, 0.35, 0.045), screw: () => a.tone("triangle", 720, 640, 0.06, 0.04), plug() { a.tone("sine", 320, 180, 0.12, 0.08); a.burst(900, 500, 0.3, 0.05); }, rise: () => a.tone("sine", 180, 300, 0.4, 0.05) }); }
