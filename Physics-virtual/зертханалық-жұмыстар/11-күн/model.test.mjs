import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("Кеплердің 3-заңы барлық планетаға дұрыс", () => { for (const [, a, T] of Object.values(M.PLANETS)) near(M.period(a) / T, 1, 0.01); });
test("Кеплердің 2-заңы: тең уақытта тең аудан", () => { const area = (m) => { let s = 0; for (let i = 0; i < 400; i++) { const p = M.ellipse(m + i * 0.0005, 0.6), q = M.ellipse(m + (i + 1) * 0.0005, 0.6); s += (p[0] * q[1] - p[1] * q[0]) / 2; } return s; }; near(area(0) / area(3), 1, 1e-6); });
test("перигелийде 1 – e, афелийде 1 + e; Жердің жылдамдығы 29,8 км/с", () => { near(M.ellipse(0, 0.5)[0], 0.5, 1e-9); near(M.ellipse(Math.PI, 0.5)[0], -1.5, 1e-9); near(M.orbitSpeed(1), 29.78, 1e-9); });
test("Күн: ортасы 15 млн °C, беті 5500 °C", () => { near(M.heatAt(0), 15, 1e-9); near(M.heatAt(1), 0.0055, 1e-9); assert.ok(M.heatAt(1.3) > 1); assert.equal(M.LAYERS[M.layerAt(0.1)][0], "Ядро"); });
