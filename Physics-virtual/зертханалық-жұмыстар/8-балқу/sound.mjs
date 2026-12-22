import { createAudio } from "../ортақ/audio.mjs";
export function createSound() { const a = createAudio(); return Object.assign(a, { place() { a.tone("sine", 2350, 2280, 0.28, 0.035); a.burst(900, 500, 0.05, 0.03); }, knob() { a.burst(2600, 2200, 0.02, 0.025); }, shut() { a.tone("square", 880, 880, 0.09, 0.02); a.tone("square", 880, 880, 0.09, 0.02, 0.17); } }); }
