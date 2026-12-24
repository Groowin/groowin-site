/* Ұлғайтқыш әйнек: қатты затта бөлшек өз орнында тербеледі, сұйықта орнынан көшіп жүреді. Қашықтық бірлігі — көрші бөлшектердің арасы */
const RINGS = 5, EDGE = 5.75;
export function createParticles(canvas) {
  const g = canvas.getContext("2d"), sites = []; for (let q = -RINGS; q <= RINGS; q++) for (let r = -RINGS; r <= RINGS; r++) if (Math.abs(q + r) <= RINGS) { const x = q + r / 2, y = r * 0.866; sites.push({ x, y, d: Math.hypot(x, y) + (Math.sin(q * 3 + r * 5) * 0.5) }); } sites.sort((a, b) => a.d - b.d);
  const list = sites.map((s, i) => ({ x: s.x, y: s.y, vx: 0, vy: 0, home: i })); let w = 0, k = 1; const fit = () => { k = Math.min(2, devicePixelRatio); w = canvas.getBoundingClientRect().width; canvas.width = canvas.height = Math.round(w * k); }; new ResizeObserver(fit).observe(canvas); fit(); const noise = () => (Math.random() + Math.random() + Math.random() - 1.5) * 1.6;
  /* Кристалл шетінен бұзылып, ортасынан өседі */
  function settle(part) { const need = Math.round((1 - part) * sites.length); let bound = list.filter((p) => p.home >= 0); while (bound.length > need) { const p = bound.reduce((a, b) => (b.home > a.home ? b : a)); p.home = -1; bound = bound.filter((q) => q !== p); } while (bound.length < need) { const busy = new Set(bound.map((p) => p.home)), i = sites.findIndex((_, n) => !busy.has(n)), s = sites[i], p = list.filter((q) => q.home < 0).reduce((a, b) => (Math.hypot(b.x - s.x, b.y - s.y) < Math.hypot(a.x - s.x, a.y - s.y) ? b : a)); p.home = i; bound.push(p); } }
  function step(dt, heat) {
    for (const p of list) { let ax = 0, ay = 0; if (p.home >= 0) { const s = sites[p.home]; ax = (s.x - p.x) * 90; ay = (s.y - p.y) * 90; } const kick = p.home >= 0 ? 9.5 * Math.sqrt(heat) : 11 * Math.sqrt(heat), drag = p.home >= 0 ? 5 : 3.2; p.ax = ax - p.vx * drag; p.ay = ay - p.vy * drag; p.vx += noise() * kick * Math.sqrt(dt) * 0.32; p.vy += noise() * kick * Math.sqrt(dt) * 0.32; }
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j], x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y); if (d >= 0.96 || d < 1e-4) continue; const f = (0.96 - d) * 130 / d; a.ax -= x * f; a.ay -= y * f; b.ax += x * f; b.ay += y * f; }
    for (const p of list) { const d = Math.hypot(p.x, p.y); if (d > EDGE - 0.4) { const f = (d - EDGE + 0.4) * 120 / d; p.ax -= p.x * f; p.ay -= p.y * f; } p.vx += p.ax * dt; p.vy += p.ay * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
  }
  /* v: { part, heat: T/T балқу (кельвинмен), color, dt }; heat 1-ге тең болса — балқу температурасы */
  return ({ part, heat, solid, liquid, dt }) => {
    settle(part); const n = Math.min(4, Math.ceil(dt / 0.012)); for (let i = 0; i < n; i++) step(dt / n, heat); if (!w) return; const u = canvas.width / 2 / EDGE; g.setTransform(u, 0, 0, u, canvas.width / 2, canvas.height / 2); g.clearRect(-EDGE, -EDGE, EDGE * 2, EDGE * 2); for (const p of list) { const c = p.home >= 0 ? solid : liquid, q = g.createRadialGradient(p.x - 0.14, p.y - 0.16, 0.04, p.x, p.y, 0.46); q.addColorStop(0, c[0]); q.addColorStop(1, c[1]); g.fillStyle = q; g.beginPath(); g.arc(p.x, p.y, 0.43, 0, 7); g.fill(); }
  };
}
