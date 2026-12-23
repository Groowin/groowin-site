import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("толық тізбек: 12 В, r = 1, R = 5 – ток 2 А, кернеу 10 В", () => { const s = M.source(12, 1, 5); near(s.I, 2); near(s.U, 10); near(s.U + s.lost, 12); });
test("ажыратулы кілтте U = ЭҚК, қысқа тұйықталуда U = 0", () => { near(M.source(12, 1, 5, false).U, 12); const s = M.source(12, 1, 0); near(s.U, 0); near(s.I, 12); });
test("пайдалы қуат R = r болғанда ең үлкен", () => { const p = (R) => M.source(12, 2, R).useful; assert.ok(p(2) > p(1.5) && p(2) > p(2.5)); });
test("шәйнек 1 сағатта 1,8 кВт·сағ жұмсайды; екі ірі құрал 10 А автоматты ажыратады", () => { near(M.kilowattHours(1800, 3600), 1.8); const all = M.power([true, true, true, true]); assert.equal(all, 3400); assert.ok(M.trips(all, 10) && !M.trips(all, 16)); assert.ok(!M.trips(M.power([true, true, true, false]), 10)); });
test("ток екі есе артса, жылу төрт есе; мыста жылу 60 есе аз", () => { near(M.joule(8, 27, 10) / M.joule(4, 27, 10), 4); near(M.joule(5, 27, 1) / M.joule(5, 0.45, 1), 60, 1e-6); });
