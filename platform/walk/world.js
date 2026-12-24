// 3D сапар: дала. Жер бедері, жол мен ғимараттар карта суретінің (tale/valley-*.webp) Blender көзінен алынған.
import * as T from '../vendor/three.module.min.js';
const A = new URL('./a/', import.meta.url).href, V = '?v=' + (new URL(import.meta.url).searchParams.get('v') || '1');
const TY = { u2: Uint16Array, u4: Uint32Array, i1: Int8Array, u1: Uint8Array, f4: Float32Array };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, sst = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// ---------- жүктеу ----------
export async function bin(n) {
  const r = await fetch(A + n + V); if (!r.ok) throw new Error(n); const b = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(), L = new DataView(b).getUint32(0, true);
  const m = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, L))), at = a => new TY[a[2]](b, 4 + L + a[0], a[1]); return { m, at };
}
const img = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(n)); i.src = A + n + '.webp' + V; });
export async function tex(n, o = {}) { const t = new T.Texture(await img(n)); t.wrapS = t.wrapT = o.clamp ? T.ClampToEdgeWrapping : T.RepeatWrapping; if (!o.raw) t.colorSpace = T.SRGBColorSpace; t.anisotropy = o.an || 4; if (o.noflip) t.flipY = false; t.needsUpdate = true; return t; }
export function geo(P, o) {
  const p = P.at(o.p), q = new Float32Array(p.length), u = P.at(o.u), w = new Float32Array(u.length), g = new T.BufferGeometry(); for (let i = 0; i < p.length; i++) q[i] = p[i] * o.sc + o.lo[i % 3]; for (let i = 0; i < u.length; i++) w[i] = u[i] * o.us + o.ulo[i % 2];
  g.setAttribute('position', new T.BufferAttribute(q, 3)); g.setAttribute('normal', new T.BufferAttribute(P.at(o.n), 3, true)); g.setAttribute('uv', new T.BufferAttribute(w, 2)); g.setAttribute('ao', new T.BufferAttribute(P.at(o.c), 1, true)); g.setIndex(new T.BufferAttribute(P.at(o.i), 1));
  if (o.si) { g.setAttribute('skinIndex', new T.BufferAttribute(P.at(o.si), 4)); g.setAttribute('skinWeight', new T.BufferAttribute(P.at(o.sw), 4, true)); } return g;
}
function noiseTex(S = 256) { // төрт арналы, жиегі түйісетін шу
  const d = new Uint8Array(S * S * 4), rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
  for (let c = 0; c < 4; c++) { const f = new Float32Array(S * S); let amp = 1, tot = 0; for (let n = 4 << (c & 1); n <= 128; n *= 2) { const g = Float32Array.from({ length: n * n }, rnd); tot += amp; for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / S * n, Y = y / S * n, i = X | 0, j = Y | 0, a = X - i, b = Y - j, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b), i1 = (i + 1) % n, j1 = (j + 1) % n; f[y * S + x] += amp * lerp(lerp(g[j * n + i], g[j * n + i1], u), lerp(g[j1 * n + i], g[j1 * n + i1], u), v); } amp *= .55; } for (let i = 0; i < S * S; i++) d[i * 4 + c] = clamp(((f[i] / tot) - .5) * 1.9 + .5, 0, 1) * 255; }
  const t = new T.DataTexture(d, S, S); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

// ---------- мезгіл баптаулары ----------
// az: күннің бағыты (оңтүстіктен батысқа қарай), el: биіктігі, градус
const C = (r, g, b) => [r, g, b];
export const SEASONS = {
  summer: { az: 42, el: 46, sun: C(1, .93, .80), sunI: 3.5, sky: C(.52, .68, .95), gnd: C(.30, .29, .18), hemI: 1.25, zen: C(.065, .19, .50), hor: C(.52, .68, .84), glow: C(1, .86, .62), fog: C(.50, .63, .76), fogS: C(.95, .86, .70), fogD: .0024, cl: C(1, .9, 0), clL: C(1.25, 1.22, 1.18), clD: C(.52, .58, .68), exp: .86, snow: 0, line: 25, litter: .0, grass: C(.80, 1.0, .48), dry: C(1.15, 1.05, .52), leaf: 1, tint: 0, leafA: C(.30, .42, .10), leafB: C(.35, .46, .12), needle: C(.40, .47, .36), gh: 1.15, tulip: 0, dand: .55, tall: 1, ice: 0, wat: C(.012, .046, .046), wind: .7, win: .22 },
  spring: { az: 30, el: 38, sun: C(1, .94, .84), sunI: 3.2, sky: C(.58, .72, .95), gnd: C(.26, .28, .16), hemI: 1.3, zen: C(.10, .27, .56), hor: C(.62, .76, .87), glow: C(1, .90, .74), fog: C(.60, .72, .80), fogS: C(1, .92, .80), fogD: .0029, cl: C(.8, 1, .25), clL: C(1.25, 1.24, 1.22), clD: C(.60, .66, .74), exp: .86, snow: 0, line: 17, litter: .0, grass: C(.72, 1.12, .46), dry: C(.85, 1.1, .50), leaf: .72, tint: .75, leafA: C(.95, .74, .80), leafB: C(.50, .72, .22), needle: C(.45, .56, .38), gh: .8, tulip: 1, dand: 1, tall: .12, ice: 0, wat: C(.022, .060, .052), wind: 1, win: .22 },
  autumn: { az: 56, el: 23, sun: C(1, .80, .54), sunI: 3.4, sky: C(.60, .64, .76), gnd: C(.34, .25, .14), hemI: 1.15, zen: C(.13, .25, .46), hor: C(.78, .72, .62), glow: C(1, .70, .36), fog: C(.66, .61, .55), fogS: C(1.05, .74, .44), fogD: .0036, cl: C(.75, .95, .45), clL: C(1.3, 1.12, .92), clD: C(.50, .48, .52), exp: 1.02, snow: 0, line: 20, litter: .55, grass: C(1.18, .98, .52), dry: C(1.45, 1.12, .58), leaf: .80, tint: 1, leafA: C(.95, .52, .07), leafB: C(.80, .24, .05), needle: C(.42, .46, .32), gh: 1.0, tulip: 0, dand: 0, tall: .9, ice: 0, wat: C(.020, .055, .060), wind: 1.5, win: .5 },
  winter: { az: 48, el: 19, sun: C(1, .86, .70), sunI: 3.0, sky: C(.62, .70, .86), gnd: C(.54, .56, .62), hemI: 1.15, zen: C(.14, .28, .52), hor: C(.70, .77, .85), glow: C(1, .82, .62), fog: C(.66, .73, .82), fogS: C(1, .86, .72), fogD: .0040, cl: C(.7, .9, .55), clL: C(1.15, 1.12, 1.10), clD: C(.60, .65, .74), exp: .80, snow: 1, line: -20, litter: 0, grass: C(.9, .85, .6), dry: C(1.0, .85, .55), leaf: 0, tint: 0, leafA: C(.5, .4, .2), leafB: C(.5, .4, .2), needle: C(.36, .44, .39), gh: .0, tulip: 0, dand: 0, tall: .22, ice: 1, wat: C(.42, .52, .60), wind: 1.1, win: .7 }
};
const NIGHT = { sunI: 1.15, sun: C(.55, .68, 1), hemI: .60, sky: C(.30, .40, .72), gnd: C(.08, .09, .13), zen: C(.004, .008, .024), hor: C(.028, .045, .085), glow: C(.20, .26, .40), fog: C(.022, .034, .062), fogS: C(.05, .07, .12), clL: C(.10, .13, .20), clD: C(.025, .035, .06), exp: 1.32, win: 4 };
const mixP = (a, b, t) => { const o = {}; for (const k in a) o[k] = b[k] === undefined ? a[k] : Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k], b[k], t); return o; };

// ---------- шейдерлердің ортақ бөлігі ----------
const SKY = `
uniform vec3 uZen,uHor,uGlow,uSun,uSunC,uClL,uClD,uCl; uniform float uNight; uniform sampler2D uCloud;
vec3 skyGrad(vec3 d){float y=max(d.y,0.);vec3 c=mix(uHor,uZen,1.-exp(-y*3.4));float s=max(dot(d,uSun),0.);c+=uGlow*(pow(s,7.)*.16+pow(s,48.)*.30)*(1.-uNight*.7);return c;}
vec3 skyCol(vec3 d,float sharp){vec3 c=skyGrad(d);float s=max(dot(d,uSun),0.);c+=uSunC*sharp*(smoothstep(.99965,.99990,s)*26.+pow(s,1400.)*5.);
 if(d.y>0.){vec2 uv=vec2(atan(d.z,d.x)*.1591549+uT*.00035+.30,1.-acos(clamp(d.y,0.,1.))*.6366198);vec4 k=textureLod(uCloud,uv,0.),q=textureLod(uCloud,vec2(uv.x*1.0+.43,uv.y*.93+.02),0.);float a=max(k.r*uCl.y,q.r*uCl.z);a=pow(a,uCl.x);float g=mix(q.g,k.g,smoothstep(-.25,.25,k.r*uCl.y-q.r*uCl.z));vec3 cc=mix(uClD,uClL,smoothstep(.25,1.,g))+uGlow*pow(s,10.)*.35*(1.-uNight*.6);c=mix(c,cc,a*smoothstep(.0,.07,d.y));}
 return c;}`;
