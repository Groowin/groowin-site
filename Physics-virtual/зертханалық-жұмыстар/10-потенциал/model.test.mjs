import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("ағын тек ішкі зарядтан: 2 нКл – 226 В·м, өлшемі өзгерсе де сол, сыртта болса нөл", () => { const c = [{ x: 0.05, y: 0, q: 2 }]; near(M.flux(c, 0.1), 226, 0.1); assert.equal(M.flux(c, 0.1), M.flux(c, 0.3)); assert.equal(M.flux(c, 0.04), 0); });
test("ішінде +2 және −2 болса, ағын нөл", () => assert.equal(M.flux([{ x: 0.02, y: 0, q: 2 }, { x: -0.02, y: 0, q: -2 }], 0.1), 0));
test("потенциал оң зарядта төбе, теріс зарядта шұңқыр, диполь ортасында нөл", () => { const c = [{ x: -0.1, y: 0, q: 2 }, { x: 0.1, y: 0, q: -2 }]; assert.ok(M.potential(c, -0.1, 0) > 200); assert.ok(M.potential(c, 0.1, 0) < -200); near(M.potential(c, 0, 0.1), 0, 1e-9); });
test("жұмыс жолға байланысты емес, тұйық жолда нөл", () => { const a = 300, b = 100, c = -50; near(M.work(1, a, c) + M.work(1, c, b), M.work(1, a, b), 1e-9); near(M.work(1, a, b) + M.work(1, b, a), 0, 1e-9); });
test("тамшы 1 см саңылауда 490 В кернеуде қалқиды", () => { near(M.balance(0.01), 490, 0.1); near(M.dropAccel(M.balance(0.01), 0.01), 0, 1e-9); near(M.evenField(500, 0.01), 50000, 1e-9); });
