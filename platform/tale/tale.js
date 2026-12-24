// Ертегі режимі: тірі фон, алқап картасы. Тек режим қосулы кезде жүктеледі.
(() => {
  const H = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches, B = 'tale/';
  const on = () => H.dataset.decor === 'tale', sea = () => window.taleSeason ? taleSeason() : 'summer', winter = () => sea() === 'winter', night = () => { const h = new Date().getHours(); return h >= 19 || h < 6; };
  // бөлім → сахна
  const SC = { play: 'play', quiz: 'play', catalog: 'sci', viewer: 'sci', sites: 'sci', games: 'sci', rank: 'peak', path: 'peak', favs: 'peak', gallery: 'peak', projects: 'peak', lessons: 'valley', mats: 'valley', rosters: 'valley', classes: 'valley', students: 'valley', inbox: 'valley' };
  const LT = { winter: 'w', spring: 's', autumn: 'a' }, mapT = () => (LT[sea()] || 'd') + (night() ? 'n' : ''), mapSrc = () => B + 'valley-' + mapT() + '.webp';
  // суреттер: valley-<d|w|s|a>[n].webp; lake, dala, sci: <аты>[-w|-s|-a][-m].webp (жұрнақсыз = жаз)
  const VAR = { lake: 'wsa', dala: 'wsa', sci: 'w' };
  const srcOf = s => { if (s === 'valley') return mapSrc(); const n = s === 'play' ? 'dala' : s, l = LT[sea()]; return B + n + (l && (VAR[n] || '').includes(l) ? '-' + l : '') + (innerWidth < 761 ? '-m' : '') + '.webp'; };
  const icon = k => { const i = document.createElement('i'); i.className = 'tm-ic m-' + k; i.setAttribute('aria-hidden', 'true'); return i; };
  let w, cv, g, cur = '', sc = '', sk = '', P = [], raf = 0, last = 0, star = null;
  function mount() {
    if (w) return; w = document.createElement('div'); w.id = 'tw'; w.setAttribute('aria-hidden', 'true');
    w.innerHTML = '<div class="tw-p"><div class="tw-i"></div><div class="tw-i"></div><div class="tw-m"></div></div><div class="tw-s"></div>';
    document.body.prepend(w);
    if (!still) {
      cv = document.createElement('canvas'); w.appendChild(cv); g = cv.getContext('2d'); fit(); addEventListener('resize', fit);
      if (matchMedia('(hover:hover)').matches) { const p = w.firstChild; let t = 0; addEventListener('pointermove', e => { if (t) return; t = setTimeout(() => { t = 0; p.style.transform = 'translate(' + ((.5 - e.clientX / innerWidth) * 18).toFixed(1) + 'px,' + ((.5 - e.clientY / innerHeight) * 10).toFixed(1) + 'px)'; }, 60); }, { passive: true }); }
      document.addEventListener('visibilitychange', run);
    }
  }
  function scene(v) {
    mount(); const s = SC[v] || 'lake', u = srcOf(s); w.dataset.sc = s;
    if (night() && (s === 'lake' || s === 'peak')) w.dataset.night = '1'; else delete w.dataset.night;
    if (u !== cur) {
      cur = u; const im = new Image(); im.onload = () => { if (cur !== u) return; const [a, b] = w.querySelectorAll('.tw-i'), nx = a.classList.contains('on') ? b : a, pv = nx === a ? b : a; nx.style.backgroundImage = 'url("' + u + '")'; nx.classList.add('on'); pv.classList.remove('on'); }; im.src = u;
    }
    if (s !== sc || sk !== sea()) { sc = s; sk = sea(); seed(); } run();
  }
  // ---- жеңіл бөлшектер: қар, шоқ, жұлдыз ----
  const kind = () => sc === 'play' ? 'ember' : sc === 'sci' ? 'star' : winter() || sc === 'peak' ? 'snow' : { spring: 'petal', autumn: 'leaf' }[sea()] || 'mote', R = Math.random;
  function fit() { if (!cv) return; cv.width = innerWidth; cv.height = innerHeight; seed(); }
  function seed() { const k = kind(), n = Math.round(({ ember: 34, star: 46, snow: 70, mote: 22, petal: 18, leaf: 18 })[k] * Math.min(1, innerWidth / 1100 + .25)); P = Array.from({ length: n }, () => ({ x: R(), y: k === 'star' ? R() * .4 : R(), z: .4 + R() * .6, p: R() * 6.3 })); star = null; }
  const busy = () => document.hidden || !on() || !document.body.classList.contains('in-app') || ['stage', 'qzHost'].some(i => { const e = document.getElementById(i); return e && !e.hidden; });
  function run() { if (g && !raf && !busy()) raf = requestAnimationFrame(tick); }
  function tick(t) {
    raf = 0; if (busy()) return; raf = requestAnimationFrame(tick); const dt = t - last; if (dt < 32) return; last = t; const d = Math.min(dt, 80) / 1000, W = cv.width, Hh = cv.height, k = kind(); g.clearRect(0, 0, W, Hh);
    for (const o of P) {
      let r, c;
      if (k === 'leaf' || k === 'petal') {
        const sw = Math.sin(t / 1600 + o.p); o.y += d * .04 * o.z; o.x += d * (.026 * sw + .012); if (o.y > 1.03) o.y = -.03; if (o.x > 1.03) o.x = -.03;
        g.save(); g.translate(o.x * W, o.y * Hh); g.rotate(t / 900 + o.p); g.scale(1, .35 + .5 * Math.abs(sw)); g.fillStyle = k === 'leaf' ? 'rgba(' + (175 + 45 * o.z | 0) + ',' + (70 + 70 * Math.abs(Math.sin(o.p * 9)) | 0) + ',35,.88)' : 'rgba(255,' + (214 + 26 * o.z | 0) + ',224,.88)'; g.beginPath(); g.ellipse(0, 0, 7 * o.z, 3.6 * o.z, 0, 0, 6.3); g.fill(); g.restore(); continue;
      }
      if (k === 'snow') { o.y += d * .055 * o.z; o.x += d * .012 * Math.sin(t / 1900 + o.p); r = 2.5 * o.z; c = 'rgba(255,255,255,' + .8 * o.z + ')'; }
      else if (k === 'ember') { o.y -= d * .035 * o.z; o.x += d * .010 * Math.sin(t / 900 + o.p); r = 1.9 * o.z; c = 'rgba(255,' + (150 + 60 * o.z | 0) + ',80,' + (.35 + .5 * Math.abs(Math.sin(t / 700 + o.p))) + ')'; }
      else if (k === 'star') { r = 1.3 * o.z; c = 'rgba(235,240,255,' + (.25 + .7 * Math.abs(Math.sin(t / 1300 + o.p))) + ')'; }
      else { o.y -= d * .008 * o.z; o.x += d * .012; r = 1.8 * o.z; c = 'rgba(255,248,220,' + .5 * o.z + ')'; }
      if (o.y > 1.02) o.y = -.02; if (o.y < -.02) o.y = 1.02; if (o.x > 1.02) o.x = -.02; if (o.x < -.02) o.x = 1.02;
      g.fillStyle = c; g.beginPath(); g.arc(o.x * W, o.y * Hh, r, 0, 6.3); g.fill();
    }
    if (k === 'star') {
      if (!star && R() < .004) star = { x: .35 + R() * .5, y: R() * .16, a: 1 };
      if (star) { star.x -= d * .34; star.y += d * .13; star.a -= d * 1.1; if (star.a <= 0) star = null; else { const x = star.x * W, y = star.y * Hh, q = g.createLinearGradient(x, y, x + 130, y - 34); q.addColorStop(0, 'rgba(255,255,255,' + star.a + ')'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = q; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 130, y - 34); g.stroke(); } }
    }
  }
  // ---- алқап картасы: [x, жоғарғы шеті, белгі орны] пайызбен ----
  const HOT = {"play": [12.73, 68.1, 88.5], "hw": [36.69, 74.1, 95.4], "mats": [62.6, 67.9, 88.2], "quiz": [88.9, 73.7, 94.7], "lessons": [19.82, 49.6, 65.2], "library": [40.18, 45.5, 67.3], "physics": [61.08, 45.6, 60.6], "plan": [81.14, 43.6, 65.2]};
  const T = { play: ['play', 'Ойын-сауық', 'v_play'], hw: ['hw', 'Үй тапсырмасы', 'v_hw'], mats: ['mats', 'Материалдар', 'v_mats'], quiz: ['quiz', 'Викторина', 't_quiz'], lessons: ['lessons', 'Сабақ жоспары', 'v_lessons'], library: ['library', 'Кітапхана', 'h_library'], physics: ['physics', 'Физика', 'v_physics'], plan: ['plan', 'Жоспар', 'v_plan'] };
  const S = { ...T, play: ['room', 'Оқу бөлмесі', 'v_room'], mats: ['news', 'Хабарландыру', 'v_news'], quiz: ['path', 'Менің жолым', 'v_path'], lessons: ['math', 'Математика', 'v_math'] };
  const PL = { play: 'Киіз үйлер', hw: 'Орман үйі', mats: 'Бағаналы сарай', quiz: 'Амфитеатр', plan: 'Сағат мұнарасы', physics: 'Обсерватория', library: 'Ескі кітапхана', lessons: 'Күмбезді мектеп' };
  function map() {
    const v = document.getElementById('v-home'), hero = v && v.querySelector('.hm-hero'); if (!hero || !on()) return; v.querySelectorAll('.tmap-w').forEach(x => x.remove());
    const o = document.createElement('nav'), m = document.createElement('div'); o.className = 'tmap-w'; o.setAttribute('aria-label', 'Алқап картасы'); m.className = 'tmap'; m.dataset.t = night() ? 'n' : 'd'; m.style.backgroundImage = 'url("' + mapSrc() + '")'; m.innerHTML = '<div class="tc"></div>';
    for (const [k, [to, nm, ic]] of Object.entries(isStaff ? T : S)) {
      const [x, y0, y1] = HOT[k], b = document.createElement('button'), l = document.createElement('b'); b.type = 'button'; b.className = 'tp'; b.style.cssText = 'left:' + x + '%;top:' + y0 + '%;height:' + (Math.min(98, y1 + 1.6) - y0) + '%';
      const n = document.createElement('span'), s = document.createElement('small'); n.textContent = PL[k]; s.textContent = nm; n.append(s); l.append(icon(ic), n); b.setAttribute('aria-label', PL[k] + ', бөлім: ' + nm); b.append(document.createElement('i'), l); b.onclick = () => { try { SFX.pop(); } catch { } go(to); }; m.appendChild(b);
    }
    o.appendChild(m); hero.after(o);
  }
  window.taleSrc = srcOf; window.taleIcon = icon; window.taleMap = map;
  window.taleView = v => { if (on()) scene(v); };
  window.taleSync = () => { if (on()) { scene(typeof curView !== 'undefined' && curView || 'home'); const h = document.getElementById('v-home'); if (h && !h.hidden) map(); } else { if (w) w.remove(); w = cv = g = null; cur = sc = ''; document.querySelectorAll('.tmap-w').forEach(x => x.remove()); } };
  setInterval(() => { if (on() && w && !document.hidden) { const v = typeof curView !== 'undefined' && curView || 'home', m = document.querySelector('.tmap'); if (srcOf(SC[v] || 'lake') !== cur) scene(v); if (m && m.style.backgroundImage.indexOf(mapSrc()) < 0) map(); } }, 300000);
  window.taleSync();
})();
