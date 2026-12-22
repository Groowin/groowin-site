import test from "node:test";
import assert from "node:assert/strict";
import { BED, EDGE, HAND_SPEED, LIFT, LOAD, PULL, RUB, SACK, STEEP, WAY, barrier, chase, comma, hoistSpeed, liftWork, power, weight, work } from "./model.mjs";
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} ≠ ${b}`), DT = 1 / 60;
/* Қапты нүктелерден өткізіп, соңғы орны мен уақытын қайтарады */
const route = (points) => { let p = { x: -1.2, y: 0 }, t = 0; for (const q of points) for (let i = 0; i < 900; i++) { const goal = barrier(p, q); if (p.x === goal.x && p.y === goal.y) break; p = chase(p, goal, HAND_SPEED, DT); t += DT; } return { ...p, t }; };
test("20 кг қапты 1,5 м көтеру — 300 Дж", () => near(liftWork(SACK, BED), 300));
test("жоғары-төмен-жоғары жүргізсе де, жұмыс бірдей", () => { const a = route([{ x: -1.2, y: 1.8 }, { x: 0.7, y: 1.5 }]), b = route([{ x: -1.2, y: 1.8 }, { x: -2, y: 0.4 }, { x: -1.2, y: 1.8 }, { x: 0.7, y: 1.5 }]); near(liftWork(SACK, a.y), liftWork(SACK, b.y)); assert.ok(b.t > a.t); });
test("көлденең тасығанда көтеретін күштің жұмысы нөл", () => assert.equal(work(weight(SACK), WAY, 90), 0));
test("60° бұрышта жұмыс екі есе аз", () => near(work(PULL, WAY, STEEP), work(PULL, WAY) / 2));
test("үйкеліс жұмысы теріс", () => near(work(RUB, WAY, 180), -400));
test("жұмыс бірдей, уақыт аз болса, қуат көп", () => { assert.equal(power(300, 6), 50); assert.equal(power(300, 2), 150); assert.equal(power(300, 0), 0); });
test("шығыр: v = N/F, екі есе ауыр жүк екі есе баяу", () => { near(hoistSpeed(LOAD), 0.75); near(hoistSpeed(LOAD * 2), 0.375); near(power(liftWork(LOAD, LIFT), LIFT / hoistSpeed(LOAD)), 750); });
test("қолды сілтеп қалса да, қап шектен тез жүрмейді, қабырғадан өтпейді", () => { const r = route([{ x: 0.7, y: 0.5 }]); near(r.x, EDGE); const p = chase({ x: 0, y: 0 }, { x: 0, y: 9 }, HAND_SPEED, DT); near(p.y, HAND_SPEED * DT); });
test("сандар", () => assert.equal(comma(-400), "−400"));
