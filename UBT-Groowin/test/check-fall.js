// Еркін түсу (f10–f40): түсуді қадаммен модельдеу, графиктен аудан санау
const at = (T) => (x, v, t) => t < T - 5e-5; // T секундқа дейін
const num = (s) => parseFloat(s.replace(',', '.').replace('−', '-'));
const down = (S, h, g = 10, v = 0) => S.sim(v, g, (x) => x < h); // ось төмен бағытталған
const way = (S, t, g = 10, v = 0) => S.sim(v, g, at(t)); // t секундтағы қозғалыс
// Сынық түзудің астындағы аудан (f арқылы модулі не таңбасы ескеріледі)
const area = (l, f = (y) => y) => { let s = 0; for (let i = 1; i < l.length; i++) { const [a, p] = l[i - 1], [b, q] = l[i], n = 4000; for (let j = 0; j < n; j++) s += f(p + (q - p) * (j + .5) / n) * (b - a) / n; } return s; };
module.exports = {
  hand: ['f10', 'f20', 'f25', 'f32', 'f37'],
  f11: (v, S) => down(S, 20 * v.kh, 10 / v.kg).t / down(S, 20).t,
  f12: (v, S, q) => { const h = q.table[1].slice(1).map(num), g = (h[3] - h[2]) - (h[2] - h[1]); return Math.abs(way(S, 3, g).x - h[3]) < .01 ? g : null; },
  f13: (v, S) => down(S, v.h, 10, v.v1).v,
  f14: (v, S) => { const w = S.find((k) => way(S, v.t, 10, k).x - v.d, 0, 50); return S.sim(0, 10, (x, y) => y < w).x; },
  f15: (v, S) => { const s = [3, 4, 5].map((t) => way(S, t, v.g).x); return s[2] - 2 * s[1] + s[0]; },
  f16: (v, S, q) => { const s = q.table[1].slice(1).map(num); while (s.length < v.k) s.push(2 * s[s.length - 1] - s[s.length - 2]); return s[v.k - 1]; },
  f17: (v, S) => S.find((T) => 1 - way(S, T - 1, 10).x / way(S, T, 10).x - v.p / v.q, 1.5, 12, 20),
  f18: (v, S) => { const T = down(S, v.h).t; return v.h - way(S, T - v.k).x; },
  f19: (v, S) => down(S, v.h).t - down(S, v.h - v.x).t,
  f21: (v, S) => S.find((w) => S.sim(w, -10, (x, y, t) => t < .01 || x > 0, 0, 1e-3).t - v.t, 1, 40, 30),
  f22: (v, S) => S.sim(v.v0, -10, at(v.t)).path,
  f23: (v, S) => S.sim(v.v0, -10, (x, w) => w > v.v0 / 2).x,
  f24: (v, S) => { const f = (w, t) => S.sim(w, -10, at(t), 0, 1e-3).x, w = S.find((k) => f(k, v.b) - f(k, v.a), 0, 100); return S.sim(w, -10, at(v.a)).x; },
  f26: (v, S) => way(S, v.t, 10, v.v0).v,
  f27: (v, S) => way(S, v.t, 10, v.v0).x,
  f28: (v, S) => S.sim(v.v0, -10, (x, w) => w > 0, v.h).x,
  f29: (v, S) => -S.sim(v.v0, -10, (x) => x > 0, v.h).v,
  f30: (v, S) => -S.sim(v.w, -10, at(v.t)).x,
  f31: (v, S, q) => { const l = q.graph.lines[0], d = l[1][0] - l[0][0]; return (4 * l[1][1] - l[2][1] - 3 * l[0][1]) / (2 * d); },
  f33: (v, S, q) => area(q.graph.lines[0], (y) => Math.max(0, y)),
  f34: (v, S) => down(S, v.b).t - down(S, v.a).t,
  f35: (v, S) => way(S, v.t).x - way(S, v.t - v.d).x,
  f36: (v, S) => S.find((t) => v.H - way(S, t).x - S.sim(v.w, -10, at(t)).x, .01, 6, 20),
  f38: (v, S) => { const t = down(S, v.h).t - v.d; return S.find((w) => way(S, t, 10, w).x - v.h, 0, 100, 40); },
  f39: (v, S, q) => area(q.graph.lines[0], Math.abs),
  f40: (v, S, q) => { const [[a, p], [b, w]] = q.graph.lines[1]; return way(S, v.t, (w - p) / (b - a)).x; },
};
