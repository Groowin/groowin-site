import { createAudio } from "../ортақ/audio.mjs";
/* Үйшік: оттың сытыры мен желдің үні */
const hearth = (a) => { const crackle = () => { if (a.ready && !document.hidden) a.burst(1800 + Math.random() * 1800, 900, 0.03 + Math.random() * 0.04, 0.012); setTimeout(crackle, 160 + Math.random() * 900); }, wind = () => { if (a.ready && !document.hidden) a.burst(320, 200, 2.4, 0.006); setTimeout(wind, 5200); }; setTimeout(crackle, 900); setTimeout(wind, 2200); };
export function createSound() { const a = createAudio(hearth); return Object.assign(a, { rub() { a.burst(900, 1300, 0.09, 0.02); }, splash() { a.burst(900, 380, 0.28, 0.035); }, knock() { a.tone("triangle", 720, 380, 0.07, 0.05); }, fire() { a.burst(500, 900, 0.3, 0.02); }, twirl() { a.tone("sine", 520, 780, 0.3, 0.03); } }); }
