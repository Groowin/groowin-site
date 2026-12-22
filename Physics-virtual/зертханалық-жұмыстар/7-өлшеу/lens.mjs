import { RULER, PLATE, SCREW, RULERS } from "./model.mjs";
/* Лупа: өлшеп тұрған заттың үлкейтілген, қисаймаған көрінісі. Жауап осыдан оқылады. */
const MIN = -4, MAX = RULER + 5, C = { ink: "#241c4a", mark: "#ffb400" };
export function createLens(canvas, get) {
  const g = canvas.getContext("2d"); let w = 0, h = 0, k = 8, off = MIN, goal = MIN, last = "";
  const clamp = (v) => Math.max(MIN, Math.min(Math.max(MIN, MAX - w / k), v)), x = (mm) => (mm - off) * k;
  function bead(mm, d, y) { const r = d / 2 * k, cx = x(mm) + r, cy = y - r, f = g.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.08, cx, cy, r); f.addColorStop(0, "#ffb39c"); f.addColorStop(0.3, "#ea4a26"); f.addColorStop(1, "#a32310"); g.fillStyle = f; g.beginPath(); g.arc(cx, cy, r - 0.4, 0, 7); g.fill(); }
  function screw(y) {
    const p = SCREW.length / SCREW.turns, top = y - 5.4 * k, mid = (y + top) / 2; g.fillStyle = "#93a1ad"; g.fillRect(x(SCREW.length), mid - 2.1 * k, 8 * k, 4.2 * k); g.fillStyle = "#c98f2d"; g.fillRect(x(SCREW.length + 8), top - 0.4 * k, 4 * k, 6.2 * k); g.fillStyle = "#8796a3"; g.fillRect(x(0), top + 0.8 * k, SCREW.length * k, 3.8 * k);
    for (let i = 0; i < SCREW.turns; i++) { const a = x(i * p), f = g.createLinearGradient(a, 0, a + p * k, 0); f.addColorStop(0, "#73828f"); f.addColorStop(0.45, "#f3f7fa"); f.addColorStop(1, "#73828f"); g.fillStyle = f; g.beginPath(); g.moveTo(a, top + 0.8 * k); g.lineTo(a + p * k / 2, top); g.lineTo(a + p * k, top + 0.8 * k); g.lineTo(a + p * k, y - 0.8 * k); g.lineTo(a + p * k / 2, y); g.lineTo(a, y - 0.8 * k); g.fill(); g.fillStyle = C.mark; g.beginPath(); g.arc(a + p * k / 2, top - 9, 4, 0, 7); g.fill(); }
  }
  function draw() {
    const s = get(), y = h - 56, division = RULERS[s.ruler].division; g.clearRect(0, 0, w, h);
    const zone = g.createLinearGradient(0, 0, 0, y); zone.addColorStop(0, "#1f6a5a"); zone.addColorStop(1, "#174d42"); g.fillStyle = zone; g.fillRect(0, 0, w, y);
    if (s.item === "plate") { const f = g.createLinearGradient(0, y - 46, 0, y); f.addColorStop(0, "#fff"); f.addColorStop(0.5, "#c5d0d9"); f.addColorStop(1, "#97a6b2"); g.fillStyle = f; g.fillRect(x(0), y - 46, PLATE * k, 46); }
    if (s.item === "screw") screw(y);
    if (s.item === "row") { g.fillStyle = "#e0ab45"; g.fillRect(x(0) - 7, 0, 7, y); s.xs.forEach((v, i) => i < s.landed && bead(v, s.size, y)); g.fillStyle = "#e0ab45"; g.fillRect(x(s.push), y - 50, 9, 50); g.fillStyle = "#19b0b5"; g.beginPath(); g.arc(x(s.push) + 5, y - 50, 11, 0, 7); g.fill(); }
    g.fillStyle = s.ruler === "fine" ? "#f0f4f7" : "#f3d19b"; g.fillRect(x(-3), y, (RULER + 6) * k, 56); g.fillStyle = C.ink; g.font = "600 19px Rubik, sans-serif"; g.textAlign = "center";
    for (let mm = 0; mm <= RULER; mm += division) { const a = x(mm); if (a < -20 || a > w + 20) continue; const big = mm % 10 === 0; g.fillRect(a - (big ? 1 : 0.6), y, big ? 2 : 1.2, big ? 26 : mm % 5 === 0 ? 20 : 12); if (big) g.fillText(`${mm / 10}`, a, y + 47); }
    if (s.end > 0) { g.fillStyle = C.mark; g.fillRect(x(s.end) - 1, 4, 2, y + 26); }
  }
  const drag = { on: false, x: 0, push: false };
  const api = {
    resize() { const r = canvas.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); if (!r.width) return; w = r.width; h = r.height; k = get().item === "screw" ? (h - 72) / 5.4 : Math.max(8, w / (MAX - MIN)); canvas.width = Math.round(w * q); canvas.height = Math.round(h * q); g.setTransform(q, 0, 0, q, 0, 0); off = goal = clamp(goal); last = ""; },
    show(mm) { goal = clamp(mm - w / k * 0.62); }, get scrolls() { return w / k < MAX - MIN - 1; },
    tick(dt) { if (!drag.on || drag.push) off += (goal - off) * Math.min(1, dt * 7); const s = get(), key = [off.toFixed(2), s.ruler, s.item, s.landed, s.push?.toFixed(2), s.size, s.end?.toFixed(2), s.xs.map((v) => v.toFixed(1))].join(); if (key !== last) { last = key; draw(); } },
    attach({ canPush, onPush }) {
      canvas.addEventListener("pointerdown", (e) => { const s = get(), px = e.clientX - canvas.getBoundingClientRect().left; Object.assign(drag, { on: true, x: e.clientX, push: s.item === "row" && canPush() && Math.abs(px - x(s.push) - 5) < 34 }); canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener("pointermove", (e) => { if (!drag.on) return; const d = (e.clientX - drag.x) / k; drag.x = e.clientX; if (drag.push) onPush(d); else { off = clamp(off - d); goal = off; } });
      for (const n of ["pointerup", "pointercancel"]) canvas.addEventListener(n, () => { drag.on = drag.push = false; });
      canvas.addEventListener("keydown", (e) => { const d = { ArrowLeft: -5, ArrowRight: 5 }[e.key]; if (d) { goal = clamp(goal + d); e.preventDefault(); } });
    },
  };
  return api;
}
