import { EDGE, NEAR, AIM_STEP, W_MAX, TAU, sameWay, snapAim, snapRadius, spot, turn } from "./model.mjs";
import { STEPS, TASKS, FREE, TURNS } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createOverlay } from "./gauge.mjs";
import { createWorld, DROP_T, DROP_TIME, SLOW } from "./world.mjs";
import { el, byId, fmt, ignoreStopped } from "../ортақ/flow.mjs";
import { createLesson, orbit, startLab } from "../ортақ/lesson-ui.mjs";
import { createGrips } from "../ортақ/grips.mjs";

const S = {}, sound = createSound(), RIM = 0.342, REST = 0.35; let show = {}, aim = null, world, ui, overlay, onSpin = null, onPlace = null, clock = null, click = 0, hand = { angle: 0, last: 0, w: 0, moved: 0 };
const metre = () => (world.screen(EDGE, 0)[0] - world.screen(0, 0)[0]) / EDGE, on = (r, a) => world.screen(...spot(r, a));
const GRIPS = {
  /* Шинадан ұстау: дөңгелек саусаққа ілесіп бұрылады, жібергенде сол жылдамдықпен айналады */
  rim: { name: "Дөңгелек шинасы", at: () => on(RIM, world.W.held ? hand.angle : REST),
    start() { const W = world.W; Object.assign(W, { held: true, w: 0 }); hand = { angle: REST, last: W.phi, w: 0, moved: 0 }; return { from: on(RIM, REST) }; },
    move({ from }, dx, dy) { const [cx, cy] = world.screen(0, 0), a = Math.atan2(cy - from[1] - dy, from[0] + dx - cx), d = turn(a, hand.angle); hand.angle = a; hand.moved += Math.abs(d); world.W.phi += d; world.W.turned += Math.abs(d); },
    nudge(dir) { world.W.phi -= dir * 0.3; hand.angle -= dir * 0.3; hand.w = -dir * Math.PI; hand.moved += 0.3; }, up() { const W = world.W; W.held = false; W.w = Math.abs(hand.w) < 0.4 ? 0 : Math.max(-W_MAX, Math.min(W_MAX, hand.w)); if (hand.moved > 0.05) onSpin?.(); }, say: () => "айналдыру үшін сырғыт" },
  mark: { name: "Қызыл жапсырма", drop: true, at: () => world.screen(...world.redAt()), start() { const W = world.W; W.w = 0; W.turned = 0; ui.say("", ""); show = { ...show, place: true }; return W.r; },
    move(from, dx, dy) { const { phi } = world.W; radius(from + (dx * Math.cos(phi) - dy * Math.sin(phi)) / metre()); }, nudge: (dir) => radius(world.W.r + dir * NEAR), up() { show = { ...show, place: false }; onPlace?.(world.W.r); }, say: () => `${Math.round(world.W.r * 100)} сантиметр` },
  aim: { name: "Бағыттауыштың ұшы", at: () => { const [x, y] = spot(EDGE + 0.04, aim?.point || 0), k = aim ? 0.2 : 0; return world.screen(x + Math.cos(aim?.angle || 0) * k, y + Math.sin(aim?.angle || 0) * k); }, start: () => { ui.say("", ""); return GRIPS.aim.at(); },
    move(from, dx, dy) { const [x, y] = on(EDGE + 0.04, aim.point); point(Math.atan2(y - from[1] - dy, from[0] + dx - x)); }, nudge: (dir) => point(aim.angle - dir * AIM_STEP), up() {}, say: () => `${Math.round(((aim?.angle || 0) * 180 / Math.PI % 360 + 360) % 360)} градус` },
};
function radius(r) { const next = snapRadius(r); if (Math.abs(next - world.W.r) > 0.001) sound.stick(); world.W.r = next; }
function point(a) { const next = snapAim(a); if (!sameWay(next, aim.angle)) sound.click(); aim = { ...aim, angle: next }; }
const grips = createGrips(byId("hands"), GRIPS, () => S.busy);
function question(t, api, type) { api.head(t.ask, ""); api.builtin[type](t, api); if (type === "number" && matchMedia("(hover:hover)").matches) api.body.querySelector("input").focus({ preventScroll: true }); }
const types = {
  spin(t, api) { api.onTick = () => { if (!api.frozen && world.W.turned > TAU) api.solved(t.good); }; },
  watch(t, api) {
    const b = api.button("go", "Бастау", () => { if (!clock) { world.set(); world.go(); clock = { t: 0 }; b.textContent = "Тоқтату"; api.say("", ""); return; } const { t: time } = clock, laps = world.W.turned / TAU; clock = null; b.textContent = "Бастау"; if (Math.abs(laps - TURNS) > 0.4) { world.W.w = 0; api.fail(laps < TURNS ? `${TURNS} айналым әлі толмады. Қайта өлше.` : "Асып кетті. Қайта өлше."); return; } S.time = Math.round(time * 10) / 10; question({ ...t, ask: `${TURNS} айналымға ${fmt(S.time, 1)} с кетті. ${t.ask}` }, api, "number"); }); api.body.append(b);
  },
  place(t, api) { let asked = false; onPlace = async (r) => { world.go(); const id = api.waiter.next(); api.lock(true); try { await api.waiter.pause(1400, id); api.lock(false); if (asked || api.frozen) return; const wrong = t.test(r); if (wrong) { Object.assign(world.W, { w: 0, phi: 0, turned: 0 }); api.fail(wrong); return; } grips.arm([]); if (t.ask) { asked = true; question(t, api, "choice"); } else api.solved(t.good); } catch (e) { ignoreStopped(e); } }; },
  aim(t, api) {
    const b = api.button("go", t.action, async () => { if (S.busy || api.frozen) return; const right = sameWay(aim.angle, t.want), id = api.waiter.next(); api.say("", ""); api.lock(true); try { if (t.drop) { sound.splash(); world.W.drop = { phi: aim.point, t: 0 }; world.W.w = -TAU / DROP_T / SLOW; await api.waiter.pause(DROP_TIME * 1000, id); world.W.w = 0; } api.lock(false); if (!right) { api.fail(t.bad); return; } show = { ...show, square: Boolean(t.drop) }; grips.arm([]); b.hidden = true; api.solved(t.good); } catch (e) { ignoreStopped(e); } }); api.body.append(b); api.onRefresh(() => { b.disabled = S.busy; });
  },
};
function freeMode(api) { api.head(FREE.title, FREE.hint); const b = api.button("go", "Тоқтату", () => { world.W.w = 0; world.W.phi = 0; world.W.turned = 0; grips.arm(["rim", "mark"]); }); api.body.append(b); world.set({ phi: 0 }); show = { trail: true, arrows: true, inward: true, read: true }; onSpin = () => grips.arm(world.W.w ? ["rim"] : ["rim", "mark"]); grips.arm(["rim", "mark"]); }
function clear() { onSpin = null; onPlace = null; clock = null; aim = null; }
ui = createLesson({
  id: "circle", steps: STEPS, tasks: TASKS, state: S, sound, types, onFree(api) { clear(); api.onTick = null; freeMode(api); },
  onTask(t) { clear(); ui.onTick = null; const slide = t.type === "place"; world.set({ phi: slide ? 0 : Math.PI / 2, r: t.start || EDGE, twin: Boolean(t.twin) }); if (t.run) world.go(); if (t.type === "aim") { world.W.phi = t.from === t.want ? 0 : Math.PI; aim = { point: Math.PI / 4, angle: snapAim(t.from) }; } show = { trail: t.type !== "aim", arrows: Boolean(t.arrows), inward: Boolean(t.inward), angle: Boolean(t.angle), radius: Boolean(t.radius), turnView: Boolean(t.turnView), spinSign: t.type !== "spin" && !t.turnView }; grips.arm({ spin: ["rim"], place: ["mark"], aim: ["aim"] }[t.type] || []); },
});
startLab({
  font: ["700 30px Rubik"], home: () => world.home(),
  create(canvas) {
    world = createWorld(canvas); overlay = createOverlay(byId("over")); orbit(canvas, world.stage); ui.go(0);
    return { stage: world.stage, tick(dt) {
      const W = world.W; if (W.held && dt > 0) { hand.w += ((W.phi - hand.last) / dt - hand.w) * Math.min(1, dt * 14); hand.last = W.phi; } const laps = Math.floor(W.turned / TAU); world.tick(dt); if (clock) { clock.t += dt; if (Math.floor(W.turned / TAU) > laps) sound.lap(); } const n = Math.floor(W.phi / (Math.PI / 6)); if (n !== click) { click = n; if (W.w || W.held) sound.ratchet(); }
      byId("time").hidden = !clock; if (clock) byId("time").textContent = `${fmt(clock.t, 1)} с · айналым ${Math.floor(W.turned / TAU + 0.02)}`; grips.tick(); ui.onTick?.();
      const moving = Math.abs(W.w) > 0; overlay({ ...show, read: show.read && moving, w: W.w, r: W.r, phi: W.phi, turned: W.turned, twin: W.twin, aim, drop: W.drop && { ...W.drop } }, world.screen); ui.waiter.tick();
    } };
  },
});
