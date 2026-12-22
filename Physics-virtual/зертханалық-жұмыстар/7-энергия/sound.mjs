import { createAudio } from "../ортақ/audio.mjs";
/* Саябақтың әуені: анда-санда үш нота */
const tune = (a) => { const play = () => { if (a.ready && !document.hidden) [0, 4, 7].forEach((n, i) => setTimeout(() => a.tone("triangle", 392 * 2 ** (n / 12), 392 * 2 ** (n / 12), 0.22, 0.008), i * 190)); setTimeout(play, 5200 + Math.random() * 4000); }; setTimeout(play, 1500); };
export function createSound() { const a = createAudio(tune); return Object.assign(a, { clack(v) { a.tone("square", 130 + v * 16, 90 + v * 12, 0.035, 0.022); }, ratchet() { a.tone("square", 620, 480, 0.025, 0.025); }, push() { a.burst(500, 900, 0.16, 0.05); }, wow() { a.tone("sine", 520, 880, 0.28, 0.035); }, brake() { a.burst(1900, 700, 0.25, 0.04); } }); }
