import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("сутек: 3→2 қызыл 656 нм, 2→1 ультракүлгін 122 нм", () => { near(M.waveOf(M.gap(3, 2)), 656, 1); near(M.waveOf(M.gap(2, 1)), 121.6, 0.3); assert.ok(M.seen(656) && !M.seen(122)); });
test("атом тек дәл келген фотонды жұтады", () => { assert.equal(M.target(1, 10.2), 2); assert.equal(M.target(1, 11), 0); assert.equal(M.target(1, 12.1), 3); assert.equal(M.target(1, 13.6), "free"); assert.equal(M.target(2, 1.9), 3); });
test("Франк–Герц: ток 4,9 В пен 9,8 В-тан кейін күрт төмендейді", () => { assert.ok(M.current(4.4) > 2 * M.current(5.4)); assert.ok(M.current(9.3) > 2 * M.current(10.3)); assert.ok(M.current(9.3) > M.current(4.4)); assert.equal(M.hits(9.8), 2); assert.equal(M.current(0), 0); });
test("орбитаға тек бүтін сан толқын сыяды", () => { assert.ok(M.closes(3)); assert.ok(!M.closes(3.4)); });
