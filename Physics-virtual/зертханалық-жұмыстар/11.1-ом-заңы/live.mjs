import { solve, works, diagnose, joined, fitsReading, PLAN } from "./model.mjs";
import { project, POSTS, HOME, SOCKET, RESISTORS, LEVER, METERS, needleAngle, leverSvg, kz } from "./shared.mjs";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const bench = $("#bench"), stage = $("#stage"), paper = $("#paper");
const CALM = matchMedia("(prefers-reduced-motion:reduce)").matches;
const UNKNOWN = [6, 8, 12, 15], VOLT_COLUMNS = [1, 2, 3, 4, 5], OHM_COLUMNS = [5, 10, 20], FIXED_VOLTS = 6;
const STEPS = ["Жина", "I мен U", "I мен R", "Заң", "Жұмбақ"];
const fresh = () => ({
  step: 0, volts: 0, closed: false, fused: false, mounted: "r1", wires: [], selected: null, cut: -1, mistakes: 0,
  byVolts: {}, byOhms: {}, asked: {}, law: [], predicted: false, checked: false, found: false, mystery: UNKNOWN[Math.floor(Math.random() * UNKNOWN.length)], last: null,
});
let S = fresh(), now = { amps: 0, volts: 0, load: 0, source: 0, flows: [] }, noteTimer = 0;
const pairs = () => S.wires.map((w) => [w.a, w.b]);
const ohms = () => (S.mounted === "rx" ? S.mystery : S.mounted ? RESISTORS.find((r) => r.id === S.mounted).ohm : null);
const reads = (u) => Math.abs(now.volts - u) < 0.03;

/* ── Дыбыс ── */
let audio = null, sounding = true;
function sound(kind) {
  if (!sounding) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const t = audio.currentTime, gain = audio.createGain(); gain.connect(audio.destination);
    const [from, to, time, level, type] = { click: [1900, 500, 0.04, 0.12, "square"], plug: [420, 260, 0.07, 0.16, "triangle"], write: [900, 1300, 0.09, 0.05, "sine"], good: [620, 990, 0.28, 0.1, "sine"], bad: [220, 130, 0.22, 0.12, "triangle"], zap: [2600, 60, 0.45, 0.2, "sawtooth"] }[kind];
    const o = audio.createOscillator(); o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(to, t + time);
    gain.gain.setValueAtTime(level, t); gain.gain.exponentialRampToValueAtTime(0.0001, t + time); o.connect(gain); o.start(t); o.stop(t + time);
  } catch { sounding = false; }
}

/* ── Хабарлама ── */
function note(text, mood = "", time = 6500) {
  const n = $("#note"); clearTimeout(noteTimer); n.hidden = !text; n.textContent = text; n.className = `note ${mood}`;
  if (text) noteTimer = setTimeout(() => { n.hidden = true; }, time);
}
const WHY = {
  short: "Қысқа тұйықталу! Ток резисторды айналып өтті де, тым күшейіп кетті. Сақтандырғыш тізбекті ажыратты.",
  "amps-reversed": "Амперметр тілі нөлден солға кетті: «+» пен «−» сымдарын ауыстыр.",
  "volts-reversed": "Вольтметр тілі нөлден солға кетті: «+» пен «−» сымдарын ауыстыр.",
  "volts-in-series": "Вольтметр тізбектей тұр. Оның кедергісі өте үлкен, сондықтан ток жүрмейді. Оны резистордың екі ұшына жалға.",
};

/* ── Тізбек күйі ── */
let warned = "";
function update({ draw = true } = {}) {
  const input = { volts: S.volts, closed: S.closed, r: ohms(), wires: pairs() };
  const why = diagnose({ ...input, fused: S.fused });
  if (why === "short") {
    S = { ...S, fused: true, mistakes: S.mistakes + 1 }; sound("zap"); spark(); note(WHY.short, "bad", 11000); warned = "short";
  } else if (WHY[why] && why !== warned) { warned = why; note(WHY[why], "bad", 9000); } else if (!why) warned = "";
  now = solve({ ...input, fused: S.fused });
  if (S.step === 3 && S.predicted && !S.checked && S.mounted === "r3" && reads(4) && Math.abs(now.amps - 0.2) < 0.004) { S = { ...S, checked: true }; sound("good"); }
  if (draw) drawWires();
  drawControls(); drawTask(); drawPaper();
}
function drawControls() {
  const k = $("#keyBtn"), b = $("[data-key]"), knob = $("[data-knob]");
  k.setAttribute("aria-pressed", S.closed); k.textContent = S.closed ? "Кілт қосулы" : "Кілтті қосу"; b.setAttribute("aria-checked", S.closed);
  $("#volt").value = S.volts; $("#volt").setAttribute("aria-valuetext", `${kz(S.volts, 1)} вольт`); knob.setAttribute("aria-valuenow", S.volts);
  $("[data-knob-mark]").setAttribute("transform", `rotate(${-135 + S.volts * 45})`);
  $("[data-lamp]").classList.toggle("on", S.volts > 0 && !S.fused); $("[data-fuse]").classList.toggle("blown", S.fused); $("#fuseBtn").hidden = !S.fused;
  $("#flatA").setAttribute("aria-label", `Амперметр: ${kz(now.amps, 2)} ампер`); $("#flatV").setAttribute("aria-label", `Вольтметр: ${kz(now.volts, 1)} вольт`);
  const heat = Math.min(1, now.load * now.load * (ohms() || 0) / 7.2);
  $$("[data-piece]").forEach((p) => { const on = p.dataset.piece === S.mounted && heat > 0.08; p.toggleAttribute("data-heat", on); p.style.setProperty("--heat", on ? heat.toFixed(2) : 0); });
}
const setKey = (closed) => { if (S.closed === closed) return; S = { ...S, closed }; sound("click"); update({ draw: false }); };
const setVolts = (v) => { const volts = Math.min(6, Math.max(0, Math.round(v * 2) / 2)); if (volts === S.volts) return; S = { ...S, volts }; sound("click"); update({ draw: false }); };
const resetFuse = () => { if (!S.fused) return; S = { ...S, fused: false, closed: false }; note(""); sound("click"); update(); };

