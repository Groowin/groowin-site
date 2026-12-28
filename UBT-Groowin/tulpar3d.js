/*
  Темір тұлпар: үш өлшемді механикалық ат. Бәрі осы жерде кодпен соғылған, дайын модель файлы жоқ.
    const t = tulpar(THREE)  → { root, set({ wake, run, heart, wing }), tick(dt) }
  Бүйірлік пішіндер нүктелермен сызылып, қалыңдатылған темір табақша болады; қабырғасы сақина, жүрегі тісті доңғалақ.
*/
export function tulpar(THREE) {
  const { PI, sin, cos, max, min, hypot, atan2 } = Math, V2 = (x, y) => new THREE.Vector2(x, y), V3 = (x, y, z) => new THREE.Vector3(x, y, z);
  const metal = (color, rough, m = 1) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: m });
  const M = {
    steel: metal('#7276B4', .3, .92), dark: metal('#3B3570', .42, .85), brass: metal('#FFBE55', .22, .95), copper: metal('#EE7440', .28, .92), pale: metal('#D6D2F0', .26, .92),
    glow: new THREE.MeshBasicMaterial({ color: '#000' }), eye: new THREE.MeshBasicMaterial({ color: '#000' }), blue: new THREE.MeshBasicMaterial({ color: '#000' }),
  };

  /* ---------- Соғу құралдары ---------- */
  // Бір бөліктің бір материалды бөлшектері бір торға біріктіріледі: телефонға жеңіл
  class Part {
    constructor(parent, x = 0, y = 0, z = 0) { this.g = new THREE.Group(); this.g.position.set(x, y, z); parent.add(this.g); this.b = {}; }
    add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
      const m = new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? V3(...s) : V3(s, s, s));
      const k = geo.index ? geo.toNonIndexed() : geo.clone(); k.applyMatrix4(m); (this.b[mat] ||= []).push(k); return this;
    }
    done() {
      for (const k in this.b) {
        const l = this.b[k], N = l.reduce((a, x) => a + x.attributes.position.count, 0), p = new Float32Array(N * 3), n = new Float32Array(N * 3); let o = 0;
        l.forEach((x) => { p.set(x.attributes.position.array, o); n.set(x.attributes.normal.array, o); o += x.attributes.position.count * 3; x.dispose(); });
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
        this.g.add(new THREE.Mesh(g, M[k]));
      }
      return this.g;
    }
  }
  const smooth = (pts, n = 6) => new THREE.CatmullRomCurve3(pts.map((p) => V3(p[0], p[1], 0)), true, 'centripetal').getPoints(pts.length * n).slice(0, -1).map((p) => V2(p.x, p.y));
  const plate = (pts, d = .06, bev = .02, holes = [], n = 6) => {
    const s = new THREE.Shape(smooth(pts, n)); holes.forEach((h) => s.holes.push(h.length === 3 ? new THREE.Path().absarc(h[0], h[1], h[2], 0, PI * 2, true) : new THREE.Path(smooth(h).reverse())));
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 10, steps: 1 }); g.translate(0, 0, -d / 2); return g;
  };
  const gear = (r, teeth, d, hole = .3) => {
    const s = new THREE.Shape(), q = PI * 2 / teeth, t = r * .16;
    for (let i = 0; i < teeth; i++) { const a = i * q; [[0, r - t], [.18, r], [.42, r], [.6, r - t]].forEach(([k, R], j) => s[i || j ? 'lineTo' : 'moveTo'](cos(a + q * k) * R, sin(a + q * k) * R)); }
    s.closePath(); const spokes = r > .2 ? 5 : 0;
    if (spokes) for (let i = 0; i < spokes; i++) { const a = i / spokes * PI * 2, p = new THREE.Path(), w = PI / spokes * .68, r1 = r * .36, r2 = r * .7; p.absarc(0, 0, r2, a - w, a + w, false); p.absarc(0, 0, r1, a + w * .8, a - w * .8, true); p.closePath(); s.holes.push(p); }
    s.holes.push(new THREE.Path().absarc(0, 0, r * hole * .5, 0, PI * 2, true));
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 1, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g;
  };
  const rod = (P, a, b, r, mat, r2 = r) => { const d = V3().subVectors(b, a), L = d.length(), g = new THREE.CylinderGeometry(r2, r, L, 12); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); const c = V3().addVectors(a, b).multiplyScalar(.5); P.add(g, mat, c.x, c.y, c.z); };
  const disc = (r, d) => new THREE.CylinderGeometry(r, r, d, 24).rotateX(PI / 2);
  const rivet = new THREE.SphereGeometry(.024, 8, 6);
  const tube = (pts, r, mat, P, n = 24) => P.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, r, 8), mat);
  // Қошқар мүйіз: жұқа алтын сым
  const horn = (P, x, y, z, k, r = 0) => [1, -1].forEach((s) => {
    const c = []; for (let i = 0; i <= 22; i++) { const a = i / 22 * PI * 2.1, R = .2 * (1 - i / 22 * .72); c.push(V3(s * (.2 - cos(a) * R), .1 + sin(a) * R, 0)); }
    const w = [V3(0, -.36, 0), ...c].map((p) => V3(p.x * cos(r) - p.y * sin(r), p.x * sin(r) + p.y * cos(r), 0).multiplyScalar(k).add(V3(x, y, z)));
    tube(w, .017 * k + .006, 'brass', P, 40);
  });

  const root = new THREE.Group(), bodyG = new THREE.Group(); root.add(bodyG);

  /* ---------- Кеуде: қабырға сақиналары ---------- */
  const lerpT = (T, x) => { for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, b] = [T[i - 1], T[i]], k = (x - a[0]) / (b[0] - a[0]), e = k * k * (3 - 2 * k); return a[1] + (b[1] - a[1]) * e; } return T.at(-1)[1]; };
  const TOP = [[-1.62, 2.78], [-1.2, 3.16], [-.6, 3.08], [.05, 2.98], [.7, 3.18], [1.05, 3.16], [1.5, 2.74]], BOT = [[-1.62, 2.5], [-1.2, 2.2], [-.6, 1.98], [.05, 1.8], [.7, 1.74], [1.15, 1.9], [1.5, 2.3]], WID = [[-1.62, .16], [-1.15, .44], [-.5, .47], [.2, .52], [.8, .46], [1.2, .36], [1.5, .16]];
  const B = new Part(bodyG);
  const ring = (x, mat, r) => { const t = lerpT(TOP, x), b = lerpT(BOT, x), w = lerpT(WID, x), c = []; for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2, y = sin(a); c.push(V3(x + .05 * cos(a) ** 2, (t + b) / 2 + y * (t - b) / 2, cos(a) * w * (1 - .12 * max(0, y)))); } B.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c, true), 44, r, 7, true), mat); };
  for (let x = -.52; x <= .5; x += .17) ring(x, 'pale', .026);
  [-1.5, -1.25, .95, 1.22, 1.42].forEach((x) => ring(x, 'steel', .03)); [-.66, .66].forEach((x) => ring(x, 'brass', .045));
  const along = (T, dz, r, mat, dy = 0) => { const p = []; for (let x = -1.58; x <= 1.48; x += .17) p.push(V3(x, lerpT(T, x) + dy, dz)); tube(p, r, mat, B, 50); };
  along(TOP, 0, .055, 'brass'); along(BOT, 0, .05, 'steel');
  [1, -1].forEach((s) => { const p = []; for (let x = -1.5; x <= 1.42; x += .16) p.push(V3(x, (lerpT(TOP, x) + lerpT(BOT, x)) / 2 + .05, s * (lerpT(WID, x) + .01))); tube(p, .028, 'dark', B, 40); });
  // Арқа буындары
  for (let x = -1.45; x < 1; x += .15) B.add(plate([[-.05, 0], [-.02, .1], [.05, .11], [.06, 0]], .12, .012, [], 3), 'dark', x, lerpT(TOP, x) + .02, 0);

  /* ---------- Жауырын мен сауыр сауыты ---------- */
  const shoulder = [[.62, 3.1], [1, 3.2], [1.32, 2.95], [1.42, 2.5], [1.2, 2.12], [.92, 1.98], [.72, 2.2], [.62, 2.62]], haunch = [[-1.02, 3.18], [-.66, 2.98], [-.52, 2.56], [-.62, 2.08], [-.9, 1.92], [-1.24, 2.08], [-1.56, 2.46], [-1.5, 2.92]];
  const curved = (g, k) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), t = lerpT(TOP, x), b = lerpT(BOT, x), h = (y - (t + b) / 2) / max(.2, (t - b) / 2); p.setZ(i, p.getZ(i) + (lerpT(WID, x) + .05) * Math.sqrt(max(.12, 1 - min(1, h * h) * .8)) * k); } g.computeVertexNormals(); return g; };
  const inset = (pts, k) => { const c = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]); return pts.map((p) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]); };
  [1, -1].forEach((s) => {
    [[shoulder, 'steel'], [haunch, 'steel']].forEach(([pts, m]) => {
      B.add(curved(plate(pts, .05, .025, [], 8), s), m); B.add(curved(plate(pts, .02, .02, [inset(pts, .93)], 8), s).translate(0, 0, s * .045), 'brass');
      inset(pts, .84).forEach(([x, y]) => { const t = lerpT(TOP, x), b = lerpT(BOT, x), h = (y - (t + b) / 2) / ((t - b) / 2); B.add(rivet, 'brass', x, y, s * ((lerpT(WID, x) + .05) * Math.sqrt(max(.12, 1 - min(1, h * h) * .8)) + .06)); });
    });
    horn(B, 1.02, 2.62, s * .54, 1.05, 0); horn(B, -1.04, 2.6, s * .585, 1.2, 0);
  });
  B.done();

  /* ---------- Жүрек ---------- */
  const heart = new THREE.Group(); heart.position.set(.06, 2.42, 0); bodyG.add(heart);
  const G = [[0, 0, .1, .4, 16, 'brass', 1], [-.44, -.06, -.02, .2, 8, 'copper', -2], [.4, -.16, .02, .19, 8, 'copper', -2], [.06, .1, -.16, .3, 12, 'steel', 1.4], [-.36, .22, .1, .14, 6, 'pale', 2.6], [.34, .2, .12, .13, 6, 'pale', 2.6]].map(([x, y, z, r, t, m, v]) => { const p = new Part(heart, x, y, z); p.add(gear(r, t, .07), m); p.v = v; p.done(); return p; });
  const H = new Part(heart); H.add(new THREE.SphereGeometry(.13, 20, 14), 'glow', 0, 0, .1); H.done();
  const lamp = new THREE.PointLight('#FF8A3C', 0, 5, 1.6); lamp.position.set(.06, 2.42, 0); bodyG.add(lamp);

  /* ---------- Мойын мен бас ---------- */
  const neck = new THREE.Group(); neck.position.set(1.08, 2.72, 0); bodyG.add(neck);
  const nc = new THREE.CubicBezierCurve3(V3(-.05, 0, 0), V3(.5, .42, 0), V3(.62, 1, 0), V3(1.02, 1.55, 0)), N = new Part(neck), seg = 11;
  for (let i = 0; i <= seg; i++) {
    const k = i / seg, p = nc.getPoint(k), t = nc.getTangent(k), a = atan2(t.y, t.x), r = .53 * (1 - k) ** 1.15 + .235, w = .34 * (1 - k) + .15, c = [];
    for (let j = 0; j < 26; j++) { const q = j / 26 * PI * 2, y = sin(q) * r, z = cos(q) * w; c.push(V3(p.x - sin(a) * y + cos(a) * .06 * cos(q) ** 2, p.y + cos(a) * y + sin(a) * .06 * cos(q) ** 2, z)); }
    N.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c, true), 40, i % 4 === 0 ? .034 : .024, 7, true), i % 4 === 0 ? 'brass' : 'pale');
  }
  const side = (k, y, z) => { const p = nc.getPoint(k), t = nc.getTangent(k), a = atan2(t.y, t.x), r = .53 * (1 - k) ** 1.15 + .235; return V3(p.x - sin(a) * y * r, p.y + cos(a) * y * r, z * (.34 * (1 - k) + .15)); };
  [[1, 0, .05, 'brass'], [-1, 0, .035, 'steel'], [.35, .95, .022, 'dark'], [.35, -.95, .022, 'dark'], [-.4, .92, .022, 'dark'], [-.4, -.92, .022, 'dark']].forEach(([y, z, r, m]) => tube([0, .2, .4, .6, .8, 1].map((k) => side(k, y, z)), r, m, N, 30));
  N.add(new THREE.CapsuleGeometry(.13, 1.2, 6, 14), 'dark', .42, .72, 0, 0, 0, -.62); // тамақ құбыры
  // Мойын сауытының қабыршақтары
  [1, -1].forEach((s) => { for (let i = 0; i < 6; i++) { const k = .06 + i * .155, p = side(k, .12, 0), t = nc.getTangent(k), a = atan2(t.y, t.x), r = .53 * (1 - k) ** 1.15 + .235; N.add(plate([[-.02, r * .62], [.17, r * .5], [.2, 0], [.13, -r * .62], [-.03, -r * .72], [.04, 0]], .025, .015, [], 5), i % 2 ? 'steel' : 'dark', p.x, p.y, s * (.34 * (1 - k) + .19), s * .06, 0, a); } });
  N.done();

  const head = new THREE.Group(); head.position.set(1, 1.56, 0); head.rotation.z = -.78; neck.add(head);
  const D = new Part(head);
  const skull = [[-.14, .06], [.02, .26], [.36, .27], [.78, .17], [1.12, .13], [1.3, .02], [1.3, -.12], [1.16, -.2], [.86, -.19], [.58, -.27], [.3, -.43], [.02, -.4], [-.14, -.18]];
  D.add(plate(skull, .16, .05, [], 8), 'steel');
  [1, -1].forEach((s) => {
    D.add(plate([[-.1, .02], [.06, .17], [.34, .17], [.5, .02], [.5, -.2], [.28, -.36], [.04, -.33], [-.1, -.16]], .05, .03, [], 8), 'pale', 0, 0, s * .15); // жақ
    D.add(plate([[.46, .15], [.8, .1], [1.1, .06], [1.1, -.02], [.82, -.02], [.5, .03]], .03, .02, [], 6), 'brass', 0, 0, s * .125);          // тұмсық үсті
    D.add(plate([[.62, -.08], [.9, -.07], [1.2, -.06], [1.22, -.12], [1.1, -.155], [.86, -.14], [.62, -.2]], .03, .02, [], 6), 'pale', 0, 0, s * .12);
    D.add(new THREE.TorusGeometry(.085, .022, 10, 24), 'brass', .33, .08, s * .2); D.add(new THREE.SphereGeometry(.066, 16, 12), 'eye', .33, .08, s * .185); // көз
    D.add(new THREE.TorusGeometry(.045, .014, 8, 16), 'dark', 1.19, .015, s * .135);                                                    // танау
    D.add(gear(.12, 9, .04), 'copper', .14, -.17, s * .21); D.add(rivet, 'brass', .14, -.17, s * .245);
    [[.7, .02], [.95, .0], [.42, -.22], [.0, -.02], [.02, -.26]].forEach(([x, y]) => D.add(rivet, 'brass', x, y, s * .16));
    D.add(plate([[-.06, 0], [-.09, .16], [-.01, .4], [.07, .2], [.07, 0]], .025, .015, [], 6), 'pale', .02, .22, s * .1, s * .28, 0, .35);           // құлақ
  });
  tube([V3(.55, .19, 0), V3(.3, .31, 0), V3(.05, .3, 0)], .03, 'brass', D); D.done();
  const eyeL = new THREE.PointLight('#8FF3FF', 0, 2.4, 2); eyeL.position.set(.4, .1, .5); head.add(eyeL);

  /* ---------- Жал мен құйрық ---------- */
  const blade = (L, w, bend) => plate([[0, -w * .5], [L * .3, -w * .62 + bend * .25], [L * .7, -w * .3 + bend * .75], [L, bend], [L * .66, w * .42 + bend * .6], [L * .28, w * .6 + bend * .15], [0, w * .5]], .018, .012, [], 5);
  const mane = [];
  for (let i = 0; i < 13; i++) { const k = i / 12, p = side(.03 + k * .95, .98, 0), t = nc.getTangent(.03 + k * .95), a = atan2(t.y, t.x); const g = new Part(neck, p.x, p.y, 0); [0, 1, 2].forEach((j) => g.add(blade(.66 + .2 * sin(k * PI) - j * .17, .13 - j * .02, -.2 - j * .06), ['copper', 'brass', 'pale'][j], 0, 0, (i % 2 ? 1 : -1) * (.03 + j * .05), 0, (i % 2 ? .07 : -.07) * (j - 1))); g.r = a + 2.35 - k * .25; g.done(); mane.push(g); }
  const tail = new THREE.Group(); tail.position.set(-1.58, 2.82, 0); bodyG.add(tail); const tails = [];
  for (let i = 0; i < 9; i++) { const g = new Part(tail, 0, 0, (i - 4) * .045); g.add(blade(1.7 + .35 * sin(i * 1.9), .19, .42 + .12 * sin(i * 2.7)), ['copper', 'brass', 'copper', 'steel'][i % 4]); g.r = PI + .72 + (i % 5) * .09; g.done(); tails.push(g); }
  { const g = new Part(tail); g.add(disc(.12, .3), 'brass'); g.done(); }

  /* ---------- Аяқтар ---------- */
  // Буындар тізбегі: жоғарғы, төменгі, тұяқ. a: тыныш тұрғандағы бұрыш
  const leg = (x, y, z, hind) => {
    const S = hind ? [.82, .78, .72] : [.98, .84, 0], A = new Part(bodyG, x, y, z), s = Math.sign(z);
    const bone = (P, L, w1, w2, m, back = 0) => {
      [1, -1].forEach((q) => P.add(plate([[-w1, .06], [w1, .06], [w1 * .86 + back, -L * .4], [w2, -L * .92], [0, -L - .03], [-w2, -L * .92], [-w1 * .8, -L * .38]], .035, .016, [[0, -L * .3, w1 * .3]], 6), m, 0, 0, q * .075));
      rod(P, V3(0, 0, 0), V3(0, -L, 0), .045, 'dark'); rod(P, V3(-w1 * .5, -.04, 0), V3(-w2 * .7, -L * .56, 0), .035, 'brass'); rod(P, V3(-w2 * .7, -L * .5, 0), V3(-w2 * .6, -L * .95, 0), .02, 'pale');
    };
    const joint = (P, r) => { P.add(disc(r, .24), 'dark'); [1, -1].forEach((q) => { P.add(gear(r * 1.08, 10, .035), 'brass', 0, 0, q * .135); P.add(disc(r * .4, .05), 'copper', 0, 0, q * .15); }); };
    joint(A, .15); bone(A, S[0], hind ? .27 : .2, .1, 'steel', hind ? .02 : 0);
    const B2 = new Part(A.g, 0, -S[0], 0); joint(B2, .115); bone(B2, S[1], hind ? .15 : .1, .065, 'pale');
    let last = B2, L = S[1];
    if (hind) { last = new Part(B2.g, 0, -S[1], 0); joint(last, .1); bone(last, S[2], .085, .06, 'pale'); L = S[2]; }
    const F = new Part(last.g, 0, -L, 0); joint(F, .085); F.add(plate([[-.07, .02], [.07, .02], [.13, -.16], [-.03, -.16]], .13, .02, [], 4), 'steel');
    F.add(new THREE.CylinderGeometry(.115, .165, .19, 18), 'dark', .07, -.24, 0, 0, 0, 0); F.add(new THREE.TorusGeometry(.16, .02, 8, 20), 'brass', .07, -.325, 0, PI / 2);
    F.done(); if (hind) last.done(); B2.done(); A.done();
    return { hind, s, A: A.g, B: B2.g, C: hind ? last.g : null, F: F.g };
  };
  const legs = [leg(1.0, 2.22, .3, 0), leg(1.0, 2.22, -.3, 0), leg(-1.02, 2.42, .33, 1), leg(-1.02, 2.42, -.33, 1)], PH = [0, .55, 2.9, 3.4];

  /* ---------- Қанат ---------- */
  const wings = [1, -1].map((s) => {
    const W = new THREE.Group(); W.position.set(.62, 3.02, s * .4); bodyG.add(W);
    const hub = new Part(W); hub.add(gear(.22, 14, .06), 'brass'); hub.add(disc(.11, .12), 'copper'); hub.done();
    const f = []; for (let i = 0; i < 11; i++) { const L = 1.25 + 1.35 * sin((i + 2) / 13 * PI * .78), g = new Part(W, 0, 0, s * (.03 + i * .012)); g.add(blade(L, .3, .16), i % 3 === 0 ? 'brass' : i % 3 === 1 ? 'pale' : 'steel'); rod(g, V3(0, 0, .02 * s), V3(L * .72, .1, .02 * s), .014, 'copper', .006); g.done(); f.push(g); }
    for (let i = 0; i < 7; i++) { const g = new Part(W, 0, 0, s * (.18 + i * .01)); g.add(blade(.62 + i * .05, .22, .06), i % 2 ? 'copper' : 'brass'); g.short = 1; g.done(); f.push(g); }
    return { W, f, s };
  });

  /* ---------- Қозғалыс ---------- */
  const S = { wake: 0, run: 0, heart: 0, wing: 0 }; let T = 0, ph = 0, ha = 0;
  const col = (m, c, k) => m.color.set(c).multiplyScalar(k);
  function pose() {
    const r = S.run, idle = S.wake * (1 - r), br = sin(T * 1.5) * .012 * idle;
    bodyG.position.y = br + r * (.1 + .09 * sin(ph * 1 + .6)) ; bodyG.rotation.z = r * .055 * sin(ph + 2);
    neck.rotation.z = -.62 * (1 - S.wake) + r * (-.2 + .07 * sin(ph + 1)) + .025 * sin(T * .8) * idle; head.rotation.z = -.78 - .28 * (1 - S.wake) + r * .24 + .03 * sin(T * .9 + 1) * idle;
    legs.forEach((l, i) => {
      const p = ph + PH[i], a = sin(p), f = max(0, cos(p));
      if (l.hind) { l.A.rotation.z = .3 + r * (a * .62 + .02); l.B.rotation.z = -.72 - r * (f * .55 - .05); l.C.rotation.z = .5 + r * (f * .75); l.F.rotation.z = -.08 - r * f * .7; }
      else { l.A.rotation.z = .02 + r * (a * .72 + .12); l.B.rotation.z = -.03 - r * f * 1.35; l.F.rotation.z = -r * f * .8; }
    });
    mane.forEach((g, i) => { g.g.rotation.z = g.r + .06 * sin(T * 2.2 + i * .5) * S.wake + r * (.1 * sin(ph * 1 + i * .4) - .22); });
    tails.forEach((g, i) => { g.g.rotation.z = g.r + .05 * sin(T * 1.6 + i * .7) * S.wake - r * (.62 + .12 * sin(ph + i * .5)); });
    const w = S.wing, fl = w * (.16 * sin(T * 2.6) + r * .12 * sin(ph));
    wings.forEach(({ W, f, s }) => {
      W.rotation.x = s * (.1 + w * .42 + fl * .8); W.rotation.y = s * -w * .18;
      f.forEach((g, i) => { const n = g.short ? 7 : 11, j = g.short ? i - 11 : i, k = j / (n - 1), open = g.short ? 1.5 + k * 1.5 : 1.42 + k * 1.62, shut = PI + (g.short ? .1 : .02) + k * .13; g.g.rotation.z = shut + (open - shut) * w + fl * .4 * (1 - k); });
    });
    G.forEach((g) => { g.g.rotation.z = ha * g.v; });
    const beat = 1 + .16 * sin(T * 5.2) ** 6, h = max(S.wake * .55, S.heart);
    col(M.glow, '#FFB057', h * 1.6 * beat); col(M.eye, '#9DF6FF', S.wake * 1.5); lamp.intensity = h * 16 * beat; eyeL.intensity = S.wake * 2.2;
  }
  const P = (o, x, y, z) => { const g = new THREE.Object3D(); g.position.set(x, y, z); o.add(g); return g; };
  const spots = { eye: P(head, .33, .08, .26), eye2: P(head, .33, .08, -.26), heart: P(heart, 0, 0, .25), knee: P(legs[0].B, 0, 0, .2), hoof: legs.map((l) => P(l.F, .07, -.3, 0)), wing: P(wings[0].W, 0, 0, .2) };
  pose();
  return {
    root, M, S, head, heart, pose, spots,
    set(o) { Object.assign(S, o); },
    tick(dt) { T += dt; ph += dt * (2 + S.run * 7.5); ha += dt * (S.wake * .5 + S.heart * 1.7 + S.run * .8); pose(); },
  };
}
