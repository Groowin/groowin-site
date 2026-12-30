/*
  Есептерді тексеру: node test/esep.js [аялдама …]
  Әр үлгіден 300 нұсқа құрылады. Дұрыс жауап test/check-*.js ішіндегі тәуелсіз жолмен (сандық модель, іріктеу) салыстырылады.
  check файлы: module.exports = { hand: ['қолмен қаралған id', …], r9: (v, S) => сан не мәтін, … }
*/
const fs = require('fs'), path = require('path'), D = path.join(__dirname, '..');
global.window = global; global.UBT_TEST = 1; global.document = { getElementById: () => null, createElement: () => ({}) }; global.matchMedia = () => ({ matches: false }); global.localStorage = {};
const only = process.argv.slice(2), run = (f) => (0, eval)(fs.readFileSync(path.join(D, f), 'utf8') + '\n//# sourceURL=' + f);
run('kinematika.js'); run('dinamika.js'); fs.readdirSync(path.join(D, 'esep')).filter((f) => f.endsWith('.js')).forEach((f) => run('esep/' + f)); run('build.js'); run('labs.js'); run('labs-dyn.js'); run('bastau.js');
const U = window.UBT, L = U.labs;
// Сандық модель: қадаммен интегралдау. path — жүрілген жол, x — координата
const S = {
  sim(v0, a, on, x = 0, d = 1e-4) { let v = v0, t = 0, p = 0; while (on(x, v, t) && t < 1000) { const k = typeof a === 'function' ? a(t, v, x) : a; const w = v + k * d; x += (v + w) / 2 * d; p += Math.abs(v + w) / 2 * d; v = w; t += d; } return { x, v, t, path: p }; },
  sim2(vx, vy, on, y = 0, g = 10, d = 1e-4) { let x = 0, t = 0; while (on(x, y, vx, vy, t) && t < 1000) { const w = vy - g * d; x += vx * d; y += (vy + w) / 2 * d; vy = w; t += d; } return { x, y, vx, vy, t, v: Math.hypot(vx, vy) }; },
  find(f, a, b, n = 60) { let l = f(a); for (let i = 0; i < n; i++) { const m = (a + b) / 2; if ((f(m) > 0) === (l > 0)) a = m; else b = m; } return (a + b) / 2; },
  max(f, a, b, n = 20000) { let bx = a, bv = -1e99; for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n, v = f(x); if (v > bv) { bv = v; bx = x; } } return { x: bx, v: bv }; },
  rad: (d) => d * Math.PI / 180,
};
const C = {}, hand = new Set(); fs.readdirSync(__dirname).filter((f) => /^check-.*\.js$/.test(f)).forEach((f) => { const { hand: h = [], ...r } = require('./' + f); h.forEach((x) => hand.add(x)); Object.assign(C, r); });
const near = (a, b) => Math.abs(a - b) <= 1e-2 * Math.max(.5, Math.abs(b)), num = (x) => (typeof x === 'number' ? x : parseFloat(String(x).replace(/[\s$]/g, '').replace(',', '.').replace('−', '-').replace(/^(-?)π/, '$11π')));
let bad = 0, cnt = 0; const err = (id, ...m) => { bad++; if (bad < 60) console.log('ҚАТЕ', id, ...m); }, words = [];
const ids = new Set();
for (const s of [U.base, ...U.stations]) {
  if (only.length && !only.includes(s.id)) continue;
  const g = s.groups.map((_, i) => s.tasks.filter((t) => t.g === i).length), few = [];
  for (const t of s.tasks) {
    if (ids.has(t.id)) err(t.id, 'id қайталанды'); ids.add(t.id);
    if (!(t.g >= 0 && t.g < s.groups.length) || ![1, 2, 3].includes(t.lvl)) err(t.id, 'g не lvl қате');
    const seen = {}, slow = /sim|find|max|while|for/.test(String(C[t.id] || '')), before = bad; let n = 0;
    for (let i = 0; i < 300 && bad === before; i++) {
      let q; try { q = U.build(t, i * 31 + 7); } catch (e) { err(t.id, e.message); break; } cnt++;
      const all = JSON.stringify(q);
      if (/NaN|undefined|Infinity|\[object|\$\{[nu]\(/.test(all) || /null/.test(JSON.stringify([q.q, q.opts || 0, q.sol]))) { err(t.id, 'мәтін', all.slice(0, 260)); break; }
      for (const x of [q.q, ...q.sol, ...(q.opts || []).flatMap((o) => [o.s, o.why || '']), ...(q.left || []), ...(q.right && q.right.map ? q.right : [])]) if ((x.match(/\$/g) || []).length % 2) { err(t.id, '$ жұп емес:', x); break; }
      if (/[—]|\d\.\d/.test(q.q + q.sol.join(' '))) { err(t.id, 'ұзын сызықша не ондық нүкте:', q.q.slice(0, 120), q.sol.join(' | ').slice(0, 160)); break; }
      if (i === 0) words.push([t.id, new Set(q.q.toLowerCase().replace(/[^а-яәғқңөұүһі ]/gi, ' ').split(/\s+/).filter((w) => w.length > 2)), q.graph || q.table ? 1 : 0]);
      if (q.type === 'many') { const k = q.opts.filter((o) => o.ok).length; if (q.opts.length < 5 || q.opts.length > 6 || k < 2 || k > 4) err(t.id, 'many: 5–6 нұсқа, 2–4 дұрыс керек, дұрысы', k); if (q.opts.some((o) => !o.why)) err(t.id, 'түсіндірме жоқ'); }
      else if (q.type === 'match') { const T0 = t.make({ f: () => 0, int: (a) => a, pick: (l) => l[0], not: (v, h) => h(), shuffle: (l) => [...l] }); if (q.right.length <= q.left.length || q.key.length !== q.left.length || q.key.some((k) => k < 0)) err(t.id, 'match: артық нұсқа керек'); if (!t.make.length && q.key.some((k, j) => q.right[k] !== T0.right[T0.key[j]])) err(t.id, 'match кілті'); }
      else {
        if (q.opts.length !== 4 || new Set(q.opts.map((o) => o.s)).size !== 4 || q.opts.filter((o) => o.ok).length !== 1) { err(t.id, 'нұсқалар', q.opts.map((o) => o.s)); break; }
        if (q.opts.some((o) => !o.ok && !(o.why && o.why.length > 8))) err(t.id, 'қате жауаптың түсіндірмесі жоқ');
        if (typeof q.opts.find((o) => o.ok).x === 'number') { const x = q.opts.find((o) => o.ok).x; if (!q.approx && Math.abs(x * 100 - Math.round(x * 100)) > 1e-6) { err(t.id, 'жауап дөңгелек емес', x, JSON.stringify(q.v)); break; } if (x > 0 && q.opts.some((o) => !o.ok && typeof o.x === 'number' && o.x < 0) && !q.neg) { err(t.id, 'қате нұсқа теріс сан', q.opts.map((o) => o.s)); break; } }
      }
      const k = JSON.stringify(q.v || q.q); if (seen[k]) continue; seen[k] = 1; n++;
      if (!C[t.id]) { if (!hand.has(t.id)) { err(t.id, 'тексерісі жоқ: check файлына функция не hand тізіміне id керек'); break; } } else if (!slow || n <= 12) {
        const R = q.opts ? q.opts.find((o) => o.ok) : null, e = C[t.id](q.v || {}, S, q);
        if (e == null || (typeof e === 'number' ? !near(num(R.x), e) : String(e) !== String(R.x))) { err(t.id, k, 'күтілгені', e, 'жауабы', R && R.x); break; }
      }
      if (q.see) { const l = L[q.see.lab]; if (!l) { err(t.id, 'lab жоқ', q.see.lab); break; } for (const p of [q.see.p, ...(q.opts || []).filter((o) => !o.ok && o.x > 0).map((o) => q.see.ghost && q.see.ghost(o.x)).filter(Boolean)]) { const T = l.end(p); if (!(T > 0 && isFinite(T))) { err(t.id, 'see', JSON.stringify(p), T); break; } } }
    }
    if (n < 5 && C[t.id]) few.push(t.id + ':' + n);
  }
  console.log(s.id, 'топтар', g.join(' '), 'барлығы', s.tasks.length, few.length ? 'нұсқасы аз: ' + few.join(' ') : '');
}
for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) { const [a, A, ga] = words[i], [b, B, gb] = words[j]; if (ga || gb || A.size < 4) continue; const c = [...A].filter((x) => B.has(x)).length / Math.min(A.size, B.size); if (c >= .85) console.log('ұқсас мәтін', a, b, c.toFixed(2)); }
console.log('нұсқа', cnt, 'қате', bad); process.exitCode = bad ? 1 : 0;
