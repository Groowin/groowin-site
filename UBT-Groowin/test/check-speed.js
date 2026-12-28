// Жылдамдық және графиктер, s10–s40: қозғалысты модельдеу, графиктен сандық есептеу
const m = (x) => String(x).replace('-', '−'), slope = (a, b) => (b[1] - a[1]) / (b[0] - a[0]);
// Сынық сызықтың t мезетіндегі мәні және басынан t-ға дейінгі ауданы
const at = (l, t) => { for (let i = 1; i < l.length; i++) if (l[i][0] > l[i - 1][0] && t >= l[i - 1][0] && t <= l[i][0]) return l[i - 1][1] + slope(l[i - 1], l[i]) * (t - l[i - 1][0]); return 0; };
const area = (l, t, f = (x) => x, k = 4000) => { let s = 0; for (let i = 0; i < k; i++) s += f(at(l, t * (i + .5) / k)) * t / k; return s; };
// Бөліктермен жүру: [жылдамдық, жол] тізімі → орташа жылдамдық
const mean = (S, parts) => { let s = 0, t = 0; for (const [v, d] of parts) { t += S.sim(v, 0, (x) => x < d, 0, 1e-3).t; s += d; } return s / t; };
module.exports = {
  hand: ['s12', 's20', 's28', 's32'],
  s10: (v) => { const l = [[v.a, 'м/с', 1, 1], [v.b, 'км/сағ', 1000, 3600], [v.c, 'км/мин', 1000, 60], [v.d, 'м/мин', 1, 60]].map(([x, un, k, t]) => [x * k / t, String(x).replace('.', ',') + '\u00a0' + un]); return l.sort((a, b) => b[0] - a[0])[0][1]; },
  s11: (v) => { const h = [v.H, 0, v.h]; return Math.abs(h[2] - h[0]); },
  s13: (v) => { let x = 0, y = 0; for (const [a, b, s] of [[0, 1, v.a], [1, 0, v.b], [0, -1, v.c]]) for (let i = 0; i < s; i++) { x += a; y += b; } return Math.hypot(x, y); },
  s14: (v) => { let x = 0, y = 0, s = 0; for (let i = 0; i < v.m * 2; i++) { const [a, b] = [[v.a, 0], [0, v.b], [-v.a, 0], [0, -v.b]][i % 4]; x += a; y += b; s += Math.abs(a + b); } return s / Math.hypot(x, y); },
  s15: (v, S) => S.find((x) => Math.hypot(x, v.S - x) - v.D, v.S / 2, v.S),
  s16: (v) => { const X = (t) => v.a - v.b * t, d = X(1) - X(0); return `$x$ ${d < 0 ? 'осіне қарсы' : 'осі бойымен'}, ${Math.abs(d)}\u00a0м/с`; },
  s17: (v, S) => S.sim(v.b, 0, (x) => x < 0, -v.a).t,
  s18: (v, S, q) => { const [t, x] = q.table.map((l) => l.slice(1).map((z) => +z.replace('−', '-'))), k = (x[3] - x[0]) / (t[3] - t[0]); return `$x=${m(x[0] - k * t[0])}${k < 0 ? '−' : '+'}${Math.abs(k)}t$`; },
  s19: (v, S) => S.find((x0) => (v.x1 - x0) / v.p - (v.x2 - x0) / v.q, -50, v.x1),
  s21: (v) => { let t = 0; while (v.b * t < v.a - v.c * t) t += 1e-3; while (v.b * t - (v.a - v.c * t) < v.D) t += 1e-3; return t; },
  s22: (v) => { const P = (t) => [v.a + v.p * t, v.b - v.q * t], [a, b] = [P(1), P(3)]; return Math.hypot(b[0] - a[0], b[1] - a[1]) / 2; },
  s23: (v) => { const l = [[0, 0], [v.t1, v.s1], [v.t1 + v.t0, v.s1], [v.t1 + v.t0 + v.t2, v.s1 + v.s2]]; return slope(l[0], l[3]); },
  s24: (v, S) => S.find((s) => (v.s1 + s) / v.T - v.V, 0, 1000),
  s25: (v, S) => S.find((x) => mean(S, [[v.a, 50], [x, 50]]) - v.c, 5, 200),
  s26: (v, S) => mean(S, [[v.a, 60], [v.b, 60], [v.b, 60]]),
  s27: (v, S) => { const t = S.find((h) => v.b * h + v.c * h - 60, 0, 60); return mean(S, [[v.a, 60], [v.b, v.b * t], [v.c, v.c * t]]); },
  s29: (v, S, q) => { const l = q.graph.lines[0]; return (at(l, v.t3 - .1) - at(l, v.t2 + .1)) / (v.t3 - v.t2 - .2); },
  s30: (v, S, q) => Math.abs(area(q.graph.lines[0], v.t1 + v.t2)),
  s31: (v, S, q) => { const l = q.graph.lines[0], T = l[l.length - 1][0]; let p = 0; for (let i = 0; i < 9000; i++) p += Math.abs(at(l, T * (i + 1) / 9000) - at(l, T * i / 9000)); return p / T; },
  s33: (v, S, q) => { const [a, b] = q.graph.lines; return S.find((t) => area(a, t) - area(b, t), v.t0, 11.9); },
  s34: (v) => { let t = 0; while (v.a * t < v.S + v.b * t) t += 1e-3; return t; },
  s35: (v, S, q) => { const [a, b] = q.graph.lines, X = (l, t) => l[0][1] + slope(...l) * t; return S.find((t) => X(a, t) - X(b, t), 0, 500); },
  s36: (v, S) => S.find((x) => x / v.a - (v.S - x) / v.b, 0, v.S),
  s37: (v) => { let t = 0; while (v.a * (t + v.t0) + v.b * t < v.S) t += 1e-4; return t; },
  s38: (v, S) => { const ang = (w, t) => 2 * Math.PI * w * t / v.L; let t = 1; while (Math.sin((ang(v.a, t) - ang(v.b, t)) / 2) > 0) t += 1e-3; return t; },
  // дронның әр ұшып өткен кесіндісін бөлек санаймыз
  s39: (v) => { let A = 0, B = v.S, x = 0, p = 0, to = 1; while (B - A > 1e-9) { const t = to ? (B - x) / (v.w + v.b) : (x - A) / (v.w + v.a); A += v.a * t; B -= v.b * t; x = to ? B : A; p += v.w * t; to = !to; } return p; },
  s40: (v, S) => S.find((k) => { const T = k * v.p; return k * T - v.q; }, .01, 50),
};
