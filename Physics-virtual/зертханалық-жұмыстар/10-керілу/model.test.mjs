import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("1 г қыстырғыш суда қалқиды, сабынды суда батады; 2 г суда да батады", () => { assert.ok(M.floats("water", 1)); assert.ok(!M.floats("soap", 1)); assert.ok(!M.floats("water", 2)); near(M.hold("water") * 1000, 14.6, 1e-6); });
test("сабын қабығының күші 2σℓ: 6 см сымға 3 мН", () => near(M.film(0.06) * 1000, 3, 1e-9));
test("1 мм түтіктен 47 мг су тамшысы үзіледі, спирт тамшысы жеңілірек", () => { near(M.dropMass("water", 0.001) * 1e6, 46.8, 0.1); assert.ok(M.dropMass("spirit", 0.001) < M.dropMass("water", 0.001) / 3); near(M.dropR("water", 46.8e-6) * 1000, 2.24, 0.02); });
test("капилляр: 0,5 мм түтікте су 30 мм көтеріледі, екі есе жуан түтікте екі есе аз, сынап төмен түседі", () => { near(M.rise("water", 5e-4) * 1000, 29.8, 0.1); near(M.rise("water", 5e-4) / M.rise("water", 1e-3), 2, 1e-9); assert.ok(M.rise("mercury", 5e-4) < 0); });
test("кіші көпіршіктің қысымы жоғары, сондықтан ол кішірейіп, үлкені өседі", () => { assert.ok(M.extra(0.01) > M.extra(0.025)); near(M.extra(0.01), 10, 1e-9); let p = [0.015, 0.025]; const all = M.ball(p[0]) + M.ball(p[1]); for (let i = 0; i < 400; i++) p = M.trade(...p, 1, 0.05); assert.ok(p[0] < 0.007 && p[1] > 0.026, `${p}`); near(M.ball(p[0]) + M.ball(p[1]), all, 1e-9); assert.deepEqual(M.trade(0.015, 0.025, 0, 1), [0.015, 0.025]); });
