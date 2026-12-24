// 3D сапар: жолаушы. Жүріс пен жүгіріс буын бұрыштарының қисықтарынан есептеледі, табан жерден ажырамайды.
import * as T from '../vendor/three.module.min.js';
import { bin, tex, geo, clamp, lerp } from './world.js';
const D = Math.PI / 180, TAU = Math.PI * 2;
// кезең (0..1) бойынша тегіс қисық
const crv = p => { const n = p.length; return t => { t = ((t % 1) + 1) % 1 * n; const i = t | 0, f = t - i, a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); }; };
// 0 = өкше жерге тиген сәт; 10 нүкте = толық қадам
const W = { hip: crv([27, 23, 14, 4, -6, -11, -3, 14, 26, 29]), knee: crv([5, 15, 13, 7, 6, 18, 44, 60, 38, 8]), foot: crv([-2, 5, -4, -8, -10, 6, 16, 6, -1, -4]), toe: crv([0, 0, 0, 0, 12, 26, 8, 0, 0, 0]) };
const N = { hip: crv([34, 27, 10, -8, -17, -10, 12, 34, 46, 44]), knee: crv([18, 38, 34, 20, 26, 62, 94, 98, 66, 26]), foot: crv([-4, -14, -18, -2, 22, 24, 12, 2, -4, -6]), toe: crv([0, 0, 0, 10, 26, 8, 0, 0, 0, 0]) };

