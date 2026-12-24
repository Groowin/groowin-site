import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e) => assert.ok(Math.abs(a - b) < e, `${a} ${b}`);
test("күндер: 21 наурыз, 21 маусым, 22 желтоқсан", () => { assert.equal(M.dateOf(0), "21\u00a0наурыз"); assert.equal(M.dateOf(92), "21\u00a0маусым"); assert.equal(M.dateOf(276), "22\u00a0желтоқсан"); });
test("Астанада түскі Күн: жазда 62°, қыста 15°; күн ұзақтығы 16,3 және 7,7 сағат", () => { near(M.noonHeight(51.2, 91.3), 62.2, 0.1); near(M.noonHeight(51.2, 273.9), 15.4, 0.1); near(M.dayLength(51.2, 91.3), 16.3, 0.2); near(M.dayLength(51.2, 273.9), 7.7, 0.2); near(M.dayLength(51.2, 0), 12, 0.01); });
test("жұлдыздар сағатына 15° бұрылады; көктем түн ортасында Жетіқарақшы төбеде", () => { near(M.skyAngle(5, 7) - M.skyAngle(5, 6), 15, 1e-9); const a = M.skyAngle(M.STARS.megrez[0], M.starTime(0, 24)); near(((a % 360) + 360) % 360, 90, 8); });
test("Күн Гринвичте 12-де, 75° ш. б. – 7-де төбеде; толған Ай ай ортасында", () => { assert.equal(M.noonLongitude(12), 0); assert.equal(M.noonLongitude(7), 75); near(M.moonLit(M.MONTH / 2), 1, 1e-9); near(M.moonLit(0), 0, 1e-9); });
