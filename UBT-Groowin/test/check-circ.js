// c10–c40 тексерісі: нүктенің координаталары, айналымды қадаммен санау, сандық туынды
const P = (R, w, t) => [R * Math.cos(w * t), R * Math.sin(w * t)], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const speed = (R, w) => dist(P(R, w, 1e-5), P(R, w, 0)) / 1e-5; // екі жақын нүкте арқылы
const accel = (R, w) => { const d = 1e-3 / w, [a, b, c] = [0, d, 2 * d].map((t) => P(R, w, t)); return Math.hypot(a[0] - 2 * b[0] + c[0], a[1] - 2 * b[1] + c[1]) / d / d; };
const arcLen = (R, f, k = 2000) => { let s = 0; for (let i = 0; i < k; i++) s += dist(P(R, 1, 2 * Math.PI * f * i / k), P(R, 1, 2 * Math.PI * f * (i + 1) / k)); return s; };
const num = (x) => parseFloat(String(x).replace(',', '.'));
module.exports = {
  hand: ['c11', 'c18', 'c26', 'c30', 'c37'],
  c10: (v) => { let k = 0; for (let a = 0; a < 60; a += 60 / v.N) if (a < 1 - 1e-9) k++; return k; },
  c12: (v, S, q) => { const l = q.graph.lines[0], lo = Math.min(...l.map((p) => p[1])), back = l.slice(1).find((p) => p[1] - lo < 1e-6)[0]; return 60 / back; },
  c13: (v, S, q) => { const N = q.table[1].slice(1).map(num), t = q.table[2].slice(1).map(num); let b = 0; N.forEach((x, i) => { if (x * t[b] > N[b] * t[i]) b = i; }); return b + 1 + '-дене'; },
  c14: (v) => { let t = 0; while (t / v.a - t / v.b < 1) t += 1e-2; return t; },
  c15: (v) => { let t = 0, a = 0; while (a < v.q) { t += 1e-7; a += 360 * v.f * 1e-7; } return v.L / t; },
  c16: (v, S) => S.find((R) => speed(R, v.w) - v.v, 0, 100),
  c17: (v) => speed(v.D / 2 / 100, v.w),
  c19: (v, S, q) => { const [a, b] = q.graph.lines[0], p = (z) => [v.R * Math.cos(z), v.R * Math.sin(z)], w = (b[1] - a[1]) / (b[0] - a[0]); return dist(p(a[1]), p(a[1] + w * 1e-5)) / 1e-5; },
  c20: (v, S) => speed(v.b, S.find((w) => speed(v.a, w) - v.v, 0, 10)),
  c21: (v, S) => S.find((R) => v.a / R - v.b / (R - v.d), v.d + .01, 1000),
  c22: (v) => { const r = (deg) => Math.hypot(Math.cos(deg * Math.PI / 180), 0); return speed(r(60), v.v / r(0)); },
  c23: (v, S) => S.find((x) => accel(v.R, x / v.R) - v.a, .1, 100),
  c24: (v, S) => accel(S.find((R) => speed(R, v.w) - v.v, 0, 100), v.w),
  c25: (v, S, q) => { const [R, a] = q.graph.lines[0][1]; return S.find((w) => accel(R, w) - a, .1, 50); },
  c27: (v) => { const f = v.h ? Math.PI : Math.PI / 3; return dist(P(v.v, 1, 0), P(v.v, 1, f)); },
  c28: (v) => { let teeth = 0; for (let i = 0; i < v.N; i++) teeth += v.a; return teeth / v.b; },
  c29: (v) => { let k = 0, s = 0; while (s < v.s - 1e-9) { s += v.C; k++; } return k; },
  c31: (v, S) => speed(v.b / 100, S.find((w) => speed(v.a / 100, w) - v.v, 0, 100)),
  c32: (v, S, q) => { const s = num(q.q.match(/велосипед ([\d,]+)\u00a0м жүруі/)[1]), i = q.table[1].slice(1).findIndex((b) => Math.abs(v.Z / num(b) * v.C - s) < .011); return i + 1 + '-беріліс'; },
  c33: (v, S) => { const mid = S.find((w) => w * v.b - v.w * v.a, 0, 100); return S.find((w) => w * v.c - mid * v.b, 0, 100); },
  c34: (v) => arcLen(v.R, v.f) / Math.PI,
  c35: (v) => { let s = 0; for (let i = 0; i < v.N; i++) s += v.L; const back = dist(P(1, 1, 0), P(1, 1, 2 * Math.PI * v.N)) < 1e-9; return `${s}\u00a0м және ${back ? 0 : '?'}`; },
  c36: (v) => dist(P(v.R, 1, 0), P(v.R, 1, 2 * Math.PI * v.k / 6)),
  c38: (v) => { let x = 0, y = v.L, t = 0; while (x < y) { t += 1e-3; x = v.a * t; y = v.L - v.b * t; } return t; },
  c39: (v) => dist(P(v.R, v.v / v.R, 0), P(v.R, v.v / v.R, v.t)),
  c40: (v, S, q) => { const l = q.graph.lines[0], D = Math.max(...l.map((p) => p[1])), T = l.slice(1).find((p) => p[1] < 1e-6)[0]; return arcLen(D / 2, 1) / T / Math.PI; },
};