/* ── Сымдар ── */
const tip = (t) => { const [x, y, z] = POSTS[t]; return project([x, y, z - 5], P); };
const SVGNS = "http://www.w3.org/2000/svg";
function sagOf(a, b) { return 16 + Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.24; }
function wirePath(p, q) { const s = sagOf(p, q), n = (v) => v.toFixed(1); return `M${n(p[0])} ${n(p[1])}C${n(p[0] + (q[0] - p[0]) * 0.12)} ${n(p[1] + s)} ${n(q[0] - (q[0] - p[0]) * 0.12)} ${n(q[1] + s)} ${n(q[0])} ${n(q[1])}`; }
const paint = (a, b) => (/\+/.test(a + b) ? "red" : /-/.test(a + b) ? "blue" : "green");
function drawWires() {
  $("#wires").innerHTML = S.wires.map((w, i) => {
    const d = wirePath(tip(w.a), tip(w.b));
    return `<g class="wire ${paint(w.a, w.b)}" data-wire="${i}"><path class="sh" d="${d}" transform="translate(3 7)"/><path class="cs" d="${d}"/><path class="bd" d="${d}"/><path class="hl" d="${d}" transform="translate(-.6 -1.3)"/><path class="fl" d="${d}"/><path d="${d}" stroke="transparent" stroke-width="20"/></g>`;
  }).join("");
  if (S.cut >= 0 && S.wires[S.cut]) {
    const path = $(`[data-wire="${S.cut}"] .bd`), m = path.getPointAtLength(path.getTotalLength() / 2);
    $("#wires").insertAdjacentHTML("beforeend", `<g class="cut" role="button" tabindex="0" aria-label="Сымды алып тастау" transform="translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})"><circle r="14"/><path d="M-5 -5L5 5M5 -5L-5 5"/></g>`);
  }
}
function plug(a, b) {
  if (a === b) return;
  if (S.wires.some((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a))) { note("Бұл екі клемма жалғанып тұр."); S = { ...S, selected: null }; return drawTask(); }
  S = { ...S, wires: [...S.wires, { a, b }], selected: null, cut: -1 }; sound("plug"); update();
}
const unplug = (i) => { S = { ...S, wires: S.wires.filter((_, j) => j !== i), cut: -1 }; sound("plug"); update(); };
let assembling = 0;
function assemble(slow = true) {
  clearInterval(assembling); assembling = 0;
  const all = PLAN.map(([a, b]) => ({ a, b })); S = { ...S, wires: slow && !CALM ? [] : all, fused: false, closed: false, selected: null, cut: -1 }; note(""); update();
  if (!slow || CALM) return;
  let i = 0; assembling = setInterval(() => { S = { ...S, wires: [...S.wires, all[i++]] }; sound("plug"); if (i >= all.length) { clearInterval(assembling); assembling = 0; } update(); }, 260);
}

/* Кілт пен резистордың екі жағы тең, сондықтан айналдырып жалғаса да дұрыс */
const swapEnds = (t, key, res) => (key && /^K/.test(t) ? (t === "K1" ? "K2" : "K1") : res && /^R/.test(t) ? (t === "R1" ? "R2" : "R1") : t);
function progress() {
  const w = pairs(); let best = null;
  for (const key of [false, true]) for (const res of [false, true]) {
    const plan = PLAN.map((p) => p.map((t) => swapEnds(t, key, res))), ok = plan.map(([a, b]) => joined(w, a, b)), n = ok.filter(Boolean).length;
    if (!best || n > best.n) best = { plan, ok, n };
  }
  const done = works(w); return { ...best, ok: done ? best.ok.map(() => true) : best.ok, done };
}

