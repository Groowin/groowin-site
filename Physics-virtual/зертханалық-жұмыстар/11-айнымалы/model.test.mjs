import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("311 В амплитуданың әсерлік мәні 220 В, жылуы тұрақты 220 В-пен бірдей", () => { near(M.effective(M.U_MAX), 220, 0.1); let q = 0; for (let i = 0; i < 1000; i++) q += M.heat(M.U_MAX * Math.sin(i / 1000 * M.TAU)) / 1000; near(q, 1, 0.001); });
test("жиілік өссе, катушка кедергісі артады, конденсатордікі кемиді; тұрақты токта конденсатор өткізбейді", () => { assert.ok(M.coilX(100) > M.coilX(50) && M.capX(100) < M.capX(50)); near(M.coilX(0), 0); assert.equal(M.current(0, M.capX(0)), 0); near(M.current(M.coilX(0), 0), 1); });
test("резонанста XL = XC, ток ең үлкен", () => { const f = M.resonant(); near(f, 50.33, 0.01); near(M.coilX(f), M.capX(f)); near(M.current(M.coilX(f), M.capX(f)), 1); for (const k of [0.7, 0.9, 1.1, 1.5]) assert.ok(M.current(M.coilX(f * k), M.capX(f * k)) < 0.98); });
test("орташа қуат: резисторда бар, катушка мен конденсаторда нөл", () => { for (const k of ["r", "l", "c"]) { let s = 0; for (let i = 0; i < 720; i++) s += M.moment(k, i / 720 * M.TAU).p / 720; near(s, k === "r" ? 0.5 : 0, 1e-9); near(M.active(k), k === "r" ? 12 : 0, 1e-9); } });
test("саңылау кішірейсе, сыйымдылық өседі", () => { near(M.capOf(M.gapOf(100)), 100); assert.ok(M.capOf(0.1) > M.capOf(0.3)); });
