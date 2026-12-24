import { createAudio } from "../ортақ/audio.mjs";
/* Медеу: тау желі, табанның мұзға сырғуы */
const valley = (a) => { const wind = () => { if (a.ready && !document.hidden) a.burst(260 + Math.random() * 160, 180, 2.6, 0.014, 0.6); setTimeout(wind, 2400 + Math.random() * 2500); }; setTimeout(wind, 900); };
export function createSound() { const a = createAudio(valley); return Object.assign(a, { slide: (v, rough) => a.burst(rough ? 900 : 2100 + v * 90, rough ? 500 : 1500, 0.16, 0.008 + v * 0.002, rough ? 0.8 : 1.6), motor: (f) => a.tone("sawtooth", 70 + f, 74 + f, 0.16, 0.012), load() { a.tone("triangle", 520, 380, 0.16, 0.1); a.burst(2400, 900, 0.06, 0.06, 2); }, halt: () => a.burst(1500, 300, 0.4, 0.08, 0.8) }); }
