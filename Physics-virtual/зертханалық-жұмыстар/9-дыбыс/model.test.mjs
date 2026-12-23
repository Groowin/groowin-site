import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
test("домбыра: ішекті екі есе қысқартса, дыбыс екі есе жиі", () => { const a = M.pitch(M.OPEN, M.STRINGS.thin.mu); assert.ok(Math.abs(a - 196) < 2); assert.ok(Math.abs(M.pitch(M.OPEN / 2, M.STRINGS.thin.mu) / a - 2) < 1e-9); assert.ok(M.pitch(M.OPEN, M.STRINGS.thick.mu) < a); });
test("ауа азайса, дыбыс бәсеңдейді", () => { let p = 1; for (let i = 0; i < 16; i++) p *= M.STROKE; assert.ok(p <= 0.0101); assert.ok(M.heard(M.LEAST) <= 0.1 && M.heard(1) === 1); });
test("жаңғырық: 170 м қашықтықтан 1 секундта оралады", () => { assert.equal(M.echoTime(170), 1); assert.ok(M.echoTime(17) <= M.APART); });
test("құбыр λ/4 пен 3λ/4 ұзындықта дауыстап тұрады", () => { const q = M.quarter(440); assert.ok(Math.abs(q - 0.193) < 0.001); assert.ok(M.loudness(q, 440) > 0.99 && M.loudness(3 * q, 440) > 0.99); assert.ok(M.loudness(2 * q, 440) < 0.06); assert.equal(M.order(q, 440), 1); assert.equal(M.order(3 * q, 440), 3); assert.equal(M.order(2 * q, 440), 0); });
