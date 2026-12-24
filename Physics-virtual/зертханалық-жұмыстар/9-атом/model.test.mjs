import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("5 МэВ α-бөлшек алтын ядросына 45,5 фм-ге дейін жақындайды", () => { near(M.headOn(79, 5), 45.5, 0.05); near(M.closest(0, 79, 5), M.headOn(79, 5)); assert.equal(M.bend(0, 79, 5), 180); });
test("есептелген жол Резерфорд бұрышымен сәйкес", () => { for (const b of [15, 30, 60]) { const p = M.flight(b, 79, 6, 4000, 1500), [a, z] = p.slice(-2), ang = Math.atan2(z[1] - a[1], z[0] - a[0]) / M.toRad; near(ang, M.bend(b, 79, 6), 1.2); } const near2 = Math.min(...M.flight(30, 79, 6).map((q) => Math.hypot(...q))); near(near2, M.closest(30, 79, 6), 0.8); });
test("бұрыш үлкейген сайын жарқыл сирейді; алюминий аз шашыратады", () => { assert.ok(M.flashes(30, 79) > 100 * M.flashes(150, 79)); near(M.flashes(150, 79), 33, 1); assert.ok(M.flashes(60, 13) < M.flashes(60, 79) / 30); });
test("атом ядродан он мыңдаған есе үлкен", () => { assert.ok(M.RATIO > 1e4 && M.RATIO < 1e5); });
test("көміртек-12 орнықты, көміртек-14 орнықсыз; қабықшалар 2 + 8", () => { assert.ok(M.steady(6, 6)); assert.ok(!M.steady(6, 8)); assert.deepEqual(M.shells(6), [2, 4]); assert.deepEqual(M.shells(1), [1, 0]); });
