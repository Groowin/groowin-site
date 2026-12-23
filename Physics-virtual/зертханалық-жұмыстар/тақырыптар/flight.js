/* Қазақстан картасымен ашылу: бұлт жабылады → екі жаққа ашылады → карта → таңдалған жерге ұшу → бұлт → зертхана */
const FLIGHT = (() => {
  const SPAN = MAPBOX.x1 - MAPBOX.x0, ASPECT = SPAN / (MAPBOX.y1 - MAPBOX.y0), HIGH = 0.085, COLS = 255, ROWS = 154, rad = Math.PI / 180;
  const clamp01 = (x) => Math.min(1, Math.max(0, x)), ease = (x) => { const t = clamp01(x); return t * t * t * (t * (t * 6 - 15) + 10); }, mixed = (a, b, t) => a + (b - a) * t;
  const mapUV = ([lon, lat]) => [((lon + 180) / 360 - MAPBOX.x0) / SPAN, ((1 - Math.asinh(Math.tan(lat * rad)) / Math.PI) / 2 - MAPBOX.y0) / (MAPBOX.y1 - MAPBOX.y0)];
  const layer = $("flight"), canvas = $("sky"), pin = $("pin"), city = $("city"), ORAL = [51.37, 51.23]; let kit = null, busy = null;
  const picture = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  const perspective = (f, a, n, z) => { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (z + n) / (n - z), -1, 0, 0, 2 * z * n / (n - z), 0]; };
  const times = (a, b) => { const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o.push(a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]); return o; };
  const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function look(eye, at, roll) { const z = unit(eye.map((v, i) => v - at[i])), x0 = unit(cross([0, 1, 0], z)), y0 = cross(z, x0), c = Math.cos(roll), s = Math.sin(roll), x = x0.map((v, i) => v * c + y0[i] * s), y = y0.map((v, i) => v * c - x0[i] * s); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1]; }
  /* Қайталанатын шу: бұлттың пішіні осыдан шығады */
  function cloudNoise(size = 256) {
    const out = new Float32Array(size * size); let amp = 1, sum = 0;
    for (const n of [4, 8, 16, 32, 64]) { const g = Float32Array.from({ length: n * n }, Math.random); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { const u = x / size * n, v = y / size * n, i = u | 0, j = v | 0, a = u - i, b = v - j, p = a * a * (3 - 2 * a), q = b * b * (3 - 2 * b), k = (i + 1) % n, l = (j + 1) % n; out[y * size + x] += amp * ((g[j * n + i] * (1 - p) + g[j * n + k] * p) * (1 - q) + (g[l * n + i] * (1 - p) + g[l * n + k] * p) * q); } sum += amp; amp *= 0.55; }
    let lo = 9, hi = 0; out.forEach((v) => { lo = Math.min(lo, v); hi = Math.max(hi, v); }); return Uint8Array.from(out, (v) => (v - lo) / (hi - lo) * 255);
  }
  function program(gl, vs, fs) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, `#version 300 es\nprecision highp float;\n${s}`); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); const names = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const { name } = gl.getActiveUniform(p, i); names[name] = gl.getUniformLocation(p, name); } return { p, u: names }; }
  const LAND_V = "layout(location=0) in vec2 uv; layout(location=1) in float h; uniform mat4 view; uniform vec3 eye; out vec2 q; out float far; void main(){ q = uv; vec3 p = vec3((uv.x*2.0 - 1.0)*ASP, h*HIGH, uv.y*2.0 - 1.0); far = distance(p, eye); gl_Position = view*vec4(p, 1.0); }";
  const LAND_F = "in vec2 q; in float far; uniform sampler2D map, fog; uniform float time, near; out vec4 o; void main(){ vec3 c = texture(map, q).rgb; float n = texture(fog, q*vec2(26.0, 16.0)).r - 0.5, s = texture(fog, q*vec2(1.7, 1.05) + vec2(time*0.012, time*0.004)).r; c *= 1.14 + n*0.30*near; c *= 1.0 - 0.17*smoothstep(0.50, 0.78, s); c = mix(c, vec3(0.60, 0.74, 0.86), smoothstep(1.6, 6.0, far/(1.0 - 0.55*near))*0.62); vec2 e = min(q, 1.0 - q); c = mix(vec3(0.055, 0.11, 0.17), c, smoothstep(0.0, 0.10, min(e.x*ASP, e.y))); o = vec4(c, 1.0); }";
  const DOT_V = "layout(location=0) in vec3 p; uniform mat4 view; uniform float size; void main(){ gl_Position = view*vec4(p, 1.0); gl_PointSize = size; }", DOT_F = "out vec4 o; uniform float show; void main(){ float r = length(gl_PointCoord*2.0 - 1.0); float a = smoothstep(1.0, 0.8, r)*show; o = vec4(mix(vec3(1.0), vec3(0.06,0.15,0.25), smoothstep(0.55, 0.68, r))*a, a); }";
  /* gap – бұлттың ортадағы саңылауы; dive – бұлт арасымен ұшу */
  const SKY_V = "layout(location=0) in vec2 p; out vec2 q; void main(){ q = p; gl_Position = vec4(p, 0.0, 1.0); }";
  const SKY_F = `in vec2 q; uniform sampler2D fog; uniform float time, gap, dive, wide; out vec4 o;
    float puff(vec2 p){ return texture(fog, p).r*0.62 + texture(fog, p*2.3 + 0.37).r*0.27 + texture(fog, p*5.1 + 0.71).r*0.11; }
    vec4 bank(float k, float seed){ float side = q.x/(abs(q.x) + 0.45)*1.45; vec2 p = vec2(q.x*wide, q.y); p.x -= side*max(gap + 0.5, 0.0)*0.6*k*wide; p = p*(0.30/k)/dive + vec2(seed + time*0.006*k, seed*1.7);
      float d = puff(p), lit = d - puff(p + vec2(-0.018, 0.034)), c = smoothstep(gap - 0.42, gap + 0.40, abs(q.x) + (d - 0.5)*0.35), a = clamp((d + c*2.1 - 1.45)/0.42, 0.0, 1.0);
      vec3 col = mix(vec3(0.60, 0.70, 0.82), vec3(1.0, 0.995, 0.98), clamp(0.42 + d*0.55 + lit*3.4, 0.0, 1.0)); return vec4(col, a*a*(3.0 - 2.0*a)); }
    void main(){ if (gap > 1.75) { o = vec4(0.0); return; } vec4 a = bank(1.0, 0.13), b = bank(1.6, 0.58); vec3 c = mix(a.rgb, b.rgb, b.a*0.85); float al = 1.0 - (1.0 - a.a)*(1.0 - b.a); o = vec4(c*al, al); }`;
  async function prepare() {
    const gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: "high-performance" }); if (!gl) throw new Error("WebGL2 жоқ");
    const [ground, relief] = await Promise.all([picture(MAP_IMAGE), picture(MAP_HEIGHT)]);
    const c2 = document.createElement("canvas"); c2.width = relief.width; c2.height = relief.height; const g2 = c2.getContext("2d", { willReadFrequently: true }); g2.drawImage(relief, 0, 0); const px = g2.getImageData(0, 0, c2.width, c2.height).data;
    const height = (u, v) => { const x = clamp01(u) * (c2.width - 1), y = clamp01(v) * (c2.height - 1), i = Math.min(x | 0, c2.width - 2), j = Math.min(y | 0, c2.height - 2), a = x - i, b = y - j, at = (m, n) => (px[(n * c2.width + m) * 4] / 255) ** 2; return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b; };
    const spot = (uv) => [(uv[0] * 2 - 1) * ASPECT, height(...uv) * HIGH, uv[1] * 2 - 1];
    const consts = (s) => s.replaceAll("ASP", ASPECT.toFixed(4)).replaceAll("HIGH", HIGH.toFixed(4)), land = program(gl, consts(LAND_V), consts(LAND_F)), dots = program(gl, DOT_V, DOT_F), sky = program(gl, SKY_V, SKY_F);
    const box = (list) => { const vao = gl.createVertexArray(); gl.bindVertexArray(vao); list.forEach(([data, n], i) => { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); }); return vao; };
    const uv = new Float32Array((COLS + 1) * (ROWS + 1) * 2), up = new Float32Array((COLS + 1) * (ROWS + 1)), tri = new Uint16Array(COLS * ROWS * 6); for (let j = 0, k = 0, t = 0; j <= ROWS; j++) for (let i = 0; i <= COLS; i++, k++) { uv[k * 2] = i / COLS; uv[k * 2 + 1] = j / ROWS; up[k] = height(i / COLS, j / ROWS); if (i < COLS && j < ROWS) { tri.set([k, k + COLS + 1, k + 1, k + 1, k + COLS + 1, k + COLS + 2], t); t += 6; } }
    const landBox = box([[uv, 2], [up, 1]]); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, tri, gl.STATIC_DRAW);
    const spots = Object.values(PLACES).map(mapUV).map(spot), dotBox = box([[new Float32Array(spots.flatMap(([x, y, z]) => [x, y + 0.004, z])), 3]]), skyBox = box([[new Float32Array([-1, -1, 3, -1, -1, 3]), 2]]); gl.bindVertexArray(null);
    const texture = (unitNo, fill, wrap) => { gl.activeTexture(gl.TEXTURE0 + unitNo); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); fill(); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap); const sharp = gl.getExtension("EXT_texture_filter_anisotropic"); if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8); };
    texture(0, () => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, ground), gl.CLAMP_TO_EDGE); texture(1, () => { gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 256, 256, 0, gl.RED, gl.UNSIGNED_BYTE, cloudNoise()); }, gl.REPEAT);
    gl.useProgram(land.p); gl.uniform1i(land.u.map, 0); gl.uniform1i(land.u.fog, 1); gl.useProgram(sky.p); gl.uniform1i(sky.u.fog, 1); gl.enable(gl.CULL_FACE); gl.disable(gl.CULL_FACE); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return { oral: spot(mapUV(ORAL)), gl, land, dots, sky, landBox, dotBox, skyBox, spot };
  }
  const ready = () => (kit ||= prepare());
  function paint(K, s) {
    const { gl } = K, w = canvas.width, h = canvas.height; gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); let mark = null;
    if (s.map) {
      const t = s.go, D = Math.exp(mixed(Math.log(s.wideD), Math.log(0.34), t ** 1.4)), pitch = mixed(26, 57, t) * rad, yaw = mixed(-0.07, s.turn, t), near = clamp01((t - 0.35) / 0.65), slide = ease(Math.min(1, t * 1.9)), at = s.home.map((v, i) => mixed(v, s.goal[i], slide)), eye = [at[0] + Math.sin(yaw) * Math.sin(pitch) * D, at[1] + Math.cos(pitch) * D, at[2] + Math.cos(yaw) * Math.sin(pitch) * D], view = times(perspective(35 * rad, w / h, 0.01, 12), look(eye, at, Math.sin(t * Math.PI) * 0.07 * Math.sign(s.turn)));
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clearColor(0.055, 0.11, 0.17, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(K.land.p); gl.uniformMatrix4fv(K.land.u.view, false, view); gl.uniform3fv(K.land.u.eye, eye); gl.uniform1f(K.land.u.time, s.time); gl.uniform1f(K.land.u.near, near); gl.bindVertexArray(K.landBox); gl.drawElements(gl.TRIANGLES, COLS * ROWS * 6, gl.UNSIGNED_SHORT, 0);
      gl.enable(gl.BLEND); gl.useProgram(K.dots.p); gl.uniformMatrix4fv(K.dots.u.view, false, view); gl.uniform1f(K.dots.u.size, h / 82); gl.uniform1f(K.dots.u.show, 0.85 * (1 - near)); gl.bindVertexArray(K.dotBox); gl.drawArrays(gl.POINTS, 0, Object.keys(PLACES).length);
      const onScreen = (g) => { const o = [0, 1, 3].map((r) => view[r] * g[0] + view[r + 4] * g[1] + view[r + 8] * g[2] + view[r + 12]); return [(o[0] / o[2] + 1) / 2, (1 - o[1] / o[2]) / 2]; }; mark = onScreen(s.goal);
      const [cx, cy] = onScreen(K.oral); city.style.left = `${cx * 100}%`; city.style.top = `${cy * 100}%`; city.style.opacity = s.atOral ? 0 : s.pin * (1 - near);
    }
    gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.useProgram(K.sky.p); gl.uniform1f(K.sky.u.time, s.time); gl.uniform1f(K.sky.u.gap, s.gap); gl.uniform1f(K.sky.u.dive, s.dive); gl.uniform1f(K.sky.u.wide, w / h); gl.bindVertexArray(K.skyBox); gl.drawArrays(gl.TRIANGLES, 0, 3);
    pin.style.opacity = s.pin; if (!s.map) city.style.opacity = 0; if (mark) { pin.style.left = `${mark[0] * 100}%`; pin.style.top = `${mark[1] * 100}%`; pin.style.setProperty("--drop", `${(1 - ease(s.pin)) * -90}px`); }
  }
  /* open() зертхананы бұлт жапқанда ашады; ол дайын болғанда орындалатын уәде қайтарады */
  async function go(where, name, open) {
    let K; busy?.(); let skipped = false, stopped = false, late = 0; const cancel = () => { stopped = true; }; busy = cancel; const wake = ready();
    try { K = await Promise.race([wake, new Promise((_, no) => setTimeout(no, 1500, new Error("карта кешікті")))]); } catch { if (!stopped) open(); return; } if (stopped) return;
    const scale = Math.min(1, 1600 / innerWidth) * Math.min(devicePixelRatio, 1.25); canvas.width = innerWidth * scale; canvas.height = innerHeight * scale; pin.lastElementChild.textContent = name;
    const goal = K.spot(mapUV(where)), wideD = Math.max(3.05, 5.6 / (innerWidth / innerHeight)), state = { map: false, go: 0, gap: 1.8, dive: 1, pin: 0, time: Math.random() * 50, home: [0.0, 0, 0.08], goal, atOral: Math.hypot(where[0] - ORAL[0], where[1] - ORAL[1]) < 0.5, wideD, turn: goal[0] > 0 ? 0.42 : -0.42 }; layer.hidden = false; layer.focus({ preventScroll: true });
    const skip = () => { skipped = true; }, key = (e) => { if (["Escape", "Enter", " "].includes(e.key)) { e.preventDefault(); skip(); } }; layer.addEventListener("pointerdown", skip); addEventListener("keydown", key);
    const act = (sec, step, solid) => new Promise((ok) => { let was = 0, t = 0; const tick = (now) => { const dt = was ? Math.min(0.12, (now - was) / 1000) : 0; was = now; t += dt; if (dt > 0.045 && ++late === 5) { canvas.width *= 0.6; canvas.height *= 0.6; } state.time += dt; if (stopped || (skipped && !solid)) t = sec; step(clamp01(t / sec), t); paint(K, state); if (t >= sec) ok(); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    const SHUT = -0.5, WIDE = 1.8;
    await act(0.75, (k) => { state.gap = mixed(1.45, SHUT, ease(k)); state.dive = 1 + k * 0.12; }); state.map = !skipped;
    await act(3.9, (k, t) => { state.gap = t < 2.9 ? mixed(SHUT, WIDE, ease(t / 1.35)) : mixed(1.45, SHUT, ease((t - 3.05) / 0.85)); state.dive = t < 2.9 ? 1.12 + t * 0.25 : 1 + (t - 2.9) * 1.1; state.pin = clamp01((t - 0.75) / 0.45) * (1 - clamp01((t - 3.3) / 0.3)); state.go = ease((t - 1.35) / 2.5); });
    if (stopped) { end(); return; }
    state.map = false; state.gap = SHUT; state.pin = 0; paint(K, state); await new Promise((ok) => setTimeout(ok, 30)); let loaded = false; Promise.race([open(), new Promise((ok) => setTimeout(ok, 9000))]).then(() => { loaded = true; });
    while (!loaded && !stopped) await act(0.12, () => { state.dive += 0.0015; }, true);
    if (!stopped) await act(0.25, () => {}, true); if (!stopped) await act(1.05, (k) => { state.gap = mixed(SHUT, WIDE, ease(k)); state.dive += 0.006; }, true); end();
    function end() { layer.removeEventListener("pointerdown", skip); removeEventListener("keydown", key); if (busy === cancel) { busy = null; layer.hidden = true; } }
  }
  return { go, ready: () => ready().catch(() => {}), stop: () => { busy?.(); busy = null; layer.hidden = true; } };
})();
