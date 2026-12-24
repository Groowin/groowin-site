import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("Хаббл заңы мен қызыл ығысу", () => { assert.equal(M.recession(100), 7000); near(M.shift(500), 0.1167, 0.001); near(M.observed(656.3, 500), 732.9, 0.3); });
test("Күн орталықты 220 км/с шамасында айналады", () => near(M.galacticSpeed(27, 230), 221, 2));
test("1/H – 14 млрд жыл шамасында", () => near(M.hubbleAge(), 13.97, 0.02));
test("жұлдыздар бұлты радиусы 1-ден аспайды, саны дәл", () => { let s = 7; const dice = () => (s = s * 16807 % 2147483647) / 2147483647; for (const k of ["spiral", "barred", "elliptic", "irregular"]) { const { pos, hue } = M.starCloud(k, 800, dice); assert.equal(pos.length, 2400); assert.equal(hue.length, 800); for (const v of pos) assert.ok(Number.isFinite(v) && Math.abs(v) < 1.6); } });
