import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("қашықтық екі есе артса, инерция моменті төрт есе артады", () => { near(M.inertia(2, 1), 4 * M.inertia(2, 0.5)); near(M.angular(10, 2, 1), M.angular(10, 2, 0.5) / 4); });
test("бау тарқағанда жұмыс кинетикалық энергияға өтеді", () => { let s = { turn: 0, w: 0 }; const e = M.angular(20, 2, 0.6); while (s.turn * M.DRUM < M.CORD) s = M.wind(s, e, 1 / 2000); near(M.inertia(2, 0.6) * s.w ** 2 / 2, 20 * M.CORD, 0.05); });
test("импульс моменті сақталады, гір жақындаса жылдам айналады", () => { for (const r of M.REACH) near(M.standInertia(r) * M.standSpin(8, r), 8); assert.ok(M.standSpin(8, 0.2) > 3 * M.standSpin(8, 0.8)); assert.ok(M.spinEnergy(8, 0.2) > M.spinEnergy(8, 0.8)); });
test("жарыста шар бірінші, құрсау соңғы; бәрі мәреге жетеді", () => { const t = Object.values(M.RACERS).map((k) => M.finish(6, k)); assert.ok(t[0] < t[1] && t[1] < t[2]); near(M.travel(6, 1, t[2]), M.TRACK); });
test("гироскоп: жылдам айналса, баяу ауады", () => { near(M.precession(40, 0.4), 1.6); assert.ok(M.precession(60, 0.4) < M.precession(20, 0.4)); });
