/*
  Карта. Жолды кинематиканың өзі сызады: құлау тік, лақтыру парабола, шеңбер ілмек.
  Жолдағы нүктелер тең уақыт сайын қойылған: бірқалыпты қозғалыста арасы бірдей, үдегенде өседі.
  Келесі бөлімдер әзірге шоқжұлдыз: NEXT тізімі.
*/
(function () {
  const { sin, cos, PI, min } = Math;
  const lerp = (a, b, k) => a + (b - a) * k;
  const D = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  const many = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

  /* ---------- Кинематика: алты аялдама және тест ---------- */
  function kin(W) {
    const X = (k) => k * W, r = min(62, W * .15);
    const l = W < 600 ? .18 : .22, q = 1 - l, n = [[X(l), 70], [X(q), 290], [X(l), 510], [X(q), 730], [X(q), 1030], [X(l), 1190], [X(.6), 1530]];
    const cx = X(.42), cy = 1390, soft = (k) => k * k * k * (k * (6 * k - 15) + 10);
    // Сабы төмен түсіп, келесі аялдамаға үстінен кіреді: атаулары жолдың үстінде қалмайды
    const s = (a, b, tick) => ({ at: (k) => [lerp(a[0], b[0], soft(k)), lerp(a[1], b[1], k)], tick });
    const segs = [
      { ...s(n[0], n[1], (k) => k), dots: 8 },                     // салыстырмалы қозғалыс
      { ...s(n[1], n[2], (k) => k), dots: 8 },                     // бірқалыпты: аралықтар тең
      { ...s(n[2], n[3], (k) => k * k), dots: 8 },                 // үдемелі: аралықтар өседі
      { ...s(n[3], n[4], (k) => k * k), dots: 6 },                 // еркін түсу
      { at: (k) => [lerp(n[4][0], n[5][0], k), lerp(n[4][1], n[5][1], k) - 4 * 190 * k * (1 - k)], dots: 8 }, // парабола
      { at: (k) => {                                               // шеңбер
        if (k < .3) { const z = k / .3; return [lerp(n[5][0], cx, z), lerp(n[5][1], cy + r, 1 - (1 - z) ** 2)]; }
        if (k < .8) { const a = PI / 2 - (k - .3) / .5 * 2 * PI; return [cx + r * cos(a), cy + r * sin(a)]; }
        const z = (k - .8) / .2; return [lerp(cx, n[6][0], z), lerp(cy + r, n[6][1], z * z)];
      }, dots: 16 },
      { at: (k) => [lerp(n[6][0], X(.72), 1 - (1 - k) ** 2), lerp(n[6][1], 1720, k)], dots: 0 },
    ];
    const pts = [], stops = [0], dots = [];
    segs.forEach((g) => {
      const l = many(60, g.at), len = [0]; l.forEach((p, i) => { if (i) len.push(len[i - 1] + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1])); });
      // tick берілсе, нүкте жолдың ұзындығы бойынша қойылады: жол қисық болса да, аралықтар шын
      const on = (k) => { const d = k * len[60], i = Math.max(1, len.findIndex((x) => x >= d)), f = (d - len[i - 1]) / (len[i] - len[i - 1] || 1); return [lerp(l[i - 1][0], l[i][0], f), lerp(l[i - 1][1], l[i][1], f)]; };
      l.forEach((p) => pts.push(p)); stops.push(pts.length - 1);
      for (let i = 1; i < g.dots; i++) dots.push(g.tick ? on(g.tick(i / g.dots)) : g.at(i / g.dots));
    });
    return { h: 1720, nodes: n, pts, stops, dots };
  }

  /* ---------- Келесі бөлімдер: шоқжұлдыз ---------- */
  const NEXT = ['Динамика', 'Статика', 'Сақталу заңдары', 'Сұйықтар мен газдар', 'Молекулалық физика', 'Термодинамика', 'Электростатика', 'Тұрақты ток', 'Магнит өрісі', 'Тербелістер мен толқындар', 'Оптика', 'Кванттық физика', 'Атом ядросы және ғарыш'];
  function sky(W) {
    const step = 62, x = [.72, .3, .2, .62, .8, .34, .16, .56, .76, .38, .2, .6, .45];
    return { h: NEXT.length * step + 70, stars: NEXT.map((name, i) => ({ name, x: x[i] * W, y: 40 + i * step, side: x[i] > .5 ? 'l' : 'r', big: !i || i === NEXT.length - 1 })) };
  }

  window.UBT.map = { kin, sky, D };
})();
