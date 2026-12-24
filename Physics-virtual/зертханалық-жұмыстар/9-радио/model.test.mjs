import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
test("толқын ұзындығы λ = c/ν", () => { assert.equal(M.lengthOf(100), 3); assert.equal(M.lengthOf(150), 2); assert.ok(Math.abs(M.seenRate(200) / M.seenRate(100) - 2) < 1e-9); });
test("тыныш тұрған заряд толқын шығармайды, үдегені шығарады", () => { let q = { y: 0, v: 0, a: 0 }; q = M.follow(q, 0.4, M.STEP); assert.ok(q.a > 10); for (let i = 0; i < 200; i++) q = M.follow(q, 0.4, M.STEP); assert.ok(Math.abs(q.a) < 1e-3 && Math.abs(q.y - 0.4) < 1e-3); });
test("металл толқынды өткізбейді, ағаш өткізеді", () => { assert.equal(M.received("metal", 0, 0), 0); assert.ok(M.received("wood", 0, 0) > 0.85); assert.equal(M.received("none", 0, 0), 1); assert.ok(M.received("none", 0, 90) < 1e-9); });
test("тік сымды тор өткізбейді, көлденең сымды тор өткізеді", () => { assert.ok(M.received("grid", 0, 0) < 1e-9); assert.ok(Math.abs(M.received("grid", 90, 0) - 1) < 1e-9); assert.ok(Math.abs(M.received("grid", 45, 0) - 0.25) < 1e-9); });
test("қабылдағыш өз станциясын ғана ұстайды", () => { const [a, b] = M.STATIONS; assert.equal(M.caught(a.khz, a), 1); assert.ok(M.caught(a.khz, b) < 0.01); assert.equal(M.nearest(960).name, "Вальс"); });
test("радар: 150 км-ден сигнал 1 мс-та оралады", () => { assert.ok(Math.abs(M.echoMs(150) - 1) < 1e-9); });
