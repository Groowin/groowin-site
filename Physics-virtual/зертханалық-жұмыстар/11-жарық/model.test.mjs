import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("жарық жылдамдығына ештеңе қосылмайды", () => { near(M.addSpeeds(1, 0.9), 1); near(M.addSpeeds(0.3, 0.5), 0.8 / 1.15); assert.ok(M.addSpeeds(0.9, 0.9) < 1); });
test("0,6c: γ = 1,25; 100 м кеме 80 м болып көрінеді", () => { near(M.gamma(0.6), 1.25); near(M.shorten(100, 0.6), 80); });
test("энергия қанша болса да, жылдамдық c-ден аспайды", () => { near(M.trueSpeed(1), Math.sqrt(0.75)); assert.ok(M.trueSpeed(1000) < 1 && M.newtonSpeed(1) > 1); near(M.trueSpeed(0.0001), M.newtonSpeed(0.0001), 1e-5); });
test("қозғалған сағат баяу: 0,6c-де 1,25 с-та бір рет соғады", () => { near(M.bounce(1.25, 0.6), 1); near(M.bounce(1, 0), 1); });
