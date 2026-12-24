import { createAudio } from "../ортақ/audio.mjs";
/* Мереке алаңы: алыстан домбыра шертіледі */
const TUNE = [294, 294, 330, 392, 440, 392, 330, 294, 247, 294];
const feast = (a) => { let i = 0; const pluck = () => { if (a.ready && !document.hidden) { const n = TUNE[i++ % TUNE.length]; a.tone("triangle", n, n * 0.995, 0.5, 0.014); a.tone("triangle", n * 1.5, n * 1.49, 0.35, 0.007); } setTimeout(pluck, i % 10 === 0 ? 3600 : i % 3 === 0 ? 620 : 310); }; setTimeout(pluck, 900); };
export function createSound() { const a = createAudio(feast); return Object.assign(a, { hop() { a.tone("sine", 260, 420, 0.12, 0.1); a.burst(500, 260, 0.08, 0.05); }, roll: () => a.burst(170, 140, 0.16, 0.07, 1.1), brake() { a.burst(1500, 700, 0.12, 0.08); }, strain: (f) => a.tone("triangle", 140 + f * 0.5, 145 + f * 0.5, 0.05, 0.035), slot() { a.tone("triangle", 520, 780, 0.12, 0.08); } }); }
