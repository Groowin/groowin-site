// Теңүдемелі қозғалыс (a10–a40): қозғалысты қадаммен модельдеу, графиктен аудан санау
const at = (T) => (x, v, t) => t < T - 5e-5; // T секундқа дейін
const num = (s) => parseFloat(s.replace(',', '.').replace('−', '-'));
// Сынық түзудің мәні; секірген жерде оң жақ шегі
const val = (l, t) => { let y = l[0][1]; for (let i = 1; i < l.length; i++) { const [a, p] = l[i - 1], [b, q] = l[i]; if (t >= a && b > a) y = p + (q - p) * Math.min(1, (t - a) / (b - a)); } return y; };
const area = (l, f = (y) => y) => { const T = l[l.length - 1][0], n = 20000; let s = 0; for (let i = 0; i < n; i++) s += f(val(l, (i + .5) * T / n)) * T / n; return s; };
module.exports = {
  hand: ['a22', 'a28', 'a36', 'a37'],
  a10: (v, S) => S.sim(v.v0, v.a, at(v.t)).v,
  a11: (v, S) => S.sim(v.k1 * 1000 / 3600, v.a, (x, w) => w < v.k2 * 1000 / 3600).t,
  a12: (v, S, q) => { const [t, w] = q.table.map((r) => r.slice(1).map(num)); return S.sim(w[3], (w[3] - w[1]) / (t[3] - t[1]), at(v.T - t[3])).v; },
  a13: (v, S) => { const f = (k, t) => S.find((a) => S.sim(0, a, at(t), 0, 1e-2).v - k, 0, 200); return f(v.k1, v.t1) / f(v.k2, v.t2); },
  a14: (v, S) => S.find((a) => S.sim(v.a, -a, at(v.t)).v + v.b, 0, 1000),
  a15: (v, S) => S.sim(v.v0, -v.a, at(v.t)).v,
  a16: (v, S) => { const a = S.find((k) => S.sim(v.v0, k, at(v.t), 0, 1e-3).v - v.v, 0, 20); return S.sim(v.v0, a, at(v.t)).x; },
  a17: (v, S) => S.find((a) => S.sim(v.v0, a, at(v.t), 0, 1e-3).x - v.s, 0, 20),
  a18: (v, S) => S.sim(v.v0, v.a, (x) => x < v.s).v,
  a19: (v, S) => { const a = S.find((k) => S.sim(0, k, (x) => x < v.s, 0, 1e-2).v - v.v, .5, 10); return S.sim(0, a, (x) => x < v.s).t; },
  a20: (v, S) => { const w = S.sim(0, v.a, at(v.t1)), e = S.sim(w.v, (t) => (t < v.t2 ? 0 : -w.v / v.t3), at(v.t2 + v.t3), w.x); return e.x; },
  a21: (v, S) => S.sim(0, v.a, (x, w, t) => t < 1e-3 || x < v.v * t).x,
  a23: (v, S) => S.sim(v.k * 1000 / 3600, -v.a, (x, w) => w > 0).t,
  a24: (v, S) => S.sim(10, -8 / v.k, (x, w) => w > 0).x / S.sim(20, -8, (x, w) => w > 0).x,
  a25: (v, S, q) => area(q.graph.lines[0]),
  a26: (v, S) => S.find((w) => S.sim(w, -v.a, (x, y) => y > 0, 0, 1e-3).x - v.s, 0, 60) / 1000 * 3600,
  a27: (v, S) => { const s = S.sim(v.v0, -3, (x, w) => w > 0).x; return S.sim(v.v0, -3, (x) => x < s * v.p / v.q).v; },
  a29: (v, S) => { const a = S.find((k) => S.sim(0, k, at(1), 0, 1e-3).x - v.s, 0, 20), f = (t) => S.sim(0, a, at(t)).x; return f(v.k) - f(v.k - 1); },
  a30: (v, S) => S.sim(0, .7, at(3 * v.k)).x / S.sim(0, .7, at(3)).x,
  a31: (v, S) => S.find((a) => S.sim(0, a, at(v.k), 0, 1e-3).x - S.sim(0, a, at(v.k - 1), 0, 1e-3).x - v.s, 0, 20),
  a32: (v, S, q) => { const s = q.table[1].slice(1).map(num), tot = s.reduce((a, b) => a + b), v0 = (a) => tot / 4 - 2 * a; return S.find((a) => S.sim(v0(a), a, at(1), 0, 1e-3).x - s[0], 0, 20); },
  a33: (v, S) => { const s = S.sim(0, 2, at(v.t)).x; return S.sim(0, 2, (x) => x < s * v.k * v.k).t - v.t; },
  a34: (v, S) => { const w = v.a * (v.k + 6); return S.sim(w, -v.a, (x, y) => y > 0).x - S.sim(w, -v.a, at(6)).x; },
  a35: (v, S) => S.sim(v.v0, -v.b, (x, w) => w > 0).t,
  a38: (v, S, q) => area(q.graph.lines[0], Math.abs),
  a39: (v, S, q) => S.sim(v.v0, (t) => val(q.graph.lines[0], t), at(v.T)).v,
  a40: (v) => { const x = (t) => v.A + v.B * t + v.C * t * t, d = (t) => (x(t + .5) - x(t - .5)), a = Math.round(d(1) - d(0)); return `$v=${Math.round(d(0))}${a > 0 ? '+' : '−'}${Math.abs(a)}t$`; },
};
