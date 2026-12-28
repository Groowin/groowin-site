/*
  Карта. Әр бөлімнің жолын сол бөлімнің физикасы сызады.
  Кинематикада жолдағы нүктелер тең уақыт сайын қойылған: бірқалыпты қозғалыста арасы бірдей, үдегенде өседі.
  Қалған бөлімдер әзірге тек сурет: SECTIONS ішіне open: true мен мазмұн қосылғанда ашылады.
*/
(function () {
  const INK = '#15173D', { sin, cos, PI, min, max } = Math;
  const IN = .82;
  const lerp = (a, b, k) => a + (b - a) * k;
  const D = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  const many = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

  /* ---------- Кинематика: алты аялдама және тест ---------- */
  function kin(W) {
    const X = (k) => k * W, r = min(62, W * .15);
    const l = .17, q = .81, n = [[X(l), 56], [X(q), 236], [X(l), 416], [X(q), 596], [X(q), 850], [X(l), 966], [X(.6), 1262]];
    const cx = X(.42), cy = 1136, soft = (k) => k * k * k * (k * (6 * k - 15) + 10);
    // Сабы төмен түсіп, келесі аялдамаға үстінен кіреді: атаулары жолдың үстінде қалмайды
    const s = (a, b, tick) => ({ at: (k) => [lerp(a[0], b[0], soft(k)), lerp(a[1], b[1], k)], tick });
    const segs = [
      { ...s(n[0], n[1], (k) => k), dots: 8 },                     // салыстырмалы қозғалыс
      { ...s(n[1], n[2], (k) => k), dots: 8 },                     // бірқалыпты: аралықтар тең
      { ...s(n[2], n[3], (k) => k * k), dots: 8 },                 // үдемелі: аралықтар өседі
      { ...s(n[3], n[4], (k) => k * k), dots: 6 },                 // еркін түсу
      { at: (k) => [lerp(n[4][0], n[5][0], k), lerp(n[4][1], n[5][1], k) - 4 * 160 * k * (1 - k)], dots: 8 }, // парабола
      { at: (k) => {                                               // шеңбер
        if (k < .3) { const z = k / .3; return [lerp(n[5][0], cx, z), lerp(n[5][1], cy + r, 1 - (1 - z) ** 2)]; }
        if (k < .8) { const a = PI / 2 - (k - .3) / .5 * 2 * PI; return [cx + r * cos(a), cy + r * sin(a)]; }
        const z = (k - .8) / .2; return [lerp(cx, n[6][0], z), lerp(cy + r, n[6][1], z * z)];
      }, dots: 16 },
      { at: (k) => [lerp(n[6][0], X(IN), 1 - (1 - k) ** 2), lerp(n[6][1], 1400, k)], dots: 0 },
    ];
    const pts = [], stops = [0], dots = [];
    segs.forEach((g) => {
      const l = many(60, g.at), len = [0]; l.forEach((p, i) => { if (i) len.push(len[i - 1] + Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1])); });
      // tick берілсе, нүкте жолдың ұзындығы бойынша қойылады: жол қисық болса да, аралықтар шын
      const on = (k) => { const d = k * len[60], i = Math.max(1, len.findIndex((x) => x >= d)), f = (d - len[i - 1]) / (len[i] - len[i - 1] || 1); return [lerp(l[i - 1][0], l[i][0], f), lerp(l[i - 1][1], l[i][1], f)]; };
      l.forEach((p) => pts.push(p)); stops.push(pts.length - 1);
      for (let i = 1; i < g.dots; i++) dots.push(g.tick ? on(g.tick(i / g.dots)) : g.at(i / g.dots));
    });
    return { h: 1400, nodes: n, pts, stops, dots };
  }

  /* ---------- Қалған бөлімдер ---------- */
  const seed = (n) => { let x = n; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
  const thin = (d, o = '') => `<path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".6" ${o}/>`;
  const SECTIONS = [
    { name: 'Динамика', c: '#FF7F6B', f: (W, h) => ({
      d: `M${IN * W} 0V130L${.14 * W} 205L${IN * W} 280V${h}`,
      x: `<g transform="translate(${.48 * W} ${167}) rotate(${-Math.atan2(75, .68 * W) * 180 / PI})"><rect x="-19" y="-46" width="38" height="38" rx="7" fill="${INK}"/></g>${thin(`M${.14 * W} 205H${.6 * W}`, 'stroke-dasharray="1 10"')}` }) },
    { name: 'Статика', c: '#FFC93C', f: (W, h) => ({
      d: `M${IN * W} 0V165H${.14 * W}V275H${IN * W}V${h}`,
      x: `<path d="M${.48 * W} 175l24 42h-48z" fill="${INK}"/><circle cx="${.24 * W}" cy="144" r="14" fill="${INK}"/><rect x="${.68 * W}" y="130" width="28" height="28" rx="6" fill="${INK}"/>` }) },
    { name: 'Сақталу заңдары', c: '#6FD58B', f: (W, h) => { const b = h - 52, r = 52, x = .46 * W; return {
      d: `M${IN * W} 0C${IN * W} 130 ${.5 * W} 128 ${.3 * W} 138S${.1 * W} 190 ${.12 * W} 220S${.2 * W} ${b} ${x} ${b}A${r} ${r} 0 1 0 ${x - .1} ${b}H${.7 * W}Q${IN * W} ${b} ${IN * W} ${h}`,
      x: `<circle cx="${x}" cy="${b - 2 * r + 20}" r="12" fill="${INK}"/>` }; } },
    { name: 'Сұйықтар мен газдар', c: '#4FA8FF', f: (W, h) => ({
      d: `M${IN * W} 0C${IN * W} 190 ${.1 * W} 100 ${.12 * W} 205S${IN * W} 210 ${IN * W} ${h}`,
      x: [0, 1, 2].map((i) => thin(D(many(40, (k) => [k * W, h - 22 - i * 22 + 5 * sin(k * 22 + i)])))).join('') }) },
    { name: 'Молекулалық физика', c: '#FF9FC6', f: (W, h) => { const r = seed(77), p = [[IN * W, 0], [IN * W, 110]]; for (let i = 0; i < 11; i++) p.push([W * (.1 + .72 * r()), 136 + (h - 190) * r()]); p.push([IN * W, h - 14], [IN * W, h]); const q = seed(5); return {
      d: D(p), x: Array.from({ length: 16 }, () => `<circle cx="${(.06 + .88 * q()) * W}" cy="${120 + (h - 140) * q()}" r="${5 + 5 * q()}" fill="#fff" opacity=".55"/>`).join('') }; } },
    { name: 'Термодинамика', c: '#FF9A3D', f: (W, h) => ({
      d: `M${IN * W} 0V96Q${.4 * W} 92 ${.2 * W} 132C${.24 * W} 220 ${.42 * W} 262 ${IN * W} 268V${h}`,
      x: thin(`M${.1 * W} 116V${h - 24}H${.94 * W}`) + thin(`M${.32 * W} 128C${.38 * W} 180 ${.55 * W} 215 ${.9 * W} 222`, 'stroke-dasharray="1 9"') + thin(`M${.14 * W} 170C${.18 * W} 262 ${.34 * W} 296 ${.7 * W} 302`, 'stroke-dasharray="1 9"') }) },
    { name: 'Электростатика', c: '#A992FF', f: (W, h) => { const a = .2 * W, b = .62 * W, y = 205; return {
      d: `M${IN * W} 0C${IN * W} 130 ${.5 * W} 80 ${a} ${y}C${.3 * W} 350 ${IN * W} 240 ${IN * W} ${h}`,
      x: [-70, 0, 70].map((k) => thin(`M${a} ${y}Q${(a + b) / 2} ${y + k} ${b} ${y}`)).join('') + [[a, 'M-8 0H8M0-8V8'], [b, 'M-8 0H8']].map(([x, d]) => `<g transform="translate(${x} ${y})"><circle r="21" fill="${INK}"/><path d="${d}" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`).join('') }; } },
    { name: 'Тұрақты ток', c: '#FFE05C', f: (W, h) => { const y = 145, a = .62 * W, b = .3 * W, z = Array.from({ length: 6 }, (_, i) => `L${lerp(a, b, (i + .5) / 6)} ${y + (i % 2 ? 20 : -20)}`).join(''); return {
      d: `M${IN * W} 0V${y}H${a}${z}L${b} ${y}H${.13 * W}V268H${.42 * W}M${.42 * W + 16} 268H${IN * W}V${h}`,
      x: `<path d="M${.42 * W} 240v56M${.42 * W + 16} 253v30" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` }; } },
    { name: 'Магнит өрісі', c: '#45D0B8', f: (W, h) => { const y = 178, n = Math.round(W / 62), a = IN * W, b = .16 * W; return {
      d: `M${a} 0V${y - 28}` + D(many(240, (k) => [lerp(a, b, k) - 30 * sin(k * n * 2 * PI), y - 28 * cos(k * n * 2 * PI)])).replace('M', 'L') + `C${.04 * W} ${y - 28} ${.04 * W} 282 ${.2 * W} 282H${.7 * W}Q${a} 282 ${a} ${h}`,
      x: thin(`M${.1 * W} ${y}H${.94 * W}`, 'stroke-dasharray="1 10"') }; } },
    { name: 'Тербелістер мен толқындар', c: '#7FB2FF', f: (W, h) => ({
      d: `M${IN * W} 0V120` + D(many(120, (k) => [W * (.48 + .34 * cos(k * 4 * PI)), 120 + (h - 130) * k])).replace('M', 'L') + `V${h}`,
      x: thin(`M${.48 * W} 120V${h - 10}`, 'stroke-dasharray="1 10"') }) },
    { name: 'Оптика', c: '#26246B', dark: 1, f: (W, h) => { const p = [.5 * W, 222]; return {
      d: `M${IN * W} 0V96L${.13 * W} 168L${p[0]} ${p[1]}L${IN * W} ${h - 34}V${h}`,
      x: `<path d="M${.13 * W - 9} 134v68" stroke="#8FD3FF" stroke-width="6" stroke-linecap="round"/>` + ['#FF6B6B', '#FFA94D', '#FFE05C', '#6FD58B', '#5CC9F5', '#A992FF'].map((c, i) => `<path d="M${p[0] + 14} ${p[1]}L${.98 * W} ${p[1] - 58 + i * 15}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`).join('') + `<path d="M${p[0]} ${p[1] - 44}l42 74h-84z" fill="#fff" fill-opacity=".16" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>` }; } },
    { name: 'Кванттық физика', c: '#D58BFF', f: (W, h) => ({
      d: `M${IN * W} 0V132H${.6 * W}V176H${.38 * W}V220H${.15 * W}V276H${IN * W}V${h}`,
      x: [[.64, 176], [.42, 220]].map(([k, y]) => thin(D(many(40, (q) => [W * k + 12 + q * W * .24, y + 7 * sin(q * 26)])))).join('') }) },
    { name: 'Атом ядросы және ғарыш', c: '#15173D', dark: 1, last: 1, f: (W, h) => { const cx = .5 * W, cy = 300, R = min(.36 * W, 130), q = seed(31); return {
      d: `M${IN * W} 0C${IN * W} 90 ${cx + R + 24} 150 ${cx + R} ${cy}` + D(many(140, (k) => { const a = k * 4.5 * PI, r = R * (1 - k * .72); return [cx + r * cos(a), cy + r * sin(a)]; })).replace('M', 'L'),
      x: Array.from({ length: 34 }, () => `<circle cx="${q() * W}" cy="${100 + q() * (h - 110)}" r="${1 + 2 * q()}" fill="#fff" opacity="${.4 + .6 * q()}"/>`).join(''),
      end: [cx, cy] }; } },
  ];

  window.UBT.map = { kin, SECTIONS, D };
})();