const HAZE = `
uniform float uT,uFogD,uSnow,uWind; uniform vec3 uFogC,uFogS,uSunW; uniform sampler2D uNoise;
vec3 haze(vec3 c,vec3 p){vec3 d=p-cameraPosition;float l=length(d);d/=l;float f=1.-exp(-pow(l*uFogD,1.4));f*=mix(.62,1.,exp(-max(p.y-6.,0.)*.022));float s=pow(max(dot(d,uSunW),0.),5.);return mix(c,mix(uFogC,uFogS,s*.8),f);}`;

export async function createWorld(canvas, opt) {
  const Q = opt.quality, HI = Q === 'high', LO = Q === 'low', say = opt.progress || (() => { });
  let done = 0; const all = [], P = p => { all.push(p); p.then(() => say(++done / all.length)); return p; };
  const G = ['grass', 'trail', 'rock', 'snow', 'litter'];
  const [W, B, G3, cloud, m1, m2, needles, oakT, bushT, tuftT, tallT, dandT, pbark, obark, rock1, rock2, brick, plas, wood, nbrick, nplas, nwood, ...gi] = await Promise.all([
    P(bin('world.bin')), P(bin('bld.bin')), P(bin('veg.bin')), P(tex('clouds', { raw: 1 })), P(tex('mask-in', { raw: 1, clamp: 1 })), P(tex('mask-out', { raw: 1, clamp: 1 })), P(tex('needles')), P(tex('oak')), P(tex('bush')), P(tex('tuft')), P(tex('tall')), P(tex('dand')), P(tex('pbark')), P(tex('obark')), P(tex('rock01')), P(tex('rock02')), P(tex('b-brick')), P(tex('b-plas')), P(tex('b-wood')), P(tex('bn-brick', { raw: 1 })), P(tex('bn-plas', { raw: 1 })), P(tex('bn-wood', { raw: 1 })), ...G.map(n => P(img('g-' + n))), ...G.map(n => P(img('n-' + n)))
  ]);
  cloud.generateMipmaps = false; cloud.minFilter = T.LinearFilter; cloud.wrapT = T.ClampToEdgeWrapping;
  const M = W.m, wl = M.wl, rng = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);

  // ---------- рендер ----------
  const R = new T.WebGLRenderer({ canvas, antialias: !HI, powerPreference: 'high-performance', alpha: false }); R.outputColorSpace = T.SRGBColorSpace; R.toneMapping = T.ACESFilmicToneMapping; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false; R.info.autoReset = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(55, 1, .15, 1400);
  const v3 = () => ({ value: new T.Vector3() }), f1 = v => ({ value: v });
  const nz = noiseTex(), U = { uT: f1(0), uFogD: f1(.003), uFogC: v3(), uFogS: v3(), uSunW: v3(), uSnow: f1(0), uWind: f1(1), uNoise: { value: nz }, uPl: v3(), uLine: f1(25), uLitter: f1(0), uGrass: v3(), uDry: v3(), uLeaf: f1(1), uTint: f1(0), uLA: v3(), uLB: v3(), uNeedle: v3(), uGh: f1(1), uTulip: f1(0), uDand: f1(0), uTall: f1(1), uWin: f1(.2) };
  const SU = { uZen: v3(), uHor: v3(), uGlow: v3(), uSun: U.uSunW, uSunC: v3(), uClL: v3(), uClD: v3(), uCl: v3(), uNight: f1(0), uCloud: { value: cloud }, uT: U.uT };
  let pid = 0;
  // материалға тұман мен қосымша шейдер қосу
  function fx(m, o = {}) {
    const id = 'w' + pid++; m.customProgramCacheKey = () => id;
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U, o.u || {}); s.vertexShader = 'varying vec3 vW;uniform float uT,uWind,uSnow;uniform sampler2D uNoise;uniform vec3 uPl;' + (o.vh || '') + '\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wq_=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq_=instanceMatrix*wq_;\n#endif\nvW=(modelMatrix*wq_).xyz;' + (o.vp || ''));
      if (o.vb) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.vb); if (o.vn) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + o.vn);
      s.fragmentShader = 'varying vec3 vW;' + HAZE + (o.fh || '') + '\n' + s.fragmentShader.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=haze(gl_FragColor.rgb,vW);\n#include <tonemapping_fragment>');
      if (o.map) s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', (o.noMap ? '' : '#include <map_fragment>\n') + o.map); if (o.nor) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + o.nor); if (o.end) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', o.end + '\n#include <opaque_fragment>'); if (o.emi) s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', o.emi);
    }; return m;
  }
  const Std = o => LO ? new T.MeshLambertMaterial((({ roughness, metalness, ...r }) => r)(o)) : new T.MeshStandardMaterial(o);

  // ---------- жарық ----------
  const sun = new T.DirectionalLight(0xffffff, 3), hemi = new T.HemisphereLight(0xffffff, 0x444444, 1); sun.castShadow = true; const SZ = HI ? 30 : LO ? 18 : 24; Object.assign(sun.shadow.camera, { left: -SZ, right: SZ, top: SZ, bottom: -SZ, near: 1, far: 170 }); sun.shadow.mapSize.setScalar(HI ? 2048 : LO ? 1024 : 1536); sun.shadow.normalBias = .022; sun.shadow.bias = -.00016; sun.shadow.radius = 2.2; scene.add(sun, sun.target, hemi);

  // ---------- биіктік ----------
  const [ix0, ix1, iy0, iy1, ist, inx, iny] = M.inn, [ox0, ox1, oy0, oy1, , onx, ony] = M.out, dec = a => Float32Array.from(W.at(a), v => M.zlo + v / 65535 * (M.zhi - M.zlo)), HI_ = dec(M.hi), HO_ = dec(M.ho);
  const bil = (H, nx, ny, u, v) => { u = clamp(u, 0, nx - 1.001); v = clamp(v, 0, ny - 1.001); const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * nx + i; return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + nx] * (1 - a) + H[k + nx + 1] * a) * b; };
  const height = (x, z) => { const y = -z; return x > ix0 && x < ix1 && y > iy0 && y < iy1 ? bil(HI_, inx, iny, (x - ix0) / ist, (y - iy0) / ist) : bil(HO_, onx, ony, (x - ox0) / (ox1 - ox0) * (onx - 1), (y - oy0) / (oy1 - oy0) * (ony - 1)); };
  const hTex = (H, nx, ny) => { const t = new T.DataTexture(Uint16Array.from(H, v => T.DataUtils.toHalfFloat(v)), nx, ny, T.RedFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; };
  const HU = { uHI: { value: hTex(HI_, inx, iny) }, uHO: { value: hTex(HO_, onx, ony) } }, HG = `uniform sampler2D uHI,uHO;
float hAt(vec2 p){p.y=-p.y;vec2 a=(p-vec2(${ix0.toFixed(1)},${iy0.toFixed(1)}))/vec2(${(ix1 - ix0).toFixed(1)},${(iy1 - iy0).toFixed(1)});if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.)return textureLod(uHI,(a*vec2(${inx - 1}.,${iny - 1}.)+.5)/vec2(${inx}.,${iny}.),0.).r;a=(p-vec2(${ox0.toFixed(1)},${oy0.toFixed(1)}))/vec2(${(ox1 - ox0).toFixed(1)},${(oy1 - oy0).toFixed(1)});return textureLod(uHO,(a*vec2(${onx - 1}.,${ony - 1}.)+.5)/vec2(${onx}.,${ony}.),0.).r;}`;

  // ---------- жер ----------
  function arrTex(ims, s, srgb) { const c = document.createElement('canvas'); c.width = c.height = s; const g = c.getContext('2d', { willReadFrequently: true }), d = new Uint8Array(s * s * 4 * ims.length); ims.forEach((im, i) => { g.drawImage(im, 0, 0, s, s); d.set(g.getImageData(0, 0, s, s).data, i * s * s * 4); }); const t = new T.DataArrayTexture(d, s, s, ims.length); t.format = T.RGBAFormat; t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = LO ? 2 : 8; if (srgb) t.colorSpace = T.SRGBColorSpace; t.needsUpdate = true; return t; }
  const gA = arrTex(gi.slice(0, 5), LO ? 512 : 1024, true), gN = LO ? null : arrTex(gi.slice(5), 512, false);
  function ground(mask, inner) {
    const u = { uM: { value: mask }, gA: { value: gA }, uLine: U.uLine, uLitter: U.uLitter, uGrass: U.uGrass, uDry: U.uDry }; if (gN) u.gN = { value: gN };
    return fx(Std({ roughness: .96, metalness: 0 }), {
      u, vh: 'varying vec3 vN_;varying vec2 vM;', vb: 'vN_=normal;vM=uv;',
      fh: `varying vec3 vN_;varying vec2 vM;uniform sampler2D uM;uniform highp sampler2DArray gA;${gN ? 'uniform highp sampler2DArray gN;' : ''}uniform float uLine,uLitter;uniform vec3 uGrass,uDry;vec3 gNor;float gWet;`,
      noMap: 1, map: `
vec2 p=vW.xz;vec3 N=normalize(vN_);vec3 k=texture2D(uM,vM).rgb;float n1=texture2D(uNoise,p*.013).r,n2=texture2D(uNoise,p*.083).g,n3=texture2D(uNoise,p*.37).b;
float dist=length(vW-cameraPosition);
vec3 g=texture(gA,vec3(p*.34,0.)).rgb;${LO ? '' : 'g=mix(g,texture(gA,vec3(vec2(p.y,-p.x)*.083,0.)).rgb,mix(.35,.8,smoothstep(8.,45.,dist)));'}
float gl=dot(g,vec3(.33));g=mix(vec3(gl),g,.72);vec3 gt=mix(uGrass,uDry,smoothstep(.38,.72,n1*.65+n2*.35));g=g*gt*vec3(.88,1.04,.86)*mix(.80,1.18,n2);
vec3 lit=texture(gA,vec3(p*.27,4.)).rgb;float lw=clamp(uLitter*smoothstep(.34,.62,n2*.6+n3*.4+k.b*.35)+k.b*.50,0.,1.);lit=mix(lit*vec3(.80,.72,.62),lit*vec3(1.25,.92,.62),uLitter);g=mix(g,lit*mix(1.,.62,k.b),lw);
vec3 rd=texture(gA,vec3(p*.24,1.)).rgb;rd=mix(rd,texture(gA,vec3(p.yx*.071,1.)).rgb,.35)*vec3(1.08,.96,.80);float rw=smoothstep(.30,.62,k.r+(n3-.5)*.42);
float sw=smoothstep(.35,.8,k.g+(n2-.5)*.4);vec3 sh=texture(gA,vec3(p*.17,1.)).rgb*vec3(.78,.74,.66);
vec2 rp=abs(N.x)>abs(N.z)?vW.zy:vW.xy;vec3 rk=texture(gA,vec3(rp*.055,2.)).rgb;rk=mix(rk,texture(gA,vec3(rp*.011+.3,2.)).rgb,.5);float rl=dot(rk,vec3(.33));rk=mix(vec3(rl),rk,.28)*vec3(1.02,1.,.98)*1.12;
float st=1.-smoothstep(.66,.86,N.y+(n2-.5)*.22);
vec3 c=mix(g,sh,sw);c=mix(c,rd,rw*.95);c=mix(c,rk,st);
float cap=smoothstep(-5.,5.,vW.y-uLine+(n1-.5)*17.+(n2-.5)*5.)*smoothstep(.46,.66,N.y+(n2-.5)*.12);
float cov=uSnow*smoothstep(.40,.66,N.y+(n2-.5)*.16)*smoothstep(uSnow*1.25-1.15,uSnow*1.25-.75,uSnow-n3*.35+.25);float tm=rw*uSnow;cov*=1.-tm*smoothstep(.30,.62,n3*.6+n2*.4)*.78;cov*=1.-k.b*.22*n3;float sn=max(cap*(1.-uSnow),cov);
vec3 sc=texture(gA,vec3(p*.21,3.)).rgb;sc=mix(vec3(.80,.85,.93),vec3(.93,.95,.98),smoothstep(.35,.75,sc.g))*mix(.93,1.03,n2);sc*=1.-tm*vec3(.30,.27,.22);c=mix(c,sc,sn);
diffuseColor.rgb*=c;gWet=1.;
${gN ? `vec3 tn=texture(gN,vec3(p*.34,0.)).rgb*2.-1.;vec3 t1=texture(gN,vec3(p*.24,1.)).rgb*2.-1.;tn=mix(tn,t1*1.3,max(rw,sw));vec3 t2=texture(gN,vec3(rp*.055,2.)).rgb*2.-1.;vec3 t3=texture(gN,vec3(p*.21,3.)).rgb*2.-1.;tn=mix(tn,t3*vec3(.8),sn*.85);float nf=1.-smoothstep(25.,90.,dist);gNor=normalize(N+vec3(tn.x,0.,-tn.y)*.85*nf*(1.-st));gNor=normalize(mix(gNor,normalize(N+(abs(N.x)>abs(N.z)?vec3(0.,t2.y,t2.x):vec3(t2.x,t2.y,0.))*.9),st*(1.-sn*.6)));` : 'gNor=N;'}`,
      nor: 'normal=normalize((viewMatrix*vec4(gNor,0.)).xyz);'
    });
  }
  function grid(H, nx, ny, x0, x1, y0, y1, mask, step, hole) {
    const nX = Math.floor((nx - 1) / step) + 1, nY = Math.floor((ny - 1) / step) + 1, p = new Float32Array(nX * nY * 3), n = new Float32Array(nX * nY * 3), u = new Float32Array(nX * nY * 2), I = [], dx = (x1 - x0) / (nx - 1), dy = (y1 - y0) / (ny - 1), h = (i, j) => H[clamp(j, 0, ny - 1) * nx + clamp(i, 0, nx - 1)];
    for (let b = 0; b < nY; b++) for (let a = 0; a < nX; a++) { const i = a * step, j = b * step, q = b * nX + a, x = x0 + i * dx, y = y0 + j * dy, nxv = -(h(i + step, j) - h(i - step, j)) / (2 * dx * step), nyv = (h(i, j + step) - h(i, j - step)) / (2 * dy * step), l = Math.hypot(nxv, 1, nyv), inh = hole && x > hole[0] && x < hole[1] && y > hole[2] && y < hole[3]; p[q * 3] = x; p[q * 3 + 1] = h(i, j) - (inh ? 4 : 0); p[q * 3 + 2] = -y; n[q * 3] = nxv / l; n[q * 3 + 1] = 1 / l; n[q * 3 + 2] = nyv / l; u[q * 2] = i / (nx - 1); u[q * 2 + 1] = j / (ny - 1); if (a < nX - 1 && b < nY - 1) I.push(q, q + 1, q + nX + 1, q, q + nX + 1, q + nX); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('uv', new T.BufferAttribute(u, 2)); g.setIndex(new T.BufferAttribute(new Uint32Array(I), 1)); const m = new T.Mesh(g, ground(mask, !!hole)); m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
  }
  const inn = grid(HI_, inx, iny, ix0, ix1, iy0, iy1, m1, LO ? 2 : 1), out = grid(HO_, onx, ony, ox0, ox1, oy0, oy1, m2, 1, [ix0 + 1.5, ix1 - 1.5, iy0 + 1.5, iy1 - 1.5]); out.receiveShadow = false; scene.add(inn, out);

  // ---------- аспан ----------
  const sky = new T.Mesh(new T.SphereGeometry(1000, 32, 20), new T.ShaderMaterial({ uniforms: SU, side: T.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}', fragmentShader: 'uniform float uT;varying vec3 d;' + SKY + 'void main(){gl_FragColor=vec4(skyCol(normalize(d),1.),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' })); sky.frustumCulled = false; sky.renderOrder = -10; scene.add(sky);

  // ---------- су ----------
  const refl = { rt: HI ? new T.WebGLRenderTarget(768, 432, { type: T.HalfFloatType }) : null, m: new T.Matrix4(), cam: new T.PerspectiveCamera(), on: f1(0) };
  const WU = { ...SU, ...U, ...HU, uWat: v3(), uIce: f1(0), uRef: { value: refl.rt && refl.rt.texture }, uRM: { value: refl.m }, uRon: refl.on, uSkyA: v3() };
  const water = new T.Mesh(new T.PlaneGeometry(470, 170).rotateX(-Math.PI / 2).translate(0, wl, 12), new T.ShaderMaterial({
    uniforms: WU, transparent: true, vertexShader: 'varying vec3 vW;varying vec4 vR;uniform mat4 uRM;void main(){vW=position;vR=uRM*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 vW;varying vec4 vR;' + HAZE + SKY + HG + `uniform vec3 uWat,uSkyA;uniform float uIce,uRon;uniform sampler2D uRef;
void main(){vec2 p=vW.xz;float dp=${wl.toFixed(2)}-hAt(p);if(dp<-.05)discard;vec3 V=normalize(cameraPosition-vW);float ds=length(cameraPosition-vW);
vec2 f=vec2(uT*.035,uT*.006);vec4 a=texture2D(uNoise,p*vec2(.055,.10)-f),b=texture2D(uNoise,p*vec2(.16,.24)-f*1.9+.4),e=texture2D(uNoise,p*vec2(.43,.55)-f*3.1);
vec2 w=((a.rg-.5)*.55+(b.ba-.5)*.40+(e.rg-.5)*.22)*(1.-uIce)*mix(1.,.45,smoothstep(20.,90.,ds));vec3 n=normalize(vec3(w.x*.55,1.,w.y*.55));
float c=max(dot(n,V),0.),F=.02+.98*pow(1.-c,5.);vec3 r=reflect(-V,n);r.y=abs(r.y)+.02;vec3 rc=skyCol(normalize(r),0.);
if(uRon>.5){vec2 q=vR.xy/vR.w+n.xz*.085;vec4 z=texture2D(uRef,clamp(q,.002,.998));rc=mix(rc,z.rgb,.92);}
vec3 bed=vec3(.16,.13,.085)*uSkyA*1.4,deep=uWat*uSkyA*2.2;vec3 col=mix(bed,deep,1.-exp(-max(dp,0.)*2.3));col=mix(col,rc,clamp(F*1.05+.03,0.,1.));
vec3 h=normalize(V+uSun);col+=uSunC*pow(max(dot(n,h),0.),420.)*3.2*(1.-uIce);
float fo=smoothstep(.22,.0,dp+(b.r-.5)*.24)*smoothstep(.45,.75,e.b+.15*sin(uT*.9+p.x));col=mix(col,uSkyA*vec3(.85),fo*.55*(1.-uIce));
if(uIce>.01){float cr=smoothstep(.028,.0,abs(texture2D(uNoise,p*.045).r-.5))+.6*smoothstep(.018,.0,abs(texture2D(uNoise,p*.11+.3).g-.5));float sn=smoothstep(.44,.62,texture2D(uNoise,p*.05+.7).b*.7+texture2D(uNoise,p*.21).r*.3);vec3 ic=mix(vec3(.20,.36,.46),vec3(.42,.58,.66),texture2D(uNoise,p*.09).a)*uSkyA*1.15;ic+=cr*.22*uSkyA;ic=mix(ic,rc,.10+F*.5);ic=mix(ic,vec3(.86,.90,.96)*uSkyA*1.25,sn*.92);col=mix(col,ic,uIce);}
float al=mix(smoothstep(-.02,.30,dp)*.96,1.,uIce);gl_FragColor=vec4(haze(col,vW),al);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })); water.frustumCulled = false; water.renderOrder = 2; scene.add(water);

  // ---------- ғимараттар ----------
  const SNOWB = 'vec3 wn_=normalize(vWN);float sb=uSnow*smoothstep(.38,.62,wn_.y+(texture2D(uNoise,vW.xz*.31+vW.y*.2).r-.5)*.5);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.92,.97),sb);';
  const BM = { stone2: [plas, nplas, [.74, .66, .54], .45, .85], brick: [brick, nbrick, [.80, .70, .56], .38, .9], tur: [plas, null, [.045, .25, .29], .5, .38], slate: [brick, nbrick, [.16, .18, .22], .9, .7], roofr: [brick, nbrick, [.44, .17, .10], .9, .8], log: [wood, nwood, [.42, .26, .15], .6, .85], plank: [wood, nwood, [.50, .36, .22], .5, .85], gold: [null, null, [.80, .55, .20], 1, .32, .9], white: [plas, null, [.86, .86, .84], .4, .5], dark: [null, null, [.06, .06, .065], 1, .5, .4], door: [wood, nwood, [.30, .13, .065], .8, .6], rope: [null, null, [.42, .33, .21], 1, .95], fl1: [plas, null, [.42, .06, .045], .6, .9], felt: [plas, nplas, [.86, .82, .73], .55, .96], sand: [plas, null, [.62, .48, .30], .4, .95], tealb: [null, null, [.04, .24, .26], 1, .9] };
  const orn = ornament(), bld = new T.Group();
  for (const k in B.m) {
    const o = B.m[k]; if (!o.p || Array.isArray(o)) continue; const g = geo(B, o); let m;
    const ao = 'diffuseColor.rgb*=mix(.34,1.,vAo);', vh = 'attribute float ao;varying float vAo;varying vec3 vWN;', vb = 'vAo=ao;vWN=normal;', fh = 'varying float vAo;varying vec3 vWN;';
    if (k === 'win') m = fx(Std({ color: 0x0d1418, roughness: .12, metalness: .1, emissive: 0xffffff }), { u: { uWin: U.uWin }, vh, vb, fh: fh + 'uniform float uWin;', emi: 'float wv=texture2D(uNoise,floor(vW.xz*.8+vW.y*.4)*.137).r;vec3 rv=reflect(normalize(vW-cameraPosition),normalize(vWN));totalEmissiveRadiance=vec3(1.,.56,.22)*uWin*mix(.45,1.15,wv)+uFogC*.28*smoothstep(-.1,.6,rv.y);' });
    else { const c = BM[k] || (k.startsWith('orn') ? [orn, null, [1, 1, 1], k === 'orn2' ? 2.4 : 1, .85] : [null, null, [.85, .80, .68], 1, .6]); let tx = null, nt = null; if (c[0]) { tx = c[0] === orn ? c[0] : c[0].clone(); tx.repeat.setScalar(c[3]); tx.needsUpdate = true; } if (c[1] && !LO) { nt = c[1].clone(); nt.repeat.setScalar(c[3]); nt.needsUpdate = true; } m = fx(Std({ color: new T.Color().setRGB(...c[2]), map: tx, normalMap: nt, roughness: c[4], metalness: c[5] || 0 }), { vh, vb, fh, map: (tx && tx !== orn ? 'diffuseColor.rgb*=1.55;' : '') + ao + (k === 'win' ? '' : SNOWB) }); if (k === 'felt' || k === 'slate' || k === 'tur' || k === 'roofr' || k.startsWith('orn') || k === 'tealb' || k === 'rope') m.side = T.DoubleSide; }
    const me = new T.Mesh(g, m); me.castShadow = me.receiveShadow = true; me.matrixAutoUpdate = false; bld.add(me);
  } scene.add(bld);
  const clock = clockFace(); { const [x, y, h] = M.pads.plan, a = .2, r = 1.6; clock.mesh.position.set(x + Math.sin(a) * r, h + 6.35, -(y - Math.cos(a) * r)); clock.mesh.rotation.y = a; clock.mesh.material = fx(Std({ map: clock.tex, roughness: .5 })); scene.add(clock.mesh); }

  // ---------- ағаштар ----------
  const SWAY = 'vec3 ib_=instanceMatrix[3].xyz;float hh_=position.y*.11;float ph_=uT*1.15+ib_.x*.31+ib_.z*.23;transformed.x+=(sin(ph_)+.5*sin(ph_*2.3+position.y))*hh_*hh_*.10*uWind;transformed.z+=cos(ph_*.83)*hh_*hh_*.07*uWind;';
  const TR = 'float tr_=pow(max(dot(normalize(vW-cameraPosition),uSunW),0.),4.);outgoingLight*=1.+tr_*.7;', FN = 'normal=normalize(vNormal);', TH = 'attribute float ao;varying float vAo;varying float vRd;', TV = 'vAo=ao;vRd=fract(sin(dot(instanceMatrix[3].xz,vec2(12.98,78.2)))*43758.5);', TF = 'varying float vAo;varying float vRd;';
  const A2C = HI || !LO;
  const leafM = map => fx(new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: .42, alphaToCoverage: HI }), { u: { uLeaf: U.uLeaf, uTint: U.uTint, uLA: U.uLA, uLB: U.uLB }, vh: TH, vb: TV + SWAY + 'transformed.y+=sin(uT*2.6+position.x*3.+position.z*4.)*.018*uWind;', fh: TF + 'uniform float uLeaf,uTint;uniform vec3 uLA,uLB;', map: 'float gm=smoothstep(.0,.03,diffuseColor.g-max(diffuseColor.r,diffuseColor.b));float cn=texture2D(uNoise,vMapUv*2.3+vRd).b;if((gm>.4&&cn>uLeaf*1.05-.02)||(uLeaf<.1&&diffuseColor.g>1.04*max(diffuseColor.r,diffuseColor.b)))discard;float lm=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 tc=mix(uLA,uLB,smoothstep(.35,.65,texture2D(uNoise,vW.xz*.03+vW.yy*.07+vRd).r))*mix(.55,1.25,smoothstep(.02,.16,lm));diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.05,1.0,.72),mix(diffuseColor.rgb*1.4,tc,uTint),gm);diffuseColor.rgb*=mix(.5,1.,vAo);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.9,.96),uSnow*smoothstep(.45,.7,texture2D(uNoise,vW.xz*.4).g)*.75);', nor: FN, end: TR });
  const needM = fx(new T.MeshLambertMaterial({ map: needles, side: T.DoubleSide, alphaTest: .40, alphaToCoverage: HI }), { u: { uNeedle: U.uNeedle }, vh: TH, vb: TV + SWAY, fh: TF + 'uniform vec3 uNeedle;', map: 'float td_=length(vW-cameraPosition),tk_=smoothstep(14.,60.,td_);diffuseColor=texture2D(map,vMapUv,-1.3*(1.-tk_));diffuseColor.a*=1.+tk_*1.3;diffuseColor.rgb*=uNeedle*mix(.78,1.2,vRd)*mix(.22,1.1,vAo);float sf=texture2D(uNoise,vW.xz*.45+vW.y*.33).r*.6+texture2D(uNoise,vW.zy*1.3).g*.4;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.89,.96),uSnow*smoothstep(.44,.72,sf+(vAo-.7)*.45)*.86);', nor: FN, end: TR });
  const barkM = map => fx(new T.MeshLambertMaterial({ map }), { vh: TH, vb: TV + SWAY, fh: TF, map: 'diffuseColor.rgb*=1.15*mix(.45,1.,vAo);' }), pb = barkM(pbark), ob = barkM(obark);
  const trees = []; for (const [k, sp] of [['pine', 1], ['far', 1], ['oak', 0]]) { const a = W.at(M[k]); for (let i = 0; i < a.length; i += 3) { const r = rng(); trees.push({ x: a[i], y: a[i + 2], z: -a[i + 1], r: rng() * 6.28, s: sp ? .72 + rng() * .62 : .8 + rng() * .45, k: sp ? (r < .48 ? 0 : r < .86 ? 1 : 2) : 3 }); } }
  { const rd = W.at(M.road); for (let i = trees.length; i--;) { const q = trees[i]; let m = 1e9; for (let j = 0; j < rd.length; j += 2) m = Math.min(m, (rd[j] - q.x) ** 2 + (rd[j + 1] + q.z) ** 2); if (m < (q.k === 3 ? 6.5 : 13)) trees.splice(i, 1); } }
  const KD = [['spr', pb, needM, 9.9], ['spr2', pb, needM, 8.3], ['pine2', pb, needM, 10], ['oak2', ob, leafM(oakT), 10.5]], im = (g, m, n, sh) => { const q = new T.InstancedMesh(g, m, n); q.frustumCulled = false; q.castShadow = sh; q.receiveShadow = true; q.count = 0; scene.add(q); return q; };
  const near = KD.map(([k, b, l]) => { const n = LO ? 110 : 260; return [im(geo(G3, G3.m[k + '_b']), b, n, true), im(geo(G3, G3.m[k + '_l']), l, n, true)]; }), midL = im(geo(G3, G3.m.sprL_l), needM, 1400, false), midB = im(geo(G3, G3.m.sprL_b), pb, 1400, false); near[3][1].userData.leaf = 1;
  // алыстағы ағаш: алдын ала түсірілген бейне
  function impostor(k, bm, mp, H, w, leaf) {
    const s = new T.Scene(), c = new T.OrthographicCamera(-w / 2, w / 2, H, -.1, -20, 20); c.position.set(0, 0, 5); const add = (g, map, col) => { const m = new T.MeshBasicMaterial({ map, side: T.DoubleSide, alphaTest: map === mp ? .35 : 0, color: col }); m.onBeforeCompile = q => { q.vertexShader = 'attribute float ao;varying float vAo;\n' + q.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo=ao;'); q.fragmentShader = 'varying float vAo;\n' + q.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb*=mix(.28,1.1,vAo);'); }; s.add(new T.Mesh(g, m)); };
    add(geo(G3, G3.m[k + '_b']), bm, 0xffffff); add(geo(G3, G3.m[k + '_l']), mp, 0xffffff); const rt = new T.WebGLRenderTarget(256, 512, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, samples: 4 }), tm = R.toneMapping; R.toneMapping = T.NoToneMapping; R.setClearColor(leaf ? 0x1a2a08 : 0x16240c, 0); R.setRenderTarget(rt); R.clear(); R.render(s, c); R.setRenderTarget(null); R.toneMapping = tm; return rt.texture;
  }
  const bbG = new T.PlaneGeometry(1, 1).translate(0, .5, 0); bbG.setAttribute('ao', new T.BufferAttribute(new Float32Array([1, 1, .3, .3]), 1));
  const bbM = (map, leaf, W0, H0) => fx(new T.MeshLambertMaterial({ map, alphaTest: .36 }), { u: { uNeedle: U.uNeedle, uLeaf: U.uLeaf, uTint: U.uTint, uLA: U.uLA }, vh: TH, vn: 'vec3 ic_=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vec3 tc_=normalize(vec3(cameraPosition.x-ic_.x,0.,cameraPosition.z-ic_.z)),sd_=vec3(tc_.z,0.,-tc_.x);objectNormal=normalize(sd_*position.x*1.5+tc_*.75+vec3(0.,.55,0.));', vb: TV + `transformed=sd_*position.x*${W0.toFixed(2)}+vec3(0.,position.y*${H0.toFixed(2)},0.);`, fh: TF + 'uniform vec3 uNeedle,uLA;uniform float uLeaf,uTint;', map: leaf ? 'if(uLeaf<.1&&diffuseColor.g>1.04*max(diffuseColor.r,diffuseColor.b))discard;diffuseColor.rgb=mix(diffuseColor.rgb*1.5,uLA*(.35+dot(diffuseColor.rgb,vec3(3.))),uTint);' : 'diffuseColor.rgb*=uNeedle*mix(.82,1.2,vRd)*1.12;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.94),uSnow*(.30+.42*smoothstep(.30,.72,texture2D(uNoise,vMapUv*vec2(1.2,2.4)+vRd).r)));', nor: FN });
  const far = [im(bbG, bbM(impostor('spr', pbark, needles, 9.9, 5.6), 0, 5.6, 10), trees.length, false), im(bbG, bbM(impostor('oak2', obark, oakT, 10.5, 9.4, 1), 1, 9.4, 10.6), 60, false)]; far.forEach(f => f.receiveShadow = false);
  const lodP = new T.Vector3(1e9), o3 = new T.Object3D(), R1 = HI ? 36 : LO ? 13 : 28, R2 = HI ? 100 : LO ? 34 : 70;
  function lod(p) {
    if (lodP.distanceToSquared(p) < 9) return false; lodP.copy(p); const c = [0, 0, 0, 0]; let m = 0, f0 = 0, f1_ = 0;
    for (const t of trees) {
      const d = Math.hypot(t.x - p.x, t.z - p.z); o3.position.set(t.x, t.y, t.z); o3.rotation.y = t.r; o3.scale.set(t.s, t.s * (1 + (t.r % 1) * .16), t.s); o3.updateMatrix(); const N = near[t.k];
      if (d < R1 * (t.k === 3 ? 1.9 : 1) && c[t.k] < N[0].instanceMatrix.count) { N[0].setMatrixAt(c[t.k], o3.matrix); N[1].setMatrixAt(c[t.k]++, o3.matrix); }
      else if (t.k !== 3 && d < R2 && m < 1400) { midL.setMatrixAt(m, o3.matrix); midB.setMatrixAt(m++, o3.matrix); }
      else { o3.rotation.y = 0; o3.updateMatrix(); t.k === 3 ? f1_ < 60 && far[1].setMatrixAt(f1_++, o3.matrix) : far[0].setMatrixAt(f0++, o3.matrix); }
    }
    near.forEach((n, i) => n.forEach(q => { q.count = c[i]; q.instanceMatrix.needsUpdate = true; })); midL.count = midB.count = m; far[0].count = f0; far[1].count = f1_;[midL, midB, ...far].forEach(q => q.instanceMatrix.needsUpdate = true); return true;
  }
  // бұта мен тас
  { const a = W.at(M.bush), n = a.length / 3, l = im(geo(G3, G3.m.bush_l), leafM(bushT), n, !LO), b = im(geo(G3, G3.m.bush_b), ob, n, false); for (let i = 0; i < n; i++) { o3.position.set(a[i * 3], a[i * 3 + 2] + .03, -a[i * 3 + 1]); o3.rotation.set(0, rng() * 6.28, 0); o3.scale.setScalar(.8 + rng() * 1.1); o3.updateMatrix(); l.setMatrixAt(i, o3.matrix); b.setMatrixAt(i, o3.matrix); } l.count = b.count = n; }
  { const a = W.at(M.rock), n = a.length / 3, gs = [geo(G3, G3.m.rock1), geo(G3, G3.m.rock2)], ms = [rock1, rock2].map(map => fx(Std({ map, roughness: .92 }), { vh: 'varying vec3 vWN;', vb: 'vWN=mat3(instanceMatrix)*normal;', fh: 'varying vec3 vWN;', map: 'diffuseColor.rgb*=1.25;' + SNOWB })), q = gs.map((g, i) => im(g, ms[i], n, !LO)); for (let i = 0; i < n; i++) { const k = i & 1, s = .45 + rng() ** 2 * 1.7; o3.position.set(a[i * 3], a[i * 3 + 2] + .02, -a[i * 3 + 1]); o3.rotation.set(rng() * .3 - .15, rng() * 6.28, rng() * .3 - .15); o3.scale.set(s, s * (.9 + rng() * .8), s); o3.updateMatrix(); q[k].setMatrixAt(q[k].count++, o3.matrix); } }

  // ---------- шөп пен гүл: ойыншы айналасында шексіз төселеді ----------
  const den = (() => { // шөп өсетін жер картасы
    const w = 512, h = 314, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(m1.image, 0, 0, w, h); const s = g.getImageData(0, 0, w, h).data, d = new Uint8Array(w * h * 4);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = ix0 + (i + .5) / w * (ix1 - ix0), y = iy1 - (j + .5) / h * (iy1 - iy0), k = (j * w + i) * 4; let v = (1 - sst(40, 120, s[k])) * (1 - sst(60, 170, s[k + 1])); const near_ = (n, r) => Math.hypot(x - M.pads[n][0], y - M.pads[n][1]) < r; if (near_('quiz', 6.9) || near_('physics', 3.4) || near_('mats', 0)) v = 0; const o = ((h - 1 - j) * w + i) * 4; d[o] = v * 255; d[o + 1] = s[k + 2]; d[o + 3] = 255; }
    const t = new T.DataTexture(d, w, h); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t;
  })();
  const carp = [];
  function carpet(g, map, n, Rr, o) {
    const q = new T.InstancedBufferGeometry(); q.index = g.index; for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); const a = new Float32Array(n * 4), s = Math.ceil(Math.sqrt(n)); for (let i = 0; i < n; i++) { a[i * 4] = ((i % s) + rng()) / s; a[i * 4 + 1] = (((i / s) | 0) + rng()) / s; a[i * 4 + 2] = rng() * 6.283; a[i * 4 + 3] = rng(); } q.setAttribute('iP', new T.InstancedBufferAttribute(a, 4)); q.instanceCount = n;
    const m = fx(new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: map ? .32 : 0, alphaToCoverage: A2C && !!map, vertexColors: !map }), {
      u: { ...HU, uDen: { value: den }, uAmt: o.amt, uGrass: U.uGrass, uDry: U.uDry }, vh: HG + 'attribute vec4 iP;uniform sampler2D uDen;uniform float uAmt;varying float vF,vY,vC;',
      vn: 'objectNormal=vec3(0.,1.,0.);', vb: `vec2 c_=uPl.xz,w_=c_+(fract(iP.xy-c_/${(2 * Rr).toFixed(1)})-.5)*${(2 * Rr).toFixed(1)};vec2 du_=(vec2(w_.x,-w_.y)-vec2(${ix0.toFixed(1)},${iy0.toFixed(1)}))/vec2(${(ix1 - ix0).toFixed(1)},${(iy1 - iy0).toFixed(1)});vec4 dn_=textureLod(uDen,du_,0.);float nn_=textureLod(uNoise,w_*${o.nf || '.021'},0.).g;float pr_=${o.prob};float s_=step(iP.w,pr_)*step(.45,dn_.r+iP.w*.3)*(1.-smoothstep(${(Rr * .72).toFixed(1)},${Rr.toFixed(1)},length(w_-c_)))*(${o.scale});if(du_.x<0.||du_.x>1.||du_.y<0.||du_.y>1.)s_=0.;float ca_=cos(iP.z),sa_=sin(iP.z);transformed=vec3(ca_*position.x-sa_*position.z,position.y,sa_*position.x+ca_*position.z)*s_;vY=position.y;vF=iP.w;vC=nn_;float wv_=sin(uT*1.9+w_.x*.55+w_.y*.35)+.6*sin(uT*3.7+w_.x*1.3+iP.z);transformed.xz+=vec2(.055,.03)*wv_*uWind*transformed.y*${o.bend || '1.'};vec2 pd_=w_-c_;float pl_=length(pd_);transformed.xz+=normalize(pd_+.001)*smoothstep(.75,.1,pl_)*transformed.y*.9;transformed+=vec3(w_.x,hAt(w_)-.02,w_.y);`,
      fh: 'varying float vF,vY,vC;uniform vec3 uGrass,uDry;', map: o.col, nor: 'normal=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);', end: TR
    }); const me = new T.Mesh(q, m); me.frustumCulled = false; me.receiveShadow = !LO; scene.add(me); carp.push(me); me.userData.n = n; return me;
  }
  const gcol = `float gy=clamp(vY/${'0.22'},0.,1.);float gg=dot(diffuseColor.rgb,vec3(.3,.6,.1));vec3 gq=mix(uGrass,uDry,smoothstep(.35,.7,vC+vF*.2-.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(gg*1.2,gg*1.25,gg*.55),.35)*gq*mix(.50,1.25,gy)*mix(.85,1.15,vF);`;
  const gm_ = HI ? 1 : LO ? .13 : .5, tg = geo(G3, G3.m.tuft);
  carpet(tg, tuftT, Math.round(26000 * gm_), HI ? 27 : LO ? 13 : 20, { amt: U.uGh, prob: '1.-dn_.g*.45', scale: 'uAmt*(.55+iP.w*.55+nn_*.7)', col: gcol });
  carpet(geo(G3, G3.m.tall), tallT, Math.round(1500 * gm_), HI ? 34 : 20, { amt: U.uTall, prob: 'uAmt*smoothstep(.42,.62,nn_)*(1.-dn_.g)', scale: '.38+iP.w*.45', col: 'float gg=dot(diffuseColor.rgb,vec3(.3,.6,.1));diffuseColor.rgb=mix(diffuseColor.rgb*uGrass*1.3,vec3(1.25,1.0,.55)*gg*1.6,clamp(uSnow+smoothstep(.45,.6,vC)*.4,0.,1.));' });
  carpet(geo(G3, G3.m.dand), dandT, Math.round(1100 * gm_), 18, { amt: U.uDand, prob: 'uAmt*smoothstep(.50,.66,nn_)*(1.-dn_.g)', scale: '.8+iP.w*.6', nf: '.045', col: 'diffuseColor.rgb*=1.25;' });
  const tulip = carpet(tulipGeo(), null, Math.round(2600 * (LO ? .3 : gm_)), HI ? 30 : 20, { amt: U.uTulip, prob: 'uAmt*smoothstep(.52,.68,nn_)*(1.-dn_.g)', scale: '.75+iP.w*.6', nf: '.033', bend: '.8', col: 'if(vColor.r>vColor.g){diffuseColor.rgb*=mix(vec3(1.),vec3(1.15,2.6,.5),step(.86,vF));}' }); void tulip;

  // ---------- қалқыған бөлшектер: қар, жапырақ, күлте ----------
  const PU = { uK: f1(0), uAmt: f1(0) }, pn = HI ? 2600 : LO ? 500 : 1300;
  { const g = new T.InstancedBufferGeometry(), b = new T.PlaneGeometry(1, 1); g.index = b.index; g.setAttribute('position', b.attributes.position); g.setAttribute('uv', b.attributes.uv); const a = new Float32Array(pn * 4); for (let i = 0; i < a.length; i++) a[i] = rng(); g.setAttribute('iP', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = pn;
    const m = new T.ShaderMaterial({ uniforms: { ...U, ...PU, uSkyA: WU.uSkyA }, transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: `attribute vec4 iP;uniform float uT,uK,uAmt,uWind;varying vec2 vU;varying float vA,vR;varying vec3 vW;
void main(){vec3 B=vec3(26.,13.,26.);bool sn=uK<.5;float sp=sn?.85+iP.w*.7:(uK<1.5?.55+iP.w*.5:.10+iP.w*.12);vec3 p=iP.xyz*B;p.y-=uT*sp;p.x+=uT*(sn?.5:.75)*uWind*(.6+iP.w*.6)+sin(uT*.9+iP.w*40.)*(sn?.25:.55);p.z+=cos(uT*.7+iP.x*40.)*(sn?.25:.5);vec3 c=cameraPosition;p=c+(fract((p-c)/B)-.5)*B;vA=step(iP.w,uAmt)*(1.-smoothstep(9.,13.,length(p-c)))*smoothstep(1.2,3.6,length(p-c));
float s=sn?.018+iP.w*.020:(uK<1.5?.075+iP.x*.05:.010+iP.x*.012);vec3 q;if(uK<.5||uK>1.5){vec3 r=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),u=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);q=p+(r*position.x+u*position.y)*s*2.;}else{float a=uT*(1.5+iP.y*2.)+iP.z*30.,b=uT*(1.+iP.x*2.)+iP.x*30.;vec3 e=vec3(cos(a),sin(a)*sin(b),sin(a)*cos(b)),f=vec3(0.,cos(b),-sin(b));q=p+(e*position.x+f*position.y*.62)*s;}vU=uv;vR=iP.w;vW=q;if(vA<.01)q=vec3(0.,-999.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
      fragmentShader: `uniform float uK;uniform vec3 uLA,uLB,uSkyA;varying vec2 vU;varying float vA,vR;varying vec3 vW;` + HAZE + `void main(){vec2 p=vU-.5;float d=length(p);float a;vec3 c;if(uK<.5){a=smoothstep(.5,.08,d)*.9;c=vec3(1.0)*uSkyA*1.5;}else if(uK<1.5){float l=.46*(1.-pow(abs(p.x*2.),1.7));a=step(abs(p.y),l*.62);c=mix(uLA,uLB,fract(vR*7.))*uSkyA*1.7*(.8+.4*step(0.,p.y));}else{a=smoothstep(.5,.1,d)*.5;c=vec3(1.,.95,.75)*uSkyA*1.6;}gl_FragColor=vec4(haze(c,vW),a*vA);if(gl_FragColor.a<.02)discard;\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    const me = new T.Mesh(g, m); me.frustumCulled = false; me.renderOrder = 5; scene.add(me); }

  // ---------- от, түтін, құстар ----------
  const puffT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.5, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  function plume(x, y, z, o) { const n = o.n || 22, s = []; const grp = new T.Group(); for (let i = 0; i < n; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: puffT, transparent: true, depthWrite: false, color: o.c || 0x9aa0a6, blending: o.add ? T.AdditiveBlending : T.NormalBlending })); m.userData.p = i / n; m.userData.r = rng(); grp.add(m); s.push(m); } grp.position.set(x, y, z); scene.add(grp); const pl = { grp, o, up(t) { if (!grp.visible) return; for (const m of s) { const p = (m.userData.p + t / o.life) % 1, r = m.userData.r; m.position.set((Math.sin(r * 40 + t * .5) * .12 + (o.lean || .8) * p * p * U.uWind.value) * o.h * .3 + (r - .5) * o.w, p * o.h, (r * 7 % 1 - .5) * o.w); m.scale.setScalar(o.s * (o.grow ? .4 + p * 1.9 : 1 - p * .75)); m.material.opacity = (o.a || .3) * Math.min(1, p * 8) * (1 - p); if (o.add) m.material.color.setRGB(2.4, lerp(1.25, .30, p), lerp(.42, .03, p)); m.material.rotation = r * 6 + t * .3 * (r - .5); } } }; plumes.push(pl); return pl; }
  const plumes = [], [hx, hy, hh] = M.pads.hw, [px, py] = M.pads.play, fx_ = px + 3.6, fz = -(py - 5), fh_ = height(fx_, fz);
  plume(hx + 1.8 * Math.cos(-.15) - .8 * Math.sin(-.15), hh + 6.95, -(hy + 1.8 * Math.sin(-.15) + .8 * Math.cos(-.15)), { life: 9, h: 7, w: .2, s: 1.0, grow: 1, a: .30, c: 0xc3c7cb }); plume(fx_, fh_ + .12, fz, { life: 1.1, h: 1.05, w: .34, s: .52, a: .75, add: 1, n: 20, lean: .3 }); plume(fx_, fh_ + 1, fz, { life: 6, h: 4.5, w: .2, s: .55, grow: 1, a: .16, c: 0xaab0b6 });
  const fire = new T.PointLight(0xff8a3a, 6, 11, 1.8); fire.position.set(fx_, fh_ + .7, fz); scene.add(fire);
  const birds = (() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([0, 0, -.35, 0, 0, .35, 1.25, 0, .1, 0, 0, -.35, -1.25, 0, .1, 0, 0, .35]), 3)); const m = new T.InstancedMesh(g, new T.ShaderMaterial({ uniforms: U, side: T.DoubleSide, vertexShader: 'uniform float uT;varying vec3 vW;void main(){vec4 o=instanceMatrix*vec4(0.,0.,0.,1.);vec3 p=position;float f=sin(uT*5.+o.x)*smoothstep(-.2,.6,sin(uT*.5+o.z*.1));p.y+=abs(p.x)*f*.5;p.x*=1.-abs(f)*.12;vec4 w=modelMatrix*instanceMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'varying vec3 vW;' + HAZE + 'void main(){gl_FragColor=vec4(haze(vec3(.03,.03,.035),vW),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }), 9); m.frustumCulled = false; scene.add(m); return m; })();
  const stepBirds = t => { for (let i = 0; i < 9; i++) { const g = i / 9, a = t * .07 + (i < 3 ? g * 9 : 2 + (i % 2 ? 1 : -1) * Math.ceil((i - 3) / 2) * .045), r = i < 3 ? 26 + i * 9 : 95 + Math.abs(i - 6) * 3; o3.position.set(Math.cos(a) * r + (i < 3 ? 10 : 0), (i < 3 ? 34 : 46) + Math.sin(t * .3 + i) * 2, Math.sin(a) * r - 5); o3.rotation.set(0, -a, 0); o3.rotation.y = Math.PI - a; o3.scale.setScalar(i < 3 ? 1.25 : .7); o3.updateMatrix(); birds.setMatrixAt(i, o3.matrix); } birds.instanceMatrix.needsUpdate = true; };

  // ---------- мезгіл мен күн уақытын қолдану ----------
  let name = opt.season || 'summer', cur = SEASONS[name], from = cur, to = cur, tr = 1, night = 0, sunO = null; const sd = new T.Vector3();
  const set3 = (u, a) => u.value.set(a[0], a[1], a[2]);
  function apply() {
    let p = tr < 1 ? mixP(from, to, sst(0, 1, tr)) : to; cur = p; if (night > 0) p = { ...p, ...mixP(Object.fromEntries(Object.keys(NIGHT).map(k => [k, p[k]])), NIGHT, night) };
    let el = p.el, az = p.az; if (sunO) { el = sunO.el; az = sunO.az; } if (night > 0) { el = lerp(el, 40, night); az = lerp(az, -40, night); } const e = el * Math.PI / 180, a = az * Math.PI / 180; sd.set(-Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).normalize(); // оңтүстік: +z
    const warm = sunO ? sst(26, 5, el) : 0; U.uSunW.value.copy(sd); sun.color.setRGB(p.sun[0], p.sun[1] * lerp(1, .78, warm), p.sun[2] * lerp(1, .5, warm)); sun.intensity = p.sunI; hemi.color.setRGB(...p.sky); hemi.groundColor.setRGB(...p.gnd); hemi.intensity = p.hemI * (LO ? 1.35 : 1.45); set3(SU.uZen, p.zen); set3(SU.uHor, p.hor); set3(SU.uGlow, p.glow); set3(SU.uSunC, p.sun.map(v => v * (1 - night * .72))); set3(SU.uClL, p.clL); set3(SU.uClD, p.clD); set3(SU.uCl, [p.cl[0], p.cl[1] * (1 - night * .55), p.cl[2] * (1 - night)]); SU.uNight.value = night; U.uFogD.value = p.fogD; set3(U.uFogC, p.fog); set3(U.uFogS, p.fogS);
    U.uSnow.value = p.snow; U.uLine.value = p.line; U.uLitter.value = p.litter; set3(U.uGrass, p.grass); set3(U.uDry, p.dry); U.uLeaf.value = p.leaf; U.uTint.value = p.tint; set3(U.uLA, p.leafA); set3(U.uLB, p.leafB); set3(U.uNeedle, p.needle); U.uGh.value = p.gh; U.uTulip.value = p.tulip; U.uDand.value = p.dand; U.uTall.value = p.tall; U.uWind.value = p.wind; U.uWin.value = p.win; set3(WU.uWat, p.wat); WU.uIce.value = p.ice; const li = p.sunI * .17 + p.hemI * .30; set3(WU.uSkyA, [li * p.sun[0], li * (p.sun[1] * .6 + .4), li * (p.sun[2] * .4 + .6)]);
    R.toneMappingExposure = p.exp; exposure = p.exp; near[3][1].castShadow = p.leaf > .3; carp[0].visible = p.gh > .03; carp[2].visible = p.dand > .02; carp[3].visible = p.tulip > .02; PU.uK.value = p.snow > .5 ? 0 : name === 'autumn' ? 1 : 2; PU.uAmt.value = p.snow > .5 ? 1 : name === 'autumn' ? (LO ? .16 : .06) : .05; if (name === 'spring' && !night) PU.uAmt.value = .08; fire.intensity = 5 + night * 26; sun.castShadow = true;
  }
  let exposure = 1;

  // ---------- кейінгі өңдеу (мықты құрылғыда): жарқыл, сәуле, түс ----------
  const post = HI ? (() => {
    const rt = (w, h, o) => new T.WebGLRenderTarget(w, h, { type: T.HalfFloatType, depthBuffer: false, ...o }), main = rt(4, 4, { depthBuffer: true, samples: 4 }), a = [rt(4, 4), rt(4, 4), rt(4, 4), rt(4, 4), rt(4, 4)], q = new T.Mesh(new T.PlaneGeometry(2, 2)), s = new T.Scene(), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; s.add(q); const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    const mk = (fs, u) => new T.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: 'varying vec2 v;' + fs, depthTest: false, depthWrite: false, toneMapped: false });
    const br = mk('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=min(texture2D(t,v+p*vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.)).rgb,vec3(6.));c*=.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(1.05,2.6,l),1.);}', { t: f1(null), p: { value: new T.Vector2() } }), bl = mk('uniform sampler2D t;uniform vec2 p;void main(){vec3 c=texture2D(t,v).rgb*.227;c+=(texture2D(t,v+p*1.385).rgb+texture2D(t,v-p*1.385).rgb)*.316;c+=(texture2D(t,v+p*3.231).rgb+texture2D(t,v-p*3.231).rgb)*.07;gl_FragColor=vec4(c,1.);}', { t: f1(null), p: { value: new T.Vector2() } }), ray = mk('uniform sampler2D t;uniform vec2 s;uniform float k;void main(){vec2 d=(s-v)*.055;vec2 q=v;vec3 c=vec3(0.);float w=1.;for(int i=0;i<18;i++){q+=d;c+=min(texture2D(t,q).rgb,vec3(3.))*w;w*=.91;}gl_FragColor=vec4(c*k*.055,1.);}', { t: f1(null), s: { value: new T.Vector2() }, k: f1(0) });
    const fin = mk(`uniform sampler2D t,b1,b2,ry;uniform float e,sat,time;uniform vec2 px;
vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(B*rrt(A*c),0.,1.);}
void main(){vec3 c=texture2D(t,v).rgb;vec3 s=texture2D(t,v+vec2(px.x,0.)).rgb+texture2D(t,v-vec2(px.x,0.)).rgb+texture2D(t,v+vec2(0.,px.y)).rgb+texture2D(t,v-vec2(0.,px.y)).rgb;c=max(c+(min(c,vec3(4.))-min(s*.25,vec3(4.)))*.28,0.);c+=texture2D(b1,v).rgb*.16+texture2D(b2,v).rgb*.20+texture2D(ry,v).rgb;
c=aces(c*e/.6);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,sat);c=mix(c,c*c*(3.-2.*c),.18);c*=mix(vec3(.97,.99,1.04),vec3(1.03,1.,.96),l);vec2 q=v-.5;c*=1.-dot(q,q)*.42;c=mix(c*12.92,1.055*pow(max(c,.0031308),vec3(.41667))-.055,step(.0031308,c));c+=(fract(sin(dot(v+time,vec2(12.98,78.23)))*43758.5)-.5)*.010;gl_FragColor=vec4(c,1.);}`, { t: f1(null), b1: f1(null), b2: f1(null), ry: f1(null), e: f1(1), sat: f1(1.08), time: f1(0), px: { value: new T.Vector2() } });
    const go = (m, dst) => { q.material = m; R.setRenderTarget(dst); R.render(s, c); }; const sp = new T.Vector3();
    return {
      main, size(w, h) { main.setSize(w, h); a[0].setSize(w >> 2, h >> 2); a[1].setSize(w >> 2, h >> 2); a[2].setSize(w >> 4, h >> 4); a[3].setSize(w >> 4, h >> 4); a[4].setSize(w >> 2, h >> 2); fin.uniforms.px.value.set(1 / w, 1 / h); br.uniforms.p.value.set(1 / w, 1 / h); },
      run() {
        br.uniforms.t.value = main.texture; go(br, a[0]); const B = (x, y, k) => { bl.uniforms.t.value = a[x].texture; bl.uniforms.p.value.set(k / a[x].width, 0); go(bl, a[y]); bl.uniforms.t.value = a[y].texture; bl.uniforms.p.value.set(0, k / a[x].height); go(bl, a[x]); };
        sp.copy(sd).multiplyScalar(500).add(cam.position).project(cam); const vis = sp.z < 1 ? sst(1.7, .9, Math.max(Math.abs(sp.x), Math.abs(sp.y))) : 0; ray.uniforms.k.value = vis * .9 * (1 - night); ray.uniforms.s.value.set(sp.x * .5 + .5, sp.y * .5 + .5); ray.uniforms.t.value = a[0].texture; go(ray, a[4]);
        B(0, 1, 1); bl.uniforms.t.value = a[0].texture; bl.uniforms.p.value.set(1 / a[0].width, 0); go(bl, a[2]); B(2, 3, 1); B(2, 3, 2.2); Object.assign(fin.uniforms, {}); fin.uniforms.t.value = main.texture; fin.uniforms.b1.value = a[0].texture; fin.uniforms.b2.value = a[2].texture; fin.uniforms.ry.value = a[4].texture; fin.uniforms.e.value = exposure; fin.uniforms.time.value = U.uT.value % 7; go(fin, null);
      }, dispose() { main.dispose(); a.forEach(x => x.dispose()); }
    };
  })() : null;
  if (HI) R.toneMapping = T.NoToneMapping;

  // ---------- су бетіндегі шағылу ----------
  const plane = new T.Plane(new T.Vector3(0, 1, 0), -wl + .02), hideR = () => [water, ...carp, birds];
  function reflect() {
    if (!refl.rt || WU.uIce.value > .5) { refl.on.value = 0; return; } refl.on.value = 1; const c = refl.cam; c.fov = cam.fov; c.aspect = cam.aspect; c.near = cam.near; c.far = cam.far; const p = cam.position, d = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); c.position.set(p.x, 2 * wl - p.y, p.z); c.up.set(0, 1, 0); c.lookAt(p.x + d.x, 2 * wl - p.y - d.y, p.z + d.z); c.updateMatrixWorld(); c.updateProjectionMatrix();
    // кәдімгі камера төменнен жоғары қарайды, сурет тігінен аударылып оқылады
    refl.m.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); const h = hideR(), v = h.map(x => x.visible); h.forEach(x => x.visible = false); R.clippingPlanes = [plane]; R.setRenderTarget(refl.rt); R.render(scene, c); R.setRenderTarget(null); R.clippingPlanes = []; h.forEach((x, i) => x.visible = v[i]);
  }

  // ---------- кадр ----------
  let w = 0, h = 0, scale = 1; const maxDpr = HI ? 1.75 : LO ? 1.25 : 1.5, river = P2(W.at(M.river));
  function P2(a) { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], -a[i + 1]]); return o; }
  function size() { const W_ = canvas.clientWidth || innerWidth, H_ = canvas.clientHeight || innerHeight, d = Math.min(maxDpr, devicePixelRatio || 1) * scale; w = Math.max(2, Math.round(W_ * d)); h = Math.max(2, Math.round(H_ * d)); R.setPixelRatio(1); R.setSize(w, h, false); cam.aspect = w / h; cam.fov = cam.aspect < 1 ? 68 : 54; cam.updateProjectionMatrix(); if (post) post.size(w, h); }
  const riverD = (x, z) => { let m = 1e9; for (const q of river) m = Math.min(m, (q[0] - x) ** 2 + (q[1] - z) ** 2); return Math.sqrt(m); };
  let clkT = 0; const shC = new T.Vector3(1e9), ud = [];
  function frame(dt, player) {
    U.uT.value += dt; const t = U.uT.value; U.uPl.value.copy(player); if (tr < 1) { tr = Math.min(1, tr + dt / 2.4); if (tr === 1) from = to; apply(); shC.x = 1e9; }
    const moved = lod(player); void moved; for (const p of plumes) p.up(t); stepBirds(t); fire.intensity = (5 + night * 26) * (.85 + .15 * Math.sin(t * 11) + .1 * Math.sin(t * 23.7)); if (t > clkT) { clkT = t + 20; clock.draw(); } for (const f of ud) f(dt, t);
    // көлеңке ойыншының алдына қарай ығысады, текселге туралап
    const f = new T.Vector3(0, 0, -1).applyQuaternion(cam.quaternion); f.y = 0; f.normalize(); const c = f.multiplyScalar(SZ * .42).add(player), k = 2 * SZ / sun.shadow.mapSize.x * 8; c.x = Math.round(c.x / k) * k; c.z = Math.round(c.z / k) * k; c.y = Math.round(player.y); sun.target.position.copy(c); sun.position.copy(sd).multiplyScalar(80).add(c); sun.target.updateMatrixWorld(); R.shadowMap.needsUpdate = true;
    R.info.reset(); const rv = HI && riverD(player.x, player.z) < 42; if (rv) reflect(); else refl.on.value = 0;
    if (post) { R.setRenderTarget(post.main); R.render(scene, cam); post.run(); } else R.render(scene, cam);
  }
  apply(); size();
  return {
    T, R, scene, cam, sun, U, M, frame, size, height, riverD, wl, fx, Std, tex: { wood, plas, orn, needles, puff: puffT }, plume, plumes, updates: ud, quality: Q, sunDir: sd, clock, bridge: B.m.bridge.map(p => [p[0], p[2], -p[1]]), road: P2(W.at(M.road)), pads: Object.fromEntries(Object.entries(M.pads).map(([k, v]) => [k, [v[0], v[2], -v[1]]])),
    get season() { return name; }, setSeason(s, now) { if (!SEASONS[s] || s === name) return; from = cur; to = SEASONS[s]; name = s; tr = now ? 1 : 0; if (now) from = to; apply(); }, setNight(v) { night = v; apply(); }, get night() { return night; }, setSun(o) { sunO = o; apply(); },
    setScale(s) { scale = s; size(); }, get scale() { return scale; }, setWind(v) { U.uWind.value = v; },
    dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); }); });[gA, gN, nz, HU.uHI.value, HU.uHO.value, den, cloud, m1, m2].forEach(x => x && x.dispose()); if (post) post.dispose(); if (refl.rt) refl.rt.dispose(); R.dispose(); R.forceContextLoss(); }
  };
}

// ---------- сурет текстуралары ----------
export function ornament(bg = '#7d1d15', fg = '#d9a441') { // қошқар мүйіз
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.strokeStyle = g.fillStyle = fg; g.lineCap = 'round'; g.lineWidth = 15;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, 214); g.bezierCurveTo(128, 120, 128 + s * 6, 58, 128 + s * 56, 58); g.bezierCurveTo(128 + s * 106, 58, 128 + s * 106, 132, 128 + s * 62, 132); g.bezierCurveTo(128 + s * 34, 132, 128 + s * 36, 98, 128 + s * 58, 99); g.stroke(); g.beginPath(); g.moveTo(128, 210); g.bezierCurveTo(128 + s * 26, 172, 128 + s * 66, 168, 128 + s * 92, 196); g.stroke(); }
  g.fillRect(0, 0, 256, 12); g.fillRect(0, 244, 256, 12); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function clockFace() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'), tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const draw = (hh, mm) => { const d = new Date(), h = hh === undefined ? d.getHours() + d.getMinutes() / 60 : hh, m = mm === undefined ? d.getMinutes() : mm; g.fillStyle = '#efe6d0'; g.fillRect(0, 0, 512, 512); g.save(); g.translate(256, 256); g.strokeStyle = '#2b2116'; g.fillStyle = '#2b2116'; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 238, 0, 7); g.stroke(); for (let i = 0; i < 60; i++) { g.save(); g.rotate(i * Math.PI / 30); g.fillRect(-(i % 5 ? 2 : 5), -230, i % 5 ? 4 : 10, i % 5 ? 14 : 30); g.restore(); } g.font = '700 50px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i < 13; i++) g.fillText(String(i), Math.sin(i * Math.PI / 6) * 172, -Math.cos(i * Math.PI / 6) * 172 + 3); const hand = (a, l, w) => { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-w, 34); g.lineTo(w, 34); g.lineTo(w * .5, -l); g.lineTo(-w * .5, -l); g.fill(); g.restore(); }; hand(h * Math.PI / 6, 118, 11); hand(m * Math.PI / 30, 182, 8); g.beginPath(); g.arc(0, 0, 17, 0, 7); g.fill(); g.restore(); tex.needsUpdate = true; };
  draw(); return { mesh: new T.Mesh(new T.CircleGeometry(.95, 48)), tex, draw };
}
function tulipGeo() { // қызғалдақ: сабақ, екі жапырақ, алты күлте
  const p = [], c = [], q = (a, b, d, e, k) => { for (const v of [a, b, d, a, d, e]) { p.push(...v); c.push(...k); } }, G_ = [.16, .30, .08], H = .27;
  for (const a of [0, 1.57]) { const x = Math.cos(a) * .006, z = Math.sin(a) * .006; q([-x, 0, -z], [x, 0, z], [x, H, z], [-x, H, -z], G_); }
  for (const a of [.4, 3.3]) { const x = Math.cos(a), z = Math.sin(a), w = .02; q([-z * w, 0, x * w], [z * w, 0, -x * w], [x * .06 + z * w, .11, z * .06 - x * w], [x * .06 - z * w, .11, z * .06 + x * w], G_); q([x * .06 - z * w, .11, z * .06 + x * w], [x * .06 + z * w, .11, z * .06 - x * w], [x * .11, .17, z * .11], [x * .11, .17, z * .11], G_); }
  for (let i = 0; i < 6; i++) { const a = i * 1.0472, x = Math.cos(a), z = Math.sin(a), w = .024, r = i & 1 ? .030 : .034, k = i & 1 ? [.62, .025, .02] : [.80, .045, .03]; q([0, H - .005, 0], [x * r + z * w, H + .03, z * r - x * w], [x * r * .82, H + .085, z * r * .82], [x * r - z * w, H + .03, z * r + x * w], k); }
  const g = new T.BufferGeometry(), n = new Float32Array(p.length); for (let i = 1; i < n.length; i += 3) n[i] = 1; g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(c), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex([...Array(p.length / 3).keys()]); return g;
}
