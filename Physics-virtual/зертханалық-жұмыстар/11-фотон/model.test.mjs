import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("қызыл шекара: цезий 590 нм, мырыш 288 нм", () => { near(M.border("cesium"), 590.4, 0.1); near(M.border("zinc"), 288.3, 0.1); near(M.kinetic(M.border("zinc"), "zinc"), 0); });
test("электрон энергиясы жиілікке тәуелді, жарық күшіне тәуелді емес", () => { assert.ok(M.kinetic(250, "zinc") > M.kinetic(280, "zinc")); near(M.STOP(400, "cesium"), 1.0, 0.01); near(M.speed(1), 593, 1); });
test("тежейтін кернеуде ток нөл, жарық күшейсе ток артады", () => { const U = -M.STOP(400, "cesium"); near(M.current(400, "cesium", 1, U), 0); near(M.current(400, "cesium", 1, 5), 2 * M.current(400, "cesium", 0.5, 5)); assert.equal(M.current(650, "cesium", 1, 5), 0); });
test("электроскоп: теріс зарядты тек ультракүлгін түсіреді", () => { assert.ok(M.leak(-0.8, 250, true, 1) > -0.8); assert.equal(M.leak(-0.8, 500, true, 1), -0.8); assert.equal(M.leak(0.8, 250, true, 1), 0.8); });
test("Комптон: 90°-та 2,43 пм, энергия мен импульс сақталады", () => { near(M.shift(90), 2.426, 1e-6); const r = M.scatter(10, 70), pe = Math.sqrt(r.kick * (r.kick + 2 * 511)), a = 70 * Math.PI / 180, b = r.angle * Math.PI / 180; near(pe * Math.cos(b), r.e0 - r.e1 * Math.cos(a), 0.2); near(-pe * Math.sin(b), r.e1 * Math.sin(a), 0.2); });
