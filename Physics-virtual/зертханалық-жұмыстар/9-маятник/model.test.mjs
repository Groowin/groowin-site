import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("ұзындығы 99,3 см маятник 2 секундта бір тербеледі; ұзындық 4 есе артса, период 2 есе", () => { near(M.threadT(0.993, 9.8), 2, 0.001); near(M.threadT(1.2, 9.8), 2 * M.threadT(0.3, 9.8)); assert.ok(M.threadT(1, 1.6) > 2 * M.threadT(1, 9.8)); });
test("қозғалыстан өлшенген период формуламен сәйкес", () => { let s = { a: 0.1, w: 0 }, t = 0, n = 0; while (n < 10 && t < 60) { const was = s.a; s = M.swing(s, 1, 9.8, 0, 0.002); t += 0.002; if (was < 0 && s.a >= 0) n++; } near(t, 9.75 * M.threadT(1, 9.8), 0.03); });
test("серіппе: масса артса, период артады, қатаңдық артса, кемиді", () => { near(M.springT(0.8, 20), 2 * M.springT(0.2, 20)); near(M.springT(0.4, 80), M.springT(0.4, 20) / 2); const T = M.springT(0.4, 20); let s = { x: 0.1, v: 0 }; for (let i = 0; i < 1000; i++) s = M.bounce(s, 0.4, 20, T / 1000); near(s.x, 0.1, 0.002); });
test("үйкеліссіз толық энергия сақталады, суда азаяды", () => { const sum = (s) => { const e = M.energyOf(s); return e.p + e.k; }; let s = { a: 0.8, w: 0 }, q = s; const was = sum(s); for (let i = 0; i < 1000; i++) { s = M.swing(s, 1, 9.8, 0, 0.01); q = M.swing(q, 1, 9.8, M.MEDIA.water.drag, 0.01); } near(sum(s), was, was * 0.01); assert.ok(sum(q) < was * 0.01); });
test("көлеңке амплитудадан аспайды", () => { near(M.shadow(2, 0), 2); near(M.shadow(2, Math.PI), -2); near(M.shadow(2, Math.PI / 2), 0); });
