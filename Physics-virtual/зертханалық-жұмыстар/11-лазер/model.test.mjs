import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const dice = (s) => () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
const run = (pump) => { const l = M.createLaser(dice(7)); let out = 0, up = 0; for (let i = 0; i < 60 * 40; i++) { const g = l.step(1 / 60, pump); if (i > 900) { out += g; up += l.up; } } return { out: out / 25, up: up / 1500 }; };
test("10 м-де лазер дағы 12 мм, шам дағы 7 м", () => { assert.ok(Math.abs(M.spotWidth("laser", 10) - 0.012) < 1e-9); assert.ok(M.spotWidth("lamp", 10) > 7); });
test("толтыру күшті болса, қозған атом көп әрі сәуле шығады", () => { const a = run(0), b = run(0.1), c = run(1); console.log(a, b, c); assert.equal(a.out, 0); assert.ok(b.out < 2); assert.ok(c.out > 8); assert.ok(b.up < 16.5 && c.up > 18); });
test("де Бройль: 1000 км/с электрон 0,73 нм; протон мың есе қысқа", () => { assert.ok(Math.abs(M.waveLength(M.MASS.electron, 1e6) * 1e9 - 0.727) < 0.002); assert.ok(M.waveLength(M.MASS.electron, 1e6) / M.waveLength(M.MASS.proton, 1e6) > 1800); });
test("екі саңылау жолақ береді, бір саңылау бермейді; кернеу өссе, жолақ тығыздалады", () => { const r = dice(3), gap = M.fringe(100), dark = (n) => { let k = 0; for (let i = 0; i < 4000; i++) if (Math.abs(Math.abs(M.landing(100, n, r)) - gap / 2) < 0.04) k += 1; return k; }; assert.ok(dark(1) > 6 * dark(2)); assert.ok(M.fringe(200) < M.fringe(50)); });
