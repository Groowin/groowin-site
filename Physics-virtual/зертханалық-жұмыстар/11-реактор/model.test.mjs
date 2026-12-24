import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("байланыс энергиясы: He 28,3; Fe 492; U 1784 МэВ; темірдікі нуклонға ең көп", () => { near(M.binding("helium"), 28.3, 0.05); near(M.binding("iron"), 492.3, 0.5); near(M.binding("uranium"), 1784, 2); assert.ok(M.perNucleon("iron") > M.perNucleon("uranium") && M.perNucleon("iron") > M.perNucleon("helium")); });
test("бөліну кезінде заряд пен нуклон саны сақталады", () => { const { fuel, big, small, free } = M.SPLIT; assert.equal(fuel[0], big[0] + small[0]); assert.equal(fuel[1] + 1, big[1] + small[1] + free); });
test("таяқша жартылай батқанда k = 1, қуат өзгермейді", () => { near(M.factor(0.5), 1, 1e-9); near(M.nextPower(0.4, 1, 1), 0.4, 1e-9); assert.ok(M.nextPower(0.4, M.factor(0), 1) > 0.5 && M.nextPower(0.4, M.factor(1), 1) < 0.3); });
test("синтез тек өте ыстықта жүреді", () => { assert.equal(M.fuseChance(20), 0); assert.equal(M.fuseChance(150), 1); });
