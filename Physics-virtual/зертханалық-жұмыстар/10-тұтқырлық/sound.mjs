import { createAudio } from "../ортақ/audio.mjs";
/* Омартаның ызыңы */
const hive = (a) => { const buzz = () => { if (a.ready && !document.hidden) a.tone("triangle", 205 + Math.random() * 40, 190 + Math.random() * 50, 0.9, 0.006); setTimeout(buzz, 2200 + Math.random() * 2600); }; setTimeout(buzz, 900); };
export function createSound() { const a = createAudio(hive); return Object.assign(a, { plop(thick) { a.tone("sine", thick ? 190 : 420, thick ? 110 : 700, thick ? 0.2 : 0.09, 0.11); }, clink() { a.tone("sine", 1500, 1350, 0.12, 0.06); }, stir(thick) { a.burst(thick ? 260 : 900, thick ? 180 : 1300, 0.14, 0.035); }, tick() { a.tone("square", 1100, 1000, 0.03, 0.03); }, warm() { a.burst(320, 220, 0.3, 0.03); } }); }
