// Бастау, b1–b16: бірліктер бөлшек секундпен санап, формулалар кездейсоқ сандарды қойып тексеріледі
const js = (s) => { // $…$ белгілеуін есептелетін өрнекке айналдырады
  let i = 0; const atom = () => { let h; if (s[i] === '{') { let d = 0, k = i, m = -1; for (; k < s.length; k++) { if (s[k] === '{') d++; if (s[k] === '}' && !--d) break; if (d === 1 && s[k] === '/' && s[k + 1] === '/' && m < 0) m = k; } h = `((${js(s.slice(i + 1, m))})/(${js(s.slice(m + 2, k))}))`; i = k + 1; } else if (s[i] === '√' || s[i] === '(') { const rt = s[i] === '√' ? (i++, 'Math.sqrt') : ''; let d = 0, k = i; for (; k < s.length; k++) { if (s[k] === '(') d++; if (s[k] === ')' && !--d) break; } h = `${rt}(${js(s.slice(i + 1, k))})`; i = k + 1; } else if (/\d/.test(s[i])) h = s[i++]; else { h = `V['${s[i++]}`; if (s[i] === '_') { h += s[i + 1]; i += 2; } h += "']"; } if (s[i] === '^') { h = `(${h}**${s[i + 1]})`; i += 2; } return h; };
  let out = '', glue = false; while (i < s.length) { if ('+−·'.includes(s[i])) { out += { '+': '+', '−': '-', '·': '*' }[s[i++]]; glue = false; } else { out += (glue ? '*' : '') + atom(); glue = true; } } return out;
};
const val = (s, V) => new Function('V', 'return ' + js(s))(V), rnd = () => 1 + Math.random() * 4;
// Формуланы қанағаттандыратын жалғыз нұсқаны табады: x-ке белгілі мән береміз, сол жағын формуламен есептейміз
const pick = (q, src, x) => { const ok = q.opts.map((o) => o.x || o.s).filter((o) => [1, 2, 3, 4, 5].every(() => { const V = {}; for (const m of src.join(' ').matchAll(/[a-zA-Zω](_0)?/g)) V[m[0].replace('_', '')] = rnd(); for (const e of src) { const k = e.indexOf('='); V[e.slice(0, k).replace('_', '')] = val(e.slice(k + 1), V); } const [l, ...rest] = o.replace(/\$/g, '').split('='); if (l !== x) return false; return Math.abs(val(rest.join('='), V) - V[x]) < 1e-9; })); return ok.length === 1 ? ok[0] : 'сәйкес нұсқа саны ' + ok.length; };
const DER = { fall: [['v=gt', 'h={gt^2//2}'], 'v'], acc: [['v=at', 's={at^2//2}'], 's'], circ: [['v=ωR', 'a={v^2//R}'], 'a'] };
const go = (v, T) => { let x = 0; for (let i = 0; i < T; i++) x += v; return x; };
module.exports = {
  hand: ['b3', 'b7', 'b13'],
  b1: (v) => v.v * 1000 / 3600, b2: (v) => go(v.v, 3600) / 1000, b4: (v) => v.d * 1000 / go(60, v.m),
  b5: (v) => go(v.v, go(60, v.m) + v.c), b6: (v) => { let a = 0; while (a * v.t * 3600 / 1000 < v.v - 1e-6) a += .01; return a; },
  b8: (v) => go(340, v.t) / 1000, b9: (v, S, q) => pick(q, [v.src], v.x), b10: (v) => { let t = 0, w = v.v0; while (w < v.v - 1e-9) { w += v.a / 64; t += 1 / 64; } return t; },
  b11: (v, S, q) => pick(q, [v.src], v.x), b12: (v, S, q) => pick(q, [v.src], v.x), b14: (v, S, q) => pick(q, ...DER[v.k]),
  b15: (v) => { let w = v.v0, x = 0; const h = 1 / 1024; while (w < v.v - 1e-9) { x += (w + v.a * h / 2) * h; w += v.a * h; } return x; },
  b16: (v) => { const s = (T) => { let x = 0; for (let i = 0; i < T * 100; i++) x += (i + .5) / 100 * .01; return x; }; return s(v.k) / s(1); },
};
