/* Екі ось бір суретте: ақ — платформа, сары — вагон. Таңдалған бақылаушының осі орнында тұрады, екіншісі сырғиды. */
const label = (x, y, s, size, fill, anchor = "middle") => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="800">${s}</text>`;
export function createAxes(box) {
  let key = "", w = 0, h = 0; const measure = () => { w = box.clientWidth; h = box.clientHeight; key = ""; }; new ResizeObserver(measure).observe(box); measure();
  return (now, view) => {
    const id = [now.x, now.train, view, now.t].map((v) => (typeof v === "number" ? v.toFixed(3) : v)).join(); if (id === key || !w) return; key = id; const [a, b] = view === "platform" ? [-0.7, 16.7] : [-3.6, 11.6], shift = view === "platform" ? 0 : now.train, X = (x) => (x - shift - a) / (b - a) * w, row = h / 2, small = w < 400, size = small ? 13 : 17; let s = "";
    const axis = (n, zero, top, ink, back) => { s += `<rect x="${X(zero)}" y="${top + 4}" width="${X(zero + n) - X(zero)}" height="${row - 8}" rx="4" fill="${back}"/>`; for (let i = 0; i <= n; i++) { s += `<line x1="${X(zero + i)}" x2="${X(zero + i)}" y1="${top + 4}" y2="${top + (i % 2 ? 11 : 16)}" stroke="${ink}" stroke-width="2.5"/>`; if (i % (small && n > 8 ? 4 : 2) === 0) s += label(Math.min(X(zero + n) - 8, Math.max(X(zero) + 8, X(zero + i))), top + row - (small ? 9 : 11), i, size, ink); } };
    axis(16, 0, 0, "#17224d", "#ffffff"); axis(8, now.train, row, "#17224d", "#ffc83d");
    const r = small ? 6 : 8, y1 = row * 0.46, y2 = row * 1.46; s += `<line x1="${X(now.x)}" x2="${X(now.x)}" y1="${y1}" y2="${y2}" stroke="#0f7a4e" stroke-width="3" stroke-dasharray="5 4"/>`;
    for (const [x0, x, y] of [[now.x0, now.x, y1], [now.train + now.rel0, now.x, y2]]) { if (Math.abs(x - x0) > 0.05) s += `<line x1="${X(x0)}" x2="${X(x)}" y1="${y}" y2="${y}" stroke="#0f7a4e" stroke-width="5"/><circle cx="${X(x0)}" cy="${y}" r="${r - 1}" fill="#fff" stroke="#0f7a4e" stroke-width="3"/>`; s += `<circle cx="${X(x)}" cy="${y}" r="${r}" fill="#0f7a4e"/>`; } box.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${s}</svg>`;
  };
}
