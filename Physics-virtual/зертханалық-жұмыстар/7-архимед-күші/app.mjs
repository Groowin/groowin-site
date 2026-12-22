import { hangingForce, weight, lift, near, shipState, LIQUID, SHIP } from "./model.mjs";
import { LOADS, STEPS, TASKS, FATES } from "./lesson.mjs";
import { createSound } from "./sound.mjs";
import { createWorld, POOL } from "./world.mjs";
import { createNav } from "../ортақ/nav.mjs";

const $ = (id) => document.getElementById(id), num = (v, d = 1) => v.toFixed(d).replace(".", ","), N = (v) => `${num(v)} Н`;
const parse = (s) => (/^\s*\d+([.,]\d+)?\s*$/.test(s) ? Number(s.replace(",", ".")) : NaN), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const TOP_Y = 2.2, QUAY_X = -5, HOME_X = 0.4, sound = createSound();
let world, W, index = 0, run = 0, locked = true, loadName = null, liquid = "water", wasWet = false, dripAt = 0, misses = 0, dragging = null, hold = 0;
const log = new Map(), firstTry = new Map(), finished = new Set(), waiting = [];
if (window.parent !== window) document.documentElement.classList.add("framed");

/* ── Кран қимылы ── */
class Stopped extends Error {}
const stopped = (e) => { if (!(e instanceof Stopped)) throw e; };
const until = (test, id) => new Promise((ok, no) => waiting.push({ test, id, ok, no }));
const arrived = (id) => until(() => Math.abs(W.goalX - W.trolleyX) < 0.02 && Math.abs(W.goalY - W.loadY) < 0.02, id);
const go = async (id, x, y) => { if (y !== null) W.goalY = y; await arrived(id); if (x !== null) W.goalX = x; await arrived(id); };
async function bring(name, id, y) {
  if (loadName !== name || !W.held) {
    W.fast = 2.6; W.measure = false; await go(id, QUAY_X, TOP_Y); world.setLoad(name ? LOADS[name] : null); loadName = name; if (name) sound.clank(); world.drain(); await go(id, name ? HOME_X : null, null);
  }
  if (name && Math.abs(W.trolleyX - HOME_X) > 0.02) { W.fast = 2.6; W.measure = false; await go(id, HOME_X, TOP_Y); }
  W.measure = true; if (y !== undefined && Math.abs(W.goalY - y) > 0.01) { if (y > 0) world.drain(); W.goalY = y; } await arrived(id); W.fast = 1;
}

