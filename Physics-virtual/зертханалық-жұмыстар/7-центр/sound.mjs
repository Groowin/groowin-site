import { createAudio } from "../ортақ/audio.mjs";
/* Шеберхана: анда-санда ағаш балға тықылдайды */
const tapping = (a) => { const play = () => { if (a.ready && !document.hidden) [0, 210, 420].forEach((d) => setTimeout(() => a.tone("triangle", 820, 640, 0.04, 0.006), d)); setTimeout(play, 6000 + Math.random() * 5000); }; setTimeout(play, 1500); };
export function createSound() { const a = createAudio(tapping); return Object.assign(a, { knock() { a.tone("triangle", 330, 210, 0.1, 0.06); a.burst(900, 500, 0.06, 0.03); }, thud() { a.tone("triangle", 130, 70, 0.22, 0.08); a.burst(420, 180, 0.14, 0.06); }, roll() { a.burst(380, 300, 0.25, 0.025); }, bell() { a.tone("sine", 990, 985, 0.35, 0.03); } }); }
