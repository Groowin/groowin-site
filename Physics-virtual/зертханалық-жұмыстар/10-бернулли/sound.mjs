import { createAudio } from "../ортақ/audio.mjs";
/* Өткелдің желі: екі тау арасында ысқырады */
const gale = (a) => { const gust = () => { if (a.ready && !document.hidden) a.burst(420 + Math.random() * 260, 240, 2.2, 0.013, 0.6); setTimeout(gust, 2800 + Math.random() * 2600); }; setTimeout(gust, 700); };
export function createSound() { const a = createAudio(gale); return Object.assign(a, { rush() { a.burst(900, 1700, 0.16, 0.035); }, knock() { a.tone("sine", 170, 95, 0.15, 0.12); }, creak() { a.tone("triangle", 120, 85, 0.12, 0.03); }, rip() { a.burst(500, 1600, 0.5, 0.13); a.tone("sine", 95, 45, 0.4, 0.2); }, drop() { a.burst(1300, 600, 0.12, 0.03); }, splash() { a.burst(1500, 700, 0.35, 0.07); } }); }
