import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import { LAY, POSTS, RESISTORS, HOME, SOCKET, LEVER, METERS, project, dialFace, leverSvg } from "./shared.mjs";

export const W = 1000, H = 540, TOP = 40;
const TABLE = { x: -34, y: -2, w: 698, d: 312, r: 7 };
export const P = k.fitProjection([...k.boxCorners(TABLE, -20, 0), [166, 34, 128], [0, 26, 110], [500, 34, 128]], W, 590, { pad: 18, azimuth: 69, elevation: 31 });

const S = (paths, cls, style = {}) => k.solidSvg(paths, { className: `m-${cls}`, crease: "lo", tone: "mid", ...style });
const Ln = (d, cls = "", style = {}) => `<g class="m-${cls}">${k.lineSvg(d, style)}</g>`;
const box = (plan, z, h, cls, bevel = 0.8, steps = 5, style) => S(k.slabOf(plan, z, h, P, steps, bevel), cls, style);
const halo = (plan, h = 4) => `<path class="iso-halo" d="${k.haloOf(plan, 0, h, P)}"/>`;
const onFront = (x, y, z, body) => `<g transform="${k.sideMatrix([x, y], z, P, "left")}">${body}</g>`;
const onLid = (x, y, z, body) => `<g transform="${k.topMatrix([x, y], z, P, "x")}">${body}</g>`;
const screws = (pts, z) => pts.map(([x, y]) => S(k.cylinder(x, y, 1.9, z, 0.7, P, 12), "steel", { crease: "none" }) + `<path class="slot" d="${k.lineOnTop([x - 1.2, y - 0.6], [x + 1.2, y + 0.6], z + 0.7, P)}"/>`).join("");
const along = (o) => G.frameOf(o, [1, 0, 0], [0, 1, 0], [0, 0, 1]);
const outward = (o) => G.frameOf(o, [0, 1, 0], [1, 0, 0], [0, 0, 1]);

const CAP = { "+": "red", "-": "blue", "1": "brass", "2": "brass" };
function post(name) {
  const [x, y, z] = POSTS[name], cls = CAP[name[1]];
  return S(k.cylinder(x, y, 6.4, z - 15, 2.2, P, 24), "steel", { crease: "none" })
    + S(k.cylinder(x, y, 3, z - 13, 5, P, 18), "steel", { crease: "none" })
    + S(k.cylinder(x, y, 6, z - 9, 7, P, 26, 0.7), cls) + Ln(k.knurl(x, y, 6, z - 9, z - 2, 22, P), cls)
    + S(k.cylinder(x, y, 2.6, z - 2, 2, P, 16), "steel", { crease: "none" });
}

function table() {
  const out = [];
  for (const [x, y] of [[-14, 290], [642, 290], [642, 18]]) out.push(box({ x: x - 11, y: y - 9, w: 22, d: 18, r: 1 }, -240, 222, "leg", 0));
  out.push(box({ x: TABLE.x + 14, y: TABLE.y + 12, w: TABLE.w - 28, d: TABLE.d - 24, r: 2 }, -46, 28, "leg", 0));
  out.push(box(TABLE, -18, 18, "wood", 1.6, 8, { crease: "mid" }));
  const seam = k.sideSeam(TABLE, -4, P, 8);
  out.push(Ln(seam, "wood", { tone: "lo" }));
  for (let i = 1; i < 6; i++) out.push(Ln(k.lineOnTop([TABLE.x, TABLE.y + i * 52], [TABLE.x + TABLE.w, TABLE.y + i * 52], 0, P), "wood", { tone: "faint" }));
  const grain = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 46; i++) { const x = TABLE.x + 20 + rnd() * 600, y = TABLE.y + 6 + rnd() * 300, l = 20 + rnd() * 70; if (x + l < TABLE.x + TABLE.w - 8) grain.push(k.lineOnTop([x, y], [x + l, y], 0, P)); }
  out.push(`<path class="grain" d="${grain.join("")}"/>`);
  return out.join("");
}

