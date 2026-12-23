import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`), box = { x0: -1.5, x1: 2.4, y0: -1.3, y1: 1.3 };
test("0,1 Тл өрісте 5 А ток жүрген 10 см сымға 0,05 Н күш әсер етеді", () => near(M.ampere(0.1, 5, 0.1), 0.05));
test("ілулі сым tg α = F/mg бұрышында тоқтайды, ток ауысса, екінші жаққа ауытқиды", () => { for (const k of [1, -1]) { let s = { a: 0, w: 0 }; for (let i = 0; i < 900; i++) s = M.swing(s, 0.05 * k, 1 / 60); near(Math.tan(s.a), 0.05 * k / M.WEIGHT, 1e-3); } });
test("5 Мм/с электронның 0,5 мТл өрістегі радиусы шамамен 5,7 см", () => { near(M.radiusCm("e", 5, 0.5), 5.69, 0.02); near(M.radiusCm("p", 5, 0.5) / M.radiusCm("e", 5, 0.5), 1836, 2); });
test("электрон мен позитрон қарама-қарсы жаққа бұрылады; өріссіз түзу ұшады", () => { const e = M.path("e", 5, 0.5, 0, box, 4), p = M.path("pos", 5, 0.5, 0, box, 4); assert.ok(e[10][1] > 0 && p[10][1] < 0); near(e[10][1], -p[10][1]); near(M.path("e", 5, 0, 0.3, box, 4).at(-1)[1], 0.3); });
test("коллекторы бар рама айнала береді, жоғы тоқтап қалады", () => { let a = { f: 0.4, w: 0 }, b = { ...a }; for (let i = 0; i < 1800; i++) { a = M.spin(a, 3, true, 1 / 60); b = M.spin(b, 3, false, 1 / 60); } assert.ok(a.f > 50); near(b.f, Math.PI / 2, 0.02); let c = { f: 0.4, w: 0 }; for (let i = 0; i < 600; i++) c = M.spin(c, -3, true, 1 / 60); assert.ok(c.f < -10); });
