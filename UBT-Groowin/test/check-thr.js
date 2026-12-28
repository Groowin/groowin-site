// t10–t40 тексерісі: қозғалыс сандық модельмен жүргізіледі не бұрыш, жылдамдық іріктеледі
const down = (x, y, a, b, t) => y > 0 || t < .01, up = (x, y, a, b) => b > 0;
const range = (S, v, al, d = 1e-3) => S.sim2(v * Math.cos(S.rad(al)), v * Math.sin(S.rad(al)), down, 0, 10, d).x;
const R3 = { '√3': Math.sqrt(3), '√2': Math.SQRT2 };
module.exports = {
  hand: ['t11', 't15', 't34', 't37'],
  t10: (v, S) => v.L / S.sim2(1, 0, (x, y) => y > 0, v.h).x,
  t12: (v, S) => { const L = (w, h) => S.sim2(w, 0, (x, y) => y > 0, h, 10, 1e-3).x; const a = L(10, 5); return S.find((k) => L(10 / k, 5 * v.m) - a, .5, 20); },
  t13: (v, S) => S.sim2(v.v, 0, (x) => x < v.d, v.h).y,
  t14: (v, S) => S.sim(0, 10, (x, w, t) => t < v.T / 2).x,
  t16: (v, S, q) => { const T = q.graph.lines.map((l) => S.sim(0, 10, (x) => x < Math.max(...l.map((p) => p[1]))).t), m = Math.max(...T); return m - Math.min(...T) < 1e-3 ? 'Үшеуі бірдей' : T.indexOf(m) + 1 + '-доп'; },
  t17: (v, S) => S.sim2(v.x, v.y, up).t,
  t18: (v, S) => { const y = (w, t) => S.sim2(1, w, (x, y, a, b, q) => q < t, 0, 10, 1e-3).y, w = S.find((w) => y(w, v.a) - y(w, v.b), 0, 100); return y(w, v.a); },
  t19: (v, S) => { const w = v.v * Math.sin(S.rad(30)); return S.sim2(1, w, (x, y, a, b) => b > 0 || y > v.h).t - S.sim2(1, w, (x, y) => y < v.h).t; },
  t20: (v, S) => { const L = range(S, 30, v.a); let b = 0, e = 1e9; for (let a = 1; a < 90; a++) if (a !== v.a && Math.abs(range(S, 30, a) - L) < e) { e = Math.abs(range(S, 30, a) - L); b = a; } return b + '°'; },
  t21: (v, S) => range(S, 10 * v.k, 35) / range(S, 10, 35),
  t22: (v, S) => { const w = S.find((w) => range(S, w, 45) - v.M, 1, 60); return range(S, w, v.a, 1e-4); },
  t23: (v, S) => S.sim2(v.x, v.y, down).x,
  t24: (v, S) => S.find((w) => Math.max(...[35, 40, 45, 50, 55].map((a) => range(S, w, a))) - v.L, 1, 60, 30),
  t25: (v, S, q) => { const l = q.graph.lines[0], L = l[l.length - 1][0], H = Math.max(...l.map((p) => p[1])), w = S.find((w) => S.sim2(1, w, up, 0, 10, 1e-3).y - H, 0, 100); return Math.hypot(w, L / S.sim2(1, w, down).x); },
  t26: (v, S) => { const e = S.sim2(v.x, v.y, down); return (v.d - e.x) / e.t; },
  t27: (v, S) => { const f = (t) => S.sim2(v.x, v.y, (x, y, a, b, q) => q < t).x; return (f(v.t + .01) - f(v.t - .01)) / .02; },
  t28: (v, S) => S.sim2(v.v * Math.cos(S.rad(v.a)), v.v * Math.sin(S.rad(v.a)), down).v,
  t29: (v, S, q) => Math.hypot(...q.graph.lines.map((l) => l[0][1])),
  t30: (v, S) => { const m = v.top.match(/√\d/), w = parseFloat(v.top) * (m ? R3[m[0]] : 1), a = S.find((a) => S.sim2(v.v * Math.cos(S.rad(a)), v.v * Math.sin(S.rad(a)), up, 0, 10, 1e-3).v - w, 1, 89); return Math.round(a) + '°'; },
  t31: (v, S) => { const f = (a) => S.sim2(v.v * Math.cos(S.rad(a)), v.v * Math.sin(S.rad(a)), (x, y) => y < v.h).v, a = f(60), b = f(75); return Math.abs(a - b) < .05 ? a : null; },
  t32: (v, S) => S.sim2(.6 * v.v, .8 * v.v, (x, y, a, b) => a * .6 + b * .8 > 0 && (y > 0 || a < 0 || b > 0)).t,
  t33: (v, S) => { let t = .01; while (v.b * t - 5 * t * t > 0) t += 1e-4; return t; },
  t35: (v, S, q) => { const f = (r) => q.table[r].slice(1).map((x) => parseFloat(x.replace('−', '-'))), d = (z) => (4 * z[1] - z[2] - 3 * z[0]) / 2; return Math.hypot(d(f(1)), d(f(2))); },
  t36: (v, S) => S.sim2(v.x, v.w, down).x,
  t38: (v, S) => S.sim2(v.v * Math.cos(S.rad(30)), v.v * Math.sin(S.rad(30)), (x, y) => y > 0, v.h).t,
  t39: (v, S) => { const f = (a) => { const X = v.s * Math.cos(S.rad(a)), Y = v.s * Math.sin(S.rad(a)), e = S.sim2(v.v * Math.cos(S.rad(a)), v.v * Math.sin(S.rad(a)), (x) => x < X), apple = S.sim(0, -10, (x, w, t) => t < e.t, Y).x; return Math.abs(apple - e.y) < .02 ? Y - e.y : null; }; return f(40) == null ? null : f(60); },
  t40: (v, S) => S.sim2(v.x, v.y, (x) => x < v.d).y - v.h,
};