/* ── Тапсырма жолы ── */
const JOIN_TEXT = [
  "Қорек көзінің «+» клеммасын кілтпен жалға: клеммадан клеммаға сүйре.", "Кілттің екінші клеммасын амперметрдің «+» клеммасына жалға.", "Амперметрдің «−» клеммасын резистормен жалға.",
  "Резистордың екінші ұшын қорек көзінің «−» клеммасына жалға.", "Енді вольтметр. Оның «+» клеммасын резистордың бір ұшына жалға.", "Вольтметрдің «−» клеммасын резистордың екінші ұшына жалға.",
];
const nameOf = (id) => (id === "rx" ? "жұмбақ «?» резисторды" : `${RESISTORS.find((r) => r.id === id).ohm} Ом резисторды`);
const mount = (id) => (S.mounted === id ? null : { text: `${S.closed ? "Кілтті ажырат та, " : ""}${S.closed ? nameOf(id) : nameOf(id).replace(/^./, (c) => c.toUpperCase())} тұғырға қой.`, tap: id });
const power = (u) => (!S.closed ? { text: "Кілтті қос." } : S.volts !== u ? { text: `Кернеуді ${u} В-қа қой.` } : null);
function guide() {
  if (S.fused) return { text: "Қате сымды түртіп алып таста, сосын сақтандырғышты қайта қос." };
  const p = progress();
  if (S.step === 0) {
    if (p.done) return { text: "Тізбек дайын! Енді өлшейміз.", next: "Келесі" };
    const i = p.ok.indexOf(false);
    return i < 0 ? { text: "Бір сым артық. Керек емес сымды түртіп алып таста." } : { text: JOIN_TEXT[i], want: p.plan[i] };
  }
  if (!p.done && !assembling) return { text: "Тізбек үзілді. Сымдарды қайта жалға.", next: "Дайын тізбек", run: () => assemble() };
  if (S.step === 1) {
    if (Object.keys(S.byVolts).length === VOLT_COLUMNS.length) return S.asked.u ? { text: "Бірінші заңдылық табылды!", next: "Келесі" } : { text: "Графикке қара да, сұраққа жауап бер." };
    const hold = mount("r1"); if (hold) return hold;
    if (S.closed && VOLT_COLUMNS.includes(S.volts) && S.byVolts[S.volts] === undefined) return { text: "Амперметр нешені көрсетіп тұр? Дәптерге жаз." };
    return power(VOLT_COLUMNS.find((u) => S.byVolts[u] === undefined));
  }
  if (S.step === 2) {
    if (Object.keys(S.byOhms).length === OHM_COLUMNS.length) return S.asked.r ? { text: "Екінші заңдылық табылды!", next: "Келесі" } : { text: "Графикке қара да, сұраққа жауап бер." };
    const free = OHM_COLUMNS.includes(ohms()) && S.mounted !== "rx" && S.byOhms[ohms()] === undefined;
    return (free ? null : mount(RESISTORS.find((r) => r.ohm === OHM_COLUMNS.find((o) => S.byOhms[o] === undefined)).id)) || power(FIXED_VOLTS) || { text: "Амперметр нешені көрсетіп тұр? Дәптерге жаз." };
  }
  if (S.step === 3) {
    if (S.law.length < 2) return { text: "U мен R-ді өз орнына қой." };
    if (!S.predicted) return { text: "Заңмен есепте: ток күші қанша болады?" };
    if (S.checked && p.done) return { text: "Аспап та 0,2 А көрсетті. Заң дұрыс!", next: "Келесі" };
    return mount("r3") || power(4) || { text: "Амперметрге қара." };
  }
  if (S.found) return { text: "Зертханалық жұмыс бітті!", next: "Қайта бастау", run: restart };
  return mount("rx") || (!S.closed ? { text: "Кілтті қос." } : S.volts < 3 ? { text: "Кернеуді өзің таңда, 3 В-тан кем болмасын: тіл көбірек ауытқыса, дәлірек оқылады." } : { text: "U мен I-ді аспаптардан оқы да, R-ді есепте." });
}
function drawTask() {
  const g = guide(), b = $("#taskBtn");
  $("#taskNo").textContent = S.step + 1; if ($("#taskText").textContent !== g.text) $("#taskText").textContent = g.text;
  b.hidden = !g.next; b.textContent = g.next || ""; b.onclick = g.run || (() => go(S.step + 1));
  $$(".ringer").forEach((r) => { r.classList.toggle("want", !!g.want?.includes(r.dataset.t) && S.selected !== r.dataset.t); r.classList.toggle("sel", S.selected === r.dataset.t); });
  $$("[data-piece]").forEach((p) => p.classList.toggle("tap", g.tap === p.dataset.piece));
}

/* ── Дәптер ── */
const frac = (a, b) => `<span class="frac"><span>${a}</span><i></i><span>${b}</span></span>`;
function chart({ xmax, xstep, ymax, ystep, xname, points, curve }) {
  const x0 = 44, y0 = 196, w = 270, h = 168, X = (v) => x0 + v / xmax * w, Y = (v) => y0 - v / ymax * h, out = [`<rect x="${x0}" y="${y0 - h}" width="${w}" height="${h}" fill="#fff"/>`];
  let grid = ""; for (let i = 0; i <= 12; i++) grid += `M${x0 + i * w / 12} ${y0}V${y0 - h}`; for (let i = 0; i <= 8; i++) grid += `M${x0} ${y0 - i * h / 8}H${x0 + w}`;
  out.push(`<path d="${grid}" stroke="#bcd3ee" fill="none"/>`);
  for (let v = xstep; v <= xmax + 1e-9; v += xstep) out.push(`<text class="s-txt" x="${X(v)}" y="${y0 + 17}" text-anchor="middle">${v}</text>`);
  for (let v = ystep; v <= ymax + 1e-9; v += ystep) out.push(`<text class="s-txt" x="${x0 - 7}" y="${Y(v) + 4}" text-anchor="end">${kz(v, 1)}</text>`);
  out.push(`<path class="s-axis" d="M${x0} ${y0 - h - 14}V${y0}H${x0 + w + 16}M${x0 - 4} ${y0 - h - 6}L${x0} ${y0 - h - 15}L${x0 + 4} ${y0 - h - 6}M${x0 + w + 8} ${y0 - 4}L${x0 + w + 17} ${y0}L${x0 + w + 8} ${y0 + 4}"/><text class="s-txt" x="${x0 + 10}" y="${y0 - h - 6}">I, А</text><text class="s-txt" x="${x0 + w + 16}" y="${y0 + 32}" text-anchor="end">${xname}</text><text class="s-txt" x="${x0 - 9}" y="${y0 + 15}">0</text>`);
  if (curve) { let d = ""; for (let i = 0; i <= 60; i++) { const v = curve.from + (curve.to - curve.from) * i / 60, y = curve.f(v); if (y <= ymax * 1.02) d += `${d ? "L" : "M"}${X(v).toFixed(1)} ${Y(y).toFixed(1)}`; } out.push(`<path class="s-line" d="${d}"/>`); }
  points.forEach(([a, b, isNew]) => out.push(`<circle class="s-pt${isNew ? " new" : ""}" cx="${X(a)}" cy="${Y(b)}" r="5.5"/>`));
  return `<svg viewBox="0 0 340 234" role="img" aria-label="График">${out.join("")}</svg>`;
}
const field = (unit) => `<form class="answer" id="answer"><span>I =</span><input id="read" inputmode="decimal" autocomplete="off" aria-label="Амперметр көрсетуі"><span>${unit}</span><button class="go">Жаз</button></form>`;
const table = (head, row, cols, data, cell) => `<table><tr><th>${head}</th>${cols.map((c) => `<td class="${c === cell ? "now" : ""}">${c}</td>`).join("")}</tr><tr><th>${row}</th>${cols.map((c) => `<td class="${c === cell ? "now" : ""} ${S.last === `${head}${c}` ? "new" : ""}">${data[c] === undefined ? (c === cell ? "?" : "") : kz(data[c], 2).replace(/0$/, "")}</td>`).join("")}</tr></table>`;
const options = (id, list) => (S.asked[id] ? "" : `<div class="opts" data-ask="${id}">${list.map(([t, ok]) => `<button data-ok="${ok ? 1 : ""}">${t}</button>`).join("")}</div>`);

