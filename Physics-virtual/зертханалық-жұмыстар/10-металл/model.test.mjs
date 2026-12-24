import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("мыс 500 °C-та кедергісін 3 есе арттырады, константан өзгермейді", () => { near(M.resist(10, M.METALS.copper.alpha, 500) / 10, 3.15); near(M.resist(10, M.METALS.constantan.alpha, 500), 10, 0.2); });
test("Толмен–Стюарт: ток импульсі айналу бағытына қарсы және тез сөнеді", () => { assert.ok(M.kick(5) < 0 && M.kick(-5) > 0); let w = 8; for (let i = 0; i < 180; i++) w = M.inertia(w, 1 / 60); assert.ok(w < 0.1); });
test("92 К-нен төменде кедергі дәл нөл, жоғарыда бар", () => { assert.equal(M.ceramic(77), 0); assert.ok(M.ceramic(93) > 0 && M.ceramic(293) > M.ceramic(100)); });
test("азотта 6 секундта асқынөткізгіш болады, азот бітсе қайта жылиды", () => { let T = M.WARM; for (let i = 0; i < 420; i++) T = M.cool(T, 1, 1 / 60); assert.ok(M.floats(T)); let t = 0; while (M.floats(T) && t < 30) { T = M.cool(T, 0, 0.1); t += 0.1; } assert.ok(t > 0.5 && t < 10); });