export async function createMan(w) {
  const o = { noflip: 1 }, [P, skin, outf, onor, hair, shoes, eyes, brows] = await Promise.all([bin('man.bin'), tex('m-skin', o), tex('m-outfit', o), tex('mn-outfit', { ...o, raw: 1 }), tex('m-hair', o), tex('m-shoes', o), tex('m-eyes', o), tex('m-brows', o)]);
  const bones = P.m.bones.map(([n]) => { const b = new T.Bone(); b.name = n; b.rotation.order = 'YXZ'; return b; }), B = {}, R0 = {}; P.m.bones.forEach(([n, p, x, y, z], i) => { const q = p < 0 ? [0, 0, 0] : P.m.bones[p].slice(2); bones[i].position.set(x - q[0], y - q[1], z - q[2]); if (p >= 0) bones[p].add(bones[i]); B[n] = bones[i]; R0[n] = [x, y, z]; });
  const root = new T.Group(), body = new T.Group(); root.add(body); body.add(bones[0]); root.updateMatrixWorld(true); const sk = new T.Skeleton(bones), lin = (r, g, b) => new T.Color().setRGB(r, g, b), S = (c, m, ro = .9, x = {}) => w.fx(w.Std({ color: lin(...c), map: m || null, roughness: ro, ...x }), { vh: 'attribute float ao;varying float vAo;', vb: 'vAo=ao;', fh: 'varying float vAo;', map: 'diffuseColor.rgb*=mix(.55,1.,vAo);' });
  const nm = w.quality === 'low' ? {} : { normalMap: onor }, MT = {
    body: S([1, 1, 1], skin, .62), jacket: S([1.15, 1.15, 1.15], outf, .88, nm), jeans: S([1.1, 1.1, 1.1], outf, .92, nm), shoes: S([1, 1, 1], shoes, .7), hair: S([.9, .85, .8], hair, .6, { alphaTest: .35, side: T.DoubleSide }), eyes: S([1, 1, 1], eyes, .15), brows: S([1, 1, 1], brows, .9, { transparent: true, depthWrite: false }),
    belt: S([.20, .10, .045], null, .55), coat: S([.075, .105, .17], null, .96), furband: S([.36, .25, .16], null, 1), cap: S([.075, .105, .17], null, .95), pack: S([.21, .145, .075], null, .85), strap: S([.12, .075, .04], null, .8)
  }, me = {};
  for (const k in MT) { const m = new T.SkinnedMesh(geo(P, P.m[k]), MT[k]); m.bind(sk, new T.Matrix4()); m.frustumCulled = false; m.castShadow = k !== 'brows' && k !== 'eyes'; m.receiveShadow = true; body.add(m); me[k] = m; }
  const scarf = new T.Mesh(new T.TorusGeometry(.074, .042, 10, 28).rotateX(Math.PI / 2).scale(1.04, 1.75, 1.16), w.fx(w.Std({ color: lin(.30, .06, .045), roughness: 1 }))), tail = new T.Mesh(new T.BoxGeometry(.075, .26, .022, 1, 4, 1).translate(0, -.13, 0), scarf.material); scarf.position.set(0, .048, -.006); scarf.rotation.x = .28; tail.position.set(.035, .0, .105); tail.rotation.set(-.10, 0, .10); scarf.castShadow = tail.castShadow = true; B.neck.add(scarf, tail);
  w.scene.add(root);
  let ph = 0, amt = 0, run = 0, idle = 0, lastF = 0, look = 0, pt = 0; const v = new T.Vector3(), FN = ['toeL', 'toeR', 'footL', 'footR'], SOLE = [.043, .043, .098, .098];
  const api = {
    root, meshes: me, onStep: null, get phase() { return ph; },
    dress(s) { const c = s === 'winter'; me.coat.visible = me.belt.visible = me.furband.visible = me.cap.visible = scarf.visible = tail.visible = c; me.jacket.visible = me.hair.visible = !c; },
    // sp: м/с, turn: рад/с, slope: көлбеу, point: қолмен көрсету 0..1
    update(dt, sp, turn = 0, slope = 0, point = 0) {
      const t = performance.now() / 1000, k = Math.min(1, dt * 7); amt = lerp(amt, clamp(sp / 1.25, 0, 1), k); run = lerp(run, clamp((sp - 2.5) / 1.5, 0, 1), k); idle = 1 - amt; pt = lerp(pt, point, Math.min(1, dt * 5)); look = lerp(look, clamp(turn, -1.2, 1.2), Math.min(1, dt * 4));
      const cyc = lerp(lerp(1.05, 1.62, clamp(sp / 2.1, 0, 1)), 2.75, run); ph = (ph + sp * dt / cyc) % 1; const vig = lerp(.72, 1.06, clamp(sp / 2.1, 0, 1)) * amt, G = (n, p) => lerp(W[n](p), N[n](p), run), br = Math.sin(t * 1.7) * idle;
      for (const [s, d, p] of [['L', 1, ph], ['R', -1, ph + .5]]) {
        const hip = G('hip', p) * vig + slope * 14, kn = Math.max(1, G('knee', p) * (amt * .92 + .0) * lerp(.85, 1, amt) + idle * 3 + Math.max(0, slope) * 8), an = G('foot', p) * amt; B['thigh' + s].rotation.set(-hip * D - idle * .02, d * (.05 * idle + .03), -d * (5.2 - idle * 1.2) * D); B['shin' + s].rotation.set(kn * D, 0, 0); B['foot' + s].rotation.set((an + (hip - kn) * (1 - amt)) * D, d * .05, d * 4.2 * D); B['toe' + s].rotation.x = -G('toe', p) * amt * D;
        const q = p + .5, sw = Math.sin(TAU * (q + .20)) * lerp(21, 38, run) * vig, el = lerp(lerp(14, 26 + 9 * Math.sin(TAU * (q + .12)), amt), 88, run); B['clav' + s].rotation.set(0, d * sw * .10 * D, d * br * .012); let a = -(sw + 2) * D, z = -d * lerp(31, 27, run) * D, e = -el * D * .62, y = -d * .30; if (d < 0 && pt > .01) { a = lerp(a, -1.32, pt); z = lerp(z, .34, pt); e = lerp(e, -.02, pt); y = lerp(y, .25, pt); } B['uarm' + s].rotation.set(a, y * .35, z); B['larm' + s].rotation.set(e + lerp(.92, .55, run) * (d < 0 ? 1 - pt : 1), y, 0); B['hand' + s].rotation.set(.10, 0, -d * .12); B['fa' + s].rotation.set(-.25 - run * .5 + (d < 0 ? pt * .2 : 0), 0, -d * .2); B['fb' + s].rotation.set(-.35 - run * .5, 0, -d * .2);
      }
      const c = Math.cos(TAU * ph), tw = c * lerp(5, 8, run) * vig * D; B.hips.rotation.set((lerp(2, 7, run) * amt + slope * 5) * D, tw * .75, Math.sin(TAU * (ph + .02)) * 2.6 * vig * D - look * .03 * amt); B.spine.rotation.set((lerp(1, 5, run) * amt) * D, -tw * .7, -Math.sin(TAU * ph) * 1.6 * vig * D); B.chest.rotation.set((idle * 1 + br * .6) * D, -tw * .8 + look * .05, 0); B.chest2.rotation.set(br * .012, -tw * .5 + look * .06, 0); B.neck.rotation.set((-lerp(2, 6, run) * amt) * D, tw * .5 + look * .18, 0); B.head.rotation.set((-lerp(0, 5, run) * amt - 2) * D + Math.sin(t * .37) * .03 * idle, tw * .4 + look * .30 + Math.sin(t * .23) * .22 * idle * (1 - pt), 0);
      B.hips.position.set(R0.hips[0] + Math.sin(TAU * (ph + .05)) * .018 * vig, R0.hips[1], R0.hips[2]); body.position.y = 0; root.updateMatrixWorld(true); let lo = 9; FN.forEach((n, i) => { v.setFromMatrixPosition(B[n].matrixWorld); lo = Math.min(lo, v.y - root.position.y - SOLE[i]); }); body.position.y = -lo + run * amt * Math.max(0, Math.sin(TAU * (2 * ph - .62))) * .055 - .004; root.updateMatrixWorld(true);
      const f = Math.floor(ph * 2 + .02); if (f !== lastF) { lastF = f; if (amt > .35 && api.onStep) api.onStep(run, f & 1); }
    }
  }; return api;
}
