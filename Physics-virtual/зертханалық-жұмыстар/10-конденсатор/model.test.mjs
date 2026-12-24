import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("өткізгіш ішінде өріс жоқ, шыныда 7 есе әлсіз", () => { assert.equal(M.innerField(7000, M.SAMPLES.copper.eps), 0); assert.equal(M.innerField(7000, 7), 1000); });
test("400 см², 2 мм – 177 пФ; ара екі есе жақын болса, сыйымдылық екі есе", () => { near(M.capacity(400, 2), 177, 0.1); near(M.capacity(400, 1) / M.capacity(400, 2), 2, 1e-9); near(M.capacity(400, 2, 7, 1), 1239, 0.1); near(M.capacity(400, 2, 7, 0), 177, 0.1); });
test("1000 мкФ, 300 В – 45 Дж; кернеу екі есе артса, энергия төрт есе", () => { near(M.energy(1000, 300), 45, 1e-9); near(M.energy(500, 200) / M.energy(500, 100), 4, 1e-9); near(M.relax(0, 100, 1, 1), 63.2, 0.05); });
test("параллель: қосылады, тізбектеп: кемиді, кернеулер қосындысы көзге тең", () => { const p = M.joinCaps("side", 6, 3, 12), s = M.joinCaps("row", 6, 3, 12); assert.equal(p.C, 9); near(s.C, 2, 1e-9); near(s.U1 + s.U2, 12, 1e-9); near(s.q1, s.q2, 1e-9); near(s.U1, 4, 1e-9); });
test("радио орташа толқында, үш станция табылады, арасы шуыл", () => { near(M.station(M.tuned(Math.PI)), 514, 1); assert.ok(M.station(M.tuned(0)) > 1500); for (const w of M.WAVES) { const t = M.turnFor(w.f); assert.ok(t > 0 && t < Math.PI); near(M.station(M.tuned(t)), w.f, 0.01); assert.equal(M.WAVES[M.heard(w.f).i], w); } assert.equal(M.heard(720), null); });