function supply() {
  const b = LAY.supply, f = b.y + b.d, out = [halo({ ...b, d: b.d + 22, r: 4 })];
  out.push(box({ x: b.x + 6, y: b.y + 5, w: b.w - 12, d: b.d - 8, r: 2 }, 0, 4, "rubber", 0));
  out.push(box({ x: b.x + 4, y: f - 2, w: b.w - 8, d: 24, r: 3 }, 2, 14, "enamel-d", 0.8));
  out.push(box({ ...b, r: 5 }, 3, b.h - 3, "enamel", 1.4, 6));
  const vents = []; for (let i = 0; i < 7; i++) vents.push(k.planOutline({ x: b.x + 22 + i * 12, y: b.y + 14, w: 5, d: 32, r: 2.4 }, b.h, P, 4));
  out.push(`<path class="vent" d="${vents.join("")}"/>`);
  out.push(screws([[b.x + 8, b.y + 8], [b.x + b.w - 8, b.y + 8], [b.x + 8, f - 8], [b.x + b.w - 8, f - 8]], b.h));
  let scale = "";
  for (let i = 0; i <= 12; i++) { const t = (-135 + i * 22.5) * Math.PI / 180, big = i % 2 === 0, p = (r) => `${(48 + Math.sin(t) * r).toFixed(1)} ${(44 - Math.cos(t) * r).toFixed(1)}`;
    scale += `<path class="panel-tick" d="M${p(25)}L${p(big ? 29.5 : 27.5)}"/>`; if (big) { const [x, y] = p(34).split(" "); scale += `<text class="panel-num" x="${x}" y="${+y + 2.6}">${i / 2}</text>`; } }
  out.push(onFront(b.x, f, b.h, `<rect class="panel" x="6" y="6" width="112" height="74" rx="3"/>${scale}<text class="panel-name" x="103" y="70">В</text><circle class="lamp-ring" cx="103" cy="20" r="5.4"/><circle class="lamp" data-lamp cx="103" cy="20" r="3.8"/><g data-fuse tabindex="0" role="button" aria-label="Сақтандырғышты қайта қосу"><rect class="fuse-seat" x="95" y="36" width="16" height="16" rx="2.5"/><rect class="fuse-cap" x="97.4" y="38.4" width="11.2" height="11.2" rx="1.6"/></g>`));
  const c = [b.x + 48, f, b.h - 44];
  out.push(`<g data-knob tabindex="0" role="slider" aria-label="Кернеу тұтқасы" aria-valuemin="0" aria-valuemax="6">`
    + S(G.disc(0, 3, 21, outward(c), P), "rubber") + S(G.disc(3, 13, 18, outward(c), P, { bevel: 1.2 }), "knob") + Ln(G.ribsOf(outward(c), 3, 13, 18, 40, P), "knob", { tone: "lo" })
    + onFront(c[0], f + 13, c[2], `<g data-knob-mark><circle r="13.5" class="knob-face"/><path class="knob-mark" d="M0 -5L0 -15.5"/></g>`) + `</g>`);
  out.push(onFront(b.x + 4, f + 22, 16, `<text class="mark plus" x="26" y="11">+</text><text class="mark" x="90" y="11">−</text>`));
  return out.join("") + post("S+") + post("S-");
}

function meter(kind) {
  const b = kind === "A" ? LAY.amps : LAY.volts, f = b.y + b.d, out = [halo({ ...b, d: b.d + 22, r: 4 })];
  out.push(box({ x: b.x - 4, y: b.y - 4, w: b.w + 8, d: b.d + 28, r: 5 }, 0, 6, "graph-d", 1, 6));
  out.push(box({ x: b.x + 4, y: f - 2, w: b.w - 8, d: 24, r: 3 }, 6, 10, "graph", 0.8));
  out.push(box({ ...b, r: 6 }, 6, b.h - 6, "graph", 1.6, 7));
  out.push(Ln(k.sideSeam({ ...b, r: 6 }, 22, P, 7), "graph", { tone: "lo" }));
  out.push(screws([[b.x + 9, b.y + 9], [b.x + b.w - 9, b.y + 9], [b.x + 9, f - 9], [b.x + b.w - 9, f - 9]], b.h));
  /* көтергіш тұтқа */
  const hx = b.x + b.w / 2, hy = b.y + b.d / 2;
  out.push(box({ x: hx - 26, y: hy - 3, w: 5, d: 6, r: 1 }, b.h, 7, "steel", 0) + box({ x: hx + 21, y: hy - 3, w: 5, d: 6, r: 1 }, b.h, 7, "steel", 0) + box({ x: hx - 29, y: hy - 4, w: 58, d: 8, r: 3 }, b.h + 7, 4, "rubber", 0.5));
  out.push(onFront(b.x + 5, f, b.h - 5, `<rect class="bezel" x="0" y="0" width="136" height="84" rx="5"/><g transform="translate(3 3)">${dialFace(kind, { fine: kind === "A" })}</g><path class="glass" d="M8 6L52 6L22 80L8 80Z"/>`));
  out.push(onFront(b.x + 5, f + 0.4, b.h - 90, `<circle class="zero-seat" cx="68" cy="5" r="4"/><path class="zero-slot" d="M65.4 6.2L70.6 3.8"/>`));
  out.push(onFront(b.x + 4, f + 22, 16, `<text class="mark plus" x="30" y="8.6">+</text><text class="mark" x="108" y="8.6">−</text>`));
  return `<g data-meter="${kind}">${out.join("")}${post(kind + "+")}${post(kind + "-")}</g>`;
}

