/*
  Динамика зертханалары. Пішімі labs.js-тегідей: at(p, t) мен end(p) таза физика, draw(s) сурет.
  Жебелердің түсі барлық суретте бірдей: қызыл күш, жасыл үдеу, көк жылдамдық. Әр жебенің жанында аты тұрады.
*/
(function () {
  const { labs: L, fmt: f, pen } = window.UBT, { line, dot, text, arrow, axis, INK, WHITE, MAIN, AQUA } = pen;
  const { sin, cos, sqrt, PI, min, max, abs, floor, sign } = Math, G = 10, RED = '#FF8F7A', GREEN = '#7CF0B0', r1 = (x) => f(Math.round(x * 10) / 10);

  /* ---------- Салу құралдары ---------- */
  // Атауы бар жебе: атауы ұшынан әрі, o.up берілсе жебенің үстінде тұрады
  const vec = (c, x, y, dx, dy, col, nm, o = {}) => {
    const l = Math.hypot(dx, dy); if (l < 5) return; arrow(c, x, y, dx, dy, col, o.w || 4); if (!nm) return;
    const ux = dx / l, uy = dy / l;
    if (o.tail) text(c, nm, x + ux * 5, y - 16, { a: ux > 0 ? 'left' : 'right', s: 14, b: 700, c: col }); // жебенің түбінен басталады, денені баспайды
    else if (o.up || abs(ux) > .7) text(c, nm, x + dx / 2 + (o.sx || 0), y + dy / 2 + (o.up || -15), { s: 14, b: 700, c: col });
    else text(c, nm, x + dx + (o.side || 1) * 9 + ux * 4, y + dy - uy * 6, { a: (o.side || 1) > 0 ? 'left' : 'right', s: 14, b: 700, c: col });
  };
  const box = (c, x, y, w, h, gh, nm) => {
    c.beginPath(); c.roundRect(x - w / 2, y - h, w, h, 7);
    if (gh) { c.fillStyle = 'rgba(26,17,64,.72)'; c.fill(); c.lineWidth = 3; c.strokeStyle = WHITE; c.setLineDash([5, 5]); c.stroke(); c.setLineDash([]); }
    else { const g = c.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, '#FFE9A0'); g.addColorStop(1, '#F39A1F'); c.fillStyle = g; c.fill(); }
    if (nm) { c.font = '700 14px "Commissioner", system-ui, sans-serif'; if (gh) text(c, nm, x, y - h / 2, { s: 14, b: 700 }); else { c.fillStyle = '#241A46'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, x, y - h / 2 + 1); } }
  };
  const hatch = (c, x1, x2, y) => { line(c, [[x1, y], [x2, y]], 3); c.globalAlpha = .35; for (let x = x1 + 6; x < x2; x += 14) line(c, [[x, y + 4], [x - 7, y + 12]], 1.5); c.globalAlpha = 1; };
  const size = (m, M) => 34 + 26 * Math.cbrt(m / M), kg = (m) => (m >= 1000 ? f(m / 1000) + ' т' : f(m) + ' кг');

  /* ---------- Жазық жолдағы дене: тарту күші F, кедергі R мен үйкеліс μ әрқашан қозғалысқа қарсы ---------- */
  // X: осьтің шегі, FM: ең ұзын жебеге сай күш, all: mg мен N жебелері, rd: көрсетілетін шамалар
  L.push = {
    fr: (p) => (p.R || 0) + (p.mu || 0) * p.m * G,
    a(p) { const d = p.F - this.fr(p); return p.v0 ? d / p.m : max(0, d) / p.m; },
    stop(p) { const a = this.a(p); return a < 0 ? p.v0 / -a : 1e9; },
    end(p) { return min(p.T || 4, this.stop(p)); },
    at(p, t) { const a = this.a(p), q = min(t, this.end(p)); return { x: (p.v0 || 0) * q + a * q * q / 2, v: (p.v0 || 0) + a * q, a, fr: p.v0 || a > 0 ? this.fr(p) : min(p.F, this.fr(p)) }; },
    sliders: [['m', 'Масса', 10, 100, 10, 'кг'], ['F', 'Тарту күші', 0, 200, 10, 'Н'], ['mu', 'Үйкеліс коэффициенті', 0, .5, .1, '']],
    read(p) { const q = this.at(p, 0), e = this.at(p, 1e9); return p.rd === 'f' ? [['үйкеліс күші', q.fr, 'Н'], ['үдеуі', q.a, 'м/с²']] : p.rd === 's' ? [['тоқтау уақыты', this.end(p), 'с'], ['тоқтау жолы', e.x, 'м']] : p.rd === 'v' ? [['қорытқы күш', p.F - q.fr, 'Н'], ['соңғы жылдамдығы', e.v, 'м/с']] : [['қорытқы күш', p.F - q.fr, 'Н'], ['үдеуі', q.a, 'м/с²']]; },
    draw(s) {
      const { c, W, H, t, A, B } = s, P = [A, B].filter(Boolean), M = max(...P.map((p) => p.m), A.MM || 0, s.free ? 100 : 0), X = A.X || max(...P.map((p) => this.at(p, 1e9).x), 1) * 1.02, FM = A.FM || max(...P.map((p) => max(p.F, this.fr(p))), s.free ? 200 : 1);
      const yA = B ? [H * .4, H * .82] : [A.all ? H * .6 : H * .62], l = min(120, W * .24), x1 = 40 + (this.fr(A) ? l * .62 : 0), x2 = W - 44 - l, px = (v) => x1 + min(v, X) / X * (x2 - x1);
      P.forEach((p, i) => {
        const y = yA[i], q = this.at(p, t), w = size(p.m, M) * (B && H < 270 ? .72 : 1), gh = min(H * .2, 74), x = px(q.x), k = l / FM, mv = p.v0 || q.a > 0; hatch(c, 8, W - 8, y);
        for (let j = 0; j <= min(t, this.end(p)) + 1e-9; j++) dot(c, px(this.at(p, j).x), y, 4, WHITE);
        if (p.all) { vec(c, x, y - 2, 0, gh, RED, 'mg', { side: 1 }); vec(c, x, y - w, 0, -gh, RED, 'N', { side: 1 }); }
        box(c, x, y, w, w, i, kg(p.m));
        if (p.F) vec(c, x + w / 2 + 2, y - w / 2, p.F * k, 0, RED, `F = ${f(p.F)} Н`, { tail: 1 });
        if (q.fr && (t < this.stop(p) || p.F)) vec(c, x - w / 2 - 2, y - (p.mu ? 8 : w / 2), -max(8, q.fr * k), 0, RED, `${f(q.fr)} Н`, { tail: 1 });
        if (mv && q.v > .05) vec(c, x - 16, y - w - (p.all ? gh + 18 : B && H < 270 ? 12 : 20), min(16 + q.v * 5, l), 0, AQUA, `v = ${r1(q.v)} м/с`, { up: -14 });
        else if (!p.v0 && !q.a) text(c, 'тыныш тұр', x, y - w - (p.all ? gh + 20 : 18), { s: 14, c: AQUA });
        if (B) text(c, i ? s.lb : s.la, W - 10, y - w - 26, { a: 'right', s: 13, c: i ? WHITE : MAIN });
        if (!B && (!p.all || p.rd === 's')) { const st = [2, 5, 10, 20, 50, 100].find((z) => X / z <= 4) || 200; for (let v = 0; v <= X + 1e-9; v += st) text(c, f(v) + (v ? '' : ' м'), px(v), y + 26, { s: 13 }); }
      });
    },
  };

  /* ---------- Бір-бірін итерген екі конькиші: күштері тең, үдеулері массаға кері ---------- */
  L.pair = {
    tau: .8, end: () => 4,
    one(p, m, t) { const a = p.F / m, q = min(t, this.tau); return a * q * q / 2 + a * this.tau * max(0, t - this.tau); },
    at(p, t) { const q = min(t, this.tau); return { x1: this.one(p, p.m1, t), x2: this.one(p, p.m2, t), v1: p.F / p.m1 * q, v2: p.F / p.m2 * q }; },
    sliders: [['m2', 'Екінші конькишінің массасы', 30, 120, 10, 'кг']],
    read(p) { const e = this.at(p, 9); return [['әрқайсысына түскен күш', p.F, 'Н'], ['жылдамдықтары', e.v1, 'және'], ['', e.v2, 'м/с']]; },
    draw(s) {
      const { c, W, H, t, A } = s, y = H * .62, q = this.at(A, t), X = A.X || max(this.one(A, A.m1, 4), this.one(A, A.m2, 4), 7), k = (W / 2 - 92) / X, on = t < this.tau;
      hatch(c, 8, W - 8, y + 2); line(c, [[W / 2, y - 6], [W / 2, y + 10]], 2, WHITE);
      [[-1, q.x1, A.m1, q.v1, 0], [1, q.x2, A.m2, q.v2, 1]].forEach(([d, x, m, v, gh]) => {
        const h = 62 + 34 * Math.cbrt(m / 120), X0 = W / 2 + d * (30 + x * k), col = gh ? AQUA : MAIN, w = 9 + 7 * Math.cbrt(m / 120);
        dot(c, X0, y - h, 12, col); line(c, [[X0, y - h + 18], [X0, y - 30]], w * 1.5, col); line(c, [[X0, y - 30], [X0 - 7, y - 4]], 7, col); line(c, [[X0, y - 30], [X0 + 7, y - 4]], 7, col); line(c, [[X0 - 14, y - 1], [X0 + 14, y - 1]], 3, WHITE);
        line(c, on ? [[X0, y - h + 28], [W / 2 + d * 3, y - h * .62]] : [[X0, y - h + 28], [X0 - d * 13, y - h * .5]], 6, col);
        text(c, kg(m), X0, y - h - 24, { s: 14, b: 700 });
        if (on) vec(c, X0 + d * 14, y - h * .62, d * 58, 0, RED, `${f(A.F)} Н`, { tail: 1 }); else vec(c, X0 + d * 16, y - h * .62, d * (14 + v * 9), 0, AQUA, `${r1(v)} м/с`, { tail: 1 });
      });
      text(c, on ? 'итеріп тұр: күштер тең' : 'енді күш жоқ, екеуі сырғып барады', W / 2, H - 22, { s: 14 });
    },
  };

  /* ---------- Серіппеге ілінген жүк ---------- */
  L.spring = {
    eq: (p) => p.m * G / p.k, end: () => 3, at(p, t) { const e = this.eq(p), w = 5; return { x: t >= 3 ? e : e * (1 - Math.exp(-2.4 * t) * cos(w * t)) }; },
    sliders: [['m', 'Жүктің массасы', 1, 10, 1, 'кг'], ['k', 'Қатаңдық', 100, 500, 50, 'Н/м']],
    read(p) { return [['созылуы', this.eq(p) * 100, 'см'], ['серпімділік күші', p.m * G, 'Н']]; },
    draw(s) {
      const { c, W, H, t, A } = s, q = this.at(A, t).x * 100, M = A.X || 50, top = 26, L0 = H * .2, k = (H * .42) / M, xs = W * .42, y = top + L0 + min(q, M * 1.15) * k, w = size(A.m, 10) * .9, rx = W * .7;
      line(c, [[xs - 70, top], [xs + 70, top]], 5); const n = 11, pts = [[xs, top]]; for (let i = 0; i < n; i++) pts.push([xs + (i % 2 ? 15 : -15), top + 8 + (y - top - 16) * (i + .5) / n]); pts.push([xs, y]); line(c, pts, 3.5, INK);
      const y0 = top + L0; line(c, [[rx, y0 - 10], [rx, y0 + M * k + 6]], 2.5); const st = [2, 5, 10, 20].find((z) => M / z <= 6) || 25; for (let v = 0; v <= M; v += st) { line(c, [[rx - 6, y0 + v * k], [rx + 6, y0 + v * k]], 2); text(c, f(v) + (v ? '' : ' см'), rx + 14, y0 + v * k, { a: 'left', s: 13 }); }
      if (A.aim) { line(c, [[xs - 60, y0 + A.aim * k], [rx, y0 + A.aim * k]], 2.5, WHITE, [3, 8]); } line(c, [[xs + 24, y], [rx - 10, y]], 1.5, MAIN, [2, 6]); dot(c, rx, y, 5, MAIN);
      const g = min(62, H - y - w - 26); box(c, xs, y + w, w, w, 0, kg(A.m)); if (g > 14) vec(c, xs, y + w + 2, 0, g, RED, `mg = ${f(A.m * G)} Н`, { side: 1 }); vec(c, xs - w / 2 - 16, y + w * .5, 0, -max(16, min(62, 62 * this.at(A, t).x / (this.eq(A) || 1))), RED, 'kx', { side: -1 });
    },
  };

  /* ---------- Лифт ішіндегі таразы ---------- */
  L.lift = {
    end: () => 3, at: (p, t) => ({ y: (p.v || 0) * t + (p.a || 0) * t * t / 2, v: (p.v || 0) + (p.a || 0) * t, N: p.m * (G + (p.a || 0)) }),
    sliders: [['m', 'Адамның массасы', 40, 100, 10, 'кг'], ['a', 'Лифттің үдеуі (жоғары оң)', -10, 6, 1, 'м/с²']],
    read(p) { return [['таразы көрсетуі', this.at(p, 0).N, 'Н'], ['ауырлық күші', p.m * G, 'Н']]; },
    draw(s) {
      const { c, W, H, t, A, B } = s, P = [A, B].filter(Boolean), xs = B ? [W * .27, W * .73] : [W * .46], cw = min(150, W * .36), ch = min(H * .58, 200), Y = max(...P.map((p) => abs(this.at(p, 3).y)), 1), span = H - ch - 44;
      P.forEach((p, i) => {
        const x = xs[i], q = this.at(p, t), dn = this.at(p, 3).y < 0, top = 24 + (dn ? 0 : span) - q.y / Y * span, fl = top + ch - 12, h = ch * .42;
        line(c, [[x - 8, 4], [x - 8, top]], 2); line(c, [[x + 8, 4], [x + 8, top]], 2); c.beginPath(); c.roundRect(x - cw / 2, top, cw, ch, 12); c.fillStyle = 'rgba(98,227,232,.12)'; c.fill(); c.lineWidth = 3; c.strokeStyle = i ? WHITE : INK; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.roundRect(x - 40, fl - 20, 80, 22, 6); c.fill(); c.font = '700 14px "Commissioner", system-ui, sans-serif'; c.fillStyle = '#241A46'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(f(q.N) + ' Н', x, fl - 8);
        const y = fl - 22, col = i ? AQUA : MAIN; dot(c, x, y - h, 11, col); line(c, [[x, y - h + 17], [x, y - h * .42]], 15, col); line(c, [[x, y - h * .42], [x - 7, y - 4]], 7, col); line(c, [[x, y - h * .42], [x + 7, y - 4]], 7, col);
        const k = h * .5 / (p.m * G); vec(c, x - 24, y - h * .5, 0, h * .5, RED, 'mg', { side: -1 }); if (q.N > 1) vec(c, x + 24, y, 0, -max(8, q.N * k), RED, 'N', { side: 1 });
        const ax = x + cw / 2 + 16, m = top + ch / 2; if (p.a) vec(c, ax, m, 0, -sign(p.a) * (18 + 5 * abs(p.a)), GREEN, 'a', { side: 1 }); if (p.v && abs(q.v) > .05) vec(c, x - cw / 2 - 16, m, 0, -sign(q.v) * 36, AQUA, 'v', { side: -1 });
        if (B) text(c, i ? s.lb : s.la, x, H - 14, { s: 13, c: i ? WHITE : MAIN });
      });
    },
  };

  /* ---------- Көлбеу жазықтық: sn, cs бұрыштың синусы мен косинусы ---------- */
  L.slope = {
    a(p) { const d = G * p.sn, fr = (p.mu || 0) * G * p.cs; return p.v0 ? d - fr : max(0, d - fr); },
    end(p) { const a = this.a(p); return p.T || (a > .01 ? min(6, sqrt(2 * (p.X || 20) / a)) : 3); },
    at(p, t) { const a = this.a(p), q = a < 0 ? min(t, p.v0 / -a) : t; return { x: (p.v0 || 0) * q + a * q * q / 2, v: (p.v0 || 0) + a * q, a }; },
    sliders: [['mu', 'Үйкеліс коэффициенті', 0, 1, .1, '']],
    read(p) { return [['үдеуі', this.a(p), 'м/с²'], ['тіреу реакциясы', p.m * G * p.cs, 'Н']]; },
    draw(s) {
      const { c, W, H, t, A } = s, X = A.X || 20, m = 34, tg = A.sn / A.cs, bw = min(W - 2 * m, (H - 128) / tg), bx = (W - bw) / 2, by = H - 34, top = by - bw * tg, l = bw / A.cs, q = this.at(A, t), w = 46, x0 = 74 / l, u = min(.93, x0 + q.x / X * (.9 - x0));
      c.beginPath(); c.moveTo(bx, top); c.lineTo(bx, by); c.lineTo(bx + bw, by); c.closePath(); c.fillStyle = 'rgba(98,227,232,.14)'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
      c.beginPath(); c.arc(bx + bw, by, 44, PI, PI + Math.atan(tg)); c.lineWidth = 2; c.stroke(); text(c, 'α', bx + bw - 58, by - 15, { s: 16 });
      const X0 = bx + u * bw, Y0 = top + u * bw * tg, a = Math.atan(tg), k = 84 / (A.m * G), cx = X0 + sin(a) * w / 2, cy = Y0 - cos(a) * w / 2;
      c.save(); c.translate(X0, Y0); c.rotate(a); box(c, 0, 0, w, w, 0, kg(A.m)); c.restore();
      const M = A.m * G, fr = A.v0 || q.a > 0 ? (A.mu || 0) * M * A.cs : M * A.sn;
      vec(c, cx, cy, 0, M * k, RED, 'mg', { side: -1 }); vec(c, cx + sin(a) * w / 2, cy - cos(a) * w / 2, sin(a) * M * A.cs * k, -cos(a) * M * A.cs * k, RED, 'N', { side: 1 });
      if (fr > .1) vec(c, X0 - cos(a) * w / 2, Y0 - sin(a) * w / 2 - 3, -cos(a) * fr * k, -sin(a) * fr * k, RED, ''); if (fr > .1) text(c, `үйкеліс ${r1(fr)} Н`, X0 - cos(a) * (w / 2 + fr * k) - 4, Y0 - sin(a) * (w / 2 + fr * k) - 16, { b: 700, c: RED });
      if (q.v > .05) vec(c, cx + cos(a) * (w / 2 + 6), cy + sin(a) * (w / 2 + 6), cos(a) * (14 + q.v * 5), sin(a) * (14 + q.v * 5), AQUA, `v = ${r1(q.v)} м/с`, { up: -22, sx: 34 }); else if (!q.a) text(c, 'тыныш тұр', cx + 74, cy - 6, { c: AQUA, a: 'left' });
    },
  };

  /* ---------- Байланысқан денелер: k = 'pull' тіркеме, 'block' екі жүк, 'table' үстел мен ілулі жүк ---------- */
  L.link = {
    a: (p) => { if (p.k === 'pull') return p.F / (p.m1 + p.m2); const d = p.k === 'block' ? p.m1 - p.m2 : p.m2 - (p.mu || 0) * p.m1; return (p.k === 'block' ? d : max(0, d)) * G / (p.m1 + p.m2); },
    ten(p) { const a = this.a(p); return p.k === 'pull' ? p.m2 * a : p.m2 * (G + (p.k === 'block' ? a : -a)); },
    end(p) { const a = abs(this.a(p)); return a < .01 ? 3 : min(5, sqrt(2 * (p.X || 4) / a)); }, at(p, t) { const a = this.a(p); return { x: a * t * t / 2, v: a * t, a }; },
    sliders: [['m1', 'Бірінші жүк', 1, 9, 1, 'кг'], ['m2', 'Екінші жүк', 1, 9, 1, 'кг']],
    read(p) { return [['үдеуі', abs(this.a(p)), 'м/с²'], ['жіптің керілуі', this.ten(p), 'Н']]; },
    draw(s) {
      const { c, W, H, t, A } = s, q = this.at(A, t), T = this.ten(A), M = max(A.m1, A.m2), X = A.X || 4, w1 = size(A.m1, M), w2 = size(A.m2, M);
      if (A.k === 'pull') {
        const y = H * .62, l = min(110, W * .22), x1 = 60 + w2 + 84, k = l / A.F, x = x1 + min(1, q.x / X) * (W - l - 34 - w1 - x1); hatch(c, 8, W - 8, y); const xb = x - w1 / 2 - 84 - w2 / 2;
        line(c, [[xb + w2 / 2, y - 18], [x - w1 / 2, y - 18]], 3, WHITE); box(c, x, y, w1, w1, 0, kg(A.m1)); box(c, xb, y, w2, w2, 1, kg(A.m2)); vec(c, x + w1 / 2 + 2, y - w1 / 2, l, 0, RED, `F = ${f(A.F)} Н`, { tail: 1 }); text(c, `T = ${r1(T)} Н`, x - w1 / 2 - 42, y - 36, { b: 700, c: RED });
        if (q.v > .05) vec(c, x - 16, y - w1 - 22, 18 + q.v * 5, 0, AQUA, `v = ${r1(q.v)} м/с`, { up: -14 }); return;
      }
      const R = 30, d = min(1, abs(q.x) / X) * sign(q.x || 1), sc = H * .26, arm = (x, y, m, w, i, a) => { const k = (A.k === 'block' && H < 300 ? 24 : 46) / (M * G); vec(c, x, y + w + 2, 0, max(14, m * G * k), RED, `${f(m * G)} Н`, { side: 1 }); vec(c, x + (i ? 12 : -12), y - 2, 0, -max(14, T * k), RED, `T = ${r1(T)} Н`, { side: i ? 1 : -1 }); if (a) vec(c, x + (i ? 1 : -1) * (w / 2 + 16), y + w / 2 - sign(a) * 15, 0, a > 0 ? 30 : -30, GREEN, 'a', { side: i ? 1 : -1 }); };
      if (A.k === 'block') {
        const cx = W / 2, gap = min(56, H * .15), cy = gap + 20; line(c, [[cx - 60, 8], [cx + 60, 8]], 5); line(c, [[cx, 8], [cx, cy]], 4);
        const go = H * .07, y0 = cy + gap + 8 + go, y1 = y0 + d * go, y2 = y0 - d * go; [[cx - gap, y1, A.m1, w1, 0], [cx + gap, y2, A.m2, w2, 1]].forEach(([x, y, m, w, i]) => { line(c, [[x, cy], [x, y]], 3, WHITE); box(c, x, y + w, w, w, i, kg(m)); arm(x, y, m, w, i, i ? -q.a : q.a); });
        c.beginPath(); c.arc(cx, cy, gap, PI, 0); c.lineWidth = 3; c.strokeStyle = WHITE; c.stroke(); dot(c, cx, cy, gap - 5, 'rgba(98,227,232,.2)'); dot(c, cx, cy, 6); const z = q.x * 1.2; line(c, [[cx - cos(z) * (gap - 9), cy + sin(z) * (gap - 9)], [cx + cos(z) * (gap - 9), cy - sin(z) * (gap - 9)]], 2, INK); return;
      }
      const ty = H * .34, ex = W * .66, x = W * .2 + d * W * .2, y2 = H * .44 + d * sc; line(c, [[20, ty], [ex, ty], [ex, H - 14]], 4); line(c, [[x + w1 / 2, ty - w1 / 2], [ex + 8, ty - w1 / 2]], 3, WHITE); const px = ex + R * .55, py = ty - w1 / 2 + R * .62; line(c, [[ex, ty], [px, py]], 4); dot(c, px, py, R * .62, AQUA); dot(c, px, py, 4, '#241A46');
      line(c, [[px + R * .62, py], [px + R * .62, y2]], 3, WHITE); box(c, x, ty, w1, w1, 0, kg(A.m1)); box(c, px + R * .62, y2 + w2, w2, w2, 1, kg(A.m2)); vec(c, x + w1 / 2 + 4, ty - w1 / 2 - 12, 46, 0, RED, `T = ${r1(T)} Н`, { tail: 1 }); if (A.mu) vec(c, x - w1 / 2 - 2, ty - 7, -max(12, A.mu * A.m1 * 8), 0, RED, 'үйкеліс', { tail: 1 }); arm(px + R * .62, y2, A.m2, w2, 1, q.a);
    },
  };

  /* ---------- Бұрылыс (үстінен қарағанда) және дөңес көпір ---------- */
  L.turn = {
    lim: (p) => sqrt(p.mu * G * p.R), end(p) { const T = PI / 2 * p.R / p.v, q = (this.lim(p) / p.v) ** 2; return q >= 1 - 1e-9 ? T : min(T, sqrt((1.27 ** 2 - 1) / (1 - q)) * p.R / p.v); }, // сырғыса, жолдан шыққанша ғана
    at(p, t) { const ok = p.v <= this.lim(p) + 1e-9, z = p.v * t / p.R; return ok ? { r: p.R, f: z, ok } : { r: p.R * sqrt(1 + z * z * (1 - (this.lim(p) / p.v) ** 2)), f: Math.atan(z) + (z - Math.atan(z)) * (this.lim(p) / p.v) ** 2, ok }; },
    sliders: [['v', 'Жылдамдық', 5, 25, 1, 'м/с'], ['mu', 'Үйкеліс коэффициенті', .1, .9, .1, '']],
    read(p) { return [['керек үдеу v²/R', p.v * p.v / p.R, 'м/с²'], ['үйкеліс бере алатыны μg', p.mu * G, 'м/с²']]; },
    draw(s) {
      const { c, W, H, t, A } = s, q = this.at(A, min(t, this.end(A))), R = min(W * .55, (H - 60) / 1.18), k = R / A.R, cx = W / 2 - R * .55, cy = H - 26, w = 58;
      [R - w / 2, R + w / 2].forEach((r) => { c.beginPath(); c.arc(cx, cy, r, 0, -PI / 2, true); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }); c.beginPath(); c.arc(cx, cy, R, 0, -PI / 2, true); c.lineWidth = w - 4; c.strokeStyle = 'rgba(255,244,220,.1)'; c.lineCap = 'butt'; c.stroke(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.5)'; c.setLineDash([10, 12]); c.stroke(); c.setLineDash([]);
      dot(c, cx, cy, 5); const x = cx + q.r * k * cos(q.f), y = cy - q.r * k * sin(q.f), e = [-sin(q.f), -cos(q.f)], n = [-cos(q.f), sin(q.f)]; line(c, [[cx, cy], [cx + R * cos(q.f), cy - R * sin(q.f)]], 1.5, INK, [3, 7]); text(c, `R = ${f(A.R)} м`, cx + R * .42, cy + 12, { s: 13 });
      vec(c, x + n[0] * 14, y + n[1] * 14, n[0] * 70, n[1] * 70, RED, 'үйкеліс', { side: -1, up: abs(n[0]) > .7 ? 18 : 0 }); vec(c, x + e[0] * 24, y + e[1] * 24, e[0] * (20 + A.v * 2), e[1] * (20 + A.v * 2), AQUA, 'v', { side: 1 });
      c.save(); c.translate(x, y); c.rotate(Math.atan2(e[1], e[0]) + PI / 2); c.beginPath(); c.roundRect(-11, -21, 22, 42, 7); c.fillStyle = MAIN; c.fill(); c.fillStyle = 'rgba(20,12,50,.6)'; c.fillRect(-8, -12, 16, 8); c.restore();
      if (!q.ok && q.r > A.R * 1.04) text(c, 'жолдан шығып барады', W - 12, 18, { a: 'right', b: 700, c: RED });
    },
  };

  /* ---------- 100 км биіктіктен көлденең жіберілген серік, ауа жоқ: v км/с, R = 6400 км, g = 10 ---------- */
  const memo = {};
  L.orbit = {
    R: 6400, un: 'мин', end(p) { return this.way(p).at(-1)[2]; },
    // Нүктелер [x, y, мин]. Ньютон заңын кіші қадаммен қосамыз, Жерге тисе не бір айналса, тоқтаймыз
    way(p) {
      if (memo[p.v]) return memo[p.v]; const gm = .01 * 6400 * 6400, d = 2, l = []; let x = 0, y = 6500, u = p.v, w = 0, t = 0, turn = 0, a0 = PI / 2, i = 0;
      const acc = () => { const r = Math.hypot(x, y); return [-gm * x / r ** 3, -gm * y / r ** 3]; }; let [ax, ay] = acc();
      while (t < 1.2e5) { if (i++ % 20 === 0) l.push([x, y, t / 60]); u += ax * d / 2; w += ay * d / 2; x += u * d; y += w * d; [ax, ay] = acc(); u += ax * d / 2; w += ay * d / 2; t += d; const a = Math.atan2(y, x); let z = a0 - a; if (z < -PI) z += 2 * PI; if (z > PI) z -= 2 * PI; turn += z; a0 = a; const r = Math.hypot(x, y); if (r < 6400 || turn > 2 * PI || r > 4e4) break; }
      l.push([x, y, t / 60]); l.hit = Math.hypot(x, y) < 6400; l.far = Math.max(...l.map((q) => Math.hypot(q[0], q[1]))) - 6400; return (memo[p.v] = l);
    },
    at(p, t) { const l = this.way(p); let i = l.findIndex((q) => q[2] >= t); if (i < 0) i = l.length - 1; return { x: l[i][0], y: l[i][1], i }; },
    sliders: [['v', 'Жылдамдық', 5, 10, .5, 'км/с']],
    read(p) { const l = this.way(p); return l.hit ? [['Жерге құлады, ұшқан уақыты', Math.round(l.at(-1)[2]), 'мин']] : l.far > 3e4 ? [['алыстап кетті', l.far / 1000, 'мың км']] : [['айналым уақыты', Math.round(l.at(-1)[2]), 'мин'], ['ең биік нүктесі', Math.round(l.far), 'км']]; },
    draw(s) {
      const { c, W, H, t, A } = s, l = this.way(A), M = 13000 + max(1800, min(l.far, 26000)), k = min((H - 92) / M, (W - 60) / 16000), cx = W / 2, cy = 46 + 6500 * k, q = this.at(A, t), P = (x, y) => [cx + x * k, cy - y * k], R = 6400 * k;
      const g = c.createRadialGradient(cx - R * .3, cy - R * .3, R * .1, cx, cy, R); g.addColorStop(0, '#7BE8EE'); g.addColorStop(1, '#14588F'); dot(c, cx, cy, R, g); text(c, 'Жер', cx, cy, { b: 700 });
      c.beginPath(); c.arc(cx, cy, R + 3, 0, 7); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.55)'; c.setLineDash([3, 7]); c.stroke(); c.setLineDash([]);
      line(c, l.slice(0, q.i + 1).map((z) => P(z[0], z[1])), 3.5, MAIN); const [x, y] = P(q.x, q.y), r = Math.hypot(q.x, q.y); if (!(l.hit && t >= this.end(A))) vec(c, x, y, -q.x / r * 40, q.y / r * 40, RED, 'F', { side: 1, up: abs(q.x / r) > .7 ? 16 : 0 }); pen.ball(c, x, y, 0, 8);
      if (!t || q.i < 2) vec(c, x + 10, y, 34 + A.v * 4, 0, AQUA, `${f(A.v)} км/с`); if (l.hit && t >= this.end(A)) text(c, 'Жерге құлады', cx, H - 16, { b: 700, c: RED });
    },
  };
})();
