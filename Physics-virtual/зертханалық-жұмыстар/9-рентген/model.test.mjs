import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("кернеу өссе, ең қысқа толқын қысқарады: 50 кВ → 24,8 пм", () => { near(M.shortest(50), 24.8, 0.01); near(M.shortest(100), M.shortest(50) / 2); });
test("жарты қабат сәулені дәл екі есе азайтады", () => { for (const m of Object.keys(M.HALF)) near(M.passed(m, M.HALF[m].medium), 0.5); near(M.passed("iron", 0), 1); });
test("қорғасын ең көп, су ең аз жұтады; қатты сәуле тереңірек өтеді", () => { const at = (m) => M.passed(m, 2); assert.ok(at("water") > at("aluminium") && at("aluminium") > at("iron") && at("iron") > at("lead")); assert.ok(M.passed("iron", 2, "hard") > M.passed("iron", 2, "soft")); });
test("Вульф–Брэгг: ас тұзы мен мыс сызығы 15,8° пен 33,1°", () => { const a = M.braggs(282, 154); assert.equal(a.length, 2); near(a[0], 15.8, 0.1); near(a[1], 33.1, 0.1); near(M.bragg(a[0], 282, 154), 1, 1e-6); assert.ok(M.bragg(24, 282, 154) < 0.001); assert.equal(M.order(33, 282, 154), 2); assert.equal(M.order(24, 282, 154), 0); });