function key() {
  const b = LAY.key, [hx, hy, hz] = LEVER.hinge, tip = hx - 46;
  return halo({ ...b, r: 4 }) + box({ ...b, r: 5 }, 0, b.h, "bakelite", 1.2, 6) + Ln(k.planOutline(k.insetPlan({ ...b, r: 5 }, 4), b.h, P), "bakelite", { tone: "lo" })
    + screws([[b.x + 8, b.y + 8], [b.x + b.w - 8, b.y + 8], [b.x + 8, b.y + b.d - 8], [b.x + b.w - 8, b.y + b.d - 8]], b.h)
    + `<path class="strip" d="${k.onTop([[b.x + 12, hy - 3], [tip + 4, hy - 3], [tip + 4, hy + 3], [b.x + 12, hy + 3]], b.h + 0.2, P, true)}${k.onTop([[hx, hy - 3], [b.x + 100, hy - 3], [b.x + 100, hy + 3], [hx, hy + 3]], b.h + 0.2, P, true)}"/>`
    + box({ x: tip - 5, y: hy - 6, w: 10, d: 3, r: 0.4 }, b.h, 17, "brass", 0) + box({ x: hx - 5, y: hy - 7, w: 10, d: 3, r: 0.4 }, b.h, 18, "brass", 0)
    + post("K1") + `<g data-key tabindex="0" role="switch" aria-checked="false" aria-label="Кілт"><path d="${k.onTop([[b.x + 24, b.y - 4], [b.x + 92, b.y - 4], [b.x + 92, b.y + b.d + 4], [b.x + 24, b.y + b.d + 4]], 44, P, true)}" fill="transparent"/><path d="${k.onTop([[b.x + 24, b.y - 4], [b.x + 92, b.y - 4], [b.x + 92, b.y + b.d + 4], [b.x + 24, b.y + b.d + 4]], 10, P, true)}" fill="transparent"/><g data-lever>${leverSvg(LEVER.open, P)}</g></g>`
    + box({ x: tip - 5, y: hy + 3.4, w: 10, d: 3, r: 0.4 }, b.h, 11, "brass", 0) + box({ x: hx - 5, y: hy + 4, w: 10, d: 3, r: 0.4 }, b.h, 18, "brass", 0) + post("K2");
}

