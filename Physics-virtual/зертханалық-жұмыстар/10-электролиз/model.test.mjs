import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("электрохимиялық эквиваленттер кестедегідей: 0,33; 1,12; 0,30 мг/Кл", () => { near(M.equivalent("cu"), 0.33, 0.005); near(M.equivalent("ag"), 1.12, 0.005); near(M.equivalent("ni"), 0.30, 0.005); });
test("масса ток күші мен уақытқа тура пропорционал", () => { near(M.mass("cu", 4, 600), 2 * M.mass("cu", 2, 600)); near(M.mass("cu", 2, 1200), 2 * M.mass("cu", 2, 600)); near(M.mass("cu", 5, 3600), 5.93, 0.02); });
test("тұз ерітіндісі өткізеді, қант пен таза су өткізбейді", () => { assert.equal(M.glow("salt", 0), 0); assert.equal(M.glow("sugar", 4), 0); assert.ok(M.glow("salt", 3) > M.glow("salt", 1)); });
test("сутек оттектен екі есе көп бөлінеді", () => near(M.gas(2, 60, 2), 2 * M.gas(2, 60, 4)));
