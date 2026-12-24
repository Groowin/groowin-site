import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
const near = (a, b, e = 1e-9) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`);
test("кернеу орам санына пропорционал; тұрақты токта жоқ", () => { near(M.second(400), 220); near(M.second(800), 440); near(M.second(100), 55); assert.equal(M.second(800, false), 0); });
test("қуат сақталады: U₁I₁ = U₂I₂", () => { for (const k of ["thick", "thin"]) { const o = M.output(k); near(o.u * o.i, M.U1 * M.I1, 1e-6); } near(M.output("thick").i, 400); near(M.output("thin").u, 5500); });
test("шеге толық тұйық өзекшеде балқиды, ашық өзекшеде балқымайды", () => { let a = 0, b = 0; for (let i = 0; i < 1200; i++) { a = M.ironHeat(a, 1, 0.01); b = M.ironHeat(b, M.link(0.4), 0.01); } assert.ok(a >= 1 && b < 0.4); });
test("қабатталған өзекше аз қызады, мұз баяу ериді", () => { let T = M.ROOM, t = M.ROOM, m = 1, q = 1; for (let i = 0; i < 1500; i++) { T = M.warm(T, 1, true, 0.01); t = M.warm(t, 10, true, 0.01); m = M.melt(m, T, 0.01); q = M.melt(q, t, 0.01); } assert.ok(T > 130 && t < 22 && m === 0 && q > 0.8); });
test("кернеу 10 есе артса, шығын 100 есе азаяды", () => { near(M.line(110, 200).loss, 8.264, 0.001); near(M.line(50, 100).loss / M.line(500, 100).loss, 100, 1e-6); assert.equal(M.line(35, 400).share, 0); near(M.line(220, 200).loss * 2, M.line(220, 400).loss); });