const PAGES = [
  () => {
    const p = progress(), seg = ["M160 195H30V142", "M30 100V45H92", "M128 45H195", "M255 45H320V195H182", "M207 108H176V45", "M243 108H274V45"], next = p.ok.indexOf(false);
    return `<h2>Тізбекті сызба бойынша жина</h2><svg viewBox="0 0 350 235" role="img" aria-label="Тізбек сызбасы">${seg.map((d, i) => `<path class="c-seg ${p.ok[i] ? "ok" : i === next ? "cur" : ""}" d="${d}"/>`).join("")}
      <path class="c-part w" d="M160 178V212M182 187V203M30 142L14 106"/><circle class="c-dot" cx="30" cy="142" r="4"/><circle class="c-dot" cx="30" cy="100" r="4"/>
      <circle class="c-part" cx="110" cy="45" r="18"/><text class="c-txt" x="110" y="51">A</text><circle class="c-part" cx="225" cy="108" r="18"/><text class="c-txt" x="225" y="114">V</text><rect class="c-part" x="195" y="33" width="60" height="24"/><text class="c-txt" x="225" y="51">R</text>
      <text class="c-txt" x="146" y="180">+</text><text class="c-txt" x="196" y="180">−</text><circle class="c-dot" cx="176" cy="45" r="3.6"/><circle class="c-dot" cx="274" cy="45" r="3.6"/></svg>
      <p class="plain">Жалғанды: <b>${p.ok.filter(Boolean).length} / 6</b></p>${p.done ? `<p class="rule">Амперметр тізбектей, вольтметр параллель жалғанады.</p>` : ""}`;
  },
  () => {
    const keys = Object.keys(S.byVolts).map(Number), all = keys.length === VOLT_COLUMNS.length, live = !all && progress().done && S.closed && !S.fused && S.mounted === "r1" && VOLT_COLUMNS.find((u) => reads(u) && S.byVolts[u] === undefined);
    return `<h2>Ток күші кернеуге қалай тәуелді?</h2><p>R = 5 Ом, өзгермейді</p>${table("U, В", "I, А", VOLT_COLUMNS, S.byVolts, live)}${live ? field("А") + `<p class="plain">Амперметрдің бір бөлігі 0,05 А.</p>` : ""}
      ${chart({ xmax: 6, xstep: 1, ymax: 1.2, ystep: 0.3, xname: "U, В", points: keys.map((u) => [u, S.byVolts[u], S.last === `U, В${u}`]), curve: all && { from: 0, to: 6, f: (u) => u / 5 } })}
      ${all ? `<div class="ask"><p>Кернеу 2 есе артса, ток күші…</p>${options("u", [["өзгермейді"], ["2 есе артады", 1], ["2 есе кемиді"]])}</div>` : ""}${S.asked.u ? `<p class="rule">2 есе артады. Ток күші кернеуге тура пропорционал: I ~ U</p>` : ""}`;
  },
  () => {
    const keys = Object.keys(S.byOhms).map(Number), all = keys.length === OHM_COLUMNS.length, live = !all && progress().done && S.closed && !S.fused && reads(FIXED_VOLTS) && S.mounted !== "rx" && now.amps > 0 && S.byOhms[ohms()] === undefined && ohms();
    return `<h2>Ток күші кедергіге қалай тәуелді?</h2><p>U = 6 В, өзгермейді</p>${table("R, Ом", "I, А", OHM_COLUMNS, S.byOhms, live)}${live ? field("А") : ""}
      ${chart({ xmax: 24, xstep: 4, ymax: 1.2, ystep: 0.3, xname: "R, Ом", points: keys.map((r) => [r, S.byOhms[r], S.last === `R, Ом${r}`]), curve: all && { from: 5, to: 24, f: (r) => 6 / r } })}
      ${all ? `<div class="ask"><p>Кедергі 2 есе артса, ток күші…</p>${options("r", [["2 есе артады"], ["өзгермейді"], ["2 есе кемиді", 1]])}</div>` : ""}${S.asked.r ? `<p class="rule">2 есе кемиді. Ток күші кедергіге кері пропорционал: I ~ 1/R</p>` : ""}`;
  },
  () => {
    const [a, b] = S.law, whole = S.law.length === 2, slot = (t) => `<span class="slotx ${t ? "full" : ""}">${t || ""}</span>`;
    return `<h2>Заңды құрастыр</h2><p>Кернеу артса, ток күші артады.<br>Кедергі артса, ток күші кемиді.</p><div class="law" id="law">I = ${frac(slot(a), slot(b))}</div>
      ${whole ? `<p class="rule">Тізбек бөлігіндегі ток күші кернеуге тура, кедергіге кері пропорционал. Бұл — Ом заңы.</p><p>Тексерейік: U = 4 В, R = 20 Ом.</p>${S.predicted ? `<p>I = 4 / 20 = 0,2 А ${S.checked ? `<span class="ok">✓ аспап растады</span>` : ""}</p>` : field("А")}` : `<div class="tiles">${["R", "U"].map((t) => `<button data-tile="${t}" ${S.law.includes(t) ? "disabled" : ""}>${t}</button>`).join("")}</div>`}`;
  },
  () => {
    const on = S.mounted === "rx" && progress().done && reads(S.volts) && now.volts > 2.9 && !S.found, whole = progress().done && S.asked.u && S.asked.r && S.checked, mark = S.mistakes <= 1 ? 5 : S.mistakes <= 4 ? 4 : 3;
    const digit = { 5: "M66 14H34L28 52C44 42 72 50 70 76C68 104 34 106 24 90", 4: "M56 12L20 68H76M58 44V104", 3: "M26 22C40 6 70 14 66 36C64 50 48 54 42 54C60 54 74 64 70 82C64 106 30 104 22 88" }[mark];
    return `<h2>Жұмбақ резистордың кедергісін тап</h2><p>R = U / I</p>${S.found ? `<p class="rule">R = ${S.mystery} Ом. Дұрыс!</p>${!whole ? "" : `<div class="grade"><svg viewBox="0 0 96 116" role="img" aria-label="Баға ${mark}"><path d="${digit}"/></svg><b>${{ 5: "Өте жақсы!", 4: "Жақсы!", 3: "Жаман емес. Қайталап көр!" }[mark]}</b></div>`}`
      : on ? `<form class="answer" id="answer"><span>R =</span><input id="read" inputmode="decimal" autocomplete="off" aria-label="Кедергі"><span>Ом</span><button class="go">Тексеру</button></form>` : ""}`;
  },
];
let painted = "";
function drawPaper(turn = false) {
  const finished = [progress().done, !!S.asked.u, !!S.asked.r, S.checked, S.found];
  $("#tabs").innerHTML = STEPS.map((t, i) => `<button role="tab" aria-selected="${i === S.step}" class="${finished[i] ? "done" : ""}" data-tab="${i}">${t}</button>`).join("");
  const html = PAGES[S.step](); if (html === painted && !turn) return; painted = html;
  const old = $("#read"), kept = old && !turn ? old.value : "", focus = old && document.activeElement === old;
  paper.innerHTML = html; const input = $("#read"); if (input && kept) input.value = kept; if (input && focus) input.focus();
  if (turn && !CALM) { paper.classList.remove("turn"); void paper.offsetWidth; paper.classList.add("turn"); }
}
function wrong(text) { S = { ...S, mistakes: S.mistakes + 1 }; sound("bad"); note(text, "bad"); }
function answer(value) {
  const v = Number(value.replace(",", ".")); if (!value.trim() || !Number.isFinite(v)) return note("Сан жаз, мысалы 0,35.");
  if (S.step === 4) {
    if (!fitsReading(v, now.volts, now.amps)) return wrong("Дәл емес. U мен I-ді шкаладан қайта оқы да, бөл: R = U / I.");
    S = { ...S, found: true };
  } else if (S.step === 3) {
    if (Math.abs(v - 0.2) > 0.004) return wrong("Қайта есепте: 4-ті 20-ға бөл.");
    S = { ...S, predicted: true };
  } else {
    if (Math.abs(v - now.amps) > 0.026) return wrong("Тілге қайта қара: бір бөлік 0,05 А.");
    const amps = Math.round(now.amps * 100) / 100;
    S = S.step === 1 ? { ...S, byVolts: { ...S.byVolts, [S.volts]: amps }, last: `U, В${S.volts}` } : { ...S, byOhms: { ...S.byOhms, [ohms()]: amps }, last: `R, Ом${ohms()}` };
  }
  const input = $("#read"); if (input) { input.value = ""; input.blur(); }
  note(""); sound(S.step > 2 ? "good" : "write"); update({ draw: false });
}
function go(step) {
  if (step > 4) return;
  if (step > 0 && !works(pairs())) assemble(false);
  S = { ...S, step, last: null, closed: false }; note(""); update(); drawPaper(true);
  if (matchMedia("(max-width:1079px)").matches) $("main").scrollIntoView({ block: "start", behavior: CALM ? "auto" : "smooth" });
}
function restart() { clearInterval(assembling); assembling = 0; S = fresh(); note(""); placePieces(); update(); drawPaper(true); }

