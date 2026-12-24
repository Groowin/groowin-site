import { createAudio } from "../ортақ/audio.mjs";
export function createSound() { const a = createAudio(); return Object.assign(a, { scratch: () => a.burst(3200, 2400, 0.05, 0.012, 1.2), water: () => a.burst(620, 280, 0.3, 0.035, 0.9), arrive() { a.tone("sine", 1250, 1240, 0.5, 0.03); a.tone("sine", 1870, 1860, 0.35, 0.014); } }); }
