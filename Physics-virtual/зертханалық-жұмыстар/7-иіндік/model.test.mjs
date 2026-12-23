import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("иіндік тепе-теңдікте: моменттері тең", () => { assert.equal(M.heavier(M.moment(40, 0.3), M.moment(20, 0.6)), 0); assert.equal(M.heavier(M.moment(50, 0.3), M.moment(20, 0.6)), -1); });
test("сүймен: ұзын иіннен аз күш жетеді", () => { near(M.handForce(100, 0.5), 200); assert.ok(M.handForce(100, 0.25) < M.handForce(100, 1)); near(M.handForce(80, 1.5), M.weight(80)); });
test("алтын ереже: блокта күш неше есе ұтса, жолдан сонша есе ұтылады", () => { for (const n of [1, 2, 4]) near(M.ropeForce(60, n) * M.ropeWay(0.5, n), M.weight(60) * 0.5); });
test("шығыр: F·R = P·r, жұмыс тең", () => { near(M.crankForce(60, 0.4) * 0.4, M.weight(60) * M.DRUM); near(M.crankForce(60, 0.4) * M.crankWay(0.5, 0.4), M.weight(60) * 0.5, 1e-9); });
test("бір айналымда арқан барабан шеңберіндей оралады", () => near(M.turnsFor(2 * Math.PI * M.DRUM), 1));
