// Салыстырмалы қозғалыс, r9–r40: қозғалысты модельдеу арқылы тәуелсіз тексеріс
const slope = (l) => (l[1][1] - l[0][1]) / (l[1][0] - l[0][0]), m = (x) => String(x).replace('-', '−');
const travel = (S, s, v) => S.sim(v, 0, (x) => x < s).t; // s жолды v жылдамдықпен өту уақыты
// Өзен: бағытты іріктеп (тікпен a бұрышы), соңғы нүктесін табамыз
const cross = (u, w, d, a) => { const t = d / (u * Math.cos(a)); return { t, x: (w - u * Math.sin(a)) * t }; };
const straight = (S, u, w, d) => cross(u, w, d, S.find((a) => cross(u, w, d, a).x, 0, 1.5));
module.exports = {
  hand: ['r9', 'r11', 'r29', 'r31', 'r34', 'r38'],
  r10: (v, S) => { const vx = v.far ? 12 : 0, h = 1.5, a = S.sim2(vx, 0, (x, y) => y > h / 2, h), b = S.sim2(vx, 0, (x, y) => y > 0, h); return b.x < 1e-9 ? 'Тік түзу' : Math.abs(a.x / b.x - .5) < 1e-3 ? 'Көлбеу түзу' : 'Парабола'; },
  r12: (v) => (v.b * 1 - v.a * 1) - (v.b * 0 - v.a * 0),
  r13: (v, S) => S.sim(v.V - v.L / v.t, 0, (x, w, t) => t < v.t).x,
  r14: (v, S) => S.sim(v.v0, 10, (x, w, t) => t < v.t).x - S.sim(0, 10, (x, w, t) => t < v.t).x,
  r15: (v, S, q) => { const [a, b] = q.graph.lines, X = (t) => b[0][1] + slope(b) * t - (a[0][1] + slope(a) * t); return `$x=${m(X(0))}−${m(X(0) - X(1))}t$`; },
  r16: (v, S) => S.find((x) => x - v.a - v.d, 0, 300),
  r17: (v, S) => S.sim(v.b, 0, (x, w, t) => t < v.t).x - S.sim(v.a, 0, (x, w, t) => t < v.t).x,
  r18: (v, S, q) => S.find((x) => (v.v1 + x) * q.graph.lines[0][1][0] - q.graph.lines[0][0][1], 0, 200),
  // жолаушы пойызының құйрығы жүк пойызының басына жеткен сәт
  r19: (v, S) => { let t = 0; while (-v.L1 + v.a * t < v.L2 + v.b * t) t += 1e-3; return t; },
  r20: (v, S) => S.find((k) => (k + 1) * v.t1 - (k - 1) * v.t2, 1, 60),
  r21: (v, S) => { const meet = (i) => S.find((t) => v.v * (t - i * v.T) / 60 - (500 - v.w * t / 60), 0, 1e4); return meet(1) - meet(0); },
  r22: (v, S) => S.find((w) => (v.a - w) - (v.b + w), 0, 50),
  r23: (v, S) => S.sim(v.v + v.w, 0, (x, w, t) => t < v.t).x - S.sim(v.w, 0, (x, w, t) => t < v.t).x,
  r24: (v, S) => { const w = S.find((z) => (1 / v.a - z) - (1 / v.b + z), 0, 1); return travel(S, 1, w); },
  r25: (v, S, q) => { const l = q.graph.lines[0], a = slope(l.slice(0, 2)), b = -slope(l.slice(2, 4)); return S.find((x) => (a - x) - (x - b), 0, 100); },
  // ескекшінің жылдамдығы әдейі кездейсоқ: жауап одан тәуелсіз болуы керек
  r26: (v, S) => { const U = 9.7, T = v.t / 60, pos = (w) => { const back = S.find((q) => -(U - w) * T + (U + w) * q - w * (T + q), 0, 50); return w * (T + back); }; return S.find((w) => pos(w) - v.s, .01, 9); },
  r27: (v, S) => v.v * travel(S, v.L, v.v + v.w),
  r28: (v, S) => -S.max((a) => -cross(v.v, v.w, v.d, a).t, -1.4, 1.4).v,
  r30: (v, S) => S.find((x) => straight(S, x, v.w, v.d).t - v.t, v.w * 1.001, 60),
  r32: (v, S) => S.find((d) => straight(S, d / v.t1, v.s / v.t1, d).t - v.t2, v.s * 1.01, v.s * 9),
  r33: (v) => { const d = 77, w = v.s / cross(v.a, 0, d, 0).t; return cross(v.b, w, d, 0).x; },
  r35: (v, S) => S.find((y) => Math.atan2(y, v.K * 1000 / 3600) - S.rad(45), 0, 100),
  r36: (v, S, q) => { const [a, b] = q.graph.lines.map((l) => l[1]); return Math.hypot(a[0] + b[0], a[1] + b[1]); },
  r37: (v, S) => S.sim(v.a - v.b, 0, (x, w, t) => t < 1).x,
  r39: (v, S) => S.find((w) => Math.hypot(v.s / v.t, w) - v.v, 0, 100),
  r40: (v, S) => { const p = (a, t) => [v.v * t * Math.cos(a), v.v * t * Math.sin(a)], a = p(0, 1), b = p(S.rad(60), 1); return Math.hypot(b[0] - a[0], b[1] - a[1]); },
};
