/* Электрмагниттік индукция */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Катушкадан өтетін магнит ағыны, мВб; x – магниттің N ұшынан катушка ортасына дейін, шартты бірлік */
export const PHI = 1, WIDE = 0.62, flux = (x) => PHI / (1 + (x / WIDE) ** 2) ** 1.5;
/* ε = N ΔΦ/Δt, В */
export const emf = (turns, dPhi, dt) => (dt > 0 ? turns * dPhi * 1e-3 / dt : 0);
/* Түтік ішіндегі магнит: құйынды ток жылдамдыққа пропорционал тежейді. Ұзындығы 0,44 м; vt – шекті жылдамдық, м/с */
export const G = 9.8, TUBE = 0.44, PIPE = { copper: { name: "Мыс", vt: 0.17 }, cut: { name: "Тілінген мыс", vt: 0.62 }, plastic: { name: "Пластик", vt: Infinity } };
export function fall(s, kind, dt) { let { y, v, t } = s; const vt = PIPE[kind].vt, n = Math.max(1, Math.ceil(dt / 0.002)), h = dt / n; for (let i = 0; i < n && y < TUBE; i++) { v = Number.isFinite(vt) ? vt + (v - vt) * Math.exp(-G / vt * h) : v + G * h; y += v * h; t += h; } return { y: Math.min(y, TUBE), v, t }; }
/* Өздік индукция: ток бірден емес, τ = L/R уақытымен өзгереді. core – өзекшенің кіргені, 0…1 */
export const tau = (core) => 0.22 + 1.25 * core;
export function lamps(s, on, core, dt) { const k = Math.exp(-dt / tau(core)), coil = on ? 1 + (s.coil - 1) * k : s.coil * k; return { coil, plain: on ? 1 : coil }; }
/* Генератор: айналған магнит екі катушкада айнымалы ЭҚК тудырады. N = 200, B = 0,1 Тл, S = 100 см² */
export const peak = (w) => 200 * 0.1 * 0.01 * Math.abs(w), wave = (f, w) => 200 * 0.1 * 0.01 * w * Math.sin(f), hertz = (w) => Math.abs(w) / (2 * Math.PI);
export const turbine = (w, flow, dt) => { const k = Math.exp(-0.9 * dt), to = flow * 14; return to + (w - to) * k; };
