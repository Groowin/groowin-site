/* Зат бөлшектері: қозғалыс, аралық, диффузия, тамшы қабықшасы */
export const BEANS = 200, MILLET = 100, GAPS = 60;
/* Тары алдымен бұршақтың арасына кіреді, қалғаны үстіне жиналады. Жауабы мл */
export const mixed = (poured) => BEANS + Math.max(0, poured - GAPS);
/* Судың температурасы (°C) бойынша тұтқырлығы, мПа·с */
export const thickness = (c) => 0.02414 * 10 ** (247.8 / (c + 133.15));
/* Диффузия жылдамдығы D ~ T/η, 10 °C-пен салыстырғанда */
export const spreadRate = (c) => (c + 273.15) / thickness(c) / (283.15 / thickness(10));
/* Түптегі бояудың h (0…1) биіктіктегі мөлшері; tau = D·t/L². Соңында барлық жерде 1 */
export function dye(h, tau) { if (tau <= 0) return 0; let c = 1; for (let n = 1; n < 60; n++) { const k = n * Math.PI, e = Math.exp(-k * k * tau); if (e < 1e-5) break; c += 2 * e * Math.cos(k * h); } return Math.max(0, c); }
/* Араласу дәрежесі: беті түбімен салыстырғанда қаншалық боялды */
export const evenness = (tau) => (tau <= 0 ? 0 : dye(1, tau) / dye(0, tau));
/* Май тамшысы: V = 0,1 мм³, қабықша S = 50 000 мм² */
export const DROP = 0.1, FILM = 50000, filmThick = () => DROP / FILM;
/* Лупадағы бөлшектер: радиусы 1 дөңгелек ішінде */
export const GRAIN = 0.125, KINDS = { solid: { n: 0, v: 0.35 }, liquid: { n: 34, v: 0.5 }, gas: { n: 6, v: 1.7 } };
const lattice = () => { const out = [], a = GRAIN * 2.12; for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) { const x = (i + (j % 2 ? 0.5 : 0)) * a, y = j * a * 0.866; if (Math.hypot(x, y) < 1 - GRAIN) out.push({ x, y }); } return out; };
export function createGrains(kind, rnd = Math.random) {
  const { n, v } = KINDS[kind], sites = lattice(), list = kind === "solid" ? sites.map((s) => ({ ...s, home: s, a: rnd() * 6.28, b: rnd() * 6.28 })) : sites.sort(() => rnd() - 0.5).slice(0, n).map((s) => { const a = rnd() * 6.28; return { ...s, vx: Math.cos(a) * v, vy: Math.sin(a) * v }; }); let time = 0;
  return { list, step(dt, heat = 1) {
    time += dt; if (kind === "solid") { for (const p of list) { p.x = p.home.x + 0.022 * Math.sin(time * 17 + p.a) * heat; p.y = p.home.y + 0.022 * Math.sin(time * 15 + p.b) * heat; } return; }
    const s = v * heat; for (const p of list) { if (kind === "liquid") { p.vx += (rnd() - 0.5) * s * 0.5; p.vy += (rnd() - 0.5) * s * 0.5; } const now = Math.hypot(p.vx, p.vy) || 1; p.vx *= s / now; p.vy *= s / now; p.x += p.vx * dt; p.y += p.vy * dt; }
    for (let k = 0; k < 3; k++) { for (let i = 0; i < list.length; i++) for (let j = 0; j < i; j++) { const p = list[i], q = list[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1e-6, gap = 2 * GRAIN - d; if (gap <= 0) continue; const ux = dx / d, uy = dy / d, w = (p.vx - q.vx) * ux + (p.vy - q.vy) * uy; p.x += ux * gap / 2; p.y += uy * gap / 2; q.x -= ux * gap / 2; q.y -= uy * gap / 2; if (w < 0) { p.vx -= w * ux; p.vy -= w * uy; q.vx += w * ux; q.vy += w * uy; } } for (const p of list) { const r = Math.hypot(p.x, p.y), max = 1 - GRAIN; if (r <= max) continue; const ux = p.x / r, uy = p.y / r, w = p.vx * ux + p.vy * uy; p.x = ux * max; p.y = uy * max; if (w > 0) { p.vx -= 2 * w * ux; p.vy -= 2 * w * uy; } } }
  } };
}
export const comma = (v, n = 1) => String(Math.round(v * 10 ** n) / 10 ** n).replace(".", ",");
export const isNear = (v, r, e = 0.005) => Math.abs(v - r) <= Math.abs(r) * e;