/* ── Резисторлар ── */
const zero = project([0, 0, 0], P), pieces = {};
const spot = (at) => { const q = project(at, P); return [q[0] - zero[0], q[1] - zero[1]]; };
RESISTORS.forEach((r, i) => { const el = $(`[data-piece="${r.id}"]`), home = spot(HOME[i]); pieces[r.id] = { el, home, at: [...home], goal: home, held: false }; });
function placePieces() { for (const [id, p] of Object.entries(pieces)) p.goal = S.mounted === id ? spot(SOCKET) : p.home; }
function setMounted(id) {
  const live = S.closed && now.load > 0; S = { ...S, mounted: id, closed: live ? false : S.closed };
  if (live) note("Резисторды кілт ажыратулы кезде ауыстырады. Кілтті ажыраттым.");
  sound("plug"); placePieces(); update({ draw: false });
}
const toBench = (e) => { const b = bench.getBoundingClientRect(); return [(e.clientX - b.left) * VIEW[0] / b.width, TOP + (e.clientY - b.top) * VIEW[1] / b.height]; };
for (const [id, p] of Object.entries(pieces)) {
  p.el.style.touchAction = "none"; let from = null, moved = false;
  p.el.addEventListener("pointerdown", (e) => { from = [toBench(e), [...p.at]]; moved = false; p.held = true; $("#pieces").append(p.el); p.el.setPointerCapture(e.pointerId); });
  p.el.addEventListener("pointermove", (e) => { if (!from) return; const [x, y] = toBench(e), dx = x - from[0][0], dy = y - from[0][1]; if (Math.hypot(dx, dy) > 6) moved = true; if (moved) p.at = [from[1][0] + dx, from[1][1] + dy]; });
  const drop = (e) => {
    if (!from) return; from = null; p.held = false; const s = spot(SOCKET);
    if (e.type === "pointercancel") return;
    if (!moved) return setMounted(S.mounted === id ? null : id);
    const near = Math.hypot(p.at[0] - s[0], p.at[1] - s[1]) < 75;
    if (near && S.mounted !== id) setMounted(id); else if (!near && S.mounted === id) setMounted(null);
  };
  p.el.addEventListener("pointerup", drop); p.el.addEventListener("pointercancel", drop);
  p.el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setMounted(S.mounted === id ? null : id); } });
}

