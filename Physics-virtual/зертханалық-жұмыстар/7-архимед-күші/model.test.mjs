import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const eq = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);
const show = (v) => Number(v.toFixed(1));
test("ауада Архимед күші жоқ, толық батқанда ρgV", () => { eq(M.sunkShare(2, 1), 0); eq(M.sunkShare(-0.5, 1), 1); eq(M.sunkShare(0, 1), 0.5); eq(M.lift(1, 1), 9.8); });
test("таразыдағы дөңгеленген сандардың айырмасы да дәл шығады", () => {
  for (const [rho, v, liq] of [[2.3, 1, 1], [7.8, 1, 1], [2.3, 2, 1], [2.3, 3, 1], [2.3, 1, 1.26]]) {
    const p1 = show(M.weight(rho * v)), p2 = show(M.hangingForce(rho * v, liq, v)); eq(show(p1 - p2), show(M.lift(liq, v)));
  }
});
test("бату, жүзу, қалқу шарттары", () => { assert.equal(M.verdict(2.6, 1, 1), "sink"); assert.equal(M.verdict(0.7, 1, 1), "rise"); assert.equal(M.verdict(1, 1, 1), "hover"); });
const settle = (mass, y = 1.5) => { let b = { y, v: 0 }; for (let i = 0; i < 3000; i++) b = M.moveBody(b, { mass, volume: 1, height: 1, rho: 1, floor: -4 }, 1 / 60); return b; };
test("қайың мен мұз массасына сай бөлігі батып жүзеді", () => { for (const m of [0.7, 0.9]) { const b = settle(m); eq(M.sunkShare(b.y, 1), m, 0.01); eq(b.v, 0, 0.01); } });
test("гранит түбіне түседі", () => eq(settle(2.6).y, -3.5, 1e-6));
test("массасы тең дене су ішінде тоқтайды", () => { let b = { y: -1, v: -0.6 }; for (let i = 0; i < 900; i++) b = M.moveBody(b, { mass: 1, volume: 1, height: 1, rho: 1, floor: -4 }, 1 / 60); assert.ok(b.y < -1 && b.y > -3); eq(b.v, 0, 0.01); });
test("кеме: 6 контейнер — дәл шек, 7 — артық, 8 — батады", () => { assert.deepEqual([5, 6, 7, 8].map((n) => M.shipState(n).state), ["light", "full", "over", "sunk"]); eq(M.shipState(6).draft, 0.8); });