const HALF = 42;
function tray() {
  const b = LAY.tray, out = [halo({ ...b, r: 5 }), box({ ...b, r: 6 }, 0, b.h, "tray", 1.2, 6), Ln(k.planOutline(k.insetPlan({ ...b, r: 6 }, 5), b.h, P), "tray", { tone: "lo" })];
  HOME.forEach(([x, y, z]) => { for (const dx of [-26, 26]) out.push(box({ x: x + dx - 3, y: y - 13, w: 6, d: 26, r: 1 }, b.h, 5, "tray-d", 0.4)); });
  return out.join("");
}
function stand() {
  const b = LAY.stand, [x, y, z] = SOCKET, out = [halo({ ...b, r: 4 }), box({ ...b, r: 5 }, 0, b.h, "bakelite", 1.2, 6), Ln(k.planOutline(k.insetPlan({ ...b, r: 5 }, 4), b.h, P), "bakelite", { tone: "lo" })];
  out.push(`<path class="strip" d="${[-1, 1].map((s) => k.onTop([[x + s * 65, y - 3], [x + s * 44, y - 3], [x + s * 44, y + 3], [x + s * 65, y + 3]], b.h + 0.2, P, true)).join("")}"/>`);
  for (const s of [-1, 1]) out.push(box({ x: x + s * 44 - 4, y: y - 9, w: 8, d: 18, r: 1 }, b.h, 3, "brass", 0) + box({ x: x + s * 44 - 3, y: y - 9, w: 6, d: 3, r: 0.5 }, b.h + 3, 17, "brass", 0));
  return out.join("") + post("R1") + post("R2");
}
/* Резистор бөлшегі (0,0,0) нүктесінде сызылады, кейін жылжытылады */
function piece({ id, ohm, turns }) {
  const out = [];
  if (ohm) {
    const F = along([0, 0, 0]);
    out.push(S(G.disc(-HALF - 7, HALF + 7, 3, F, P), "brass", { crease: "none" }));
    out.push(S(G.solidOf([[-HALF, 10], [-HALF + 7, 10], [-HALF + 7, 12], [HALF - 7, 12], [HALF - 7, 10], [HALF, 10]], F, P, { bevel: 0 }), "ceramic", { crease: "none" }));
    const arcs = []; for (let i = 0; i < turns; i++) { const s = -31 + 62 * i / (turns - 1); if (Math.abs(s) > 0) arcs.push(G.arcOf(F, s, 12.3, P)); }
    out.push(`<path class="winding" style="stroke-width:${ohm === 5 ? 3 : ohm === 10 ? 1.9 : 1.1}" d="${arcs.join("")}"/>`);
    out.push(onFront(-19, 12.4, 8, `<rect class="tag" width="38" height="14" rx="2.5"/><text class="tag-text" x="19" y="11">${ohm} Ом</text>`));
  } else {
    out.push(S(G.disc(-HALF - 7, HALF + 7, 3, along([0, 0, 0]), P), "brass", { crease: "none" }));
    out.push(box({ x: -36, y: -13, w: 72, d: 26, r: 3 }, -11, 24, "mystery", 1, 5));
    out.push(onFront(-36, 13, 13, `<text class="mystery-text" x="36" y="20">?</text>`));
  }
  return `<g data-piece="${id}" tabindex="0" role="button" aria-label="${ohm ? `Резистор ${ohm} Ом` : "Жұмбақ резистор"}">${out.join("")}</g>`;
}

const mix = (hex, to, t) => "#" + [1, 3, 5].map((i) => { const a = parseInt(hex.slice(i, i + 2), 16), b = parseInt(to.slice(i, i + 2), 16); return Math.round(a + (b - a) * t).toString(16).padStart(2, "0"); }).join("");
const PAINT = { wood: "#e3bd85", leg: "#c89a60", enamel: "#3f6fa8", "enamel-d": "#335b8c", graph: "#3b4148", "graph-d": "#2c3136", rubber: "#24282c", knob: "#e9ecef", bakelite: "#4a2c22", brass: "#d9a441", steel: "#c3c9ce", red: "#d8352f", blue: "#2b57c4", ceramic: "#f0ece2", tray: "#7fae93", "tray-d": "#5f9176", mystery: "#7a4fb0" };
export const PAINT_CSS = Object.entries(PAINT).map(([n, c]) => {
  const lum = parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11, dark = lum < 90, ink = "#10151c";
  return `.m-${n}{--anatomy-paper:${c};--anatomy-top:${mix(c, "#ffffff", dark ? 0.17 : 0.24)};--anatomy-shade-0:${mix(c, ink, 0.34)};--anatomy-shade-1:${mix(c, ink, 0.2)};--anatomy-shade-2:${mix(c, ink, 0.08)};--anatomy-shade-3:${mix(c, "#ffffff", 0.06)};--anatomy-hi:${mix(c, ink, 0.72)};--anatomy-mid:${mix(c, ink, 0.6)};--anatomy-lo:${mix(c, ink, 0.36)};--anatomy-faint:${mix(c, ink, 0.18)}}`;
}).join("\n");

export const PIECE_AT = Object.fromEntries(RESISTORS.map((r, i) => [r.id, k.translateAlong(P, HOME[i])]));
export const benchSvg = () => `<svg class="iso-svg" id="bench" viewBox="0 ${TOP} ${W} ${H - TOP}" role="group" aria-label="Зертханалық үстел: қорек көзі, амперметр, вольтметр, кілт, резисторлар">
${table()}${supply()}${meter("A")}${meter("V")}${tray()}${key()}${stand()}
<g id="pieces">${RESISTORS.map((r) => piece(r).replace("<g ", `<g transform="${PIECE_AT[r.id]}" `)).join("")}</g>
<g id="wires"></g><g id="draft"></g><g id="spark"></g><g id="hits"></g></svg>`;
