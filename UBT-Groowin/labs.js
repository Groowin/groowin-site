/*
  Шағын 2D тәжірибелер. Әр зертхана екі бөліктен тұрады:
    at(p, t), end(p) — таза физика (тест осыны тексереді)
    draw(s)          — сурет. s = { c, W, H, t, A, B, la, lb, stamp, ... }
  A — негізгі дене, B — салыстырылатын екінші дене (болжамдағы екінші жағдай не оқушының жауабы).
*/
(function () {
  // INK сызықтар мен жазу, MAIN негізгі дене, WHITE белгі мен салыстыру, FORCE үдеу
  const INK = '#FFF4DC', WHITE = '#FFFFFF', MAIN = '#FFC94A', FORCE = '#FF8F7A', FONT = '"Groowin Math", "Commissioner", system-ui, sans-serif';
  const { sin, cos, sqrt, PI, min, max, abs, floor } = Math;
  const f = window.UBT.fmt, rad = (d) => d * PI / 180;

  /* ---------- Салу құралдары ---------- */
  const line = (c, pts, w, col, dash) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.lineWidth = w || 3; c.strokeStyle = col || INK; c.setLineDash(dash || []); c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.setLineDash([]); };
  const dot = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col || INK; c.fill(); };
  const ball = (c, x, y, ghost, r = 13) => {
    if (!ghost) { const g = c.createRadialGradient(x, y, r * .5, x, y, r * 2.3); g.addColorStop(0, 'rgba(255,201,74,.55)'); g.addColorStop(1, 'rgba(255,201,74,0)'); dot(c, x, y, r * 2.3, g); const b = c.createLinearGradient(x, y - r, x, y + r); b.addColorStop(0, '#FFE9A0'); b.addColorStop(1, '#F39A1F'); dot(c, x, y, r, b); return; }
    dot(c, x, y, r, 'rgba(26,17,64,.72)'); c.lineWidth = 3; c.strokeStyle = WHITE; c.setLineDash([5, 5]); c.stroke(); c.setLineDash([]);
  };
  const text = (c, s, x, y, o = {}) => {
    c.font = `${o.b || 600} ${o.s || 14}px ${FONT}`; c.textAlign = o.a || 'center'; c.textBaseline = 'middle';
    const w = c.measureText(s).width, W = c.canvas.width / (c.k || 1);
    const l = c.textAlign === 'left' ? 0 : c.textAlign === 'right' ? w : w / 2;
    c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = 'rgba(20,12,50,.72)'; const X = max(l + 6, min(W - (w - l) - 6, x)); c.strokeText(s, X, y); c.fillStyle = o.c || INK; c.fillText(s, X, y);
  };
  const arrow = (c, x, y, dx, dy, col = WHITE, w = 5) => {
    const L = Math.hypot(dx, dy); if (L < 4) return;
    const a = Math.atan2(dy, dx), h = min(13, L * .6), X = x + dx, Y = y + dy;
    line(c, [[x, y], [X - cos(a) * h * .7, Y - sin(a) * h * .7]], w, col);
    c.beginPath(); c.moveTo(X, Y); c.lineTo(X - h * cos(a - .5), Y - h * sin(a - .5)); c.lineTo(X - h * cos(a + .5), Y - h * sin(a + .5)); c.closePath(); c.fillStyle = col; c.fill();
  };
  const nice = (T) => [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200].find((x) => T / x <= 9) || T / 8;
  const flag = (c, x, y, s) => { line(c, [[x, y], [x, y - 40]], 3); c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x + (s ? -20 : 20), y - 33); c.lineTo(x, y - 26); c.closePath(); c.fillStyle = WHITE; c.fill(); };
  // Осьтер мен сызықтар: график әр жерде бір түрде салынады
  function plot(c, box, X, Y, lines, o = {}) {
    const [x, y, w, h] = box, px = (v) => x + v / X * w, py = (v) => y + h - (v - (o.y0 || 0)) / (Y - (o.y0 || 0)) * h;
    line(c, [[x, y - 8], [x, y + h], [x + w + 8, y + h]], 2.5);
    text(c, o.xn || '', x + w + 6, y + h + 15, { a: 'right', s: 13 }); text(c, o.yn || '', x + 8, y - 8, { a: 'left', s: 13 });
    lines.forEach((l) => { if (l.pts.length > 1) line(c, l.pts.map((p) => [px(p[0]), py(p[1])]), l.w || 4, l.col || INK, l.dash); });
    return { px, py };
  }

  const L = {};

  /* ---------- Түзу бойымен бірқалыпты ---------- */
  L.line = {
    end: (p) => p.s / p.v, at: (p, t) => ({ x: min(p.v * t, p.s) }),
    read: (p) => [['v', p.v, (p.un || ['м', 'с']).join('/')], ['t', p.s / p.v, (p.un || ['м', 'с'])[1]]],
    draw(s) {
      const { c, W, H, t, A, B } = s, m = 34, k = (W - 2 * m) / A.s, ly = B ? [H * .36, H * .7] : [H * .52];
      ly.forEach((y) => line(c, [[m, y + 16], [W - m, y + 16]], 3));
      ly.forEach((y) => flag(c, W - m, y + 16, 1));
      [A, B].forEach((p, i) => {
        if (!p) return;
        const st = nice(this.end(A));
        for (let q = 0; q <= min(t, this.end(p)) + 1e-9; q += st) dot(c, m + this.at(p, q).x * k, ly[i] + 16, 4, WHITE);
        ball(c, m + this.at(p, t).x * k, ly[i], i);
        text(c, i ? s.lb : s.la, m, ly[i] - 40, { a: 'left' });
      });
      if (A.lead) { const x = m + min(A.lead.x + A.lead.v * t, A.s) * k; ball(c, x, ly[0], 0, 9); text(c, 'бірінші көлік', x, ly[0] - 24, { s: 13 }); }
      if (s.stamp != null && t >= s.stamp) { const x = m + this.at(A, s.stamp).x * k; ball(c, x, ly[0], 1); text(c, s.sl, x, ly[0] + 40); }
    },
  };

  /* ---------- Екі бөлік, орташа жылдамдық ---------- */
  L.half = {
    S: 120, T: 2,
    parts(p) { if (p.time) return [p.v1 * this.T / 2, p.v2 * this.T / 2]; return [this.S / 2, this.S / 2]; },
    end(p) { const [a, b] = this.parts(p); return a / p.v1 + b / p.v2; },
    at(p, t) { const [a, b] = this.parts(p), t1 = a / p.v1; return { x: t < t1 ? p.v1 * t : min(a + p.v2 * (t - t1), a + b) }; },
    sliders: [['v1', 'Бірінші жартысы', 10, 100, 5, 'км/сағ'], ['v2', 'Екінші жартысы', 10, 100, 5, 'км/сағ']],
    free: (p) => ({ v1: (p.v1 + p.v2) / 2, v2: (p.v1 + p.v2) / 2 }), fl: 'арифметикалық орташамен',
    read(p) { const [a, b] = this.parts(p); return [['орташа v', (a + b) / this.end(p), 'км/сағ'], ['t', this.end(p), 'сағ']]; },
    draw(s) {
      const { c, W, H, t, A, B } = s, m = 34, sum = (p) => this.parts(p).reduce((a, b) => a + b, 0);
      // Екінші дене дәл сол жолды жүруі керек: бөліктерін A-дан аламыз
      const S = sum(A), xb = B ? min(B.v1 * t, S) : 0, k = (W - 2 * m) / S, y = 62, TT = max(this.end(A), B ? S / B.v1 : 0);
      line(c, [[m, y + 16], [W - m, y + 16]], 3); line(c, [[m + this.parts(A)[0] * k, y + 8], [m + this.parts(A)[0] * k, y + 24]], 3);
      text(c, f(A.v1) + ' км/сағ', m + this.parts(A)[0] * k / 2, y + 34, { s: 13 }); text(c, f(A.v2) + ' км/сағ', m + (S + this.parts(A)[0]) * k / 2, y + 34, { s: 13 });
      if (B) ball(c, m + xb * k, y, 1); ball(c, m + this.at(A, t).x * k, y, 0);
      const box = [m + 4, 136, W - 2 * m - 8, H - 136 - 34], pa = [], n = 60;
      for (let i = 0; i <= n; i++) { const q = t * i / n; pa.push([q, this.at(A, q).x]); }
      const L2 = [{ pts: pa, col: MAIN }]; if (B) L2.unshift({ pts: [[0, 0], [min(t, S / B.v1), xb]], col: WHITE, dash: [2, 9], w: 5 });
      plot(c, box, TT, S, L2, { xn: 't, сағ', yn: 'x, км' });
      if (B) { text(c, s.la, W - m, H - 72, { a: 'right', s: 13, c: MAIN }); text(c, s.lb, W - m, H - 54, { a: 'right', s: 13 }); }
    },
  };

  /* ---------- Сабақ зертханалары: екі бөлікті жол, x(t) түзуі, үш бөлікті x(t) ---------- */
  L.walk = {
    end: (p) => max(p.a + p.b, .01), at(p, t) { return { x: min(t, p.a), y: max(0, min(t - p.a, p.b)) }; },
    sliders: [['a', 'Шығысқа', 0, 12, 1, 'м'], ['b', 'Солтүстікке', 0, 12, 1, 'м']],
    read: (p) => [['жол', p.a + p.b, 'м'], ['орын ауыстыру', sqrt(p.a * p.a + p.b * p.b), 'м']],
    draw(s) {
      const { c, W, H, t, A } = s, N = 12, k = min((W - 70) / N, (H - 62) / N), x0 = (W - k * N) / 2, y0 = H - 30, q = this.at(A, t), X = x0 + q.x * k, Y = y0 - q.y * k;
      c.globalAlpha = .22; for (let i = 0; i <= N; i += 2) { line(c, [[x0 + i * k, y0], [x0 + i * k, y0 - N * k]], 1); line(c, [[x0, y0 - i * k], [x0 + N * k, y0 - i * k]], 1); } c.globalAlpha = 1;
      text(c, 'шығыс', x0 + N * k, y0 + 17, { a: 'right', s: 13 }); text(c, 'солтүстік', x0 + 4, y0 - N * k - 12, { a: 'left', s: 13 });
      line(c, [[x0, y0], [x0 + min(q.x, A.a) * k, y0], [X, Y]], 5, MAIN); dot(c, x0, y0, 6, INK); arrow(c, x0, y0, X - x0, Y - y0, WHITE, 4);
      if (q.x > 1.2) text(c, f(floor(q.x * 10 + .001) / 10), x0 + q.x * k / 2, y0 + 17, { c: MAIN }); if (q.y > 1.2) text(c, f(floor(q.y * 10 + .001) / 10), X + 18, (y0 + Y) / 2, { c: MAIN });
      ball(c, X, Y, 0, 10); const d = sqrt(q.x * q.x + q.y * q.y); if (q.x > 1.5 && q.y > 1.5) text(c, f(floor(d * 10 + .001) / 10) + ' м', x0 + q.x * k * .5 - 26, y0 - q.y * k * .5 - 12, { b: 700 });
    },
  };
  // Бір не екі дене: x = x0 + vt. aim: үзік сызықпен берілген мақсат, meet: кездесу керек мезет
  const axis = (c, W, y, R, xs) => { const m = 28, px = (v) => m + (v - R[0]) / (R[1] - R[0]) * (W - 2 * m), st = nice(R[1] - R[0]); line(c, [[m - 12, y], [W - m + 12, y]], 3); for (let v = Math.ceil(R[0] / st) * st; v <= R[1]; v += st) { line(c, [[px(v), y - 5], [px(v), y + 5]], 2); text(c, f(v), px(v), y + 18, { s: 13 }); } xs.forEach(([v, g, l]) => { const x = max(m - 14, min(W - m + 14, px(v))); ball(c, x, y - 16, g, 11); if (l) text(c, l, x, y - 38, { s: 13 }); }); };
  const track = (s, at, T, R, lines, marks = [], un = ['м', 'с']) => {
    const { c, W, H, t } = s, top = 122, box = [40, top, W - 58, H - top - 32], cl = (l) => ({ ...l, pts: l.pts });
    c.save(); c.beginPath(); c.rect(box[0] - 3, box[1] - 4, box[2] + 8, box[3] + 8); c.clip(); const q = { px: (v) => box[0] + v / T * box[2], py: (v) => box[1] + box[3] - (v - R[0]) / (R[1] - R[0]) * box[3] };
    lines.map(cl).forEach((l) => line(c, l.pts.map((p) => [q.px(p[0]), q.py(p[1])]), l.w || 4, l.col, l.dash)); marks.forEach(([x, y]) => dot(c, q.px(x), q.py(y), 7, WHITE)); c.restore();
    plot(c, box, T, R[1], [], { xn: 't, ' + un[1], yn: 'x, ' + un[0], y0: R[0] }); if (R[0] < 0) line(c, [[box[0], q.py(0)], [box[0] + box[2], q.py(0)]], 1.5, INK, [4, 6]);
    [R[0], 0, R[1]].filter((v, i, a) => a.indexOf(v) === i).forEach((v) => text(c, f(v), box[0] - 6, q.py(v), { a: 'right', s: 13 })); for (let v = 2; v < T; v += 2) text(c, f(v), q.px(v), box[1] + box[3] + 15, { s: 13 });
  };
  L.xt = {
    end: (p) => p.T, at: (p, t) => ({ x: p.x0 + p.v * t, x2: p.x2 == null ? null : p.x2 + p.v2 * t }),
    read: (p) => (p.x2 == null ? [['x₀', p.x0, 'м'], ['v', p.v, 'м/с']] : [['кездесу уақыты', (p.x2 - p.x0) / (p.v - p.v2), 'с'], ['жақындау', p.v - p.v2, 'м/с']]),
    draw(s) {
      const { c, W, t, A } = s, q = this.at(A, t), l = [];
      if (A.aim) l.push({ pts: [[0, A.aim.x0], [A.T, A.aim.x0 + A.aim.v * A.T]], col: WHITE, dash: [2, 10], w: 5 });
      if (A.meet) l.push({ pts: [[A.meet, A.R[0]], [A.meet, A.R[1]]], col: WHITE, dash: [3, 8], w: 2 });
      if (A.x2 != null) l.push({ pts: [[0, A.x2], [t, q.x2]], col: '#62E3E8' }); l.push({ pts: [[0, A.x0], [t, q.x]], col: MAIN });
      const m = A.x2 == null ? 0 : (A.x2 - A.x0) / (A.v - A.v2);
      axis(c, W, 60, A.R, A.x2 == null ? [[q.x, 0]] : [[q.x2, 1, 'қарсы'], [q.x, 0, 'сен']]); track(s, null, A.T, A.R, l, A.x2 != null && t >= m ? [[m, A.x0 + A.v * m]] : []);
    },
  };
  L.pw = {
    end: () => 6, at(p, t) { let x = p.x0; [p.v1, p.v2, p.v3].forEach((v, i) => { x += v * max(0, min(2, t - i * 2)); }); return { x }; },
    read: (p) => [['соңғы x', p.x0 + 2 * (p.v1 + p.v2 + p.v3), 'м'], ['жол', 2 * (Math.abs(p.v1) + Math.abs(p.v2) + Math.abs(p.v3)), 'м']],
    draw(s) {
      const { c, W, t, A } = s, aim = { x0: A.x0, v1: A.aim[0], v2: A.aim[1], v3: A.aim[2] }, path = (p, T) => [0, 2, 4, 6].filter((x) => x < T).concat(T).map((x) => [x, this.at(p, x).x]);
      axis(c, W, 60, A.R, [[this.at(A, t).x, 0]]); track(s, null, 6, A.R, [{ pts: path(aim, 6), col: WHITE, dash: [2, 10], w: 5 }, { pts: path(A, t), col: MAIN }]);
    },
  };

  /* ---------- Теңүдемелі ---------- */
  L.acc = {
    end: (p) => (p.T ? p.T : p.a < 0 ? p.v0 / -p.a : 6),
    at(p, t) { const ts = p.a < 0 && !p.rev ? p.v0 / -p.a : 1e9, q = min(t, ts, this.end(p)); return { x: p.v0 * q + p.a * q * q / 2, v: p.v0 + p.a * q }; },
    sliders: [['v0', 'Бастапқы жылдамдық', 0, 20, 1, 'м/с'], ['a', 'Үдеу', -4, 4, .5, 'м/с²']],
    read(p) { const e = this.at(p, this.end(p)); return [['s', e.x, 'м'], ['v', e.v, 'м/с'], ['t', this.end(p), 'с']]; },
    draw(s) {
      const { c, W, H, t, A, B } = s, m = 34, P = [A, B].filter(Boolean), T = max(...P.map((p) => this.end(p)));
      let X = 1; P.forEach((p) => { for (let i = 0; i <= 40; i++) X = max(X, this.at(p, T * i / 40).x); });
      const k = (W - 2 * m) / X, ly = B ? [44, 100] : [62], st = nice(T);
      P.forEach((p, i) => {
        line(c, [[m, ly[i] + 16], [W - m, ly[i] + 16]], 3);
        for (let q = 0; q <= min(t, this.end(p)) + 1e-9; q += st) dot(c, m + this.at(p, q).x * k, ly[i] + 16, 4, WHITE);
        ball(c, m + this.at(p, t).x * k, ly[i], i);
        if (B) text(c, i ? s.lb : s.la, W - m, ly[i] - 27, { a: 'right', s: 13 });
      });
      const top = B ? 154 : 128, box = [m + 4, top, W - 2 * m - 8, H - top - 34], V = [0];
      P.forEach((p) => V.push(this.at(p, 0).v, this.at(p, T).v));
      const y0 = min(...V), Y = max(...V, 1), mk = (p) => { const e = min(t, this.end(p)), r = []; for (let i = 0; i <= 40; i++) r.push([e * i / 40, this.at(p, e * i / 40).v]); return r; };
      const pa = mk(A), g = { px: (v) => box[0] + v / T * box[2], py: (v) => box[1] + box[3] - (v - y0) / (Y - y0) * box[3] };
      c.beginPath(); c.moveTo(g.px(0), g.py(0)); pa.forEach((q) => c.lineTo(g.px(q[0]), g.py(q[1]))); c.lineTo(g.px(pa[40][0]), g.py(0)); c.closePath(); c.fillStyle = 'rgba(255,201,74,.3)'; c.fill();
      const ls = [{ pts: pa, col: MAIN }]; if (B) ls.push({ pts: mk(B), col: WHITE, dash: [2, 9] });
      plot(c, box, T, Y, ls, { xn: 't, с', yn: 'v, м/с', y0 });
      if (y0 < 0) line(c, [[g.px(0), g.py(0)], [g.px(T), g.py(0)]], 1.5, INK, [4, 6]);
      if (t > T * .55 && !B && this.at(A, t).x > 0) text(c, 's = ' + f(this.at(A, t).x) + ' м', g.px(min(t, this.end(A)) * .5), g.py((Y + y0) * .22 + (y0 < 0 ? 0 : 0)), { s: 14 });
    },
  };

  /* ---------- Еркін түсу ---------- */
  L.fall = {
    fly: (p) => (p.v0 + sqrt(p.v0 * p.v0 + 2 * p.g * p.h)) / p.g,
    end(p) { return this.fly(p) + (p.delay || 0); },
    at(p, t) { const q = max(0, min(t - (p.delay || 0), this.fly(p))); return { y: max(0, p.h + p.v0 * q - p.g * q * q / 2), v: p.v0 - p.g * q }; },
    top: (p) => p.h + (p.v0 > 0 ? p.v0 * p.v0 / 2 / p.g : 0),
    sliders: [['h', 'Биіктік', 0, 125, 5, 'м'], ['v0', 'Жоғары лақтыру', 0, 30, 5, 'м/с'], ['g', 'Еркін түсу үдеуі', 1.6, 25, .1, 'м/с²']],
    read(p) { return [['t', this.fly(p), 'с'], ['H', this.top(p), 'м'], ['жерге түскенде v', p.g * this.fly(p) - p.v0, 'м/с']]; },
    draw(s) {
      const { c, W, H, t, A, B } = s, P = [A, B].filter(Boolean), M = max(...P.map((p) => this.top(p)), 1), gy = H - 34, top = 40, k = (gy - top) / M, xs = B ? [W * .36, W * .68] : [W * .5], st = nice(max(...P.map((p) => this.end(p))));
      line(c, [[24, gy], [W - 24, gy]], 4);
      const dh = [1, 2, 5, 10, 20, 50, 100, 200, 500].find((x) => M / x <= 6) || M;
      for (let y = dh; y <= M + 1e-6; y += dh) { line(c, [[24, gy - y * k], [34, gy - y * k]], 2.5); text(c, f(y) + ' м', 40, gy - y * k, { a: 'left', s: 13 }); }
      P.forEach((p, i) => {
        const x = xs[i], up = p.v0 > 0 ? 14 : 0, T1 = p.v0 / p.g;
        if (p.h > 0 && !(B && B.delay && i)) line(c, [[x - 46, gy - p.h * k + 13], [x - 18, gy - p.h * k + 13]], 5);
        for (let q = p.delay || 0; q <= min(t, this.end(p)) + 1e-9; q += st) { const z = q - (p.delay || 0); dot(c, x + (up ? (z < T1 ? -up : up) : 0), gy - this.at(p, q).y * k - 13, 4, WHITE); }
        ball(c, x, gy - this.at(p, t).y * k - 13, i);
        if (B) text(c, i ? s.lb : s.la, x, gy + 18, { s: 13 });
      });
      if (s.stamp != null && t >= s.stamp) { const y = gy - this.at(A, s.stamp).y * k - 13; ball(c, xs[0] + 40, y, 1); text(c, s.sl, xs[0] + 62, y, { a: 'left' }); }
    },
  };

  /* ---------- Лақтырылған дене ---------- */
  L.thr = {
    comp: (p) => ({ x: p.v * cos(rad(p.al)), y: p.v * sin(rad(p.al)), g: p.g || 10, h: p.h || 0 }),
    end(p) { const q = this.comp(p); return (q.y + sqrt(q.y * q.y + 2 * q.g * q.h)) / q.g; },
    at(p, t) { const q = this.comp(p), z = min(t, this.end(p)); return { x: q.x * z, y: max(0, q.h + q.y * z - q.g * z * z / 2), vx: q.x, vy: q.y - q.g * z }; },
    top(p) { const q = this.comp(p); return q.h + q.y * q.y / 2 / q.g; },
    sliders: [['al', 'Бұрыш', 0, 90, 5, '°'], ['v', 'Жылдамдық', 5, 40, 1, 'м/с'], ['h', 'Биіктік', 0, 60, 5, 'м']],
    read(p) { return [['L', this.at(p, 1e9).x, 'м'], ['H', this.top(p), 'м'], ['t', this.end(p), 'с']]; },
    draw(s) {
      const { c, W, H, t, A, B } = s, P = [B, A].filter(Boolean), X = max(...P.map((p) => this.at(p, 1e9).x), 1), Y = max(...P.map((p) => this.top(p)), 1), m = 40, gy = H - 44, k = min((W - 2 * m) / X, (gy - 46) / Y), x0 = (W - X * k) / 2, st = nice(max(...P.map((p) => this.end(p))));
      line(c, [[16, gy], [W - 16, gy]], 4);
      if (A.h) line(c, [[x0, gy], [x0, gy - A.h * k]], 7);
      P.forEach((p) => {
        const gh = p === B, e = min(t, this.end(p)), pts = [];
        for (let i = 0; i <= 50; i++) { const a = this.at(p, e * i / 50); pts.push([x0 + a.x * k, gy - a.y * k]); }
        line(c, pts, 3, gh ? WHITE : MAIN, gh ? [2, 9] : [6, 8]);
        for (let q = 0; q <= e + 1e-9; q += st) { const a = this.at(p, q); dot(c, x0 + a.x * k, gy - a.y * k, 4, WHITE); }
        const a = this.at(p, t), bx = x0 + a.x * k, by = gy - a.y * k, sc = min(70 / p.v, 5);
        if (!gh && t < this.end(p)) { arrow(c, bx, by, a.vx * sc, 0); arrow(c, bx, by, 0, -a.vy * sc); }
        ball(c, bx, by, gh);
        if (B && t >= this.end(p)) text(c, gh ? s.lb : s.la, bx, gy + (gh ? 32 : 17), { s: 13 });
      });
      if (B && t < .3 * this.end(A)) { text(c, s.la, W - 16, 24, { a: 'right', s: 13, c: MAIN }); text(c, s.lb, W - 16, 42, { a: 'right', s: 13 }); }
      if (s.stamp != null && t >= s.stamp) { const a = this.at(A, s.stamp), x = x0 + a.x * k, y = gy - a.y * k; ball(c, x, y, 1); text(c, s.sl, x, y - 26); }
    },
  };

  /* ---------- Шеңбер бойымен ---------- */
  L.circ = {
    end: (p) => p.T * (p.part || 2), at: (p, t) => { const w = 2 * PI / p.T; return { f: w * t, v: w * p.R, a: w * w * p.R }; },
    sliders: [['R', 'Радиус', 1, 10, 1, 'м'], ['T', 'Период', 1, 10, .5, 'с']],
    read(p) { const a = this.at(p, 0); return [['v', a.v, 'м/с'], ['a', a.a, 'м/с²'], ['ω', 2 * PI / p.T, 'рад/с']]; },
    draw(s) {
      const { c, W, H, t, A, B } = s, cx = W / 2, cy = H / 2, R = min(W, H) / 2 - 58, M = max(A.R, B ? B.R : 0, s.free ? 10 : 0), P = [B, A].filter(Boolean), va = max(...P.map((p) => this.at(p, 0).v)), aa = max(...P.map((p) => this.at(p, 0).a));
      const same = B && B.R === A.R;
      P.forEach((p) => {
        const gh = p === B, r = max(26, p.R / M * R) - (gh && same ? 34 : 0), q = this.at(p, A.part ? min(t, A.T * A.part) : t), x = cx + r * cos(q.f), y = cy - r * sin(q.f);
        c.beginPath(); c.arc(cx, cy, r, 0, 7); c.lineWidth = 3; c.strokeStyle = gh ? 'rgba(255,255,255,.4)' : INK; c.stroke();
        if (A.part && !gh) { line(c, [[cx + r, cy], [x, y]], 4, MAIN); dot(c, cx + r, cy, 6); }
        else { line(c, [[cx, cy], [x, y]], 2, INK, [4, 6]); const vl = 26 + 40 * q.v / va, al = 18 + (r - 34) * .8 * q.a / aa; arrow(c, x, y, -sin(q.f) * vl, -cos(q.f) * vl); if (r > 40) arrow(c, x, y, -cos(q.f) * al, sin(q.f) * al, FORCE, 4); }
        ball(c, x, y, gh);
        if (B) text(c, gh ? s.lb : s.la, x, y + 28, { s: 13 });
      });
      dot(c, cx, cy, 5);
      if (A.part) text(c, 'орын ауыстыру', cx, cy + 22, { s: 13 }); else { text(c, 'ақ: жылдамдық', 10, H - 16, { a: 'left', s: 13 }); text(c, 'қызыл: үдеу', W - 10, H - 16, { a: 'right', s: 13, c: FORCE }); }
    },
  };

  /* ---------- Өзен ---------- */
  L.river = {
    vy: (p) => (p.up ? sqrt(p.u * p.u - p.w * p.w) : p.u * cos(rad(p.al || 0))), vx: (p) => (p.up ? 0 : p.w - p.u * sin(rad(p.al || 0))), // al: тұмсықтың ағысқа қарсы бұрылуы, градус
    end(p) { return p.d / this.vy(p); },
    at(p, t) { const q = min(t, this.end(p)); return { x: this.vx(p) * q, y: this.vy(p) * q }; },
    sliders: [['u', 'Қайықтың жылдамдығы', 1, 10, .5, 'м/с'], ['w', 'Ағын', 0, 8, .5, 'м/с'], ['d', 'Өзен ені', 20, 100, 10, 'м']],
    read(p) { return [['t', this.end(p), 'с'], ['ығысу', this.at(p, 1e9).x, 'м'], ['жағаға қатысты v', Math.hypot(this.vx(p), this.vy(p)), 'м/с']]; },
    draw(s) {
      const { c, W, H, t, A, B } = s, P = [B, A].filter(Boolean), y1 = H - 46, y2 = 46, turn = A.al != null, X = max(...P.map((p) => abs(this.at(p, 1e9).x)), 1), k = (y1 - y2) / A.d, kx = min(k, (turn ? W / 2 - 50 : W - 120) / X), x0 = turn ? W / 2 : X * kx > W * .4 ? 50 : W * .28;
      c.fillStyle = 'rgba(120,225,255,.2)'; c.fillRect(0, y2, W, y1 - y2);
      [y1, y2].forEach((y) => line(c, [[0, y], [W, y]], 4));
      const w = A.w, gap = 92; for (let r = 0; r < 4; r++) { const y = y2 + (y1 - y2) * (r + .5) / 4; for (let i = -1; i < W / gap + 1; i++) { const x = i * gap + (r % 2) * 46 + (s.wall * w * 9) % gap; line(c, [[x, y], [x + 8 + w * 4, y]], 3, 'rgba(255,255,255,.6)'); } }
      line(c, [[x0, y1], [x0, y2]], 2, INK, [3, 8]); dot(c, x0, y2, 6);
      P.forEach((p) => {
        const gh = p === B, a = this.at(p, t), x = x0 + a.x * kx, y = y1 - a.y * k;
        line(c, [[x0, y1], [x, y]], 3, gh ? WHITE : MAIN, gh ? [2, 9] : [6, 8]);
        const an = p.up ? -Math.asin(p.w / p.u) : -rad(p.al || 0);
        c.save(); c.translate(x, y); c.rotate(an); c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(13, -6, 9, 14); c.lineTo(-9, 14); c.quadraticCurveTo(-13, -6, 0, -20); c.closePath();
        c.fillStyle = gh ? 'rgba(26,17,64,.72)' : MAIN; c.fill(); if (gh) { c.lineWidth = 3; c.strokeStyle = WHITE; c.setLineDash([5, 5]); c.stroke(); c.setLineDash([]); } c.restore();
        if (B) { const nm = gh ? s.lb : s.la, lf = x > W * .62; text(c, nm, x + (lf ? -20 : 20), y + (gh ? 16 : -26), { a: lf ? 'right' : 'left', s: 13, c: gh ? WHITE : MAIN }); }
      });
    },
  };

  /* ---------- «Салыстырмалы қозғалыс» сабақтары: вагон, екі көзқарас, барып-қайту, жел ---------- */
  const AQUA = '#62E3E8';
  // Вагон ұзындығы 18 м, жолаушы 13-метрде, шам да сол тұста
  L.wagon = {
    S: 13, len: 18, end: () => 4, at: (p, t) => ({ wag: p.V * t, x: (p.V + p.v) * t, rel: p.v * t }),
    sliders: [['v', 'Жолаушының вагонға қатысты жылдамдығы', -3, 1, .5, 'м/с']],
    read: (p) => [['вагонға қатысты', p.v, 'м/с'], ['перронға қатысты', p.V + p.v, 'м/с']],
    draw(s) {
      const { c, W, H, t, A } = s, q = this.at(A, t), k = (W - 32) / 28, px = (x) => 16 + (x + 1) * k, y = H - 48, h = min(H * .34, k * 7), a = px(q.wag), b = px(q.wag + this.len), top = y - 14 - h, X = px(this.S + q.x), lamp = px(this.S);
      line(c, [[8, y], [W - 8, y]], 3); for (let i = 0; i <= 25; i += 5) { line(c, [[px(i), y - 4], [px(i), y + 6]], 2); text(c, f(i), px(i), y + 20, { s: 13 }); } text(c, 'перрон, м', W - 10, y + 38, { a: 'right', s: 13 });
      line(c, [[lamp, y], [lamp, top - 26]], 3, WHITE); dot(c, lamp, top - 32, 15, 'rgba(255,255,255,.16)'); dot(c, lamp, top - 32, 7, WHITE);
      c.beginPath(); c.roundRect(a, top, b - a, h, 12); c.fillStyle = 'rgba(98,227,232,.16)'; c.fill(); c.lineWidth = 3; c.strokeStyle = AQUA; c.stroke(); [.16, .84].forEach((z) => dot(c, a + (b - a) * z, y - 8, 7, AQUA));
      const fl = y - 28, m = px(q.wag + this.S); line(c, [[m, fl + 14], [m, fl - 4]], 2, AQUA, [3, 5]); if (abs(X - m) > 5) arrow(c, m, fl + 7, X - m, 0, AQUA, 3); if (abs(X - lamp) > 5) line(c, [[lamp, y], [X, y]], 6, MAIN);
      ball(c, X, fl - 6, 0, 11); arrow(c, b + 6, top + h / 2, min(26, W - b - 12), 0, AQUA, 3);
    },
  };
  // Бір қозғалыс екі көзқараспен: жолдан және бірінші көліктен
  L.pass = {
    end: () => 3, at: (p, t) => ({ x1: p.v1 * t, x2: p.v2 * t, rel: (p.v2 - p.v1) * t }), sliders: [['v2', 'Көрші көлік', -25, 30, 5, 'м/с']],
    read: (p) => [['жолға қатысты', p.v2, 'м/с'], ['саған қатысты', p.v2 - p.v1, 'м/с']],
    draw(s) {
      const { c, W, H, t, A } = s, q = this.at(A, t), R = [-150, 105], px = (v) => (v - R[0]) / (R[1] - R[0]) * W, cw = max(30, W * .06), gap = min(H * .11, 30);
      const car = (x, y, me, dir) => { c.beginPath(); c.roundRect(x - cw / 2, y - 8, cw, 16, 6); c.fillStyle = me ? MAIN : AQUA; c.fill(); c.fillStyle = 'rgba(20,12,50,.6)'; c.fillRect(x + (dir < 0 ? -cw * .3 : cw * .12), y - 5, cw * .18, 10); };
      const view = (y, nm, a, b, va, vb, road) => {
        text(c, nm, 10, y - gap - 18, { a: 'left', s: 13 }); [y - gap, y + gap].forEach((z) => line(c, [[0, z], [W, z]], 2));
        for (let i = -1; i < 10; i++) { const x = ((i * 34 - road) % 306 + 306) % 306 - 170; line(c, [[px(x), y], [px(x + 14), y]], 2, 'rgba(255,255,255,.55)'); }
        const U = gap / 2, sc = W / 255 * .9; car(px(a), y - U, 1, 1); car(px(b), y + U, 0, A.v2 < 0 ? -1 : 1);
        if (va) arrow(c, px(a) + cw / 2 + 3, y - U, va * sc, 0, MAIN, 3); if (vb) arrow(c, px(b) + Math.sign(vb) * (cw / 2 + 3), y + U, vb * sc, 0, AQUA, 3);
      };
      view(H * .3, 'Жолдан қарағанда', q.x1, q.x2, A.v1, A.v2, 0); view(H * .78, 'Сенің көлігіңнен қарағанда', 0, q.rel, 0, A.v2 - A.v1, q.x1);
    },
  };
  // Ағыс бойымен барып, қарсы қайту: x(t). aim: үзік сызықпен берілген мақсат
  L.trip = {
    legs: (p) => [p.s / (p.u + p.w), p.s / (p.u - p.w)], end(p) { const [a, b] = this.legs(p); return a + b; },
    at(p, t) { const [a] = this.legs(p); return { x: t <= a ? (p.u + p.w) * t : max(0, p.s - (p.u - p.w) * (t - a)) }; },
    sliders: [['u', 'Катердің тынық судағы жылдамдығы', 12, 22, 1, 'км/сағ'], ['w', 'Ағын', 0, 8, 1, 'км/сағ']],
    read(p) { const [a, b] = this.legs(p); return [['барғаны', a, 'сағ'], ['қайтқаны', b, 'сағ']]; },
    draw(s) {
      const { c, W, t, A } = s, x = this.at(A, t).x, a = this.legs(A)[0], M = this.legs(A.aim), y = 60, px = (v) => 28 + v / A.s * (W - 56);
      c.fillStyle = 'rgba(120,225,255,.16)'; c.fillRect(0, y - 46, W, 46); for (let i = 0; i < 4 && A.w; i++) arrow(c, W * (.1 + i * .24) + (s.wall * A.w * 6) % 24, y - 36, 8 + A.w * 3, 0, 'rgba(255,255,255,.6)', 2.5);
      axis(c, W, y, [0, A.s], [[x, 0]]); const back = t > a; if (x > 0 || t < a) arrow(c, px(x) + (back ? -16 : 16), y - 16, back ? -16 : 16, 0, MAIN, 3);
      track(s, null, 10, [0, A.s], [{ pts: [[0, 0], [M[0], A.s], [M[0] + M[1], 0]], col: WHITE, dash: [2, 10], w: 5 }, { pts: back ? [[0, 0], [a, A.s], [t, x]] : [[0, 0], [t, x]], col: MAIN }], [], ['км', 'сағ']);
    },
  };
  // Ауаға қатысты жылдамдық + жел = жерге қатысты жылдамдық
  L.wind = {
    end: () => 1, at: (p, t) => ({ x: (p.x + p.wx) * t, y: (p.y + p.wy) * t }), sliders: [['x', 'Шығысқа қарай', 0, 12, 1, 'м/с'], ['y', 'Солтүстікке қарай', 0, 12, 1, 'м/с']],
    read: (p) => [['ауаға қатысты', Math.hypot(p.x, p.y), 'м/с'], ['жерге қатысты', Math.hypot(p.x + p.wx, p.y + p.wy), 'м/с']],
    draw(s) {
      const { c, W, H, t, A } = s, q = this.at(A, t), k = min((W - 130) / 14, (H - 34) / 22), X = (v) => W / 2 + (v - 5) * k, Y = (v) => H / 2 - (v - 2) * k, ax = X(0), ay = Y(0);
      c.globalAlpha = .2; for (let i = 0; i <= 12; i += 2) line(c, [[X(i), Y(-8.6)], [X(i), Y(12.6)]], 1); for (let i = -8; i <= 12; i += 2) line(c, [[X(-.6), Y(i)], [X(12.6), Y(i)]], 1); c.globalAlpha = 1;
      line(c, [[ax, Y(-8.6)], [ax, Y(12.6)]], 2); line(c, [[X(-.6), ay], [X(12.6), ay]], 2); text(c, 'солтүстік', ax - 8, Y(12), { a: 'right', s: 13 }); text(c, 'шығыс', X(12.6) + 6, ay, { a: 'left', s: 13 });
      arrow(c, ax, ay, A.x * k, -A.y * k, MAIN, 4); arrow(c, X(A.x), Y(A.y), A.wx * k, -A.wy * k, AQUA, 4); arrow(c, ax, ay, q.x * k, -q.y * k, WHITE, 5); dot(c, ax, ay, 5);
      text(c, 'сары: дрон', 8, H - 46, { a: 'left', s: 13, c: MAIN }); text(c, 'көк: жел', 8, H - 30, { a: 'left', s: 13, c: AQUA }); text(c, 'ақ: қорытқы', 8, H - 14, { a: 'left', s: 13 });
    },
  };

  /* ---------- «Теңүдемелі қозғалыс» сабақтары: v(t) мен ауданы, секунд сайынғы жол, x(t) параболасы ---------- */
  // X, V: осьтердің шегі, өзгермейді. mark: [t, v] нысана, flag: жолдағы жалау, split: аудан екіге бөлінеді
  L.vt = {
    stop: (p) => (p.a < 0 ? p.v0 / -p.a : 1e9), end(p) { return min(p.T, this.stop(p)); },
    at(p, t) { const q = min(t, this.end(p)); return { x: p.v0 * q + p.a * q * q / 2, v: p.v0 + p.a * q }; },
    read(p) { const T = this.end(p), e = this.at(p, T); return p.split ? [['тіктөртбұрыш', p.v0 * T, 'м'], ['үшбұрыш', p.a * T * T / 2, 'м'], ['бүкіл жол', e.x, 'м']] : p.a < 0 ? [['тоқтау уақыты', T, 'с'], ['тоқтау жолы', e.x, 'м']] : [['секунд сайын қосылады', p.a, 'м/с'], [`${f(T)} с өткенде`, e.v, 'м/с']]; },
    draw(s) {
      const { c, W, H, t, A } = s, q = this.at(A, t), e = min(t, this.end(A)), y = 66, m = 28, X = (v) => m + v / A.X * (W - 2 * m);
      if (A.flag) flag(c, X(A.flag), y, X(A.flag) > W * .8); axis(c, W, y, [0, A.X], [[q.x, 0]]); text(c, f(floor(q.v * 10 + .001) / 10) + ' м/с', max(44, min(W - 44, X(q.x))), y - 50, { b: 700, c: MAIN });
      const top = 130, box = [46, top, W - 66, H - top - 32], { px, py } = plot(c, box, A.T, A.V, [], { xn: 't, с', yn: 'v, м/с' });
      if (A.split) { c.fillStyle = 'rgba(98,227,232,.26)'; c.fillRect(px(0), py(A.v0), px(e) - px(0), py(0) - py(A.v0)); }
      c.beginPath(); c.moveTo(px(0), py(A.split ? A.v0 : 0)); c.lineTo(px(0), py(A.v0)); c.lineTo(px(e), py(q.v)); c.lineTo(px(e), py(A.split ? A.v0 : 0)); c.closePath(); c.fillStyle = 'rgba(255,201,74,.3)'; c.fill();
      if (A.mark) { const [a, b] = A.mark; line(c, [[px(0), py(b)], [px(a), py(b)], [px(a), py(0)]], 2, WHITE, [3, 8]); dot(c, px(a), py(b), 7, WHITE); text(c, f(b), box[0] - 8, py(b), { a: 'right', s: 13 }); }
      line(c, [[px(0), py(A.v0)], [px(e), py(q.v)]], 4, MAIN); text(c, f(A.v0), box[0] - 8, py(A.v0), { a: 'right', s: 13 }); for (let i = 2; i < A.T; i += 2) text(c, f(i), px(i), box[1] + box[3] + 15, { s: 13 });
      if (A.split && t >= this.end(A)) { const T = this.end(A); text(c, f(A.v0 * T) + ' м', px(T * .5), py(A.v0 / 2), { b: 700, s: 15 }); if (A.a > .9) text(c, f(A.a * T * T / 2) + ' м', px(T * .7), py(A.v0 + A.a * T * .3), { b: 700, s: 15 }); }
    },
  };
  // Әр бағана бір секундтағы жол, текшесінің биіктігі a/2 метр: 1, 3, 5, 7 текше
  L.odd = {
    end: () => 4, at: (p, t) => ({ x: p.a * t * t / 2 }), sliders: [['a', 'Үдеу', 1, 6, 1, 'м/с²']],
    read: (p) => [1, 2, 3, 4].map((i) => [`${i}-секунд`, p.a / 2 * (2 * i - 1), 'м']),
    draw(s) {
      const { c, W, H, t, A } = s, y = 60, m = 28, X = (v) => m + v / 50 * (W - 2 * m); axis(c, W, y, [0, 50], [[this.at(A, t).x, 0]]);
      const top = 112, y0 = H - 30, k = (y0 - top) / 21, w = min(92, (W - 60) / 4 - 12), x0 = (W - 4 * w - 36) / 2;
      line(c, [[x0 - 12, y0], [x0 + 4 * w + 48, y0]], 2.5);
      for (let i = 0; i < 4; i++) {
        const x = x0 + i * (w + 12), d = max(0, this.at(A, min(t, i + 1)).x - this.at(A, i).x), h = A.a / 2;
        for (let j = 0; j < 2 * i + 1 && d > j * h; j++) { const g = min(h, d - j * h); c.fillStyle = i === 3 ? 'rgba(255,201,74,.85)' : 'rgba(98,227,232,.5)'; c.fillRect(x, y0 - (j * h + g) * k + 1, w, max(1, g * k - 2)); }
        text(c, `${i + 1}-секунд`, x + w / 2, y0 + 16, { s: 13 }); if (t > i + .98) { dot(c, X(this.at(A, i + 1).x), y, 5, WHITE); text(c, f(h * (2 * i + 1)) + ' м', x + w / 2, y0 - d * k - 13, { b: 700, c: i === 3 ? MAIN : INK }); }
      }
      const x = x0 + 3 * (w + 12); line(c, [[x - 8, y0 - A.aim * k], [x + w + 8, y0 - A.aim * k]], 3, WHITE, [3, 8]); if (abs(this.at(A, 4).x - this.at(A, 3).x - A.aim) > .1 || t < 4) text(c, f(A.aim) + ' м', x + w / 2, y0 - A.aim * k - 13, { s: 13 });
    },
  };
  L.xa = {
    end: (p) => p.T, at: (p, t) => ({ x: p.x0 + p.v0 * t + p.a * t * t / 2 }), sliders: [['v0', 'Бастапқы жылдамдық', -2, 10, 1, 'м/с'], ['a', 'Үдеу', -4, 4, 1, 'м/с²']],
    read: (p) => [['v₀', p.v0, 'м/с'], ['a', p.a, 'м/с²']],
    eq(p) { const z = (k, w) => (k ? ` ${k < 0 ? '−' : '+'} ${abs(k) === 1 ? '' : f(abs(k))}${w}` : ''); return `x = ${f(p.x0)}${z(p.v0, 't')}${z(p.a / 2, 't²')}`; },
    draw(s) {
      const { c, W, t, A } = s, cur = (p, T) => { const r = []; for (let i = 0; i <= 48; i++) r.push([T * i / 48, this.at(p, T * i / 48).x]); return r; };
      axis(c, W, 56, A.R, [[this.at(A, t).x, 0]]); text(c, this.eq(A), W / 2 + 10, 102, { b: 700, s: 17, c: MAIN });
      track(s, null, A.T, A.R, [{ pts: cur(A.aim, A.T), col: WHITE, dash: [2, 10], w: 5 }, { pts: cur(A, max(t, .01)), col: MAIN }]);
    },
  };

  /* ---------- «Еркін түсу» сабақтары: сол жақта ұшу, оң жақта графигі. Биіктік шкаласы екеуіне ортақ ---------- */
  // T, M: осьтердің шегі. V бар болса v(t), болмаса y(t). mark: керек уақыт, aim: керек биіктік, v2: жерден лақтырылған екінші дене
  L.fly = {
    land: (p) => (p.v0 + sqrt(p.v0 * p.v0 + 2 * p.g * p.h)) / p.g, meet: (p) => (p.v2 && p.h / p.v2 < 2 * p.v2 / p.g ? p.h / p.v2 : 0),
    end(p) { return this.meet(p) || this.land(p); },
    at(p, t) { return { y: max(0, p.h + p.v0 * t - p.g * t * t / 2), v: p.v0 - p.g * t, y2: p.v2 ? max(0, p.v2 * t - p.g * t * t / 2) : null }; },
    read(p) { const T = this.end(p), H = p.h + max(0, p.v0) * p.v0 / 2 / p.g; return p.v2 ? (this.meet(p) ? [['кездесу уақыты', T, 'с'], ['биіктігі', this.at(p, T).y, 'м']] : [['тас жерге түсті', T, 'с']]) : p.down ? [['түсу уақыты', T, 'с'], ['соғылу жылдамдығы', p.g * T, 'м/с']] : [['ең үлкен биіктік', H, 'м'], ['ұшу уақыты', T, 'с']]; },
    draw(s) {
      const { c, W, H, t, A } = s, e = min(t, this.end(A)), q = this.at(A, e), gy = H - 38, top = 34, k = (gy - top) / A.M, cw = max(104, min(190, W * .3)), x = cw - (A.v2 ? 44 : 30), Y = (v) => gy - v * k;
      line(c, [[14, gy + 12], [cw + 4, gy + 12]], 4); const d = [5, 10, 20, 25, 50].find((z) => A.M / z <= 5) || 50;
      for (let y = 0; y <= A.M; y += d) { line(c, [[14, Y(y)], [22, Y(y)]], 2); text(c, f(y) + (y ? '' : ' м'), 28, Y(y), { a: 'left', s: 13 }); }
      if (A.h && !A.v2) line(c, [[x + 15, Y(A.h) + 13], [x + 34, Y(A.h) + 13]], 4);
      if (A.aim) line(c, [[x - 26, Y(A.aim)], [x + 26, Y(A.aim)]], 3, WHITE, [3, 8]);
      const two = A.v2 ? x + 30 : x, sd = A.v0 > 0 ? 9 : 0; for (let i = 0; i <= e + 1e-9; i++) { const z = this.at(A, i); dot(c, x + (z.v > 0 ? -sd : sd), Y(z.y), 3.5, WHITE); }
      const box = [cw + 46, top, W - cw - 46 - 26, gy - top], V = A.V || [0, A.M], sg = A.down ? -1 : 1, pts = (g) => { const r = []; for (let i = 0; i <= 48; i++) r.push([e * i / 48, g(this.at(A, e * i / 48))]); return r; }, col2 = '#62E3E8';
      const { px, py } = plot(c, box, A.T, V[1], [], { xn: V[0] < 0 ? '' : 't, с', yn: A.V ? 'v, м/с' : 'y, м', y0: V[0] }), z0 = py(0);
      if (V[0] < 0) { line(c, [[box[0], z0], [box[0] + box[2], z0]], 1.5, INK, [4, 6]); text(c, 't, с', box[0] + box[2] + 6, z0 - 13, { a: 'right', s: 13 }); }
      if (A.mark) line(c, [[px(A.mark), top], [px(A.mark), gy]], 2, WHITE, [3, 8]);
      for (let i = 1; i < A.T; i++) if (A.T < 7 || i % 2 === 0) text(c, f(i), px(i), gy + 15, { s: 13 });
      if (A.V) [V[0], 0, V[1]].filter((v, i, a) => a.indexOf(v) === i).forEach((v) => text(c, f(v), box[0] - 8, py(v), { a: 'right', s: 13 }));
      const main = pts((z) => (A.V ? sg * z.v : z.y)), l = (r, col) => line(c, r.map((z) => [px(z[0]), py(z[1])]), 4, col);
      if (A.V) { c.beginPath(); c.moveTo(px(0), z0); main.forEach((z) => c.lineTo(px(z[0]), py(z[1]))); c.lineTo(px(e), z0); c.closePath(); c.fillStyle = 'rgba(255,201,74,.22)'; c.fill(); } else line(c, [[x + 14, Y(q.y)], [px(e), Y(q.y)]], 1.5, INK, [2, 7]);
      if (A.v2) { l(pts((z) => z.y2), col2); ball(c, two, Y(q.y2), 1, 11); text(c, 'тас', x - 2, Y(A.h) - 20, { s: 13 }); text(c, 'доп', two, gy + 26, { s: 13 }); if (this.meet(A) && t >= this.meet(A) - 1e-6) dot(c, px(e), py(q.y), 7, WHITE); }
      l(main, MAIN); if (t < this.end(A) && abs(q.v) > 1) { const g = q.v > 0 ? -1 : 1; arrow(c, x, Y(q.y) + g * 13, 0, g * (6 + abs(q.v) * .7), FORCE, 4); }; ball(c, x, Y(q.y), 0, 11);
    },
  };
  // Бүкіл жол мен соңғы секундтағы жол: екеуі де жоғарыдан бастап өлшенеді
  L.last = {
    end: (p) => p.T, at: (p, t) => ({ y: 5 * t * t }), sliders: [['T', 'Түсу уақыты', 2, 6, 1, 'с']],
    read: (p) => [['бүкіл жол', 5 * p.T * p.T, 'м'], ['соңғы секундқа дейін', 5 * (p.T - 1) * (p.T - 1), 'м'], ['соңғы секундта', 10 * p.T - 5, 'м']],
    draw(s) {
      const { c, W, H, t, A } = s, top = 26, k = (H - 34 - top) / 180, x = W / 2, Y = (v) => top + v * k, h = 5 * A.T * A.T, b = 5 * (A.T - 1) * (A.T - 1), y = this.at(A, min(t, A.T)).y, col2 = '#62E3E8', br = (X, a, z, sd, col, w) => { if (z - a < 1) return; line(c, [[X - sd * 7, Y(a) + 1], [X, Y(a) + 1], [X, Y(z) - 1], [X - sd * 7, Y(z) - 1]], 3, col); text(c, f(z - a) + ' м', X + sd * 12, (Y(a) + Y(z)) / 2, { a: sd > 0 ? 'left' : 'right', b: 700, c: col, s: w || 15 }); };
      line(c, [[x - 60, Y(h) + 13], [x + 60, Y(h) + 13]], 4); line(c, [[x, Y(0)], [x, Y(min(y, b))]], 7, col2); if (y > b) line(c, [[x, Y(b)], [x, Y(y)]], 7, MAIN);
      for (let i = 0; i <= min(t, A.T) + 1e-9; i++) { dot(c, x, Y(5 * i * i), 5, WHITE); if (i > 1 || !i) text(c, f(i) + ' с', x - 16, Y(5 * i * i), { a: 'right', s: 13 }); }
      if (t >= A.T - 1e-6) { br(x - 74, 0, h, -1, INK); br(x + 40, 0, b, 1, col2); br(x + 40, b, h, 1, MAIN, 17); }
      ball(c, x, Y(y), 0, 11);
    },
  };

  /* ---------- «Лақтырылған дене» сабақтары: осьтердің шегі тұрақты, екі ось бір масштабта ---------- */
  // vx, vy не v, al. flag: жердегі жалау, drop: жай жіберілген доп, gh: үзік сызықпен берілген бұрыш, tg: ілулі нысана, vec: үш нүктедегі жылдамдық, comp: жылдамдық бөліктері
  L.cast = {
    cp: (p) => (p.al == null ? [p.vx, p.vy] : [p.v * cos(rad(p.al)), p.v * sin(rad(p.al))]),
    end(p) { const w = this.cp(p)[1]; return (w + sqrt(w * w + 20 * p.h)) / 10; },
    at(p, t) { const [a, w] = this.cp(p); return { x: a * t, y: max(0, p.h + w * t - 5 * t * t), vx: a, vy: w - 10 * t }; },
    read(p) {
      const T = this.end(p), [a, w] = this.cp(p), l = ['қашықтығы', a * T, 'м'];
      return p.rd === 'H' ? [['ұшу уақыты', T, 'с'], ['ең үлкен биіктік', w * w / 20, 'м']] : p.rd === 'V' ? [['ең жоғарғы нүктеде', a, 'м/с'], ['жерге соғылғанда', p.v, 'м/с']] : p.rd === 'T' ? [[`${f(p.tg[0])} м-ге жету уақыты`, p.tg[0] / a, 'с'], ['сол сәтте биіктігі', this.at(p, p.tg[0] / a).y, 'м']] : p.h ? [['түсу уақыты', T, 'с'], l] : [l, ['ұшу уақыты', T, 'с']];
    },
    draw(s) {
      const { c, W, H, t, A } = s, k = min((W - 92) / A.X, (H - 74) / A.Y), x0 = max(46, (W - A.X * k) / 2), gy = H - 32, X = (v) => x0 + v * k, Y = (v) => gy - v * k, T = this.end(A), e = min(t, T), q = this.at(A, e);
      const path = (p, z) => { const r = []; for (let i = 0; i <= 48; i++) { const a = this.at(p, z * i / 48); r.push([X(a.x), Y(a.y)]); } return r; }, st = (M) => [2, 5, 10, 20, 50].find((z) => M / z <= 6) || 50;
      line(c, [[x0 - 18, gy], [X(A.X) + 14, gy]], 4); for (let v = 0; v <= A.X; v += st(A.X)) { line(c, [[X(v), gy], [X(v), gy + 6]], 2); text(c, f(v) + (v ? '' : ' м'), X(v), gy + 18, { s: 13 }); }
      for (let v = st(A.Y); v <= A.Y; v += st(A.Y)) { line(c, [[x0 - 18, Y(v)], [x0 - 10, Y(v)]], 2); text(c, f(v), x0 - 24, Y(v), { a: 'right', s: 13 }); }
      if (A.flag) flag(c, X(A.flag), gy); if (A.gh) line(c, path({ v: A.v, al: A.gh, h: 0 }, this.end({ v: A.v, al: A.gh, h: 0 })), 5, WHITE, [2, 10]);
      if (A.tg) { const [a, b] = A.tg; line(c, [[X(a), gy], [X(a), Y(b)]], 1.5, INK, [2, 7]); dot(c, X(a), Y(b), 12, WHITE); dot(c, X(a), Y(b), 8, FORCE); dot(c, X(a), Y(b), 3.5, WHITE); }
      line(c, path(A, e), 4, MAIN); for (let i = 0; i <= e + 1e-9; i++) { const a = this.at(A, i); dot(c, X(a.x), Y(a.y), 4, WHITE); if (A.drop) { dot(c, x0, Y(a.y), 4, WHITE); line(c, [[x0, Y(a.y)], [X(a.x), Y(a.y)]], 1.5, INK, [2, 7]); } }
      if (A.drop) ball(c, x0, Y(q.y), 1, 11);
      const z = max(1.6, min(3, k * .3)); if (A.comp && t < T) { const g = q.vy > 0 ? -1 : 1; arrow(c, X(q.x) + 13, Y(q.y), 6 + q.vx * z, 0); if (abs(q.vy) > .5) arrow(c, X(q.x), Y(q.y) + g * 13, 0, g * (6 + abs(q.vy) * z)); }
      ball(c, X(q.x), Y(q.y), 0, 11);
      if (A.vec) { const g = [0, T / 2, T].filter((v) => v <= t + 1e-6); g.forEach((v, i) => { const a = this.at(A, v), dx = a.vx * z, dy = -a.vy * z, B = i === 2 ? [X(a.x) - dx, Y(a.y) - dy] : [X(a.x), Y(a.y)]; arrow(c, B[0], B[1], dx, dy, WHITE, 4); if (i === 1) text(c, f(floor(a.vx * 10 + .5) / 10) + ' м/с', B[0] + dx / 2, B[1] - 17, { b: 700 }); }); }
    },
  };

  /* ---------- Айналу сабақтары: n айналым саны, w екі нүкте, a үдеу, g белдік, p жол мен орын ауыстыру ---------- */
  L.spin = {
    end: (p) => (p.m === 'n' ? p.t : p.m === 'w' ? 2 * PI / p.w : p.m === 'a' ? 2 * PI * p.R / p.v : p.m === 'g' ? 4 : p.al / 60),
    at: (p, t) => ({ f: p.m === 'n' ? 2 * PI * t / p.T : p.m === 'w' ? p.w * t : p.m === 'a' ? p.v * t / p.R : p.m === 'g' ? PI * t / 2 : PI * t / 3 }),
    read(p) {
      return p.m === 'n' ? [['айналым саны', p.t / p.T, ''], ['жиілігі', 1 / p.T, 'Гц']] : p.m === 'w' ? [['екінші нүкте', p.w * p.r, 'м/с'], ['бұрыштық жылдамдығы', p.w, 'рад/с']]
        : p.m === 'a' ? [['жылдамдығы', p.v, 'м/с'], ['үдеуі', p.v * p.v / p.R, 'м/с²']] : p.m === 'g' ? [['үлкені', 1, 'айналым'], ['кішісі', p.R / p.r, 'айналым']]
          : [['жолы', 2 * PI * p.R * p.al / 360, 'м'], ['орын ауыстыруы', 2 * p.R * sin(rad(p.al / 2)), 'м']];
    },
    draw(s) {
      const { c, W, H, t, A } = s, q = this.at(A, min(t, this.end(A))).f, ring = (x, y, r, w = 3) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.lineWidth = w; c.strokeStyle = INK; c.stroke(); };
      const arc = (x, y, r, a) => { c.beginPath(); c.arc(x, y, r, 0, -a, true); c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = MAIN; c.stroke(); };
      if (A.m === 'g') {
        const k = min((W - 60) / 74, (H - 76) / 40), R = A.R * k, r = A.r * k, x1 = W / 2 - 37 * k + R, x2 = W / 2 + 37 * k - 16 * k, y = (H - 30) / 2, d = x2 - x1, b = Math.acos((R - r) / d), g = q * A.R / A.r;
        const P = [[x1 + R * cos(b), y - R * sin(b)], [x2 + r * cos(b), y - r * sin(b)], [x2 + r * cos(b), y + r * sin(b)], [x1 + R * cos(b), y + R * sin(b)]];
        c.beginPath(); c.arc(x1, y, R, -b, b, true); c.lineTo(...P[2]); c.arc(x2, y, r, b, -b, true); c.closePath(); c.lineWidth = 6; c.strokeStyle = 'rgba(255,244,220,.28)'; c.stroke();
        c.lineWidth = 6; c.strokeStyle = INK; c.setLineDash([10, 16]); c.lineDashOffset = q * R; c.stroke(); c.setLineDash([]); c.lineDashOffset = 0;
        [[x1, R, q, 0], [x2, r, g, 1]].forEach(([x, z, a, i]) => { ring(x, y, z - 5, 2); line(c, [[x, y], [x + (z - 5) * sin(a), y - (z - 5) * cos(a)]], 4, MAIN); dot(c, x, y, 4); dot(c, x + (z - 5) * sin(a), y - (z - 5) * cos(a), 6, MAIN); text(c, f(floor(a / 2 / PI * 10 + 1e-6) / 10) + ' айналым', x, H - 16, { b: 700 }); });
        return;
      }
      const cx = W / 2, cy = H / 2, M = min(W, H) / 2 - (A.m === 'w' ? 34 : 30), at = (r, a) => [cx + r * cos(a), cy - r * sin(a)];
      if (A.m === 'n') {
        ring(cx, cy, M); const z = at(M, q + PI / 2), l = q / 2 / PI; line(c, [[cx, cy - M - 9], [cx, cy - M + 9]], 3, WHITE); ball(c, ...z, 0);
        text(c, f(floor(l * 10 + 1e-6) / 10), cx, cy - 8, { s: 46, b: 700 }); text(c, 'айналым', cx, cy + 28, { s: 15 });
      } else if (A.m === 'w') {
        const r = A.r / A.R * M, K = M * .055; ring(cx, cy, M); c.globalAlpha = .45; ring(cx, cy, r, 2); c.globalAlpha = 1; line(c, [[cx, cy], at(M, q)], 2, INK, [4, 6]); dot(c, cx, cy, 5);
        [[M, A.R], [r, A.r]].forEach(([z, v], i) => { const [x, y] = at(z, q), L = 12 + v * A.w * K; arrow(c, x, y, -sin(q) * L, -cos(q) * L); ball(c, x, y, i, 11); });
      } else if (A.m === 'a') {
        const a = A.v * A.v / A.R, [x, y] = at(M, q), l = 6 + A.v * M * .05, g = 8 + (M - 26) * a / 28.8, T = [-sin(q), -cos(q)], N = [-cos(q), sin(q)]; ring(cx, cy, M); dot(c, cx, cy, 5); [[T, l, WHITE], [N, g, FORCE]].forEach(([e, z, k]) => arrow(c, x + e[0] * 14, y + e[1] * 14, e[0] * z, e[1] * z, k)); ball(c, x, y, 0);
      } else {
        const o = at(M, 0), z = at(M, q); ring(cx, cy, M, 2); line(c, [o, [cx, cy], z], 2, INK, [4, 6]); arc(cx, cy, M, q); line(c, [o, z], 5, WHITE); dot(c, cx, cy, 5); dot(c, ...o, 7, WHITE); ball(c, ...z, 0);
      }
    },
  };

  /* ---------- «Бастау» сабақтары: бір секундтағы метр, ауданы жолға тең тіктөртбұрыш ---------- */
  L.unit = {
    end: () => 1, at: (p, t) => ({ x: p.v / 3.6 * min(t, 1) }), sliders: [['v', 'Спидометр', 9, 108, 9, 'км/сағ']],
    read: (p) => [['бір секундта', p.v / 3.6, 'м']],
    draw(s) {
      const { c, W, H, t, A } = s, y = H * .58, m = 30, px = (v) => m + v / 30 * (W - 2 * m), X = px(this.at(A, t).x);
      line(c, [[m - 12, y], [W - m + 12, y]], 3); for (let v = 0; v <= 30; v++) { const b = v % 5 === 0; line(c, [[px(v), y - (b ? 8 : 4)], [px(v), y + (b ? 8 : 4)]], b ? 2.5 : 1.5); if (b) text(c, f(v), px(v), y + 24, { s: 14 }); }
      text(c, 'метр', W - m + 12, y + 46, { a: 'right', s: 13 }); line(c, [[px(0), y], [X, y]], 6, MAIN); ball(c, X, y - 18, 0, 13); text(c, f(A.v) + ' км/сағ', X, y - 48, { b: 700, s: 16, c: MAIN });
    },
  };
  L.rect = {
    end: (p) => max(p.t, .01), at: (p, t) => ({ x: p.v * t }), sliders: [['v', 'Жылдамдық', 1, 10, 1, 'м/с'], ['t', 'Уақыт', 1, 10, 1, 'с']],
    read: (p) => [['жол', p.v * p.t, 'м']],
    draw(s) {
      const { c, W, H, t, A } = s, box = [46, 34, W - 76, H - 74], [x, y, w, h] = box, { px, py } = plot(c, box, 10, 10, [], { xn: 't, с', yn: 'v, м/с' }), T1 = min(t, A.t);
      c.fillStyle = 'rgba(255,201,74,.34)'; c.fillRect(px(0), py(A.v), px(T1) - px(0), py(0) - py(A.v));
      c.globalAlpha = .2; for (let i = 1; i <= 10; i++) { line(c, [[px(i), y], [px(i), y + h]], 1); line(c, [[x, py(i)], [x + w, py(i)]], 1); } c.globalAlpha = 1;
      line(c, [[px(0), py(A.v)], [px(T1), py(A.v)], [px(T1), py(0)]], 4, MAIN); for (let i = 2; i <= 10; i += 2) { if (i < 10) text(c, f(i), px(i), y + h + 15, { s: 13 }); text(c, f(i), x - 14, py(i), { s: 13 }); }
      if (t >= A.t) text(c, `${f(A.v)} · ${f(A.t)} = ${f(A.v * A.t)} м`, max(px(A.t / 2), x + 62), py(A.v / 2), { b: 700, s: 16 });
    },
  };

  /* ---------- Сахна: ойнату, уақыт сырғытпасы, параметрлер ---------- */
  const NAMES = { play: 'Ойнату', pause: 'Тоқтату' };
  const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>', PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  function Stage(el, o) {
    const lab = L[o.lab], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const S = { A: { ...o.p }, B: o.ghost ? { ...o.ghost } : null, la: o.la || 'дұрыс жауап', lb: o.lb || 'сенің жауабың', stamp: o.stamp == null ? null : o.stamp, sl: 'сенің жауабың', free: !!o.free, wall: 0, t: 0 };
    let run = false, raf = 0, last = 0, dead = false;
    el.innerHTML = `<canvas class="lab-c" role="img" aria-label="${o.alt || 'Тәжірибе'}"></canvas>
      <div class="lab-bar"><button type="button" class="round" data-play aria-label="${NAMES.play}">${PLAY}</button><label class="slide time"><span class="sr">Уақыт</span><input type="range" min="0" max="1000" value="0" data-time></label><output class="lab-t"></output></div>
      <div class="lab-read" aria-live="off"></div><div class="lab-p"></div>`;
    const cv = el.querySelector('canvas'), c = cv.getContext('2d'), btn = el.querySelector('[data-play]'), tm = el.querySelector('[data-time]'), out = el.querySelector('.lab-t'), rd = el.querySelector('.lab-read'), pp = el.querySelector('.lab-p');
    const T = () => max(lab.end(S.A), S.B ? (o.lab === 'half' ? lab.parts(S.A).reduce((a, b) => a + b, 0) / S.B.v1 : lab.end(S.B)) : 0, S.stamp != null && S.stamp < lab.end(S.A) * 3 ? S.stamp : 0) || 1;
    const unit = () => (S.A.un ? S.A.un[1] : o.lab === 'half' ? 'сағ' : lab.un || 'с');
    function paint() {
      const r = cv.getBoundingClientRect(); if (!r.width) return;
      // Үлкен экранда сурет жазуымен бірге ірілейді
      const z = max(1, min(1.6, r.width / 620, r.height / 420)), k = min(3, devicePixelRatio || 1) * z, W = r.width / z, H = r.height / z;
      if (cv.width !== Math.round(W * k) || cv.height !== Math.round(H * k)) { cv.width = Math.round(W * k); cv.height = Math.round(H * k); }
      c.k = k; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
      lab.draw({ ...S, c, W, H });
      tm.value = S.t / T() * 1000; tm.style.setProperty('--f', S.t / T() * 100 + '%'); out.textContent = f(floor(S.t * 10) / 10) + '\u00a0' + unit();
    }
    const cell = (x) => `<span><i>${x[0]}</i> ${f(x[1])}\u00a0${x[2]}</span>`;
    function readout() { rd.innerHTML = `<p>${S.B && !o.free ? `<b>${S.la}</b>` : ''}${lab.read(S.A).map(cell).join('')}</p>` + (S.B && !o.free ? `<p class="g"><b>${S.lb}</b>${lab.read(S.B).map(cell).join('')}</p>` : ''); }
    const set = (on) => { run = on; btn.innerHTML = on ? PAUSE : PLAY; btn.setAttribute('aria-label', on ? NAMES.pause : NAMES.play); if (on) { last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(step); } };
    function step(now) {
      if (dead || !run) return;
      if (!cv.isConnected) { dead = true; return; }
      const dt = last ? min(.05, (now - last) / 1000) : 0; last = now;
      S.wall += dt; S.t += dt * T() / max(2.6, min(6, T()));
      if (S.t >= T()) { S.t = T(); set(false); paint(); if (o.done) o.done(); return; }
      paint(); raf = requestAnimationFrame(step);
    }
    btn.onclick = () => { if (!run && S.t >= T() - 1e-6) S.t = 0; set(!run); };
    tm.oninput = () => { set(false); S.t = tm.value / 1000 * T(); paint(); };
    function sliders() {
      const own = o.sliders || lab.sliders; if (!o.free || !own) return;
      pp.innerHTML = own.map(([k, nm, a, b, st, un]) => `<label class="slide"><span>${nm}<b>${f(S.A[k] || 0)}\u00a0${un}</b></span><input type="range" min="${a}" max="${b}" step="${st}" value="${S.A[k] || 0}" data-k="${k}" style="--f:${((S.A[k] || 0) - a) / (b - a) * 100}%"></label>`).join('');
      pp.oninput = (e) => {
        const i = e.target, d = own.find((x) => x[0] === i.dataset.k); S.A[d[0]] = +i.value;
        if (o.lab === 'fall' && !S.A.h && !S.A.v0) S.A.v0 = .01;
        i.style.setProperty('--f', (i.value - d[2]) / (d[3] - d[2]) * 100 + '%'); i.previousElementSibling.lastElementChild.textContent = f(+i.value) + '\u00a0' + d[5];
        if (lab.free) S.B = lab.free(S.A);
        S.t = run ? min(S.t, T()) : T(); readout(); paint(); if (o.change) o.change(S.A);
      };
    }
    if (o.free && lab.free) { S.B = lab.free(S.A); S.la = 'нақты көлік'; S.lb = lab.fl; }
    sliders(); readout(); paint();
    const ro = new ResizeObserver(() => { if (cv.isConnected) paint(); else ro.disconnect(); }); ro.observe(cv);
    if (document.fonts && document.fonts.ready) { document.fonts.ready.then(paint); if (document.fonts.load) Promise.all([600, 700].map((w) => document.fonts.load(`${w} 14px "Groowin Math"`, 'v'))).then(paint, () => {}); }
    if (calm) { S.t = T(); paint(); if (o.done) o.done(); } else if (o.auto !== false) set(true);
    return { stop() { dead = true; set(false); ro.disconnect(); }, state: S };
  }

  window.UBT.labs = L; window.UBT.Stage = Stage; window.UBT.pen = { line, dot, ball, text, arrow, nice, axis, INK, WHITE, MAIN, AQUA };
})();