/* ── Тапсырма терезесі ── */
/* Саусақ басулы тұрғанда бет жылжымайды: әйтпесе саусақ астына басқа батырма келіп қалады */
let revealLater = null;
const reveal = (e) => { if (hold || dragging) revealLater = e; else e.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
const released = () => { hold = 0; dragging = null; const e = revealLater; revealLater = null; if (e?.isConnected) setTimeout(() => reveal(e), 60); };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const setLog = (key, value) => { log.set(key, value); $("log").replaceChildren(...[...log].flatMap(([k, v]) => [el("dt", "", k), el("dd", "", v)])); };
const note = (text, good) => { const n = $("note"); n.className = `note ${good ? "good" : "bad"}`; n.textContent = text; reveal(n); };
const right = () => { if (!firstTry.has(index)) firstTry.set(index, misses === 0); sound.good(); };
const wrong = (text) => { misses++; sound.bad(); note(text, false); };
function nextButton(text = "Әрі қарай") { const b = el("button", "go", text); b.type = "button"; b.onclick = () => { sound.click(); open(index + 1); }; $("task").append(b); reveal(b); b.focus({ preventScroll: true }); }
function steps() {
  const now = TASKS[index]?.s ?? 5;
  $("steps").replaceChildren(...STEPS.map((name, s) => { const b = el("button", finished.has(s) ? "done" : "", name); b.type = "button"; if (s === now) b.setAttribute("aria-current", "step"); b.onclick = () => { sound.start(); sound.click(); open(TASKS.findIndex((t) => t.s === s)); }; return b; }));
}
function picker(options, onPick) { const box = el("div", "pick"); options.forEach((o, i) => { const b = el("button", "", o); b.type = "button"; b.onclick = () => onPick(i, b, box); box.append(b); }); return box; }
const freeze = (box, b) => { box.querySelectorAll("button").forEach((x) => { x.disabled = true; }); b.classList.add("sel"); };
const canMove = (on) => { locked = !on; $("up").disabled = $("down").disabled = locked; };

const VIEW = {
  num(t, box) {
    const f = el("form", "ask"), i = el("input"), l = el("label", "", t.label), b = el("button", "go", "Тексер"); i.id = "ans"; l.htmlFor = "ans"; i.inputMode = "decimal"; i.autocomplete = "off"; f.noValidate = true; f.append(l, i, el("span", "u", t.unit), b); box.append(f); i.onfocus = () => document.body.classList.add("typing"); i.onblur = () => document.body.classList.remove("typing");
    f.onsubmit = async (e) => {
      e.preventDefault(); sound.start(); if (b.disabled) return; const v = parse(i.value); if (Number.isNaN(v)) return note("Мұнда сан жаз.", false);
      if (!near(v, t.target, t.tol)) return wrong(t.bad);
      right(); i.blur(); b.disabled = i.readOnly = true; setLog(t.log, `${t.unit === "Н" ? num(t.target) : t.target} ${t.unit}`); note("Дұрыс!", true); const id = run; await wait(1000); if (id === run) open(index + 1);
    };
  },
  dip() { $("down").classList.add("call"); },
  pick(t, box) {
    box.append(picker(t.options, (i, b, list) => {
      if (i !== t.answer) { b.disabled = true; return wrong(t.bad); }
      freeze(list, b); right(); if (t.law) { $("note").className = "note"; $("note").textContent = ""; const law = el("div", "law"); law.append(el("p", "", t.law[0]), el("b", "", t.law[1])); box.append(law); } else note(t.done, true); nextButton();
    }));
  },
  compare(t, box) {
    const d = el("dl", "cmp"); d.append(el("dt", "", "Бұрын"), el("dd", "", `Fᴀ = ${N(lift(1, 1))}`), el("dt", "", "Қазір")); const now = el("dd", "", t.depth ? "түбіне дейін түсір" : "суға толық батыр"); d.append(now);
    const list = picker(["Өзгерді", "Өзгерген жоқ"], (i, b, l) => { const changed = i === 0; if (changed !== !!t.answer) { b.disabled = true; return wrong("«Бұрын» мен «Қазір» жолдарындағы Fᴀ-ны салыстыр."); } freeze(l, b); right(); note(t.note, true); setLog(t.name, N(t.force)); nextButton(); });
    list.hidden = true; box.append(d, list); $("down").classList.add("call"); const load = LOADS[t.load], rho = LIQUID[t.liquid], a = weight(load.mass), p = hangingForce(load.mass, rho, load.volume); t.force = lift(rho, load.volume); t.name = { block: "Көлемі 2 есе үлкен", steel: "Болат, ауыр" }[t.load] || (t.depth ? "Су түбінде" : "Глицеринде"); const id = run;
    until(() => !locked && world.sunk() > 0.999 && (!t.depth || W.loadY < t.depth), id).then(() => { now.textContent = `Fᴀ = ${num(a)} − ${num(p)} = ${N(t.force)}`; list.hidden = false; W.showUp = true; $("down").classList.remove("call"); sound.click(); reveal(list); }, () => {});
  },
  fate(t, box) {
    const load = LOADS[t.load], a = weight(load.mass), p = lift(1, load.volume), f = el("div", "force"); for (const [name, v] of [["Ауырлық күші", a], ["Архимед күші", p]]) { const r = el("div"), i = el("i"); i.style.width = `${v / 27 * 100}%`; r.append(el("span", "", name), i, el("span", "", N(v))); f.append(r); }
    box.append(f, picker(FATES, async (i, b, l) => {
      freeze(l, b); const id = run, ok = i === t.answer; W.showUp = W.showDown = true; world.release(); sound.clank(); world.bubble(0.4, W.body.y, 0, 14); W.goalY = TOP_Y;
      try { await wait(500); if (id !== run) return; let calm = 0; await until(() => (calm = Math.abs(W.body.v) < 0.03 ? calm + 1 : 0) > 14, id); } catch (e) { return stopped(e); }
      if (!firstTry.has(index)) firstTry.set(index, ok); (ok ? sound.good : sound.bad)(); note(`${ok ? "Дәл болжадың." : "Болжам дәл келмеді."} ${t.note}`, ok); nextButton();
    }));
  },
  ship(t, box) {
    let count = 3; const row = el("div", "stepper"), less = el("button", "ic", ""), out = el("output", "", "3"), more = el("button", "ic", ""), start = el("button", "go", "Тие"); less.innerHTML = $("zout").innerHTML; more.innerHTML = $("zin").innerHTML; less.setAttribute("aria-label", "Азайту"); more.setAttribute("aria-label", "Көбейту"); less.type = more.type = start.type = "button"; row.append(less, out, more, start);
    const set = (v) => { count = Math.min(9, Math.max(1, v)); out.textContent = count; sound.click(); }; less.onclick = () => set(count - 1); more.onclick = () => set(count + 1);
    const d = el("dl", "cmp"); d.append(el("dt", "", "Бос кеме"), el("dd", "", `${SHIP.mass} кг`), el("dt", "", "1 контейнер"), el("dd", "", `${SHIP.cargo} кг`), el("dt", "", "Сызыққа дейін"), el("dd", "", `${SHIP.area * SHIP.line} дм³ су ығысады`)); box.append(el("p", "hint", "Жүзіп тұрған кеменің массасы ығысқан судың массасына тең. 1 дм³ су — 1 кг."), d, row);
    start.onclick = async () => {
      sound.start(); [less, more, start].forEach((b) => { b.disabled = true; }); $("note").className = "note"; $("note").textContent = ""; const id = run;
      try {
        world.party(false); if (W.ship.mass > SHIP.mass) world.showShip(true); W.fast = 3.4;
        for (let i = 0; i < count; i++) { await go(id, QUAY_X, 2.85); world.pick(i); sound.clank(); const [x, y] = world.slotAt(i); W.goalX = x; await arrived(id); W.goalY = y; await until(() => { W.goalY = world.slotAt(i)[1]; return Math.abs(W.goalY - W.loadY) < 0.03; }, id); world.drop(i); sound.clank(); W.goalY = 2.85; await arrived(id); if (shipState(i + 1).state === "sunk") { world.sink(); sound.splash(1.4); break; } }
        W.goalX = QUAY_X; await until(() => Math.abs(W.ship.v) < 0.05, id); await wait(500); if (id !== run) return;
      } catch (e) { return stopped(e); }
      W.fast = 1; const s = shipState(count).state;
      if (s === "full") { right(); world.party(true); world.night(1); document.body.classList.add("eve"); sound.horn(); note("Кеме дәл ақ сызықта. Жолға шығуға дайын!", true); setLog("Кемеге тиелген жүк", `${count} контейнер`); return nextButton("Қорытынды"); }
      wrong(s === "light" ? "Кеме жеңіл: сызық судан жоғары тұр. Тағы жүк сияды." : s === "over" ? "Сызық судың астында қалды. Жүк артық." : "Кеме батып кетті! Ығысқан су мұндай салмақты көтере алмайды."); [less, more, start].forEach((b) => { b.disabled = false; });
    };
  },
};

/* Телефонда жаңа тапсырма әрқашан модельдің дәл астынан басталады */
const toTop = () => { const top = document.querySelector(".top").offsetHeight; if (matchMedia("(max-width:860px)").matches && scrollY > top) scrollTo({ top, behavior: "smooth" }); };
const nav = createNav({ count: TASKS.length, now: () => Math.min(index, TASKS.length), go: (i) => { sound.click(); open(i); } });
async function open(i) {
  run++; const id = run; waiting.splice(0).forEach((w) => w.no(new Stopped())); index = i; misses = 0; const t = TASKS[i], box = $("task"); steps(); nav(); canMove(false); $("down").classList.remove("call"); W.showUp = !!t?.up; W.showDown = false; hold = 0; dragging = null; document.body.classList.remove("typing");
  const prev = TASKS[i - 1]; if (prev && prev.s !== t?.s) { finished.add(prev.s); steps(); }
  if (!t) return finish();
  box.replaceChildren(el("h2", "", t.text)); if (t.hint) box.append(el("p", "hint", t.hint)); const slot = el("div"); slot.id = "note"; slot.className = "note"; slot.setAttribute("role", "status");
  document.body.classList.toggle("still", !t.move); VIEW[t.kind](t, box); box.append(slot); const late = t.kind === "fate" || t.kind === "ship", wait1 = el("p", "hint", "Кран дайындалып жатыр…"); if (late) { box.querySelectorAll("button").forEach((b) => { b.disabled = true; }); box.append(wait1); } $("dials").classList.toggle("hide", t.kind === "ship" || t.kind === "fate"); toTop();
  try {
    const ship = t.kind === "ship"; if (ship !== W.ship.on) { if (ship) { W.fast = 2.6; await bring(null, id); W.goalX = QUAY_X; } world.showShip(ship); world.look(ship ? "ship" : ""); } if (!ship) { world.night(0); world.party(false); document.body.classList.remove("eve"); }
    const want = t.liquid || "water"; if (want !== liquid) { W.goalY = TOP_Y; W.fast = 2.6; await arrived(id); liquid = want; world.liquid(want); world.drain(); }
    if (!ship) await bring(t.load, id, t.wet && world.sunk() < 1 ? -1.4 : t.start); if (id !== run) return; W.fast = 1; canMove(!!t.move); if (late) { box.querySelectorAll("button").forEach((b) => { b.disabled = false; }); wait1.remove(); }
    if (t.kind === "dip") { await until(() => world.sunk() > 0.999, id); $("down").classList.remove("call"); W.showUp = true; right(); note("Ал, батты! Таразыдағы санды байқа.", true); await wait(1300); if (id === run) open(index + 1); }
  } catch (e) { stopped(e); }
}
function finish() {
  finished.add(4); steps(); const box = $("task"), answered = [...firstTry].filter(([i]) => TASKS[i].kind !== "dip"), all = answered.length, good = answered.filter(([, ok]) => ok).length, law = el("div", "law"); $("dials").classList.add("hide");
  law.append(el("p", "", "Ығысқан сұйықтың салмағы қандай болса, Архимед күші сондай."), el("b", "", "Fᴀ = ρ·g·V")); const d = el("dl", "cmp"); for (const [a, b] of [["Ауырлық күші үлкен", "батады"], ["Екі күш тең", "су ішінде қалады"], ["Архимед күші үлкен", "қалқып шығады"]]) d.append(el("dt", "", a), el("dd", "", b));
  const again = el("button", "go", "Басынан бастау"); again.type = "button"; again.onclick = () => { log.clear(); firstTry.clear(); finished.clear(); $("log").replaceChildren(); open(0); };
  toTop(); box.replaceChildren(el("h2", "", "Кеме жолға шықты!"), el("p", "", `Бірінші реттен дұрыс жауап: ${good} / ${all}.`), law, d, again);
  try { const k = "alaqan-done", s = new Set(JSON.parse(localStorage.getItem(k) || "[]")); s.add("archimedes"); localStorage.setItem(k, JSON.stringify([...s])); } catch { /* жад жабық болса, белгі сақталмайды */ }
}

/* ── Аспаптардың жазық көрінісі ── */
{ const x = (v) => 14 + v * 0.108, p = []; for (let v = 0; v <= 2000; v += 100) { const big = v % 500 === 0; p.push(`<path d="M${x(v)} 40v${big ? -16 : -9}" stroke-width="${big ? 2.4 : 1.5}"/>`); if (big) p.push(`<text x="${x(v)}" y="59" text-anchor="middle">${v}</text>`); } $("dV").innerHTML = `<rect x="${x(0)}" y="8" width="216" height="32" fill="#eef6f8" stroke="none"/><rect id="fill" x="${x(0)}" y="8" width="216" height="32" fill="#46bcc8" stroke="none" style="transform-origin:${x(0)}px 0;transform:scaleX(0)"/><path d="M${x(0)} 8v32h216v-32"/>${p.join("")}`; }
function meters() {
  const f = W.spec && W.held ? hangingForce(W.spec.mass, W.rho, W.spec.volume * world.sunk()) : W.lifting ? weight(SHIP.cargo) : 0; world.setGauge(N(f)); $("dN").textContent = N(f); $("dB").style.transform = `scaleX(${Math.min(1, f / 80)})`; $("fill").style.transform = `scaleX(${Math.min(1, W.tankVolume / 2)})`;
}
function noises(now) {
  sound.motor(W.speed); const wet = world.sunk() > 0.03; if (wet && !wasWet && W.load) { const s = Math.min(1, 0.35 + W.speed * 0.3); sound.splash(s); world.splash(W.load.position.x, 0, s); } wasWet = wet;
  if (W.poured - W.tankVolume > 0.01 && now > dripAt) { sound.drip(); dripAt = now + 90 + Math.random() * 120; } if (!W.held && W.body && Math.abs(W.body.v) > 0.25 && Math.random() < 0.12) sound.bubble();
}

/* ── Басқару ── */
const limits = () => { const h = W.spec ? W.spec.size[1] / 2 : 0.5; return [POOL.floor + h + 0.2, TOP_Y]; };
const moveTo = (y) => { const [a, b] = limits(); W.goalY = Math.min(b, Math.max(a, y)); };
function controls() {
  const cv = $("cv"), touch = new Map(), spot = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }; let last = null, pinch = 0;
  cv.addEventListener("pointerdown", (e) => { sound.start(); const p = spot(e); touch.set(e.pointerId, p); cv.setPointerCapture(e.pointerId); if (touch.size === 2) { dragging = null; const [a, b] = [...touch.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]); return; } if (!locked && world.hits(...p)) { dragging = { y: p[1], from: W.loadY }; cv.className = "grab"; } else { last = p; cv.className = "turn"; } });
  cv.addEventListener("pointermove", (e) => { const p = spot(e); if (!touch.has(e.pointerId)) { cv.className = !locked && world.hits(...p) ? "grab" : ""; return; } touch.set(e.pointerId, p); if (touch.size === 2) { const [a, b] = [...touch.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > 0) world.zoom(pinch / d); pinch = d; return; } if (dragging) moveTo(dragging.from - (p[1] - dragging.y) * world.unitsPerPixel()); else if (last) { world.rotate(p[0] - last[0], p[1] - last[1]); last = p; } });
  for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, (e) => { touch.delete(e.pointerId); released(); last = null; cv.className = ""; });
  cv.addEventListener("wheel", (e) => { e.preventDefault(); world.zoom(e.deltaY > 0 ? 1.08 : 0.926); }, { passive: false });
  cv.addEventListener("keydown", (e) => { const k = e.key; if (k === "ArrowLeft") world.rotate(18, 0); else if (k === "ArrowRight") world.rotate(-18, 0); else if (k === "ArrowUp" || k === "ArrowDown") { if (!locked) moveTo(W.goalY + (k === "ArrowUp" ? 0.25 : -0.25)); } else return; e.preventDefault(); });
  for (const [id, dir] of [["up", 1], ["down", -1]]) { const b = $(id); b.addEventListener("pointerdown", () => { sound.start(); hold = dir; }); for (const n of ["pointerup", "pointerleave", "pointercancel", "blur"]) b.addEventListener(n, released);
    b.addEventListener("touchend", (e) => { if (e.cancelable) e.preventDefault(); }); b.addEventListener("click", (e) => { if (e.detail === 0 && !locked) moveTo(W.goalY + dir * 0.6); }); b.addEventListener("contextmenu", (e) => e.preventDefault()); }
  $("zin").onclick = () => world.zoom(0.85); $("zout").onclick = () => world.zoom(1.17); $("home").onclick = () => world.look(W.ship.on ? "ship" : "");
  $("sound").onclick = () => $("sound").setAttribute("aria-pressed", String(sound.toggle()));
}