/* ── Клеммалар ── */
const TITLE = { S: "Қорек көзі", A: "Амперметр", V: "Вольтметр", K: "Кілт", R: "Резистор" };
$("#hits").innerHTML = Object.keys(POSTS).map((t) => { const [x, y] = tip(t); return `<circle class="ringer" data-t="${t}" cx="${x}" cy="${y}" r="11"/><circle class="hit" data-hit="${t}" cx="${x}" cy="${y}" r="16" tabindex="0" role="button" aria-label="${TITLE[t[0]]}, ${{ "+": "плюс", "-": "минус", 1: "бірінші", 2: "екінші" }[t[1]]} клемма"/>`; }).join("");
const nearest = ([x, y], reach) => Object.keys(POSTS).map((t) => { const [a, b] = tip(t); return [Math.hypot(a - x, b - y), t]; }).sort((a, b) => a[0] - b[0]).find(([d]) => d < reach)?.[1];
function tapTerminal(t) { if (S.selected && S.selected !== t) return plug(S.selected, t); S = { ...S, selected: S.selected === t ? null : t }; drawTask(); }
let pull = null;
$("#hits").addEventListener("pointerdown", (e) => { if (!e.target.dataset.hit) return; const q = toBench(e); pull = { t: nearest(q, 60), from: q, moved: false }; e.target.setPointerCapture(e.pointerId); });
$("#hits").addEventListener("pointermove", (e) => {
  if (!pull) return; const q = toBench(e); if (Math.hypot(q[0] - pull.from[0], q[1] - pull.from[1]) > 9) pull.moved = true;
  if (pull.moved) { const over = nearest(q, 34); $("#draft").innerHTML = `<path d="${wirePath(tip(pull.t), over && over !== pull.t ? tip(over) : q)}"/>`; }
});
const release = (e) => { if (!pull) return; const { t, moved } = pull; pull = null; $("#draft").innerHTML = ""; if (e.type === "pointercancel") return; if (!moved) return tapTerminal(t); const to = nearest(toBench(e), 34); if (to && to !== t) plug(t, to); };
$("#hits").addEventListener("pointerup", release); $("#hits").addEventListener("pointercancel", release);
$("#hits").addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.dataset.hit) { e.preventDefault(); tapTerminal(e.target.dataset.hit); } });
$("#wires").addEventListener("click", (e) => { if (e.target.closest(".cut")) return unplug(S.cut); const w = e.target.closest("[data-wire]"); if (w) { S = { ...S, cut: S.cut === +w.dataset.wire ? -1 : +w.dataset.wire }; drawWires(); } });
$("#wires").addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.closest(".cut")) unplug(S.cut); });

/* ── Кілт, тұтқа, батырмалар ── */
const press = (el, f) => { el.addEventListener("click", f); el.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); };
press($("[data-key]"), () => setKey(!S.closed)); press($("[data-fuse]"), resetFuse);
$("#keyBtn").onclick = () => setKey(!S.closed); $("#fuseBtn").onclick = resetFuse; $("#volt").oninput = (e) => setVolts(+e.target.value);
$("#auto").onclick = () => assemble(); $("#clear").onclick = () => { clearInterval(assembling); assembling = 0; S = { ...S, wires: [], closed: false, selected: null, cut: -1 }; note(""); update(); };
const knob = $("[data-knob]"); let turning = false;
const turnKnob = (e) => { const b = $("[data-knob-mark]").getBoundingClientRect(), a = Math.atan2(e.clientX - b.left - b.width / 2, -(e.clientY - b.top - b.height / 2)) * 180 / Math.PI; if (Math.abs(a) < 165) setVolts((Math.max(-135, Math.min(135, a)) + 135) / 45); };
knob.addEventListener("pointerdown", (e) => { turning = true; knob.setPointerCapture(e.pointerId); }); knob.addEventListener("pointermove", (e) => turning && turnKnob(e));
["pointerup", "pointercancel"].forEach((n) => knob.addEventListener(n, () => { turning = false; }));
knob.addEventListener("keydown", (e) => { const d = { ArrowUp: 0.5, ArrowRight: 0.5, ArrowDown: -0.5, ArrowLeft: -0.5 }[e.key]; if (d) { e.preventDefault(); setVolts(S.volts + d); } });
$("#tabs").addEventListener("click", (e) => { const t = e.target.closest("[data-tab]"); if (t) go(+t.dataset.tab); });
paper.addEventListener("submit", (e) => { e.preventDefault(); answer($("#read").value); });
paper.addEventListener("click", (e) => {
  const o = e.target.closest("[data-ask] button"), t = e.target.closest("[data-tile]");
  if (o) { if (!o.dataset.ok) { o.classList.add("no"); return wrong("Кестедегі сандарды салыстыр."); } S = { ...S, asked: { ...S.asked, [o.parentNode.dataset.ask]: true } }; note(""); sound("good"); update({ draw: false }); }
  if (t) { const law = [...S.law, t.dataset.tile]; if (law[0] === "R") { $("#law").classList.remove("bad"); void $("#law").offsetWidth; $("#law").classList.add("bad"); return wrong("Кедергі артса, ток кемуі керек. Ол бөлімде тұра ма?"); } S = { ...S, law: law.length === 1 ? ["U", "R"] : law }; sound("good"); update({ draw: false }); }
});
$("#sound").onclick = (e) => { sounding = !sounding; e.target.setAttribute("aria-pressed", sounding); };
if (window !== window.parent) $(".tools a").hidden = true;
if (!document.fullscreenEnabled) $("#full").hidden = true;
$("#full").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => { $("#full").hidden = true; });

