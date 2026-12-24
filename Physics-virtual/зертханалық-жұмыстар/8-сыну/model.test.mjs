import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 0.05) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("ауадан суға: 45° сәуле 32,1°-қа сынады", () => { near(M.bend(45, 1, 1.33), 32.1, 0.1); near(M.bend(0, 1, 1.5), 0); });
test("шекті бұрыш: су 48,8°, шыны 41,8°, алмас 24,4°", () => { near(M.limit(1.33), 48.8, 0.1); near(M.limit(1.5), 41.8, 0.1); near(M.limit(2.42), 24.4, 0.1); });
test("шекті бұрыштан асса, жарық түгел шағылады", () => { assert.equal(M.bend(50, 1.5, 1), null); assert.equal(M.mirrored(50, 1.5, 1), 1); near(M.mirrored(0, 1, 1.5), 0.04, 0.001); });
test("судағы зат шын орнынан жоғары көрінеді, сынуы жоқта – өз орнында", () => { const q = M.seenAt([0, 0], [0.05, 3], 1, 1.33); near(1 - q[1], 1 / 1.33, 0.01); near(M.seenAt([0, 0], [2, 3], 1, 1)[1], 0, 1e-6); const x = M.surfaceHit([0, 0], [2, 3], 1, 1.33); near(1.33 * x / Math.hypot(x, 1), (2 - x) / Math.hypot(2 - x, 2), 1e-6); });
test("талшық: түзуінде жарық өтеді, қатты иілгенде сыртқа шығады", () => { const a = M.guide(12, 0); assert.ok(a.through && a.bounces > 0); near(a.least, 78, 0.1); assert.ok(M.guide(12, 0.5).through); const b = M.guide(12, 1.1); assert.equal(b.through, false); assert.ok(b.least < M.limit(1.5)); });
