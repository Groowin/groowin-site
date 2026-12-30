// node test/sabaq.js [саны]: сабақ мазмұны. Әр қадамда дәл бір дұрыс нұсқа, қайталанбайтын нұсқалар, жауабы бөлек есептеумен бірдей
const path = require('path'); global.window = globalThis; const L = (f) => require(path.join('..', f)); L('kinematika.js'); L('dinamika.js'); L('esep/speed.js'); L('esep/rel.js'); L('esep/acc.js'); L('esep/fall.js'); L('esep/thr.js'); L('esep/circ.js'); L('esep/force.js'); L('esep/motion.js'); L('bastau.js'); L('build.js'); L('sabaq/speed.js'); L('sabaq/rel.js'); L('sabaq/acc.js'); L('sabaq/fall.js'); L('sabaq/thr.js'); L('sabaq/circ.js'); L('sabaq/force.js'); L('sabaq/motion.js'); L('labs.js'); L('labs-dyn.js');
const { lessons, rng, labs, stations } = window.UBT, N = +process.argv[2] || 3000; let bad = 0; const err = (...a) => { if (bad++ < 25) console.log('ҚАТЕ', ...a); };
const eq = (a, b) => Math.abs(a - b) < 1e-6;
// Жауапты сабақ кодына сүйенбей, есептің берілгенінен қайта шығарамыз
const own = { speed: [
  ({ a, N: n, S }) => { let x = 0, y = 0; x += a; y += n; y -= S; return Math.hypot(x, y); },
  ({ t1, t2, x1, x2 }) => { const k = (x2 - x1) / (t2 - t1); return [x1 - k * t1, k]; },
  ({ v1, v2, L: l }) => { let t = 0; const M = 1e4; for (let i = 0; i < M; i++) t += l / M / (i < M / 2 ? v1 : v2); return l / t; },
  ({ x0, x1, x3, t2, t3 }) => [(x3 - x1) / (t3 - t2), Math.abs(x1 - x0) + Math.abs(x3 - x1)],
  ({ v1, v2, d }) => { let t = 0; while (v2 * t < v1 * (t + d) - 1e-9) t += 1 / 64; return t; },
], rel: [
  // бірінші велосипедшімен бірге жылжитын санақта екіншісінің бір секундтағы орын ауыстыруы
  ({ a, b }) => (b * 1 - a * 1) - (b * 0 - a * 0),
  // көрші пойыздың басы мен құйрығы жолаушының тұсынан өткен екі сәт
  ({ v1, v2, l }) => { let t = 0; while (-l + v2 * t < v1 * t - 1e-9) t += 1 / 64; return t; },
  ({ s, t1, t2 }) => { let lo = 0, hi = s / t1; for (let i = 0; i < 60; i++) { const w = (lo + hi) / 2; if (s / t1 - w > s / t2 + w) lo = w; else hi = w; } return lo; },
  ({ v, d, s }) => { let y = 0, t = 0; while (y < d - 1e-9) { y += v / 64; t += 1 / 64; } return s / t; },
  ({ x, y, a, b }) => { let X = 0, Y = 0; for (let i = 0; i < 64; i++) { X += (x + a) / 64; Y += (y + b) / 64; } return Math.hypot(X, Y); },
], acc: [
  ({ V0, V1, t }) => (V1 * 1000 / 3600 - V0 * 1000 / 3600) / t,
  // жүрген жолы s болатын сәтті жартылап іздейміз
  ({ v0, a, s }) => { let lo = 0, hi = 200; for (let i = 0; i < 80; i++) { const t = (lo + hi) / 2; if (v0 * t + a * t * t / 2 < s) lo = t; else hi = t; } return v0 + a * lo; },
  ({ v0, s }) => { let lo = 1e-4, hi = 1e3; for (let i = 0; i < 90; i++) { const a = (lo + hi) / 2, t = v0 / a; if (v0 * t - a * t * t / 2 > s) lo = a; else hi = a; } return v0 / lo; },
  ({ k, s, m }) => { const w = (a, t) => a * t * t / 2, a = s / (w(1, k) - w(1, k - 1)); return w(a, m); },
  ({ v0, v1, T }) => { let x = 0; const N = 64, v = (t) => v0 + (v1 - v0) * t / T; for (let i = 0; i < N; i++) x += (v(T * i / N) + v(T * (i + 1) / N)) / 2 * T / N; return [v(1) - v(0), x]; },
], fall: [
  // соғылғанға дейін қадамдап түсіреміз: v dv = g dh
  ({ g, h }) => { let q = 0; for (let i = 0; i < 64; i++) q += 2 * g * h / 64; return Math.sqrt(q); },
  ({ h, k }) => { let lo = 0, hi = 50; for (let i = 0; i < 80; i++) { const t = (lo + hi) / 2; if (5 * t * t < h) lo = t; else hi = t; } let s = 0; for (let i = 0; i < 64; i++) { const a = lo - k + k * i / 64, b = a + k / 64; s += 10 * (a + b) / 2 * k / 64; } return s; },
  ({ v0, t }) => { let y = 0, v = v0; const N = 1024, d = t / N; for (let i = 0; i < N; i++) { y += (v + v - 10 * d) / 2 * d; v -= 10 * d; } return y; },
  ({ v0, T }) => { let y = 0, v = v0; const N = 1024, d = T / N; for (let i = 0; i < N; i++) { y += (v + v - 10 * d) / 2 * d; v -= 10 * d; } return -y; },
  ({ v0, v1, T }) => { let s = 0; const N = 2520, v = (i) => v0 + (v1 - v0) * i / N; for (let i = 0; i < N; i++) s += Math.abs(v(i) + v(i + 1)) / 2 * T / N; return s; },
], thr: [
  ({ h, v0 }) => { let q = v0 * v0; for (let i = 0; i < 64; i++) q += 20 * h / 64; return Math.sqrt(q); },
  ({ v0, s }) => { let v = v0 * s, y = 0; const N = 1024, d = v / 10 / N; for (let i = 0; i < N; i++) { y += (v + v - 10 * d) / 2 * d; v -= 10 * d; } return y; },
  // дәл сонда түсетін тік жылдамдықты жартылап іздейміз
  ({ l, a }) => { let lo = 0, hi = 100; for (let i = 0; i < 80; i++) { const w = (lo + hi) / 2; if (a * 2 * w / 10 < l) lo = w; else hi = w; } return lo; },
  ({ v0, a }) => { let lo = 0, hi = 100; for (let i = 0; i < 80; i++) { const t = (lo + hi) / 2; if (Math.hypot(a, 10 * t) < v0) lo = t; else hi = t; } return lo; },
  ({ a, w, x }) => { let X = 0, y = 0, v = w; const N = 1024, d = x / a / N; for (let i = 0; i < N; i++) { X += a * d; y += (v + v - 10 * d) / 2 * d; v -= 10 * d; } return y; },
], circ: [
  // бір минуттағы барлық бұрышты π бірлігімен жинап, секундқа бөлеміз
  ({ N: n }) => { let q = 0; for (let i = 0; i < n; i++) q += 2; return q / 60; },
  ({ R, q, v1 }) => { const T = 2 * Math.PI * R / 100 / v1; return 2 * Math.PI * q / 100 / T; },
  ({ R, a }) => { let lo = 0, hi = 100; for (let i = 0; i < 80; i++) { const w = (lo + hi) / 2; if (w * R * (w * R) / R < a) lo = w; else hi = w; } return lo; },
  // үлкен шкив бір минутта белдікті қанша жылжытса, кішісі сонша орайды
  ({ a, b, N: n }) => { let x = 0; for (let i = 0; i < n; i++) x += 2 * Math.PI * a; return x / (2 * Math.PI * b); },
  ({ R, T, t }) => { const f = 2 * Math.PI * t / T; return Math.hypot(R * Math.cos(f) - R, R * Math.sin(f)); },
], force: [
  // үдеуі нөл болатын тарту күшін жартылап іздейміз
  ({ a, b }) => { let lo = 0, hi = 1e4; for (let i = 0; i < 80; i++) { const F = (lo + hi) / 2; if (F - a - b < 0) lo = F; else hi = F; } return lo; },
  ({ m, F, R, t }) => { let v = 0; for (let i = 0; i < 1024; i++) v += (F - R) / m * t / 1024; return v; },
  // итергенге дейін де, кейін де жалпы импульс нөл
  ({ m1, m2, a2 }) => { let lo = 0, hi = 100; for (let i = 0; i < 80; i++) { const a = (lo + hi) / 2; if (m2 * a2 - m1 * a > 0) lo = a; else hi = a; } return lo; },
  ({ x1, m1, x2 }) => { const k = m1 * 10 / (x1 / 100); return k * (x2 / 100) / 10; },
  ({ m, k, F }) => { const N = m * 10, fr = Math.min(F, k * N); return (F - fr) / m; },
], motion: [
  // таразының көрсетуін екінші заңның теңдеуінен іздейміз
  ({ m, a, up }) => { let lo = 0, hi = 1e4; for (let i = 0; i < 80; i++) { const N = (lo + hi) / 2; if ((N - m * 10) / m < (up ? -a : a)) lo = N; else hi = N; } return lo; },
  ({ m, k }) => { const al = Math.atan2(3, 4); return (m * 10 * Math.sin(al) - k * m * 10 * Math.cos(al)) / m; },
  ({ a, b }) => { let lo = 0, hi = 1e3; for (let i = 0; i < 80; i++) { const T = (lo + hi) / 2; if (T / a < (b * 10 - T) / b) lo = T; else hi = T; } return lo; },
  ({ m, V, R, up }) => { const w = V / 3.6 / R, F = m * w * w * R; return up ? m * 10 - F : m * 10 + F; },
  ({ a, b, m }) => { const f = (M, r) => M * m / r / r; return m * 10 * f(a, b) / f(1, 1); },
], base: [
  ({ v, t }) => { let s = 0; for (let i = 0; i < t * 60; i++) s += v * 1000 / 3600; return Math.round(s * 1e6) / 1e6; },
  ({ a, s }) => { let v = 0, x = 0, t = 0; const h = 1 / 1024; while (x < s - 1e-9) { x += (v + v + a * h) / 2 * h; v += a * h; t += h; } return t; },
] };
const opts = (o, w) => { if (o.filter((x) => x[1]).length !== 1) err(w, 'дұрыс нұсқа саны'); if (new Set(o.map((x) => x[0])).size !== o.length) err(w, 'қайталанған нұсқа', o.map((x) => x[0]).join(' | ')); o.forEach((x) => { if (!x[1] && !x[2]) err(w, 'қатенің түсіндірмесі жоқ'); }); };
const text = (s, w) => { if (/NaN|undefined|Infinity|—|\+ −|− −/.test(s)) err(w, s); if ((s.match(/\$/g) || []).length % 2) err(w, 'формула жабылмаған', s); if (/\d,\d{2,}/.test(s.replace(/3,14/g, '3'))) err(w, 'ұзын бөлшек', s); if (/\d-(?:[а-яәғқңөұүһі])/.test(s) && !/\d-(тан|тен|ға|қа|ге|ке|секунд)/.test(s)) err(w, 'жалғау', s); };
for (const [id, l] of Object.entries(lessons)) {
  const st = [window.UBT.base, ...stations].find((s) => s.id === id); if (l.length !== st.groups.length) err(id, 'сабақ саны');
  l.forEach((d, g) => {
    const w = id + '.' + g, seen = new Set(); [d.see.text, d.see.ok, d.rule.f, d.rule.tip, ...d.rule.say, ...d.rule.legend.flat(), d.rule.check.q, d.work.q, d.work.ans, ...d.work.steps.flat(), ...d.rule.check.opts.flatMap((o) => [o[0], o[2] || ''])].forEach((s) => text(s, w)); opts(d.rule.check.opts, w + ' тексеру');
    // «Көр»: мақсатқа сырғытпамен жетуге болады, бастапқы күйі мақсат емес
    const sl = d.see.lab.sliders || labs[d.see.lab.lab].sliders, p0 = d.see.lab.p; if (d.see.goal(p0)) err(w, 'мақсат бірден орындалып тұр');
    let hit = 0, all = 0; (function go(i, p) { if (i === sl.length) { all++; if (d.see.goal(p)) hit++; else text(d.see.near(p), w); return; } for (let v = sl[i][2]; v <= sl[i][3]; v += sl[i][4]) go(i + 1, { ...p, [sl[i][0]]: v }); })(0, p0); if (!hit) err(w, 'мақсатқа жету мүмкін емес'); 
    const bySteps = (h) => h.steps.forEach((z, i) => { opts(z.opts, `${w} ${i + 1}-қадам ${JSON.stringify(h.v)}`); [z.ask, z.then, ...z.opts.flatMap((o) => [o[0], o[2] || ''])].forEach((s) => text(s, w)); });
    for (let k = 1; k <= N; k++) { const h = d.help(rng(k * 7)); seen.add(h.q + JSON.stringify(h.graph || '')); text(h.q, w); bySteps(h); const a = own[id][g](h.v), b = h.ans; if (![].concat(a).every((x, i) => (id === 'speed' && g === 4 ? Math.abs(x - [].concat(b)[i]) < .02 : eq(x, [].concat(b)[i])))) err(w, 'жауап', JSON.stringify(h.v), a, b); }
    console.log(w, st.groups[g], '| мақсат', hit, '/', all, '| әртүрлі есеп', seen.size);
  });
}
console.log('Қате: ' + bad); process.exit(bad ? 1 : 0);
