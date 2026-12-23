import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("саңылау тарылса, ортаңғы жолақ кеңейеді", () => { near(M.middle(650, 0.1, 2), 26); assert.ok(M.middle(650, 0.05, 2) > M.middle(650, 0.1, 2)); near(M.slit(13, 650, 0.1, 2), 0); near(M.slit(0, 650, 0.1, 2), 1); });
test("тор: d·sin φ = kλ", () => { near(Math.sin(M.order(2, 500, 600) * M.RAD) * M.period(600), 1); assert.equal(M.order(4, 650, 600), null); assert.equal(M.highest(650, 600), 2); assert.ok(M.order(1, 650, 300) > M.order(1, 420, 300)); });
test("Малюс заңы: айқасқан пластиналар қараңғы, арасына үшінші қойылса жарық өтеді", () => { near(M.chain([0, 0]), 0.5); near(M.chain([0, 60]), 0.125); near(M.chain([0, 90]), 0); near(M.chain([0, 45, 90]), 0.125); });
test("Брюстер бұрышында тік құраушы шағылмайды", () => { near(M.brewster, 53.06, 0.01); near(M.mirror(M.brewster).p, 0); assert.ok(M.glare(M.brewster, 90) > 0.03 && M.glare(M.brewster, 0) < 1e-9); });
