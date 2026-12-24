/* Құрғақ үйкеліс. Ұзындық — сахна бірлігі (10 см), күш — ньютон, масса — кг */
export const GRAV = 10, BLOCK = 2, STIFF = 60, SETTLE = 9, STATIC = 1.15;
export const SURFACES = { wood: { name: "Ағаш", mu: 0.3 }, rubber: { name: "Резеңке", mu: 0.6 }, steel: { name: "Болат", mu: 0.2 }, oil: { name: "Майланған", mu: 0.05 } };
/* Дөңгелек бетке байланысты емес, шамамен бірдей аз күшпен домалайды */
export const ROLLING = 0.02;
export const press = (load) => (BLOCK + load) * GRAV;
export const factor = (surface, pose) => (pose === "wheels" ? ROLLING : SURFACES[surface].mu);
export const sliding = (surface, pose, load) => factor(surface, pose) * press(load);
export const holding = (surface, pose, load) => sliding(surface, pose, load) * (pose === "wheels" ? 1 : STATIC);
/* Білеуше серіппелі датчик арқылы тартылады. s: { x — білеуше, pull — тартқан ұшы, moving }. Тыныштықта күш шегіне дейін өседі, жылжығанда сырғанау үйкелісіне дейін түседі */
export function drag(s, pull, dt, slide, hold) {
  const stretch = Math.max(0, pull - s.x), force = stretch * STIFF, advancing = pull > s.pull + 1e-7;
  if (!s.moving) return force <= hold ? { x: s.x, pull, moving: false, force } : { x: s.x, pull, moving: true, force: hold };
  const want = slide / STIFF, before = Math.max(0, s.pull - s.x), next = stretch < want ? stretch : Math.min(stretch, want + (before - want) * Math.exp(-SETTLE * dt)); return { x: Math.max(s.x, pull - next), pull, moving: stretch >= want && (advancing || next - want > 0.004), force: next * STIFF };
}
export const within = (v, a, b) => Math.min(b, Math.max(a, v));
/* Екі кедір-бұдыр бет: пішіні синустардың қосындысы, арасы ең биік бұдырлары тигенше жабылады */
const bump = (u) => 5 * Math.sin(u * 0.21) + 3.4 * Math.sin(u * 0.47 + 1) + 1.8 * Math.sin(u * 0.93 + 2);
export function contact(shift, half, film = 0) { const us = Array.from({ length: Math.round(half) + 1 }, (_, i) => -half + i * 2), low = us.map(bump), top = us.map((u) => -bump((u - shift) * 1.13 + 40)); let gap = -99, at = 0; us.forEach((u, i) => { if (Math.abs(u) < half * 0.62 && low[i] + top[i] > gap) { gap = low[i] + top[i]; at = i; } }); return { us, low, up: top.map((v, i) => Math.max(gap - v, low[i]) + film), touch: film ? null : [us[at], low[at]] }; }
