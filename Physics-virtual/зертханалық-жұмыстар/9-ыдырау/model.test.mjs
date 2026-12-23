import test from "node:test";
import assert from "node:assert/strict";
import * as M from "./model.mjs";
test("α мен β қарама-қарсы жаққа бұрылады, γ түзу ұшады", () => { const a = M.track("alpha", 1, 1.8)[0], b = M.track("beta", 1, 1.8)[0]; assert.ok(a < 0 && b > 0 && b > -2 * a); assert.equal(M.track("gamma", 1, 1.8)[0], 0); assert.ok(M.track("alpha", -1, 1.8)[0] > 0); });
test("қағаз α-ны, алюминий β-ны тоқтатады, γ-ны қорғасын ғана әлсіретеді", () => { assert.equal(M.counts("alpha", "paper", true), 20); assert.equal(M.counts("beta", "alum", true), 20); assert.ok(M.counts("gamma", "alum", true) > 590 && M.counts("gamma", "lead", true) < 60); });
test("әр период сайын жартысы қалады", () => { let s = 11; const r = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }, l = M.lives(r); assert.equal(M.left(400, 2), 100); assert.equal(M.alive(l, 0), 400); assert.ok(Math.abs(M.alive(l, 1) - 200) < 40 && Math.abs(M.alive(l, 2) - 100) < 35); });
test("уран қатары: α кезінде Z–2, A–4; β кезінде Z+1; соңы қорғасын-206", () => { M.CHAIN.forEach((c, i) => { const n = M.CHAIN[i + 1]; if (!n) return; assert.equal(n[2] - c[2], c[5] === "alpha" ? -2 : 1); assert.equal(n[3] - c[3], c[5] === "alpha" ? -4 : 0); }); assert.deepEqual(M.CHAIN.at(-1).slice(0, 4), ["Pb", "қорғасын-206", 82, 206]); });
