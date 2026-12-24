import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const L = 1, C = 20e-6, full = { q: C * M.U0, i: 0 };
test("Томсон формуласы: период 2π√(LC)", () => { let s = full, t = 0, last = 0, n = 0; while (n < 11 && t < 1) { const was = s.i; s = M.contour(s, L, C, 0, 1e-4); t += 1e-4; if (was < 0 && s.i >= 0) { n++; if (n === 1) last = t; } } assert.ok(Math.abs((t - last) / 10 - M.period(L, C)) < 3e-4); });
test("кедергісіз энергия сақталады, кедергіде жылуға айналады", () => { let a = full, b = full, heat = 0; const w0 = M.energies(full, L, C).e; for (let k = 0; k < 3000; k++) { a = M.contour(a, L, C, 0, 1e-4); b = M.contour(b, L, C, 40, 1e-4); heat += b.heat; } const wa = M.energies(a, L, C), wb = M.energies(b, L, C); assert.ok(Math.abs((wa.e + wa.m) / w0 - 1) < 0.01); assert.ok(Math.abs((wb.e + wb.m + heat) / w0 - 1) < 0.02); assert.ok(heat > 0.9 * w0); });
test("генератор тербелісті өшірмейді", () => { let s = full, top = 0; for (let k = 0; k < 8000; k++) { s = M.contour(s, L, C, 40, 1e-4, true); if (k > 6000) top = Math.max(top, s.q); } assert.ok(top > 0.75 * full.q && top < 1.05 * full.q, String(top / full.q)); });
test("терменвокс: қол жақындаса, дыбыс жоғарылайды", () => { assert.ok(Math.abs(M.soundF(M.FAR)) < 1e-6); assert.ok(M.soundF(0.1) > 900 && M.soundF(0.1) < 1300, String(M.soundF(0.1))); assert.ok(M.soundF(0.3) > M.soundF(0.5)); assert.ok(Math.abs(M.soundF(M.placeFor(440)) - 440) < 1); });
