import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("параллакс: Альфа Кентавр 0,75″, 4,4 жарық жылы", () => { near(M.parallax(1.34), 0.746, 0.001); near(M.lightYears(1.34), 4.37, 0.01); });
test("Вин заңы: Күннің максимумы 502 нм, кері есеп дәл", () => { near(M.peak(5772), 502, 0.2); near(M.heatOf(M.peak(9900)), 9900, 1e-6); near(M.relative(M.peak(5000), 5000), 1, 1e-9); assert.ok(M.relative(480, 5772) < 1 && M.relative(530, 5772) < 1); });
test("жарқырау: Күн 1, Сириус 25 шамасында, Бетельгейзе 50 мыңнан көп", () => { near(M.shine(1, 5772), 1, 1e-9); near(M.shine(1.71, 9900), 25.3, 0.5); assert.ok(M.shine(760, 3500) > 5e4); assert.ok(M.shine(0.0084, 25000) < 0.03); });
test("спектрлік кластар", () => { assert.equal(M.classOf(5772), "G"); assert.equal(M.classOf(9900), "A"); assert.equal(M.classOf(3500), "M"); assert.equal(M.classOf(12100), "B"); });