/* ── Ұшқын ── */
function spark() {
  const [x, y] = project([LEVER.hinge[0] - 46, LEVER.hinge[1], 26], P); let d = "";
  for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, r = i % 2 ? 9 : 26 + (i % 3) * 7; d += `${i ? "L" : "M"}${(x + Math.cos(a) * r).toFixed(1)} ${(y + Math.sin(a) * r).toFixed(1)}`; }
  $("#spark").innerHTML = `<path d="${d}Z"/>`; setTimeout(() => { $("#spark").innerHTML = ""; }, CALM ? 700 : 380);
}

/* ── Электрон лупасы ── */
const lens = $("#lens"), pen = $("#lensCv").getContext("2d"), SIDE = 320;
let eye = { x: 0.1, y: 0.82 }, view = { kind: "", flow: 0, angle: 0, ohm: 0 }, holding = false;
const electrons = Array.from({ length: 26 }, (_, i) => ({ x: (i * 61) % SIDE, y: 72 + (i * 47) % 176, vx: 0, vy: 0 }));
function placeLens() { lens.style.left = `${eye.x * 100}%`; lens.style.top = `${eye.y * 100}%`; lens.classList.toggle("left", eye.x < 0.4); }
function look() {
  const b = bench.getBoundingClientRect(), s = stage.getBoundingClientRect(), x = (eye.x * s.width - (b.left - s.left)) * VIEW[0] / b.width, y = TOP + (eye.y * s.height - (b.top - s.top)) * VIEW[1] / b.height;
  const c = project(SOCKET, P), axis = project([SOCKET[0] + 10, SOCKET[1], SOCKET[2]], P);
  if (S.mounted && Math.hypot((x - c[0]) / 62, (y - c[1]) / 34) < 1) return { kind: "res", flow: now.load, angle: Math.atan2(axis[1] - c[1], axis[0] - c[0]), ohm: ohms() };
  let best = { d: 22 };
  $$("#wires .bd").forEach((path, i) => { const len = path.getTotalLength(); for (let t = 0; t <= 24; t++) { const p = path.getPointAtLength(len * t / 24), d = Math.hypot(p.x - x, p.y - y); if (d < best.d) { const q = path.getPointAtLength(Math.min(len, len * t / 24 + 4)), o = path.getPointAtLength(Math.max(0, len * t / 24 - 4)); best = { d, i, angle: Math.atan2(q.y - o.y, q.x - o.x) }; } } });
  return best.i === undefined ? { kind: "" } : { kind: "wire", flow: now.flows[best.i] || 0, angle: best.angle, ohm: 0 };
}
function drawLens(dt) {
  const c = pen, { kind, flow, angle, ohm } = view; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#eef3f6"; c.fillRect(0, 0, SIDE, SIDE);
  if (!kind) { c.strokeStyle = "#b9c6cf"; c.lineWidth = 5; c.beginPath(); c.arc(160, 160, 46, 0, 7); c.moveTo(196, 196); c.lineTo(232, 232); c.stroke(); return; }
  c.translate(160, 160); c.rotate(angle); c.translate(-160, -160);
  c.fillStyle = kind === "res" ? "#ecd9c2" : "#f7d9b0"; c.fillRect(-90, 62, 500, 196); c.fillStyle = kind === "res" ? "#b89772" : "#d59a55"; c.fillRect(-90, 56, 500, 7); c.fillRect(-90, 257, 500, 7);
  const gap = kind === "wire" ? 80 : ohm < 7 ? 62 : ohm < 11 ? 52 : 43, ions = [], t = performance.now() / 90, shake = CALM ? 0 : 1 + Math.min(4, flow * flow * (ohm || 0.2) * 0.6);
  for (let row = 0, y = 92; y < 246; y += gap * 0.86, row++) for (let x = -60 + (row % 2) * gap / 2; x < 390; x += gap) ions.push([x + Math.sin(t + x * 1.7 + y) * shake, y + Math.cos(t * 1.1 + y * 1.3 + x) * shake]);
  const drift = -flow * 150, heat = 95;
  for (const e of electrons) {
    if (!CALM) { e.vx += (Math.random() - 0.5) * heat * 9 * dt; e.vy += (Math.random() - 0.5) * heat * 9 * dt; e.vx *= 1 - 2.2 * dt; e.vy *= 1 - 2.2 * dt; e.x += (e.vx + drift) * dt; e.y += e.vy * dt; }
    for (const [x, y] of ions) { const dx = e.x - x, dy = e.y - y, d = Math.hypot(dx, dy); if (d < 22 && d > 0) { e.x = x + dx / d * 22; e.y = y + dy / d * 22; const n = (e.vx * dx + e.vy * dy) / d; if (n < 0) { e.vx -= 1.8 * n * dx / d; e.vy -= 1.8 * n * dy / d; } e.vy += (dy >= 0 ? 1 : -1) * Math.min(60, Math.abs(drift)) * 0.5; } }
    if (e.y < 74) { e.y = 74; e.vy = Math.abs(e.vy); } if (e.y > 246) { e.y = 246; e.vy = -Math.abs(e.vy); } if (e.x < -70) e.x += 460; if (e.x > 390) e.x -= 460;
  }
  c.textAlign = "center"; c.textBaseline = "middle"; c.font = "700 20px sans-serif";
  for (const [x, y] of ions) { c.fillStyle = "#e07b39"; c.beginPath(); c.arc(x, y, 14, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillText("+", x, y + 1); }
  for (const e of electrons) { c.fillStyle = "#1f56c9"; c.beginPath(); c.arc(e.x, e.y, 8, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(e.x - 4, e.y - 1.2, 8, 2.4); }
}
const LENS_TEXT = () => (!view.kind ? (innerWidth < 640 ? "Лупа" : "Электрон лупасы: сымға апар") : Math.abs(view.flow) < 0.002 ? "Ток жоқ: электрондар ретсіз қозғалады" : view.kind === "res" ? "Иондар электрондарды тежейді. Бұл — кедергі" : "Ток бар: электрондар «+» полюске қарай ағады");
const moveLens = (e) => { const s = stage.getBoundingClientRect(); eye = { x: Math.min(0.97, Math.max(0.03, (e.clientX - s.left) / s.width)), y: Math.min(0.95, Math.max(0.05, (e.clientY - s.top) / s.height)) }; placeLens(); };
lens.addEventListener("pointerdown", (e) => { holding = true; lens.setPointerCapture(e.pointerId); }); lens.addEventListener("pointermove", (e) => holding && moveLens(e));
["pointerup", "pointercancel"].forEach((n) => lens.addEventListener(n, () => { holding = false; }));
lens.addEventListener("keydown", (e) => { const d = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.03], ArrowDown: [0, 0.03] }[e.key]; if (d) { e.preventDefault(); eye = { x: Math.min(0.97, Math.max(0.03, eye.x + d[0])), y: Math.min(0.95, Math.max(0.05, eye.y + d[1])) }; placeLens(); } });

