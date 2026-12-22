/* Тізбектің есебі. Оқушы сымдарды қалай жалғаса да, нәтиже Кирхгоф теңдеулерінен шығады. */
export const TERMINALS = ["S+", "S-", "K1", "K2", "A+", "A-", "R1", "R2", "V+", "V-"];
export const FUSE = 2.5;
const LINK = 1e-4, SOURCE = 1e-3, METER_A = 1e-4, METER_V = 1e5, LEAK = 1e-9;

function gauss(a, b) {
  const n = b.length;
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r;
    [a[i], a[p]] = [a[p], a[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let r = i + 1; r < n; r++) {
      const f = a[r][i] / a[i][i];
      if (!f) continue;
      for (let c = i; c < n; c++) a[r][c] -= f * a[i][c];
      b[r] -= f * b[i];
    }
  }
  const x = Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= a[i][c] * x[c]; x[i] = s / a[i][i]; }
  return x;
}

/* wires: [["S+","K1"], ...]; r === null — резистор орнында жоқ */
export function solve({ volts, closed, r, wires, fused = false }) {
  const n = TERMINALS.length, at = (t) => TERMINALS.indexOf(t);
  const a = Array.from({ length: n }, () => Array(n).fill(0)), b = Array(n).fill(0);
  const join = (p, q, ohm) => { const g = 1 / ohm, i = at(p), j = at(q); a[i][i] += g; a[j][j] += g; a[i][j] -= g; a[j][i] -= g; };
  for (let i = 0; i < n; i++) a[i][i] += LEAK;
  a[at("S-")][at("S-")] += 1;
  if (!fused) { join("S+", "S-", SOURCE); b[at("S+")] += volts / SOURCE; b[at("S-")] -= volts / SOURCE; }
  if (closed) join("K1", "K2", LINK);
  join("A+", "A-", METER_A); join("V+", "V-", METER_V);
  if (r) join("R1", "R2", r);
  for (const [p, q] of wires) join(p, q, LINK);
  const v = gauss(a, b), d = (p, q) => v[at(p)] - v[at(q)], tidy = (x) => (Math.abs(x) < 2e-4 ? 0 : x);
  return {
    amps: tidy(d("A+", "A-") / METER_A), volts: tidy(d("V+", "V-")),
    load: r ? tidy(d("R1", "R2") / r) : 0,
    source: fused ? 0 : tidy((volts - d("S+", "S-")) / SOURCE),
    flows: wires.map(([p, q]) => tidy(d(p, q) / LINK)),
  };
}

/* Жауап аспап дәлдігімен (жарты бөлік шамасы) сәйкес пе */
export const fitsReading = (ohm, volts, amps) => ohm > 0 && Math.abs(volts / ohm - amps) <= 0.03;

export const PLAN = [["S+", "K1"], ["K2", "A+"], ["A-", "R1"], ["R2", "S-"], ["V+", "R1"], ["V-", "R2"]];

/* Екі клемма сымдар арқылы қосылған ба (басқа клемма арқылы жалғаса да дұрыс) */
export function joined(wires, p, q) {
  const seen = new Set([p]), queue = [p];
  while (queue.length) { const t = queue.pop(); for (const [x, y] of wires) for (const [m, o] of [[x, y], [y, x]]) if (m === t && !seen.has(o)) { seen.add(o); queue.push(o); } }
  return seen.has(q);
}

/* Тізбек дұрыс: кілт қосулы кезде I = U/R, U = E, ал ажыратқанда ток жоқ */
export function works(wires) {
  const on = solve({ volts: 6, closed: true, r: 10, wires }), off = solve({ volts: 6, closed: false, r: 10, wires });
  return Math.abs(on.amps - 0.6) < 0.01 && Math.abs(on.volts - 6) < 0.05 && Math.abs(on.source - 0.6) < 0.01 && Math.abs(off.amps) < 0.01 && Math.abs(off.source) < 0.01 && Math.abs(off.volts) < 0.05;
}

export function diagnose({ wires, volts, closed, r, fused }) {
  if (fused) return "fuse";
  const s = solve({ volts, closed, r, wires });
  if (Math.abs(s.source) > FUSE) return "short";
  if (!closed || !volts) return "";
  if (s.amps < -0.004) return "amps-reversed";
  if (s.volts < -0.05) return "volts-reversed";
  if (Math.abs(s.volts) > 0.9 * volts && Math.abs(s.load) < 0.002 && Math.abs(s.source) < 0.002) return "volts-in-series";
  if (Math.abs(s.source) < 0.002) return "open";
  if (Math.abs(s.volts) < 0.05) return "volts-off";
  if (Math.abs(s.amps) < 0.002) return "amps-off";
  return "";
}
