import { createAudio } from "../ортақ/audio.mjs";
/* Каньон: жел гуілі, оттың сытыры */
const canyonAir = (a) => { const wind = () => { if (a.ready && !document.hidden) a.burst(260 + Math.random() * 160, 180, 2.4, 0.03, 0.6); setTimeout(wind, 2300 + Math.random() * 1600); }, fire = () => { if (a.ready && !document.hidden) a.burst(1500 + Math.random() * 1500, 900, 0.03, 0.035, 1.5); setTimeout(fire, 180 + Math.random() * 800); }; wind(); fire(); };
export function createSound() {
  const a = createAudio(canyonAir);
  return Object.assign(a, { metal: (w) => { const f = 2400 - w * 9; a.tone("sine", f, f * 0.98, 0.34, 0.07); a.tone("sine", f * 1.51, f * 1.5, 0.2, 0.03); }, stone: () => a.burst(300, 120, 0.12, 0.3, 1), splash() { a.burst(900, 300, 0.35, 0.22, 0.8); for (let i = 0; i < 4; i++) a.tone("sine", 420 + i * 90, 760 + i * 120, 0.09, 0.05, 0.12 + i * 0.08); }, pour() { for (let i = 0; i < 16; i++) a.tone("sine", 380 + i * 26 + Math.random() * 90, 620 + i * 30, 0.07, 0.035, i * 0.11); } });
}