/* ── Қозғалыс ── */
const needles = { A: { a: 0, v: 0 }, V: { a: 0, v: 0 } }, lever = { a: LEVER.open, shown: null }; let before = performance.now(), tick = 0;
function frame(t) {
  const dt = Math.min(0.04, (t - before) / 1000); before = t; tick++;
  for (const kind of ["A", "V"]) {
    const n = needles[kind], max = METERS[kind].max, goal = Math.max(-0.05 * max, Math.min(1.05 * max, kind === "A" ? now.amps : now.volts)) / max;
    if (CALM) n.a = goal; else for (let i = 0; i < 2; i++) { n.v += ((goal - n.a) * 190 - n.v * 17) * dt / 2; n.a += n.v * dt / 2; }
    const angle = needleAngle(kind, n.a * max).toFixed(2); if (n.shown !== angle) { n.shown = angle; $$(`[data-needle="${kind}"]`).forEach((g) => g.setAttribute("transform", `rotate(${angle} 65 72)`)); }
  }
  const goal = S.closed ? 0 : LEVER.open; lever.a = CALM ? goal : lever.a + (goal - lever.a) * Math.min(1, dt * 16);
  const seen = lever.a.toFixed(3); if (seen !== lever.shown) { lever.shown = seen; $("[data-lever]").innerHTML = leverSvg(lever.a, P); }
  for (const p of Object.values(pieces)) { if (!p.held) p.at = p.at.map((v, i) => (CALM || Math.abs(p.goal[i] - v) < 0.05 ? p.goal[i] : v + (p.goal[i] - v) * Math.min(1, dt * 14))); const m = `translate(${p.at[0].toFixed(1)} ${p.at[1].toFixed(1)})`; if (m !== p.shown) { p.shown = m; p.el.setAttribute("transform", m); } }
  $$("#wires .fl").forEach((f, i) => { const amps = now.flows[i] || 0; f.style.opacity = Math.abs(amps) > 0.004 ? 1 : 0; f.phase = (f.phase ?? 0) - (CALM ? 0 : amps * dt * 130); f.setAttribute("stroke-dashoffset", (f.phase % 17.1).toFixed(2)); });
  if (tick % 8 === 0) { const was = view.kind; view = look(); if (was !== view.kind || tick % 32 === 0) { const s = LENS_TEXT(); if ($("#lensText").textContent !== s) $("#lensText").textContent = s; } }
  drawLens(dt); requestAnimationFrame(frame);
}
function fit() { const s = bench.getBoundingClientRect().width / VIEW[0], r = Math.min(30, Math.max(15, 19 / s)); $$(".hit").forEach((h) => h.setAttribute("r", r.toFixed(1))); }
addEventListener("resize", fit); fit(); placePieces(); placeLens(); update(); requestAnimationFrame(frame);
window.__lab = { get state() { return S; }, get now() { return now; }, tip };
