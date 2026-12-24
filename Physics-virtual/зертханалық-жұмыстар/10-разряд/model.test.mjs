import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("жалынсыз ауа ток өткізбейді, жалынмен ток қанығады", () => { assert.equal(M.flameCurrent(5, false), 0); assert.ok(M.flameCurrent(5, true) > M.flameCurrent(1, true)); assert.ok(M.flameCurrent(50, true) - M.flameCurrent(25, true) < 0.01); });
test("1 см ауаны 30 кВ теседі", () => { assert.ok(M.sparks(30, 1)); assert.ok(!M.sparks(29, 1)); assert.ok(!M.sparks(30, 2)); });
test("ауа сорылғанда ғана түтік жанады", () => { near(M.shine(M.AIR), 0); let p = M.AIR, n = 0; while (M.shine(p) < 1 && n < 20) { p = M.stroke(p); n++; } assert.ok(n >= 5 && n <= 7); assert.ok(p >= M.FLOOR); });
test("шоқ үшін қызған катод та, оң анод та керек", () => { assert.ok(M.beam(1, true)); assert.ok(!M.beam(0, true)); assert.ok(!M.beam(1, false)); });
test("магнит жақындаса, шоқ көбірек бұрылады; полюс ауысса, кері бұрылады", () => { assert.ok(M.bend(0.2, 1) > M.bend(1, 1)); near(M.bend(0.5, 1), -M.bend(0.5, -1)); });
