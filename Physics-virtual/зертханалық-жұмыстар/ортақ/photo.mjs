/* Зертхананың айналасы: Blender Cycles есептеген сурет (фон.webp → PHOTO). Сол суреттің жарығы металл мен шыныда да шағылады */
import * as THREE from "three";
const REFLECT_MEAN = 0.62;
/* light – шағылудың күші (0 – бұрынғы бейтарап жарық қалады) */
export function photoWall(stage, { w = 38, x = 0, y = 3.4, z = -12, wide = false, light = 1 } = {}) {
  const { scene, renderer } = stage, map = new THREE.Texture(), mesh = new THREE.Mesh(new THREE.PlaneGeometry(wide ? w * 2 : w, w * 0.5625), new THREE.MeshBasicMaterial({ map, toneMapped: false }));
  map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4; if (wide) { map.wrapS = THREE.MirroredRepeatWrapping; map.repeat.x = 2; map.offset.x = -0.5; }
  mesh.position.set(x, y, z); mesh.visible = false; scene.add(mesh); const image = new Image(); image.onload = () => { map.image = image; map.needsUpdate = true; mesh.visible = true; if (light) scene.environment = surroundings(renderer, map, image, light); }; image.src = PHOTO; return mesh;
}
/* Сурет сфераның алдына да, артына да жайылады; ашық жерлері (терезе, шам, күн) нақты жарық көзіндей күшейеді */
function surroundings(renderer, map, image, light) {
  const c = document.createElement("canvas"); c.width = 32; c.height = 18; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(image, 0, 0, 32, 18); const px = g.getImageData(0, 0, 32, 18).data, bright = (v) => { const l = Math.min(0.97, (v / 255) ** 2.2); return l / (1.08 - l); }; let sum = 0; for (let i = 0; i < px.length; i += 4) sum += bright(px[i]) * 0.3 + bright(px[i + 1]) * 0.6 + bright(px[i + 2]) * 0.1;
  const gain = light * REFLECT_MEAN / Math.max(0.08, sum / (px.length / 4)), mat = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: { map: { value: map }, gain: { value: gain } }, vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.0); }",
    fragmentShader: "varying vec3 d; uniform sampler2D map; uniform float gain; void main(){ vec3 n = normalize(d); float u = abs(atan(n.x, -n.z))/3.14159265; float v = clamp(0.30 + n.y*0.72, 0.02, 0.98); vec3 c = min(textureLod(map, vec2(n.x < 0.0 ? 0.5 - u*0.5 : 0.5 + u*0.5, v), 1.0).rgb, vec3(0.97)); float l = dot(c, vec3(0.3, 0.6, 0.1)); c = mix(vec3(l), c, 0.72); gl_FragColor = vec4(c/(1.08 - max(c.r, max(c.g, c.b)))*gain + smoothstep(0.80, 0.97, n.y)*3.0, 1.0); }" }), room = new THREE.Scene(), ball = new THREE.Mesh(new THREE.SphereGeometry(5, 48, 32), mat);
  room.add(ball); const pm = new THREE.PMREMGenerator(renderer), tex = pm.fromScene(room, 0.03).texture; pm.dispose(); ball.geometry.dispose(); mat.dispose(); return tex;
}
/* Нақты бет: шөп, дала, қар, құм, топырақ, плита, бетон, ағаш, мәрмәр (ортақ/жер/*.webp, оны да Blender есептеген). Атауы осы файлда емес, зертхананың кодында тұрады: build.mjs соны тауып, бетке салады */
const SKIN_SIZE = 4;
const skinMaps = new Map();
function skinMap(kind) {
  if (skinMaps.has(kind)) return skinMaps.get(kind); const map = new THREE.Texture(), image = new Image(); map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.MirroredRepeatWrapping; map.anisotropy = 8; image.onload = () => { map.image = image; map.needsUpdate = true; }; image.src = SKINS[kind]; skinMaps.set(kind, map); return map;
}
/* scale – бір суреттің көріністегі ені (1 → 4 бірлік), relief – беттің кедір-бұдыры, gloss – лак */
export function skin(kind, { tint = "#ffffff", scale = 1, turn = false, rough = 0.8, relief = 0.6, gloss = 0 } = {}) {
  const map = skinMap(kind), mat = new THREE.MeshPhysicalMaterial({ map, bumpMap: relief ? map : null, bumpScale: relief, color: tint, roughness: rough, clearcoat: gloss, clearcoatRoughness: 0.3 }), k = (1 / (SKIN_SIZE * scale)).toFixed(5);
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace("#include <uv_vertex>", `#include <uv_vertex>\nvec3 sn = abs(normal); vec2 su = (sn.y > 0.5 ? position.xz : sn.z > 0.5 ? position.xy : position.zy)*${k}; ${turn ? "su = su.yx;" : ""} vMapUv = su; ${relief ? "vBumpMapUv = su;" : ""}`); };
  mat.customProgramCacheKey = () => `skin${k}${turn}${!!relief}`; return mat;
}
/* Ашық жер: алысы wall суретіне жіксіз сіңеді (шыны ыдыс арқылы да дұрыс көрінеді, себебі беті мөлдір емес). fade – z бойынша сіңе бастайтын және сіңіп бітетін жер */
export function openGround(wall, kind, { y = 0, fade = [0.22, 0.72], size = [110, 60], ...look } = {}) {
  const mat = skin(kind, look), base = mat.onBeforeCompile, far = -wall.position.z, view = wall.geometry.parameters, map = wall.material.map;
  mat.onBeforeCompile = (s) => {
    base(s); Object.assign(s.uniforms, { wallMap: { value: map }, wallAt: { value: wall.position }, wallSize: { value: new THREE.Vector2(view.width, view.height) } }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vGround;").replace("#include <project_vertex>", "#include <project_vertex>\nvGround = (modelMatrix*vec4(transformed, 1.0)).xyz;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vGround; uniform sampler2D wallMap; uniform vec3 wallAt; uniform vec2 wallSize;").replace("#include <colorspace_fragment>", `{ float t = (wallAt.z - cameraPosition.z)/(vGround.z - cameraPosition.z); vec2 q = ((cameraPosition + (vGround - cameraPosition)*t).xy - wallAt.xy)/wallSize + 0.5; float n = sin(vGround.x*0.9)*0.5 + sin(vGround.x*2.3 + vGround.z*1.7)*0.3; q.y = max(q.y, 0.004); vec3 behind = texture2D(wallMap, ${map.wrapS === THREE.MirroredRepeatWrapping ? "vec2(q.x*2.0 - 0.5, q.y)" : "clamp(q, 0.002, 0.998)"}).rgb; gl_FragColor.rgb = mix(gl_FragColor.rgb, behind, smoothstep(${(far * fade[0]).toFixed(3)}, ${(far * fade[1]).toFixed(3)}, -vGround.z + n)); }\n#include <colorspace_fragment>`);
  };
  mat.customProgramCacheKey = () => `ground${kind}${fade}${far}${look.scale}${look.turn}${!!mat.bumpMap}`; const ground = new THREE.Mesh(new THREE.PlaneGeometry(...size).rotateX(-Math.PI / 2), mat); ground.position.set(0, y, 0); ground.receiveShadow = true; wall.parent.add(ground); return ground;
}
