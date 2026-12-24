import { createAudio } from "../ортақ/audio.mjs";
export function createSound() { const a = createAudio(); return Object.assign(a, { slide: () => a.burst(3600, 2600, 0.05, 0.014, 1.5), ratchet: () => a.tone("square", 1700, 1500, 0.018, 0.012), touch() { a.tone("sine", 2400, 2350, 0.12, 0.04); a.burst(1500, 700, 0.04, 0.04); }, swap: () => a.burst(900, 420, 0.12, 0.04) }); }