/* ── Іске қосу ── */
async function boot() {
  try { await Promise.race([Promise.all([document.fonts.load("800 82px Onest", "FАа"), document.fonts.load("700 150px Onest", "0,9 Н")]), wait(1800)]); } catch { /* қаріп жүктелмесе, жүйелік қаріп қолданылады */ }
  try { world = createWorld($("cv")); } catch { $("load").textContent = "Бұл құрылғыда 3D ашылмады. Браузерді жаңартып немесе басқа құрылғыдан кіріп көр."; return; }
  W = world.W; const box = $("view"), fit = () => { const r = box.getBoundingClientRect(); if (r.width && r.height) world.resize(r.width, r.height); }; new ResizeObserver(fit).observe(box); fit(); world.look(""); world.setLoad(LOADS.concrete); loadName = "concrete"; controls(); open(0); $("load").remove();
  let before = performance.now(), slow = 0, ratio = world.renderer.getPixelRatio();
  world.renderer.setAnimationLoop((now) => {
    const raw = (now - before) / 1000, dt = Math.min(0.05, Math.max(0, raw)); before = now; if (hold && !locked) moveTo(W.loadY + hold * 0.35); world.update(dt); meters(); noises(now);
    for (let i = waiting.length; i--;) if (waiting[i].id === run && waiting[i].test()) waiting.splice(i, 1)[0].ok();
    slow = raw > 0.034 && raw < 0.5 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45 && ratio > 0.7) { slow = 0; ratio *= 0.75; world.renderer.setPixelRatio(ratio); fit(); }
  });
  window.__lab = { world, open, get index() { return index; }, get locked() { return locked; } };
}
boot();
