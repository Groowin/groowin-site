/* Есепті құру: үлгі + тұқым → сұрақ, төрт нұсқа. Бірдей тұқым әрқашан бірдей есеп береді. */
(function () {
  const { fmt } = window.UBT;
  /* ---------- Есепті құру ---------- */
  function rng(seed) {
    let x = (seed * 2654435761) >>> 0 || 1;
    const f = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    for (let i = 0; i < 5; i++) f();
    const r = { f, int: (a, b, s = 1) => a + s * Math.floor(f() * (Math.floor((b - a) / s) + 1)), pick: (l) => l[Math.floor(f() * l.length)], not: (v, g) => { let y; do y = g(); while (y === v); return y; }, shuffle: (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
    return r;
  }
  const show = (v, unit) => (typeof v === 'number' ? fmt(v) : v) + (unit ? '\u00a0' + unit : '');
  function build(task, seed) {
    for (let k = 0; k < 200; k++) {
      const r = rng(seed + k * 7919), o = task.make(r), type = o.type || 'one';
      if (type === 'many') return { ...o, type, id: task.id, lvl: task.lvl, opts: r.shuffle(o.opts).map(([s, ok, why]) => ({ s, ok, why })) };
      if (type === 'match') { const ord = r.shuffle(o.right.map((_, i) => i)); return { ...o, type, id: task.id, lvl: task.lvl, right: ord.map((i) => o.right[i]), key: o.key.map((i) => ord.indexOf(i)) }; }
      const R = show(o.right, o.unit), used = new Set([R]), wrong = [];
      for (const [x, why] of o.wrong) { const s = show(x, o.unit); if (used.has(s) || (typeof x === 'number' && !isFinite(x))) continue; used.add(s); wrong.push({ s, why, x, ok: false }); if (wrong.length === 3) break; }
      if (wrong.length < 3) continue;
      return { ...o, type, id: task.id, lvl: task.lvl, opts: r.shuffle([{ s: R, ok: true, x: o.right }, ...wrong]) };
    }
    throw new Error('Есеп құрылмады: ' + task.id);
  }
  Object.assign(window.UBT, { build, rng });
})();
