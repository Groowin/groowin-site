import { createAudio } from "../ортақ/audio.mjs";
/* Тау таңы: самал. Кабина жүргенде арқан гуілі */
const morning = (a) => { const breeze = () => { if (a.ready && !document.hidden) a.burst(520 + Math.random() * 200, 320, 2.2, 0.02, 0.7); setTimeout(breeze, 2600 + Math.random() * 1400); }; breeze(); };
export function createSound() { const a = createAudio(morning); return Object.assign(a, { hum: (v) => a.tone("triangle", 74 + v * 9, 76 + v * 9, 0.42, 0.03), beat: () => a.tone("sine", 1180, 1175, 0.12, 0.03), dock() { a.burst(500, 180, 0.12, 0.09); a.tone("sine", 740, 740, 0.25, 0.04); } }); }
