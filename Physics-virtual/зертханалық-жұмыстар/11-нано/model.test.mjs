import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("масштаб: сырғытпаның орны мен өлшем бір-біріне сай", () => { near(M.sizeAt(0), 1e-4); near(M.whereIs(M.sizeAt(0.6)), 0.6); });
test("текшені 8-ге бөлсе, беті 8 есе көбейеді; 1 см³ нанотекшелердің беті 6000 м²", () => { near(M.totalArea(8) / M.totalArea(1), 8); near(6 * 1e-18 * (1e-2 / 1e-9) ** 3, 6000, 1e-6); });
test("0,1 нм жақындаса, туннельдік ток шамамен 9 есе артады", () => { near(M.tunnel(0.4) / M.tunnel(0.5), 8.8, 0.2); });
test("(12, 0) түтікшенің диаметрі 0,94 нм", () => near(M.tubeWidth(12), 0.94, 0.005));
test("үлкен кванттық нүкте ұзынырақ толқын береді", () => { near(M.dotWave(2.34), 500, 3); assert.ok(M.dotWave(2) < M.dotWave(3) && M.dotWave(3) < M.dotWave(6)); });
