// Сапар: Ойын-сауықтағы карта-квест және «Сабақ режимі». openSapar() шақырғанда ғана жүктеледі.
// Телефон жағы play.html ішінде: викторинаның «quiz:<код>» арнасы мен хабар пішіні сақталған.
(() => {
  const D = window.SAPAR_DATA, H = document.documentElement, still = matchMedia('(prefers-reduced-motion:reduce)').matches, R = Math.random;
  const ORD = ['play', 'hw', 'mats', 'quiz', 'plan', 'physics', 'library', 'lessons'];
  // ғимараттың орны (x, жоғарғы шеті, табаны), карта суретіне пайызбен; tale.js ішіндегі HOT-пен бірдей
  const HOT = { play: [12.73, 68.1, 88.5], hw: [36.69, 74.1, 95.4], mats: [62.6, 67.9, 88.2], quiz: [88.9, 73.7, 94.7], lessons: [19.82, 49.6, 65.2], library: [40.18, 45.5, 67.3], physics: [61.08, 45.6, 60.6], plan: [81.14, 43.6, 65.2] };
  const PLACE = { play: 'Киіз үйлер', hw: 'Орман үйі', mats: 'Бағаналы сарай', quiz: 'Амфитеатр', plan: 'Сағат мұнарасы', physics: 'Обсерватория', library: 'Ескі кітапхана', lessons: 'Күмбезді мектеп' };
  const GAMES = {
    guess: ['Алдымен болжа', 'Болжайды, дәлелдейді, қайта дауыс береді', 'g3'],
    hero: ['Батыр сапары', 'Дұрыс жауап хикаяның келесі бөлігін ашады', 'g4'],
    race: ['Сынып жарысы', 'Командалар ұпай жинап, мәреге жарысады', 'm-t_race'],
    chest: ['Жұмбақ сандық', 'Дұрыс шешім кілт береді, кілттер сандықты ашады', 'g5'],
    duel: ['Рефлекс дуэлі', 'Екі оқушы: дұрыс жауап шыққан сәтте дабылды бірінші соғады', 'g0'],
    eagle: ['Қыран ұшуы', '3D: бүркітті дұрыс жауабы бар қақпадан ұшырып өткізу', 'g1'],
    aim: ['Нысана', '3D: дұрыс жауап жазылған нысанаға садақ ату', 'g2'],
    tir: ['Садақ', 'Физика: бұрыш пен жылдамдықты есептеп ату', 'g6']
  };
  const TEL = { guess: 1, hero: 1, race: 1, chest: 1 }; // телефонмен де ойналатындар
  const month = new Date().getMonth(), season = () => (window.taleSeason && window.taleSeason()) || (H.dataset.wint === '1' || month === 11 || month < 2 ? 'winter' : month < 5 ? 'spring' : month < 8 ? 'summer' : 'autumn'), winter = () => season() === 'winter';
  const tod = () => { const h = new Date().getHours(); return h >= 19 || h < 6 ? 'night' : h >= 17 || h < 8 ? 'dusk' : 'day'; };
  const isTale = () => H.dataset.decor === 'tale' || H.dataset.gs === 'dala';
  const btn = (c, t, fn) => { const b = el('button', c, t); b.type = 'button'; if (fn) b.onclick = fn; return b; };
  const ic = k => { const i = el('i', /^g\d/.test(k) ? 'sp-med ' + k : 'tm-ic ' + k); i.setAttribute('aria-hidden', 'true'); return i; };
  const img = (src, c) => { const i = document.createElement('img'); i.src = src; i.alt = ''; if (c) i.className = c; return i; };
  const NF = (v, d) => (+v).toFixed(d === undefined ? 1 : d).replace('.', ',');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- дыбыс: ішекті аспап, жел, от (файлсыз) ----------
  const snd = (() => {
    let c = null, amb = null, kind = '', tm = null; const buf = {};
    const A = () => { if (!c) { try { c = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } } if (c.state === 'suspended') c.resume().catch(() => { }); return c; };
    const off = () => SFX.muted || !A();
    function pluck(f, at, v, damp) { // Карплус–Стронг: домбыра тәрізді ішек
      if (off()) return; const k = Math.round(f) + '|' + (damp || .996), sr = c.sampleRate;
      if (!buf[k]) { const n = Math.round(sr * 1.6), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), p = Math.round(sr / f); for (let i = 0; i < p; i++) d[i] = (R() * 2 - 1) * .9; for (let i = p; i < n; i++) d[i] = (d[i - p] + d[i - p + 1 < i ? i - p + 1 : i - p]) * .5 * (damp || .996); buf[k] = b; }
      const s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); s.buffer = buf[k]; l.type = 'lowpass'; l.frequency.value = 3200; g.gain.value = v || .25; s.connect(l); l.connect(g); g.connect(c.destination); s.start(c.currentTime + (at || 0));
    }
    let nz = null; const noise = () => { if (!nz) { nz = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = R() * 2 - 1; } const s = c.createBufferSource(); s.buffer = nz; s.loop = true; return s; };
    function burst(at, dur, f1, f2, v, q, type) { if (off()) return; const s = noise(), fl = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime + at; fl.type = type || 'bandpass'; fl.Q.value = q || 1; fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * .12); g.gain.exponentialRampToValueAtTime(.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(c.destination); s.start(t, R() * 2); s.stop(t + dur + .05); }
    const stop = () => { clearInterval(tm); tm = null; if (amb) { try { amb.s.stop(); } catch { } amb = null; } kind = ''; };
    return {
      ok() { if (!isTale()) return SFX.ok(); [220, 293.7, 329.6, 440].forEach((f, i) => pluck(f, i * .11, .3)); },
      bad() { if (!isTale()) return SFX.bad(); pluck(110, 0, .34, .985); pluck(103.8, .16, .3, .985); },
      open() { if (!isTale()) return SFX.fan(); [220, 220, 329.6, 293.7, 440, 392, 440].forEach((f, i) => { pluck(f, i * .16, .28); if (i % 2 === 0) pluck(f / 2, i * .16, .16); }); },
      page() { burst(0, .28, 1800, 3800, .05, .7); }, step() { pluck(146.8, 0, .16, .99); },
      bow() { burst(0, .16, 900, 240, .30, 2); pluck(98, 0, .5, .97); burst(.03, .5, 2600, 700, .05, 1.2); },
      hit() { burst(0, .12, 420, 90, .8, .8, 'lowpass'); burst(0, .05, 1800, 900, .18, 1); }, ground() { burst(0, .16, 260, 70, .5, .7, 'lowpass'); },
      key() { burst(0, .05, 4200, 3000, .16, 6); burst(.09, .06, 3000, 2200, .2, 6); pluck(880, .02, .1, .99); },
      chest() { for (let i = 0; i < 7; i++) burst(i * .10, .13, 320 + i * 28, 250 + i * 30, .16, 14); burst(.75, .3, 200, 80, .4, .8, 'lowpass'); },
      amb(k) { // жел: дала мен тау; от: киіз үй мен ошақ
        if (k === kind) return; stop(); if (!isTale() || !k || !A()) return; kind = k; const s = noise(), f = c.createBiquadFilter(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain();
        f.type = 'lowpass'; f.frequency.value = k === 'fire' ? 260 : 420; g.gain.value = 0; l.frequency.value = .09; lg.gain.value = 180; l.connect(lg); lg.connect(f.frequency); s.connect(f); f.connect(g); g.connect(c.destination); s.start(); l.start(); amb = { s, g };
        tm = setInterval(() => { if (!amb) return; amb.g.gain.setTargetAtTime(SFX.muted || document.hidden ? 0 : k === 'fire' ? .05 : .045, c.currentTime, .6); if (k === 'fire' && !SFX.muted && !document.hidden && R() < .6) burst(R() * .5, .03, 2400 + R() * 2600, 1500, .05, 3); }, 420);
      }, stop
    };
  })();

  // ---------- сақтау: board_sets (kind = sapar), болмаса осы құрылғыда ----------
  const LK = () => 'sapar:' + (typeof meId !== 'undefined' && meId || ''); let J = [], cloudOk = false, quizCache = [], rosters = [];
  const loc = { get() { try { return JSON.parse(ls.get(LK()) || '[]'); } catch { return []; } }, set() { ls.set(LK(), JSON.stringify(J)); } };
  const uid = () => 'l' + Date.now().toString(36) + Math.floor(R() * 1e6).toString(36);
  async function load() {
    const lc = loc.get(); J = lc;
    const [a, b, d] = await Promise.all([sb.from('board_sets').select('id,title,data,updated_at').eq('kind', 'sapar').order('updated_at', { ascending: false }), sb.from('quizzes').select('id,title,questions').order('updated_at', { ascending: false }), sb.from('rosters').select('id,name').order('created_at')].map(p => Promise.resolve(p).catch(e => ({ error: e }))));
    quizCache = b && b.data || []; rosters = d && d.data || [];
    if (a && !a.error && Array.isArray(a.data)) {
      const remote = a.data.map(x => ({ ...x.data, id: x.id, title: x.title })), byId = new Map(lc.map(x => [x.id, x]));
      J = remote.map(x => { const l = byId.get(x.id); return l && (l.ts || 0) > (x.ts || 0) ? { ...l, dirty: 1 } : x; }).concat(lc.filter(x => String(x.id)[0] === 'l'));
      for (const x of J.filter(x => x.dirty || String(x.id)[0] === 'l')) await push(x); loc.set();
    }
  }
  async function push(j) {
    const { id, dirty, ...data } = j, row = { kind: 'sapar', title: (j.title || 'Сапар').slice(0, 120), data, updated_at: new Date().toISOString() };
    try {
      const r = String(id)[0] === 'l' ? await sb.from('board_sets').insert(row).select('id').single() : await sb.from('board_sets').update(row).eq('id', id);
      if (r.error) { cloudOk = false; j.dirty = 1; return; } cloudOk = true; delete j.dirty; if (r.data && r.data.id) j.id = r.data.id;
    } catch { cloudOk = false; j.dirty = 1; }
  }
  async function save(j) { j.ts = Date.now(); if (!J.includes(j)) J.unshift(j); loc.set(); await push(j); loc.set(); }
  // сапарды сырттан (ChatGPT/Claude, басқа құрылғы) өзгертсе: ашық тұрған бетте де жаңасын аламыз
  let scr = null, walking = false;
  async function fresh(j) {
    if (j.quick || String(j.id)[0] === 'l' || j.dirty) return false;
    try { const r = await Promise.race([sb.from('board_sets').select('title,data').eq('id', j.id).maybeSingle(), new Promise(ok => setTimeout(() => ok({}), 3000))]), d = r.data && r.data.data; if (!d || (d.ts || 0) <= (j.ts || 0)) return false; const id = j.id; Object.keys(j).forEach(k => delete j[k]); Object.assign(j, d, { id, title: r.data.title }); loc.set(); return true; } catch { return false; }
  }
  document.addEventListener('visibilitychange', async () => {
    const s = scr, idle = () => scr === s && !walking && root && !root.hidden && !root.querySelector('.sp-ov') && !document.querySelector('.qh-modal,#dlg'); if (document.hidden || !s || !idle()) return;
    if (s.j) { if (await fresh(s.j) && idle()) map(s.j); return; } const k = () => J.map(x => x.id + ':' + (x.ts || 0)).join(), a = k(); await load(); if (k() !== a && idle()) home();
  });
  async function remove(j) { J = J.filter(x => x !== j); loc.set(); if (String(j.id)[0] !== 'l') try { await sb.from('board_sets').delete().eq('id', j.id); } catch { } }
  // бекеттің сұрақтары
  const built = s => { const m = /^b:(\w+):(\d+)$/.exec(s || ''); const st = m && D.sets.find(x => x.id === m[1]); return st && st.topics[+m[2]]; };
  function questions(src) {
    const b = built(src);
    if (b) return b.q.map(q => { if (typeof q[1] === 'number') return { t: q[0], k: 'num', a: q[1], tol: q[2] || 0, u: q[3] || '', o: ['', '', '', ''], c: 0 }; const o = shuffle(q[1]); return { t: q[0], o, c: o.indexOf(q[1][q[2]]) }; });
    const z = /^q:/.test(src || '') && quizCache.find(x => 'q:' + x.id === src); return z ? (z.questions || []).filter(q => q && q.t) : [];
  }

  // ---------- сахна ----------
  let root, bgBox, top, body, cnt, chip, cur = '', onClose = null, prim = null, fx = null;
  const src = s => window.taleSrc && /^(valley|map|lake|dala|sci|peak)$/.test(s) ? window.taleSrc({ map: 'valley', dala: 'play' }[s] || s) : s === 'valley' || s === 'map' ? 'tale/valley-' + (winter() ? 'w' : 'd') + (tod() === 'night' ? 'n' : '') + '.webp' : (s === 'ui' || s === 'tir' ? 'sapar/' : 'tale/') + s + (innerWidth < 761 ? '-m' : '') + '.webp';
  function scene(s, force) {
    root.classList.toggle('sp-t', isTale()); root.classList.toggle('sp-art', !!force || isTale()); snd.amb(s === 'ui' || s === 'dala' ? 'fire' : 'wind');
    const u = src(s); bgBox.dataset.s = s; bgBox.dataset.tod = s === 'ui' || s === 'dala' || s === 'sci' || s === 'valley' || s === 'map' ? '' : tod(); bgBox.dataset.sea = s === 'lake' || s === 'tir' || s === 'peak' ? season() : ''; seed(s); if (u === cur) return; cur = u;
    const im = new Image(); im.onload = () => { if (cur !== u || !bgBox) return; const [a, b] = bgBox.querySelectorAll('i'), n = a.classList.contains('on') ? b : a, p = n === a ? b : a; n.style.backgroundImage = 'url("' + u + '")'; n.classList.add('on'); p.classList.remove('on'); }; im.src = u;
  }
  let P = [], pk = '';
  function seed(s) { pk = s === 'ui' ? 'mote' : s === 'dala' ? 'ember' : s === 'sci' ? '' : { winter: 'snow', spring: 'petal', summer: 'mote', autumn: 'leaf' }[season()]; const n = { snow: 80, ember: 32, petal: 16, leaf: 16, mote: 22 }[pk] || 0; P = Array.from({ length: Math.round(n * Math.min(1, innerWidth / 1100 + .25)) }, () => ({ x: R(), y: R(), z: .4 + R() * .6, p: R() * 6.3 })); }
  function fxLoop(cv) {
    if (still) return; const g = cv.getContext('2d'); let last = 0; const me = fx = {}; const fit = () => { cv.width = innerWidth; cv.height = innerHeight; }; fit(); addEventListener('resize', fit); me.off = () => removeEventListener('resize', fit);
    const tick = t => {
      if (fx !== me) return; requestAnimationFrame(tick); const d = Math.min(80, t - last) / 1000; if (t - last < 32 || document.hidden) return; last = t; const W = cv.width, Q = cv.height; g.clearRect(0, 0, W, Q); if (!root.classList.contains('sp-art')) return;
      for (const o of P) {
        const sw = Math.sin(t / 1600 + o.p); if (pk === 'ember') { o.y -= d * .035 * o.z; o.x += d * .01 * sw; } else if (pk === 'mote') { o.y -= d * .006; o.x += d * .01 * sw; } else { o.y += d * (pk === 'snow' ? .055 : .045) * o.z; o.x += d * (pk === 'snow' ? .012 : .03) * sw + d * (pk === 'snow' ? 0 : .012); }
        o.x = (o.x + 1) % 1; o.y = (o.y + 1) % 1; const x = o.x * W, y = o.y * Q;
        if (pk === 'leaf' || pk === 'petal') { g.save(); g.translate(x, y); g.rotate(t / 900 + o.p); g.scale(1, .35 + .5 * Math.abs(sw)); g.fillStyle = pk === 'leaf' ? 'rgba(' + (170 + 40 * o.z | 0) + ',' + (95 + 30 * o.z | 0) + ',40,.8)' : 'rgba(255,238,236,.8)'; g.beginPath(); g.ellipse(0, 0, 7 * o.z, 3.4 * o.z, 0, 0, 6.3); g.fill(); g.restore(); continue; }
        g.fillStyle = pk === 'ember' ? 'rgba(255,' + (150 + 60 * o.z | 0) + ',80,' + (.3 + .5 * Math.abs(sw)) + ')' : pk === 'snow' ? 'rgba(255,255,255,' + .8 * o.z + ')' : 'rgba(255,244,214,' + .4 * o.z + ')'; g.beginPath(); g.arc(x, y, (pk === 'snow' ? 2.5 : 1.8) * o.z, 0, 6.3); g.fill();
      }
    }; requestAnimationFrame(tick);
  }
  function mount() {
    root = $('qzHost'); root.hidden = false; root.replaceChildren(); root.className = 'sp'; document.body.style.overflow = 'hidden'; cur = '';
    bgBox = el('div', 'sp-bg'); const cv = document.createElement('canvas'); bgBox.append(el('i'), el('i'), el('div', 'sp-sh'), cv);
    top = el('div', 'qh-top'); chip = el('span', 'qh-code', ''); cnt = el('span', 'qh-cnt', '');
    const mute = btn('qh-btn sfxToggle'); mute.innerHTML = sfxIcon; mute.onclick = () => SFX.setMuted(!SFX.muted);
    const fs = btn('qh-btn', '⛶', () => { try { document.fullscreenElement ? document.exitFullscreen() : H.requestFullscreen(); } catch { } }); fs.title = 'Толық экран'; fs.setAttribute('aria-label', 'Толық экран');
    const x = btn('qh-btn', '✕', () => onClose && onClose()); x.setAttribute('aria-label', 'Жабу'); top.append(chip, cnt, el('span', 'qh-sp'), fs, mute, x); body = el('div', 'qh-body sp-body'); root.append(bgBox, top, body); SFX.paint(); fxLoop(cv);
    document.addEventListener('keydown', key); obs.observe(H, { attributes: true, attributeFilter: ['data-gs', 'data-decor'] });
  }
  const obs = new MutationObserver(() => { if (root && !root.hidden) { root.classList.toggle('sp-t', isTale()); if (bgBox.dataset.s !== 'map' && bgBox.dataset.s !== 'tir') root.classList.toggle('sp-art', isTale()); } });
  const key = e => { if (!root || root.hidden || document.querySelector('.qh-modal,#dlg,#cdOv')) return; const g = e.target && e.target.tagName; if (g === 'INPUT' || g === 'TEXTAREA' || g === 'SELECT' || g === 'BUTTON') return; if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (prim && prim.isConnected && !prim.disabled) prim.click(); } };
  function exit() { fx && fx.off && fx.off(); fx = null; snd.stop(); obs.disconnect(); document.removeEventListener('keydown', key); scr = null; root.hidden = true; root.replaceChildren(); root.className = ''; document.body.style.overflow = ''; onClose = null; prim = null; banner(); }
  const set = (...n) => { scr = null; body.replaceChildren(...n); body.scrollTop = 0; };
  const go = (t, fn) => prim = btn('qh-go', t, fn);

  // ---------- сапарлар тізімі ----------
  const doneN = j => j.stops.filter(s => s.done).length, nextI = j => { const i = j.stops.findIndex(s => !s.done); return i < 0 ? j.stops.length : i; };
  function preset(set) { return { id: uid(), title: set.t, cls: ls.get('plClass') || '', reward: '', stops: set.topics.map((t, i) => ({ t: t.t, src: 'b:' + set.id + ':' + i })) }; }
  function home() {
    scene('valley'); chip.textContent = 'Сапарлар'; cnt.textContent = ''; onClose = exit; prim = null; const w = el('div', 'sp-paper sp-home'); w.append(el('h2', 'qh-h', 'Сапарлар'));
    if (!J.length) w.append(el('p', 'qh-s', 'Әр сыныпқа бір сапар. Картадағы әр ғимарат бір тақырып, сабақ өткен сайын жол ары қарай ашылады.'));
    J.forEach(j => {
      const r = el('div', 'sp-row'), m = el('button', 'sp-rm'), c = rosters.find(x => x.id === j.cls), n = doneN(j), bar = el('span', 'sp-pr'), f = el('i'); m.type = 'button'; f.style.width = 100 * n / Math.max(1, j.stops.length) + '%'; bar.appendChild(f);
      m.append(el('b', '', j.title), el('small', '', (c ? c.name + ' · ' : '') + n + ' / ' + j.stops.length + ' бекет'), bar); m.onclick = () => { snd.page(); map(j); };
      r.append(m, btn('qh-btn2', 'Өзгерту', () => edit(j)), btn('qh-btn2', 'Көшіру', async () => { const k = JSON.parse(JSON.stringify(j)); k.id = uid(); delete k.dirty; k.title = (j.title + ' (көшірме)').slice(0, 120); k.stops.forEach(s => { delete s.done; delete s.acc; delete s.g; }); await save(k); edit(k); }), btn('qh-btn2', 'Жою', async () => { if (await ask('«' + j.title + '» сапары жойылсын ба?')) { await remove(j); home(); } })); w.appendChild(r);
    });
    const ctl = el('div', 'sp-ctl'); D.sets.forEach(s => ctl.appendChild((J.length ? btn : go)(J.length ? 'qh-btn2' : 'Дайын сапар: ' + s.t, J.length ? 'Дайын сапар: ' + s.t : async () => { const j = preset(s); await save(j); map(j); }, async () => { const j = preset(s); await save(j); map(j); })));
    ctl.appendChild(btn(J.length ? 'qh-go' : 'qh-btn2', '+ Жаңа сапар', () => edit({ id: uid(), title: '', cls: ls.get('plClass') || '', reward: '', stops: [{ t: '', src: '' }, { t: '', src: '' }, { t: '', src: '' }] }, true))); w.appendChild(ctl);
    if (J.length && !cloudOk) w.appendChild(el('p', 'sp-note', 'Сапар әзірге тек осы құрылғыда сақталады. Барлық құрылғыда көріну үшін update-62.sql керек.')); set(w); scr = {};
  }
  function edit(j, fresh) {
    scene('valley'); chip.textContent = fresh ? 'Жаңа сапар' : 'Сапарды өзгерту'; cnt.textContent = ''; onClose = home; const E = JSON.parse(JSON.stringify(j)), w = el('div', 'sp-paper sp-home'), ti = document.createElement('input'), cl = document.createElement('select'), rw = document.createElement('input'), lst = el('div', 'sp-ed'), er = el('p', 'msg err', '');
    ti.maxLength = 80; ti.value = E.title; ti.placeholder = 'Мысалы: Физика, 7А'; ti.oninput = () => E.title = ti.value; cl.append(new Option('Сыныпсыз', '')); rosters.forEach(r => cl.append(new Option(r.name, r.id))); cl.value = rosters.some(r => r.id === E.cls) ? E.cls : ''; cl.onchange = () => E.cls = cl.value;
    rw.maxLength = 140; rw.value = E.reward || ''; rw.placeholder = 'Сандық пен сапар соңында көрінеді'; rw.oninput = () => E.reward = rw.value;
    const paint = () => {
      lst.replaceChildren(); E.stops.forEach((s, i) => {
        const r = el('div', 'sp-er'), a = document.createElement('input'), q = document.createElement('select'); a.value = s.t; a.maxLength = 60; a.placeholder = 'Тақырып'; a.setAttribute('aria-label', (i + 1) + '-бекет тақырыбы'); a.oninput = () => s.t = a.value; q.setAttribute('aria-label', (i + 1) + '-бекет сұрақтары');
        q.append(new Option('Сұрағын кейін қосамын', '')); const g1 = document.createElement('optgroup'); g1.label = 'Менің викториналарым'; quizCache.forEach(z => g1.append(new Option(z.title + ' (' + (z.questions || []).length + ')', 'q:' + z.id))); if (quizCache.length) q.append(g1);
        D.sets.forEach(st => { const g = document.createElement('optgroup'); g.label = st.t; st.topics.forEach((t, k) => g.append(new Option(t.t, 'b:' + st.id + ':' + k))); q.append(g); }); q.value = s.src || ''; if (q.selectedIndex < 0) q.value = '';
        q.onchange = () => { s.src = q.value; if (!s.t) { s.t = q.selectedOptions[0].textContent.replace(/ \(\d+\)$/, ''); a.value = s.t; } };
        const dn = btn('qh-btn2' + (s.done ? ' on' : ''), s.done ? 'Өтілді ✓' : 'Өтілмеген', () => { if (s.done) { delete s.done; delete s.acc; delete s.g; } else s.done = Date.now(); paint(); }), x = btn('qh-btn2', '✕', () => { E.stops.splice(i, 1); paint(); }); x.setAttribute('aria-label', 'Бекетті алып тастау'); x.disabled = E.stops.length < 2;
        r.append(el('span', 'sp-n', String(i + 1)), a, q, dn, x); lst.appendChild(r);
      });
      if (E.stops.length < 8) lst.appendChild(btn('qh-btn2', '+ Бекет қосу', () => { E.stops.push({ t: '', src: '' }); paint(); }));
    }; paint();
    const ok = go('Сақтау', async () => { E.title = E.title.trim(); if (!E.title) { er.textContent = 'Сапарға атау жаз.'; ti.focus(); return; } { const f = E.stops.filter(s => s.t.trim() || s.src || s.done); if (f.length) E.stops = f; } const k = E.stops.findIndex(s => !s.t.trim()); if (k >= 0) { er.textContent = (k + 1) + '-бекеттің тақырыбы бос.'; return; } ok.disabled = true; delete j.dirty; Object.assign(j, E); await save(j); map(j); });
    w.append(el('h2', 'qh-h', fresh ? 'Жаңа сапар' : 'Сапарды өзгерту'), mrow('Атауы', ti), mrow('Сынып', cl), mrow('Сыйлық мәтіні (міндетті емес)', rw), el('label', 'sp-lb', 'Бекеттер (8-ге дейін)'), lst, er, ok); set(w);
  }

  // ---------- карта ----------
  const pts = n => ORD.slice(0, n).map(k => [HOT[k][0] * 16, HOT[k][2] * 9 + 6]);
  function segs(n) { const p = pts(n), q = [p[0], ...p, p[p.length - 1]], o = []; for (let i = 1; i < q.length - 2; i++) { const [a, b, c, d] = q.slice(i - 1, i + 3); o.push('M' + b + 'C' + [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]].map(v => v.toFixed(1))); } return o; }
  const leave = j => j.quick ? 'Басқа ойын' : 'Бекетті ашпай қайту', done1 = (j, i) => j.quick ? 'Аяқтау' : j.stops[i].done ? 'Картаға қайту' : 'Жолды ашу', stopQ = j => j.quick ? 'Ойын тоқтатылсын ба?' : 'Ойын тоқтатылсын ба? Бекет өтілмеген болып қалады.';
  function map(j, just) {
    if (j.quick) return quick(j.o);
    scene('map', true); onClose = home; prim = null; const N = j.stops.length, ni = nextI(j), c = rosters.find(x => x.id === j.cls), NS = 'http://www.w3.org/2000/svg'; chip.textContent = j.title; cnt.textContent = (c ? c.name + ' · ' : '') + doneN(j) + ' / ' + N + ' бекет';
    const fr = el('div', 'sp-mapw'), m = el('div', 'sp-map'), sv = document.createElementNS(NS, 'svg'); m.style.backgroundImage = 'url("' + src('map') + '")'; m.dataset.t = tod() === 'night' ? 'n' : 'd'; sv.setAttribute('viewBox', '0 0 1600 900'); sv.setAttribute('preserveAspectRatio', 'none'); sv.setAttribute('aria-hidden', 'true'); m.appendChild(sv);
    const anim = just !== undefined && !still, paths = segs(N).map((d, i) => { const g = document.createElementNS(NS, 'g'); g.setAttribute('class', 'sp-seg' + (i < ni ? ' on' : '') + (i > ni ? ' far' : '')); ['a', 'b'].forEach(k => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', k); g.appendChild(p); }); sv.appendChild(g); return g; });
    const fogs = [], bs = [];
    j.stops.forEach((s, i) => {
      const k = ORD[i], [x, y0, y1] = HOT[k], st = s.done ? 'done' : i === ni ? 'now' : 'lock', f = el('i', 'sp-fog' + (i > ni ? '' : ' off')); f.style.cssText = 'left:' + x + '%;top:' + (y0 + y1) / 2 + '%'; m.appendChild(f); fogs.push(f);
      const b = btn('sp-st ' + st, undefined, () => { snd.step(); if (st === 'lock') return notify('Алдымен ' + (ni + 1) + '-бекетті аяқта: «' + j.stops[ni].t + '».'); zoom(i); }); b.style.cssText = 'left:' + x + '%;top:' + (y1 + 1) + '%'; b.append(el('span', 'sp-n', s.done ? '✓' : String(i + 1)), el('b', '', s.t)); b.setAttribute('aria-label', (i + 1) + '-бекет: ' + s.t + (s.done ? ', өтілді' : st === 'lock' ? ', жабық' : ', келесі')); m.appendChild(b); bs.push(b);
    });
    const pin = el('i', 'sp-pin'), pp = pts(N), at = (x, y) => { pin.style.left = x / 16 + '%'; pin.style.top = y / 9 + '%'; }; at(...pp[Math.min(ni, N - 1)]); m.appendChild(pin); fr.appendChild(m);
    const bar = el('div', 'sp-dock'), fin = ni >= N; if (!fin) bar.append(el('span', 'sp-dt', 'Келесі бекет: ' + j.stops[ni].t), go('Сабақты бастау', () => zoom(ni))); else bar.append(el('span', 'sp-dt', 'Сапар аяқталды'), go('Қорытынды', () => finale(j))); if (window.walkOpen) bar.insertBefore(btn('qh-btn2', '3D сапар', () => walk3(j)), bar.lastChild); set(fr, bar); scr = { j };
    const zoom = i => { const [x, y0, y1] = HOT[ORD[i]]; m.style.transformOrigin = x + '% ' + (y0 + y1) / 2 + '%'; m.classList.add('zoom'); setTimeout(() => panel(j, i, fr, m), still ? 0 : 420); };
    // жаңа жол: сызық созылып, белгі жылжиды, тұман сейіледі
    if (anim && just < N - 1 && ni === just + 1) {
      const g = paths[just], p = g.lastChild, L = p.getTotalLength(), T0 = performance.now() + 500, D2 = 2200; g.classList.remove('on'); g.classList.add('draw'); g.querySelectorAll('path').forEach(q => { q.style.strokeDasharray = q.getAttribute('class') === 'a' ? L : ''; }); fogs[ni].classList.remove('off'); bs[ni].classList.add('wait'); at(...pp[just]); prim.disabled = true; let n = 0;
      const step = t => { if (!m.isConnected) return; const k = clamp((t - T0) / D2, 0, 1), e = k * k * (3 - 2 * k), q = p.getPointAtLength(L * e); at(q.x, q.y); g.firstChild.style.strokeDashoffset = L * (1 - e); g.lastChild.style.opacity = k > .96 ? 1 : 0; if (k * 6 > n) { n++; snd.step(); } if (k < 1) return requestAnimationFrame(step); g.classList.add('on'); fogs[ni].classList.add('off'); bs[ni].classList.remove('wait'); prim.disabled = false; snd.open(); }; requestAnimationFrame(step);
    } else if (just !== undefined && fin) setTimeout(() => m.isConnected && finale(j), 900);
    if (innerWidth < 761) setTimeout(() => { fr.scrollLeft = HOT[ORD[Math.min(ni, N - 1)]][0] / 100 * fr.scrollWidth - fr.clientWidth / 2; }, 30);
  }
  function finale(j) {
    onClose = () => map(j); snd.open(); try { confetti(); } catch { } const a = j.stops.filter(s => s.acc >= 0 && s.acc !== undefined), w = el('div', 'sp-paper sp-mid'); w.append(img('tale/cup.webp', 'sp-cup'), el('h2', 'qh-h', 'Сапар аяқталды'), el('p', 'qh-s', j.title + ': ' + j.stops.length + ' бекет өтілді.')); if (a.length) w.append(el('p', 'sp-big', Math.round(a.reduce((s, x) => s + x.acc, 0) / a.length) + '%'), el('p', 'qh-s', 'орташа дұрыс жауап')); if (j.reward) w.append(el('p', 'sp-rew', j.reward)); w.appendChild(go('Картаға қайту', () => map(j))); set(w);
  }
  // ---------- бекет: ойын таңдау ----------
  // ---------- сұрақ көзі: дайын жинақ, ЖИ, өзім жазамын ----------
  const srcName = v => { const b = built(v); if (b) return b.t; const z = /^q:/.test(v || '') && quizCache.find(x => 'q:' + x.id === v); return z ? z.title : ''; };
  // кез келген сұрақты 2–4 нұсқалы түрге келтіреді (санға жақын қате нұсқаларды өзі құрастырады)
  function choice(q, tight) {
    if (isNumQ(q)) { const a = +q.a, u = q.u ? ' ' + q.u : '', S = new Set([fmtNum(a)]), L = shuffle([a * 2, a / 2, a * 10, a / 10, a + 1, a - 1, a * 1.5, a + 10, a - 10].filter(v => Number.isFinite(v) && (a <= 0 || v > 0) && Math.abs(v - a) > (q.tol || 0) + 1e-9)); for (const v of L) { if (S.size > 3) break; S.add(fmtNum(+v.toPrecision(4))); } const o = shuffle([...S]); return { t: q.t, img: q.img || null, o: o.map(v => v + u), c: o.indexOf(fmtNum(a)), s: q.s }; }
    if (!tight) return q; const o = q.o.map((v, k) => [v, k]).filter(x => x[0]), m = shuffle(o).slice(0, 4); return { t: q.t, img: q.img || null, o: m.map(x => x[0]), c: m.findIndex(x => x[1] === q.c), s: q.s };
  }
  const SUBJ = ['Қазақ тілі', 'Қазақ әдебиеті', 'Орыс тілі', 'Ағылшын тілі', 'Математика', 'Алгебра', 'Геометрия', 'Информатика', 'Физика', 'Химия', 'Биология', 'География', 'Жаратылыстану', 'Қазақстан тарихы', 'Дүниежүзі тарихы', 'Құқық негіздері', 'Дүниетану', 'Ана тілі', 'Музыка', 'Көркем еңбек', 'Дене шынықтыру', 'Жаһандық құзыреттер'];
  function srcPick(cur, topic, cb) {
    const ov = el('div', 'sp-ov top'), w = el('div', 'sp-paper sp-panel sp-pick'), tabs = el('div', 'sp-tabs'), box = el('div', 'sp-pbox'), old = onClose, shut = () => { ov.remove(); onClose = old; prim = p0; }, p0 = prim; onClose = shut; ov.onclick = e => { if (e.target === ov) shut(); }; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'Сұрақтар'); w.append(el('h2', 'qh-h', 'Сұрақтар'), tabs, box); ov.appendChild(w); body.appendChild(ov);
    const use = v => { shut(); cb(v); }, T = { mine: 'Менің жинақтарым', ai: 'ЖИ жасасын', own: 'Өзім жазамын', built: 'Дайын тақырып' };
    const inp = (ph, v, m) => { const i = document.createElement('input'); i.placeholder = ph; i.value = v || ''; i.maxLength = m || 80; return i; };
    async function store(title, qs, m) { const row = { title: title.slice(0, 120), questions: qs, updated_at: new Date().toISOString() }, r = await sb.from('quizzes').insert(row).select('id').single(); if (r.error || !r.data) { m.textContent = 'Сақталмады: ' + (r.error ? r.error.message : 'жауап жоқ'); return; } quizCache.unshift({ id: r.data.id, title: row.title, questions: qs }); use('q:' + r.data.id); }
    function show(k) {
      [...tabs.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); box.replaceChildren();
      if (k === 'mine') { if (!quizCache.length) return box.appendChild(el('p', 'qh-s', 'Әзірге жинақ жоқ. «ЖИ жасасын» не «Өзім жазамын» арқылы бастап көр.')); const f = inp('Іздеу', ''), l = el('div', 'sp-list'), pt = () => { l.replaceChildren(); quizCache.filter(z => z.title.toLowerCase().includes(f.value.trim().toLowerCase())).slice(0, 60).forEach(z => { const b = btn('sp-li' + ('q:' + z.id === cur ? ' on' : ''), undefined, () => use('q:' + z.id)); b.append(el('b', '', z.title), el('small', '', (z.questions || []).length + ' сұрақ')); b.disabled = !(z.questions || []).length; l.appendChild(b); }); }; f.oninput = pt; pt(); if (quizCache.length > 7) box.appendChild(f); box.appendChild(l); }
      if (k === 'built') { const l = el('div', 'sp-list'); D.sets.forEach(st => { l.appendChild(el('h3', '', st.t)); st.topics.forEach((t, i) => { const v = 'b:' + st.id + ':' + i, b = btn('sp-li' + (v === cur ? ' on' : ''), undefined, () => use(v)); b.append(el('b', '', t.t), el('small', '', t.q.length + ' сұрақ')); l.appendChild(b); }); }); box.appendChild(l); }
      if (k === 'ai') {
        const s = document.createElement('select'), g = document.createElement('select'), t = inp('Мысалы: Абайдың қара сөздері', topic, 120), m = el('p', 'msg', ''), out = el('div', 'sp-prev'); let c = {}; try { c = JSON.parse(ls.get('saparAi') || '{}'); } catch { } s.append(new Option('Пәнді таңда', '')); SUBJ.forEach(x => s.append(new Option(x, x))); s.value = SUBJ.includes(c.s) ? c.s : ''; for (let i = 1; i <= 11; i++) g.append(new Option(i + '-сынып', i)); g.value = c.g || 7; s.setAttribute('aria-label', 'Пән'); g.setAttribute('aria-label', 'Сынып'); t.setAttribute('aria-label', 'Тақырып');
        const go1 = btn('qh-go', 'Сұрақ жасау', async () => {
          if (!s.value) { m.textContent = 'Пәнді таңда.'; return s.focus(); } if (t.value.trim().length < 3) { m.textContent = 'Тақырыпты жаз.'; return t.focus(); } ls.set('saparAi', JSON.stringify({ s: s.value, g: g.value })); go1.disabled = true; m.className = 'msg'; m.textContent = 'ЖИ сұрақ жасап жатыр. Жарты минуттай күт.'; out.replaceChildren();
          try {
            const r = await sb.functions.invoke('teacher-agent', { body: { mode: 'qmj', turn: false, qmj: { part: 7, subject: s.value, grade: g.value + '-сынып', topic: t.value.trim(), ctx: '' } } }); if (r.error) throw new Error('ЖИ жауап бермеді, қайта бас.'); if (r.data && r.data.error) throw new Error(r.data.error); let x = String(r.data && r.data.message && r.data.message.content || '').replace(/```json|```/g, ''); x = JSON.parse(x.slice(x.indexOf('{'), x.lastIndexOf('}') + 1));
            let qs = (Array.isArray(x.questions) ? x.questions : []).filter(q => q && q.t && Array.isArray(q.o) && q.o.length === 4 && q.c >= 0 && q.c < 4 && new Set(q.o.map(v => String(v).trim())).size === 4).map(q => ({ t: String(q.t).slice(0, 200), img: null, o: q.o.map(v => String(v).replace(/^\s*[A-DА-Г][).]\s*/, '').slice(0, 100)), c: q.c | 0, s: 20 })); if (qs.length < 3) throw new Error('Сұрақ аз шықты, тақырыпты нақтырақ жазып қайта бас.');
            m.textContent = 'Қолданар алдында тексер: ЖИ қателесуі мүмкін. Қате сұрақты алып таста.'; const pt = () => { out.replaceChildren(); qs.forEach((q, i) => { const r2 = el('div', 'sp-pq'), l = el('div'); l.append(el('b', '', (i + 1) + '. ' + q.t)); q.o.forEach((v, z) => l.appendChild(el('span', z === q.c ? 'ok' : '', (z === q.c ? '✓ ' : '') + v))); const d = btn('qh-btn2', '✕', () => { qs.splice(i, 1); pt(); }); d.setAttribute('aria-label', 'Сұрақты алып тастау'); r2.append(l, d); out.appendChild(r2); }); const u = btn('qh-go', 'Осы ' + qs.length + ' сұрақты қолдану', () => { u.disabled = true; store(String(x.title || '').trim() || t.value.trim(), qs, m).then(() => u.disabled = false); }); u.disabled = !qs.length; out.appendChild(u); }; pt();
          } catch (e) { m.className = 'msg err'; m.textContent = e instanceof SyntaxError ? 'ЖИ жауабы түсініксіз шықты, қайта бас.' : e.message; } go1.disabled = false;
        }); const r = el('div', 'sp-r3'); r.append(s, g); box.append(r, t, go1, m, out);
      }
      if (k === 'own') { const t = inp('Жинақ атауы', topic, 120), a = document.createElement('textarea'), m = el('p', 'msg', ''); a.rows = 8; a.placeholder = 'Қазақстанның астанасы қай қала? | Астана | Алматы | Шымкент\n5 · 8 = ? | 40 | 45 | 35 | 48'; a.setAttribute('aria-label', 'Сұрақтар'); box.append(t, el('p', 'sp-note', 'Әр жолға бір сұрақ. Тік сызықшадан кейін алдымен дұрыс жауап, сосын қате нұсқалар (1–3).'), a, m, btn('qh-go', 'Сақтап қолдану', () => {
        const qs = [], bad = []; a.value.split('\n').map(x => x.trim()).forEach((l, i) => { if (!l) return; const p = l.split('|').map(x => x.trim()).filter(Boolean); if (p.length < 3) return bad.push(i + 1); const o = shuffle(p.slice(1, 5)), c = o.indexOf(p[1]); while (o.length < 4) o.push(''); qs.push({ t: p[0].slice(0, 200), img: null, o: o.map(x => x.slice(0, 100)), c, s: 20 }); }); m.className = 'msg err'; if (bad.length) { m.textContent = bad.join(', ') + '-жолда нұсқа жетіспейді: сұрақ | дұрыс | қате.'; return; } if (qs.length < 2) { m.textContent = 'Кемінде 2 сұрақ жаз.'; return; } store(t.value.trim() || 'Қысқа сұрақтар', qs, m); })); }
    }
    Object.entries(T).forEach(([k, t]) => { const b = btn('', t, () => show(k)); b.dataset.k = k; tabs.appendChild(b); }); show(cur && cur[0] === 'b' ? 'built' : quizCache.length ? 'mine' : 'ai'); snd.page();
  }

  // ---------- ойын таңдау (карта бекеті мен қысқа бөлікке ортақ) ----------
  function chooser(s, c, quickM, start, extra, onSrc) {
    let Q = questions(s.src); const gs = el('div', 'sp-gs' + (quickM ? ' wide' : '')), opt = el('div', 'sp-opt'), sr = el('div', 'sp-src'), can = k => k === 'tir' || k === 'duel' || Q.length > 0, sg = (l, o, k) => mrow(l, segment(o, c[k], v => { c[k] = v; paint(); }));
    Object.entries(GAMES).forEach(([k, [t, d, icn]]) => { const b = btn('sp-g', undefined, () => { c.g = k; snd.step(); paint(); }), x = el('span'); b.dataset.g = k; x.append(el('b', '', t), el('small', '', d)); b.append(ic(icn), x); gs.appendChild(b); });
    const pick = () => srcPick(s.src, s.t, v => { s.src = v; if (!s.t || quickM) s.t = srcName(v); Q = questions(v); onSrc && onSrc(); paint(); }), bg = go('Бастау', () => { if (!can(c.g) || c.g === 'duel' && c.dk === 'q' && !Q.length) return pick(); const keep = {}; ['g', 'mode', 'sec', 'nt', 'rounds', 'kind', 'dk', 'spd', 'mv', ...(quickM ? ['min'] : [])].forEach(k => keep[k] = c[k]); ls.set('saparCfg', JSON.stringify(keep)); SFX.unlock(); start(c, Q); });
    const paint = () => {
      gs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.g === c.g))); opt.replaceChildren(); sr.replaceChildren(); const need = c.g !== 'tir' && !(c.g === 'duel' && c.dk === 'x'); sr.hidden = !need; const nm = srcName(s.src); sr.append(el('span', '', Q.length ? nm + ': ' + Q.length + ' сұрақ' : 'Сұрақ әлі таңдалмаған'), btn('qh-btn2', Q.length ? 'Ауыстыру' : 'Сұрақ таңдау', pick)); bg.textContent = need && !Q.length ? 'Сұрақ таңдау' : 'Бастау';
      const team = (a) => sg('Командалар', a.map(v => ({ v, t: String(v) })), 'nt'), sec = () => sg('Сұраққа уақыт', [15, 20, 30, 45, 60, 90].map(v => ({ v, t: v + ' с' })), 'sec');
      if (quickM && c.g !== 'tir') opt.append(sg('Қанша уақыт бар?', [{ v: 5, t: '5 мин' }, { v: 10, t: '10 мин' }, { v: 15, t: '15 мин' }, { v: 0, t: 'Барлық сұрақ' }], 'min'));
      if (c.g === 'tir') opt.append(team([1, 2, 3, 4]), sg('Әр командаға', [2, 3, 4, 5].map(v => ({ v, t: v + ' кезек' })), 'rounds'), sg('Не есептейді?', [{ v: 'ang', t: 'Бұрышты' }, { v: 'vel', t: 'Жылдамдықты' }, { v: 'mix', t: 'Екеуін де' }], 'kind'));
      else if (TEL[c.g]) { opt.append(sg('Қалай жауап береді?', [{ v: 'phone', t: 'Телефонмен (QR)' }, { v: 'board', t: c.g === 'guess' ? 'Қол көтеріп' : 'Тақтада' }], 'mode'), sec()); if (c.g === 'race') { if (c.nt < 2) c.nt = 2; opt.append(team([2, 3, 4])); } if (c.g === 'hero') opt.append(sg('Хикая', D.tales.map((t, k) => ({ v: k, t: t.t })), 'tale')); }
      else if (c.g === 'duel') opt.append(sg('Не соғады?', [{ v: 'q', t: 'Дұрыс жауапты' }, { v: 'x', t: '«СОҚ!» белгісін (сұрақсыз)' }], 'dk'), sg('Қарқын', [{ v: 1, t: 'Баяу' }, { v: 2, t: 'Орташа' }, { v: 3, t: 'Жылдам' }], 'spd'));
      else opt.append(team([1, 2, 3, 4]), sg('Қарқын', [{ v: 1, t: 'Баяу' }, { v: 2, t: 'Орташа' }, { v: 3, t: 'Жылдам' }], 'spd')); if (c.g === 'aim') opt.append(sg('Нысана', [{ v: 0, t: 'Орнында тұрады' }, { v: 1, t: 'Қозғалады' }], 'mv'));
    }; paint(); const ctl = el('div', 'sp-ctl'); ctl.append(bg, ...extra); return [gs, sr, opt, ctl];
  }
  const cfgOf = i => { let c = { g: 'guess', mode: 'phone', sec: 30, nt: 2, rounds: 3, kind: 'mix', dk: 'q', spd: 2, mv: 0, min: 10 }; try { c = { ...c, ...JSON.parse(ls.get('saparCfg') || '{}') }; } catch { } if (!GAMES[c.g]) c.g = 'guess'; c.tale = i % D.tales.length; return c; };
  function play(j, i, c, Q) { if (c.g === 'tir') return tir(j, i, c); if (TEL[c.g]) return run(j, i, c, Q); return modes()[c.g](j, i, c, Q.map(q => choice(q, true)).filter(q => q.o.length > 1 && q.c >= 0)); }
  // картаның жолымен 3D жүру (walk/): сұрақтары j.walk ішінде сақталады
  const WEXP = ['sun', 'pend', 'float', 'fall', 'press', 'work', 'energy', 'lever'];
  async function walk3(j) { if (walking) return; walking = true; if (await fresh(j)) map(j); const ph = j.stops.map(s => /^b:phys7:(\d+)$/.exec(s.src || '')); const off = () => { walking = false; }; Promise.resolve(window.walkOpen({ onClose: off, title: j.title, stops: j.stops.map((s, i) => ({ key: ORD[i], t: s.t, done: !!s.done })), exps: ph.map(m => m ? WEXP[+m[1]] : null), q: ph.some(Boolean) ? 'Айналамыздағы заттар неге дәл осылай қозғалады, жүзеді, құлайды?' : '«' + j.title + '»: осы тақырыптан ең маңызды не білеміз?', data: j.walk, save: d => { j.walk = d; save(j); }, edit: true, onPlay: i => { off(); panel(j, i); } })).catch(off); }
  function panel(j, i, fr, m) {
    if (!fr || !fr.isConnected) { map(j); fr = body.querySelector('.sp-mapw'); m = fr.firstChild; }
    const s = j.stops[i], c = { ...cfgOf(i), min: 0 }, ov = el('div', 'sp-ov'), w = el('div', 'sp-paper sp-panel'), shut = () => { ov.remove(); m.classList.remove('zoom'); onClose = home; map(j); }; onClose = shut; ov.onclick = e => { if (e.target === ov) shut(); }; const st0 = { t: s.t, src: s.src };
    w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', s.t); const hd = el('div', 'sp-ph'), tx = el('div'); tx.append(el('small', '', (i + 1) + '-бекет · ' + PLACE[ORD[i]]), el('h2', 'qh-h', s.t)); if (s.done) tx.append(el('span', 'qh-s', 'Өтілді' + (s.acc >= 0 ? ', ' + s.acc + '% дұрыс' : ''))); hd.append(el('span', 'sp-n big', s.done ? '✓' : String(i + 1)), tx);
    w.append(hd, ...chooser(st0, c, false, (k, Q) => play(j, i, k, Q), [btn('qh-btn2', 'Ойынсыз өткізу', async () => { s.done = Date.now(); const ni = nextI(j); await save(j); map(j, ni === i + 1 || ni >= j.stops.length ? i : undefined); }), btn('qh-btn2', 'Картаға қайту', shut)], () => { s.src = st0.src; save(j); })); ov.appendChild(w); fr.after(ov); snd.page(); setTimeout(() => prim && prim.focus({ preventScroll: true }), 30);
  }
  // ---------- қысқа бөлік: 5–15 минут, картасыз ----------
  function quick(o, first) {
    scene('dala'); chip.textContent = 'Қысқа ойын'; cnt.textContent = ''; onClose = exit; const s = { t: o.t || srcName(o.src), src: o.src || '' }, c = cfgOf(Math.floor(R() * D.tales.length)); if (GAMES[o.g]) c.g = o.g; if (o.min !== undefined) c.min = o.min; if (o.dk) c.dk = o.dk;
    const st = (k, Q) => { o.g = k.g; o.src = s.src; o.min = k.min; o.t = s.t; play({ quick: 1, o, id: uid(), title: 'Қысқа ойын', cls: ls.get('plClass') || '', stops: [{ t: s.t || GAMES[k.g][0], src: s.src }] }, 0, k, Q); };
    if (first && o.start && questions(o.src).length) return st(c, questions(o.src));
    const w = el('div', 'sp-paper sp-home sp-quick'); w.append(el('h2', 'qh-h', 'Қысқа ойын'), ...chooser(s, c, true, st, [btn('qh-btn2', 'Сапарлар картасы', () => J.length === 1 ? map(J[0]) : home())])); set(w);
  }
  let MOD = null; const modes = () => MOD = MOD || window.SAPAR_MODES({ get root() { return root; }, get body() { return body; }, get prim() { return prim; }, set prim(v) { prim = v; }, set onClose(v) { onClose = v; }, chip: t => { chip.textContent = t; }, cnt: t => { cnt.textContent = t; }, scene, season, isTale, snd, btn, ic, img, NF, clamp, set, go, map, complete, leave, done1, stopQ, GAMES, still });
  async function complete(j, i, acc, g) { if (j.quick) return exit(); const t0 = j.stops[i].t; if (await fresh(j)) i = Math.max(0, j.stops.findIndex(x => x.t === t0) + 1 ? j.stops.findIndex(x => x.t === t0) : Math.min(i, j.stops.length - 1)); const s = j.stops[i], was = s.done; s.done = Date.now(); if (acc >= 0) s.acc = acc; s.g = g; save(j); map(j, was ? undefined : i); }

  // ---------- Сабақ режимі: сұрақ-жауап қозғалтқышы (хикая, жарыс, сандық) ----------
  async function run(j, i, cfg, Q0) {
    const G = cfg.g, phone = cfg.mode === 'phone', team = G === 'race', NT = team ? cfg.nt : 0, tale = D.tales[cfg.tale] || D.tales[0], GU = G === 'guess', LIM = cfg.min ? Math.max(2, Math.floor(cfg.min * 60 / (GU ? cfg.sec * 1.6 + 45 : cfg.sec * .8 + 18))) : 40, Q = (GU ? Q0.map(q => choice(q)) : Q0).slice(0, G === 'hero' ? Math.min(LIM, tale.parts.length) : LIM), N = Q.length, bc = [0, 0, 0, 0], hist = [], need = G === 'chest' ? Math.max(1, Math.ceil(N * .6)) : N;
    const code = phone ? String(100000 + Math.floor(R() * 900000)) : '', url = phone ? new URL('play.html?c=' + code, location.href).href : '';
    const pl = new Map(), kicked = new Set(); let queue = GU ? Q.flatMap((q, k) => [{ q, k, n: 0, v: 1 }, { q, k, n: 0, v: 2 }]) : Q.map((q, k) => ({ q, k, n: 0 })), it = null, seq = -1, ph = 'lobby', ans = new Map(), left = 0, tick = null, last = 0, paused = false, res = null, turn = null, typed = '', asked = new Set(), ch = null, msg = { ph: 'lobby' }, beat = 0, saved = false, drawer = false, dead = false;
    const stat = Q.map(q => ({ t: q.t, ok: 0, ans: 0, tot: 0 })), ts = Array(NT).fill(0), solved = new Set(); let shown = 0, keys = 0, tmap = {}, tt = -1;
    const send = (event, payload) => { if (ch) try { ch.send({ type: 'broadcast', event, payload }); } catch { } }, st = () => ph === 'q' ? { ...msg, left: Math.max(0, left), pz: paused ? 1 : 0 } : msg, pushS = () => send('st', { ...st(), th: isTale() ? 'dala' : '' });
    const act = () => [...pl.values()].filter(p => p.here && !p.dq), add = (id, name) => { const p = { id, name, score: 0, ok: 0, here: true, st: 0, dq: false, team: -1, q: [] }; pl.set(id, p); return p; };
    if (!phone && j.cls && !GU) { try { const r = await sb.from('roster_students').select('name').eq('roster_id', j.cls).order('created_at'); (r.data || []).forEach((x, k) => add('s' + k, x.name)); } catch { } }
    const SC = G === 'chest' ? 'ui' : G === 'race' ? 'tir' : GU ? 'lake' : tale.parts[0][0]; scene(SC); chip.textContent = phone ? 'Код: ' + code : j.stops[i].t; cnt.textContent = '';
    const quit = async () => { if (ph !== 'lobby' && ph !== 'end' && !(await ask(stopQ(j)))) return; if (dead) return; kill(); if (!saved && seq >= 0) saveRun(); map(j); };
    const kill = () => { dead = true; clearInterval(tick); send('st', { ph: 'closed' }); const c0 = ch; ch = null; if (c0) setTimeout(() => { try { sb.removeChannel(c0); } catch { } }, 400); tools.remove(); side.remove(); };
    onClose = quit;
    // сынып тақтасы (кім қалай жауап берді)
    const tools = btn('qh-btn', '📊', () => { drawer = !drawer; paintSide(); }); tools.title = 'Сынып нәтижесі'; tools.setAttribute('aria-label', 'Сынып нәтижесі'); top.insertBefore(tools, top.querySelector('.qh-sp').nextSibling);
    const side = el('aside', 'sp-side'); side.hidden = true; root.appendChild(side);
    function paintSide() {
      side.hidden = !drawer; if (!drawer) return; side.replaceChildren(); const hd = el('div', 'sp-sh2'); hd.append(el('b', '', 'Сынып нәтижесі'), btn('qh-btn', '✕', () => { drawer = false; paintSide(); })); side.append(hd, table());
    }
    const rank = () => [...pl.values()].sort((a, b) => (a.dq - b.dq) || b.score - a.score || b.ok - a.ok);
    function table() {
      const t = el('div', 'sp-tb'), L = rank(); if (!L.length) t.appendChild(el('p', 'qh-s', 'Оқушы тізімі жоқ.'));
      L.forEach(p => { const r = el('div', 'sp-tr'), d = el('span', 'sp-dots'); if (p.team >= 0) { const f = el('i', 'sp-tc'); f.style.background = QCOL[p.team]; r.appendChild(f); } r.appendChild(el('span', 'n', p.name + (p.dq ? ' (өшірілді)' : p.st ? ' ⚠' : ''))); Q.forEach((q, k) => { const v = p.q[k], x = el('i', v === 1 ? 'ok' : v === 0 ? 'bad' : v === -1 ? 'no' : ''); x.title = (k + 1) + '-сұрақ: ' + (v === 1 ? 'дұрыс' : v === 0 ? 'қате' : v === -1 ? 'жауап жоқ' : 'болған жоқ'); d.appendChild(x); }); r.append(d, el('b', '', String(p.score))); t.appendChild(r); }); return t;
    }
    // ойын көрінісі
    let vis; const flags = [], prev = Array(NT).fill(0);
    const maxT = 1000 * (phone ? N : Math.ceil(N / Math.max(1, NT)));
    function visual() {
      const v = el('div', 'sp-vis ' + G);
      if (G === 'race') {
        for (let t = 0; t < NT; t++) { const r = el('div', 'sp-ln'), way = el('div', 'sp-way'), f = el('div', 'sp-flag'); r.style.setProperty('--c', QCOL[t]); f.innerHTML = '<svg viewBox="0 0 44 60" aria-hidden="true"><path d="M8 58V3" stroke="#7a5426" stroke-width="3.4" stroke-linecap="round"/><path d="M9 5h31l-8 10 8 10H9z" fill="var(--c)"/><path d="M9 5h31l-3 4H9z" fill="#fff" opacity=".22"/><path d="M20 21v-5c0-4 6-4 6-.6 0 2-3 2-3 .3M20 16c0-4-6-4-6-.6 0 2 3 2 3 .3" stroke="#fff" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".9"/><circle cx="8" cy="3" r="2.6" fill="#D8A24A"/></svg>'; const np = Math.min(1, ts[t] / maxT); f.style.left = prev[t] * 100 + '%'; const from = t; requestAnimationFrame(() => requestAnimationFrame(() => { f.style.left = np * 100 + '%'; })); prev[from] = np; way.appendChild(f); r.append(el('b', '', TNAME[t]), way, el('em', '', String(ts[t]))); v.appendChild(r); }
      } else if (G === 'chest') {
        const c = el('div', 'sp-chest'); c.dataset.f = keys >= need ? '4' : '0'; const kb = el('div', 'sp-keys'); for (let k = 0; k < need; k++) { const s = el('span', k < keys ? 'on' : ''); s.appendChild(img('sapar/key.webp')); kb.appendChild(s); } v.append(c, kb, el('p', 'qh-s', keys >= need ? 'Сандық ашылды' : 'Кілт: ' + keys + ' / ' + need));
      } else if (GU) { const x = it && hist[it.k] || [], st = el('div', 'sp-steps'), nw = ph === 'q' ? (it.v === 1 ? 0 : 2) : ph === 'hold' ? 1 : 3; ['Болжа', 'Дәлелде', 'Қайта шеш'].forEach((t, k) => { const e = el('div', k === nw ? 'on' : k < nw ? 'ok' : ''); e.append(el('span', 'sp-n', k < nw ? '✓' : String(k + 1)), el('b', '', t)); st.appendChild(e); }); v.appendChild(st); if (x[0] && ph !== 'q') { const ch = el('div', 'sp-sh3'), mx = Math.max(1, ...x[0], ...(x[1] || [0])); it.q.o.forEach((o, k) => { if (!o) return; const r = el('div', 'r' + (x[1] && k === it.q.c ? ' ok' : '')); r.style.setProperty('--c', QCOL[k]); r.appendChild(el('span', '', o)); const b = el('div', 'b'); x.forEach((c, z) => { const f = el('i', z || !x[1] ? '' : 'was'); f.style.width = 100 * c[k] / mx + '%'; b.append(f, el('em', '', String(c[k]))); }); r.appendChild(b); ch.appendChild(r); }); v.appendChild(ch); if (x[1]) v.appendChild(el('p', 'sp-leg', 'Солғыны: бірінші болжам. Ашығы: талқылаудан кейін.')); } else if (ph === 'hold') v.appendChild(el('p', 'sp-leg', '')); else v.appendChild(el('p', 'sp-leg', it && it.v === 2 ? 'Дәлелді естідіңдер. Енді қайта таңдаңдар.' : 'Қателесуден қорықпа: бұл әзірге болжам, ұпай қойылмайды.')); }
      else { const d = el('div', 'sp-way2'); for (let k = 0; k < tale.parts.length; k++) d.appendChild(el('i', k < shown ? 'on' : '')); const p = el('div', 'sp-story'); p.append(el('small', '', tale.t), el('p', '', tale.parts[Math.max(0, shown - 1)][1])); v.append(p, d); }
      return vis = v;
    }
    // лобби
    let chips; function lobby() {
      ph = 'lobby'; msg = { ph: 'lobby' }; const w = el('div', 'sp-paper sp-lob' + (phone ? '' : ' one')), r = el('div', 'qh-lr'); r.append(el('small', 'sp-kick', GAMES[G][0]), el('h2', 'qh-h', j.stops[i].t), el('p', 'qh-s', G === 'hero' ? 'Хикая: «' + tale.t + '». ' + (phone ? 'Сыныптың кемі жартысы дұрыс жауап берсе, келесі бөлім ашылады.' : 'Дұрыс жауап келесі бөлімді ашады.') : G === 'chest' ? 'Сандық ' + need + ' кілтпен ашылады.' + (phone ? ' Сыныптың кемі жартысы дұрыс жауап берсе, бір кілт қосылады.' : ' Әр дұрыс жауап бір кілт береді.') : GU ? N + ' сұрақ. Әр сұраққа екі рет дауыс беріледі: алдымен болжам, талқылаудан кейін шешім.' : N + ' сұрақ, ' + NT + ' команда.'));
      chips = el('div', 'qh-chips'); if (phone) { const q = btn('qh-qr'); q.innerHTML = makeQR(url); q.setAttribute('aria-label', 'QR-ды үлкейту'); q.onclick = () => zoomQR(root, url, code, () => pl.size); w.appendChild(q); r.append(el('div', 'qh-bigcode', code)); } r.append(chips, go('Бастау', begin)); w.appendChild(r); set(w); lobbyPaint();
    }
    function lobbyPaint() { if (ph !== 'lobby' || !chips) return; cnt.textContent = pl.size ? pl.size + ' оқушы' : ''; chips.replaceChildren(); if (!pl.size) chips.appendChild(el('span', 'qh-wait', phone ? 'Оқушылар қосылуын күтіп тұрмыз…' : 'Тізімсіз ойнайсыңдар: сынып бірге жауап береді.')); pl.forEach(p => { const c = btn('qh-chip', (phone ? avTxt(p.av) : '') + p.name, () => { if (phone) { kicked.add(p.id); send('kick', { id: p.id }); } pl.delete(p.id); lobbyPaint(); }); c.title = 'Алып тастау'; chips.appendChild(c); }); prim.disabled = phone && !pl.size; prim.textContent = pl.size ? 'Бастау (' + pl.size + ' оқушы)' : 'Бастау'; }
    const small = () => { const n = Array(NT).fill(0); pl.forEach(p => { if (p.team >= 0) n[p.team]++; }); return n.indexOf(Math.min(...n)); };
    function begin() { if (ph !== 'lobby') return; ph = 'cd'; if (team) shuffle([...pl.values()]).forEach((p, k) => { p.team = k % NT; tmap[p.id] = p.team; }); shown = G === 'hero' ? 1 : 0; SFX.drum(); countdown(() => { if (dead) return; if (G === 'hero') { ph = 'intro'; story(0, 1, ask1, 'Сапарға шығу'); } else ask1(); }); }
    // хикая бөлігін ашу
    function story(a, b, next, label) { const w = el('div', 'sp-paper sp-tale'); w.append(el('small', 'sp-kick', tale.t)); for (let k = a; k < b; k++) { const p = el('p', '', tale.parts[k][1]); p.style.animationDelay = (k - a) * .9 + 's'; w.appendChild(p); } scene(tale.parts[b - 1][0]); snd.page(); const d = el('div', 'sp-way2'); for (let k = 0; k < tale.parts.length; k++) d.appendChild(el('i', k < b ? 'on' : '')); w.append(d, go(label || 'Келесі сұрақ', next)); set(w); }
    function pick() { tt = team ? seq % NT : -1; let L = [...pl.values()].filter(p => !team || p.team === tt); if (!L.length) { turn = null; return; } let c = L.filter(p => !asked.has(p.id)); if (!c.length) { L.forEach(p => asked.delete(p.id)); c = L; } turn = c[Math.floor(R() * c.length)]; asked.add(turn.id); }
    // болжамнан кейін жауап ашылмайды: сынып алдымен дәлелдейді
    function hold() {
      ph = 'hold'; const counts = bc.slice(); if (phone) { counts.fill(0); pl.forEach(p => { const a = ans.get(p.id); if (a && !p.dq) counts[a.c]++; }); } hist[it.k] = [counts]; const q = it.q; msg = { ph: 'hold', qi: seq, ms: 'Дәлеліңді айт. Талқылаудан кейін қайта дауыс бересің.' }; if (phone) pushS(); SFX.bell(); root.classList.remove('sp-pz');
      const w = el('div', 'sp-play'), c = el('div', 'sp-paper sp-q'), top3 = q.o.map((o, k) => [o, counts[k]]).filter(x => x[0] && x[1]).sort((a, b) => b[1] - a[1]); c.append(el('div', 'sp-ban mid', top3.length > 1 ? 'Пікір бөлінді. Кім дәлелдейді?' : top3.length ? 'Бәрі бір пікірде. Неге олай ойлайсыңдар?' : 'Енді талқылаймыз'), el('div', 'sp-qt', q.t)); if (q.img) c.appendChild(img(q.img, 'qh-img')); const l = el('ul', 'sp-tasks'); (top3.length > 1 ? ['«' + top3[0][0] + '» дегендер дәлелін айтсын.', '«' + top3[1][0] + '» дегендер қарсы дәлел келтірсін.', 'Тәжірибе, мысал не ережемен тексеріңдер.'] : ['Дәлелдеріңді жұппен айтысыңдар.', 'Басқа нұсқа неге дұрыс емес?', 'Тәжірибе, мысал не ережемен тексеріңдер.']).forEach(t => l.appendChild(el('li', '', t))); c.appendChild(l); w.append(c, visual()); set(w, dock(go('Қайта дауыс беру', ask1)));
    }
    let tEl, bEl, aEl; const T0 = performance.now();
    function ask1() {
      it = queue.shift(); if (!it) return end(); seq++; it.n++; ph = 'q'; ans = new Map(); res = null; typed = ''; paused = false; left = cfg.sec * 1000; last = performance.now(); if (!phone && !GU) pick(); if (GU) bc.fill(0);
      const q = it.q; msg = { ph: 'q', qi: seq, n: Math.max(N, seq + 1), t: q.t, img: q.img || null, o: q.o, dur: cfg.sec, k: isNumQ(q) ? 'num' : 'c', u: q.u || '', tm: team && phone ? tmap : undefined, nt: NT, lb: GU ? (it.k + 1) + '/' + N + ' · ' + (it.v === 1 ? 'болжам' : 'шешім') : undefined }; pushS(); if (isTale()) snd.step(); else SFX.start(); drawQ();
      clearInterval(tick); beat = Date.now(); let ls2 = -1; tick = setInterval(() => {
        const now = performance.now(), d = now - last; last = now; if (!paused) left -= d; const s = Math.max(0, Math.ceil(left / 1000)); if (tEl) { tEl.textContent = paused ? '⏸' : s; bEl.style.transform = 'scaleX(' + clamp(left / (cfg.sec * 1000), 0, 1) + ')'; } if (s !== ls2) { ls2 = s; if (!paused && s > 0 && s <= 5) SFX.tick(); }
        if (phone && Date.now() - beat > 3000) { beat = Date.now(); pushS(); } if (left <= 0) reveal();
      }, 120);
    }
    function opts(q, rev) { const g = el('div', 'sp-os'); q.o.forEach((v, k) => { if (!v) return; const b = el(!phone && !rev ? 'button' : 'div', 'sp-o' + (rev ? (k === q.c ? ' ok' : ' dim') : '')); if (b.tagName === 'BUTTON') { b.type = 'button'; b.onclick = () => { if (!GU) return answer(k); if (ph !== 'q' || paused) return; bc[k]++; cn.textContent = bc[k]; SFX.pop(); }; } b.style.setProperty('--c', QCOL[k]); const s = el('span', 'sp-seal'); s.innerHTML = shapeSvg(k, 24); b.append(s, el('span', 'x', v)); const cn = el('em', '', GU && !phone && !rev ? String(bc[k]) : ''); if (GU && !phone && !rev) b.appendChild(cn); if (rev && (phone || GU)) b.appendChild(el('em', '', String(rev[k]))); if (rev && k === q.c) b.appendChild(el('strong', '', '✓')); g.appendChild(b); }); return g; }
    function pad(q) {
      const w = el('div', 'sp-pad'), d = el('div', 'd', '…'), p = () => { d.textContent = (typed || '…') + (q.u && typed ? ' ' + q.u : ''); }, g = el('div', 'g');
      ['7', '8', '9', '4', '5', '6', '1', '2', '3', '−', '0', ','].forEach(k => g.appendChild(btn('', k, () => { if (k === '−') typed = typed[0] === '-' ? typed.slice(1) : '-' + typed; else if (k === ',' && typed.includes(',')) return; else if (typed.length < 12) typed += k; SFX.tick(); p(); }))); const r = el('div', 'r'); r.append(btn('qh-btn2', '⌫', () => { typed = typed.slice(0, -1); p(); }), btn('qh-go', 'Жауап беру', () => { const v = parseNum(typed); if (Number.isFinite(v)) answer(v); })); w.append(d, g, r); return w;
    }
    function dock(main) { // мұғалімнің тақтасы: қарқынды өзі басқарады
      const d = el('div', 'sp-dock'); if (ph === 'q') { const pz = btn('qh-btn2', paused ? '▶ Жалғастыру' : '⏸ Кідірту', () => { paused = !paused; last = performance.now(); pz.textContent = paused ? '▶ Жалғастыру' : '⏸ Кідірту'; root.classList.toggle('sp-pz', paused); pushS(); }); d.append(pz, btn('qh-btn2', '+15 с', () => { left += 15000; pushS(); SFX.tick(); }), btn('qh-btn2', 'Өткізіп жіберу', () => { clearInterval(tick); root.classList.remove('sp-pz'); if (G === 'hero' && it.n < 2) queue.push(it); ph = 'skip'; ask1(); })); }
      d.append(el('span', 'sp-dt', ''), main); return d;
    }
    function drawQ() {
      const q = it.q, w = el('div', 'sp-play'), c = el('div', 'sp-paper sp-q'), h = el('div', 'sp-qh'); cnt.textContent = GU ? (it.k + 1) + ' / ' + N : (seq + 1) + ' / ' + Math.max(N, seq + 1 + queue.length); tEl = el('div', 'sp-time', String(cfg.sec)); const bar = el('div', 'qh-bar'); bEl = el('i'); bar.appendChild(bEl); aEl = el('span', 'sp-an', ''); h.append(tEl, el('div', 'sp-qt', q.t)); c.append(h, bar);
      if (!phone && GU) { const who = el('div', 'sp-who'); who.append(el('span', '', (it.v === 1 ? 'Болжам: ' : 'Соңғы шешім: ') + 'қол көтергендерді санап, нұсқаны сонша рет бас.'), btn('qh-btn2', 'Нөлден санау', () => { bc.fill(0); drawQ(); })); c.appendChild(who); }
      if (!phone && !GU) { const who = el('div', 'sp-who'); if (tt >= 0) { const g = el('b', 'sp-tg', TNAME[tt] + ' команда'); g.style.background = QCOL[tt]; who.appendChild(g); } who.appendChild(el('span', '', turn ? 'Тақтаға шығады: ' + turn.name : team ? 'Кезек сендерде' : 'Сынып бірге шешеді')); if (turn) who.appendChild(btn('qh-btn2', 'Басқа оқушы', () => { pick(); drawQ(); })); c.appendChild(who); }
      if (q.img) c.appendChild(img(q.img, 'qh-img')); c.appendChild(isNumQ(q) ? phone ? el('div', 'qh-numhint', 'Жауапты телефоннан сан етіп жаз' + (q.u ? ' (' + q.u + ')' : '') + '.') : pad(q) : opts(q)); if (phone) c.appendChild(aEl); w.append(c, visual()); set(w, dock(go(GU ? 'Дауысты жабу' : phone ? 'Жауапты ашу' : 'Жауапты көрсету', reveal))); paintAns();
    }
    function paintAns() { if (aEl && phone) aEl.textContent = 'Жауап берді: ' + ans.size + ' / ' + act().length; }
    const pts2 = l => Math.round(1000 * (1 - clamp(1 - l / (cfg.sec * 1000), 0, 1) / 2));
    function answer(v) { if (ph !== 'q' || phone || paused) return; const ok = qOk(it.q, v), p = ok ? pts2(left) : 0; res = { ok, p, v }; if (turn) { turn.score += p; if (ok) turn.ok++; if (turn.q[it.k] === undefined) turn.q[it.k] = ok ? 1 : 0; } if (tt >= 0) ts[tt] += p; reveal(); }
    function reveal() {
      if (ph !== 'q') return; clearInterval(tick); if (GU && it.v === 1) return hold(); ph = 'rev'; root.classList.remove('sp-pz'); const q = it.q, num = isNumQ(q), counts = [0, 0, 0, 0], r = {}, first = it.n === 1 && it.v !== 1; let okc = 0, tot = 1, na = 0, pass;
      if (phone) {
        const tp = Array(NT).fill(0), tn = Array(NT).fill(0); tot = act().length;
        pl.forEach(p => { if (p.dq) { r[p.id] = { ok: false, pts: 0, na: true, dq: true }; return; } const a = ans.get(p.id); let s = 0, ok = false; if (a) { if (!num) counts[a.c]++; ok = num ? qOk(q, a.v) : a.c === q.c; if (ok) { okc++; s = a.p; p.ok++; } } else na++; p.score += s; if (first) p.q[it.k] = a ? (ok ? 1 : 0) : -1; r[p.id] = { ok, pts: s, na: !a, t: p.team }; if (p.team >= 0 && p.here) { tp[p.team] += s; tn[p.team]++; } });
        for (let t = 0; t < NT; t++) ts[t] += tn[t] ? Math.round(tp[t] / tn[t]) : 0; pass = okc > 0 && okc * 2 >= tot; rank().forEach((p, k) => { if (r[p.id]) { r[p.id].rank = k + 1; r[p.id].score = p.score; } });
      } else if (GU) { bc.forEach((v, k) => { counts[k] = v; }); tot = bc.reduce((x, y) => x + y, 0); okc = bc[q.c]; pass = okc > 0 && okc * 2 >= tot; }
      else { pass = !!(res && res.ok); okc = pass ? 1 : 0; if (!res && turn && turn.q[it.k] === undefined) turn.q[it.k] = -1; }
      if (first) stat[it.k] = { t: q.t, ok: okc, ans: phone ? ans.size : GU ? tot : res ? 1 : 0, tot: phone || GU ? tot : 1 }; if (GU) (hist[it.k] = hist[it.k] || [])[1] = counts.slice();
      const o0 = shown, k0 = keys; if (pass) { solved.add(it.k); if (G === 'hero') shown = Math.max(shown, solved.size >= N ? tale.parts.length : 1 + Math.floor(solved.size * (tale.parts.length - 1) / N)); if (G === 'chest') keys = Math.min(need, keys + 1); } else if (!team && !GU && it.n < 2) queue.push(it);
      if (phone) { msg = { ph: 'rev', qi: seq, n: N, k: num ? 'num' : 'c', c: q.c, a: q.a, u: q.u || '', counts, okc, r, nt: NT, ts: ts.slice(), ms: team || GU ? '' : pass ? (G === 'hero' ? 'Хикая ары қарай ашылды' : 'Сынып кілт алды') : 'Сынып бұл сұраққа қайта оралады' }; pushS(); }
      if (pass) snd.ok(); else if (!phone || !okc) snd.bad(); else SFX.bell();
      const w = el('div', 'sp-play'), c = el('div', 'sp-paper sp-q'), good = phone ? pass || (team || GU) && okc : pass, note = phone || GU ? okc + ' / ' + tot + ' оқушы дұрыс жауап берді' : pass ? 'Дұрыс! +' + res.p : res ? 'Қате' : 'Жауап ашылды'; c.append(el('div', 'sp-ban ' + (good ? 'ok' : 'bad'), note), el('div', 'sp-qt', q.t));
      if (num) { const a = el('div', 'sp-num'); a.append(el('small', '', 'Дұрыс жауап'), el('b', '', fmtNum(q.a) + (q.u ? ' ' + q.u : ''))); c.appendChild(a); } else c.appendChild(opts(q, counts)); if (!team && !GU && !pass && it.n < 2) c.appendChild(el('p', 'qh-s', 'Бұл сұрақ сапар соңында тағы бір рет келеді.')); w.append(c, visual());
      const late = cfg.min && performance.now() - T0 > cfg.min * 60000, doneAll = late || (G === 'chest' ? keys >= need : !queue.length), nx = go(doneAll ? 'Қорытынды' : 'Келесі сұрақ', () => { if (ph !== 'rev') return; ph = 'nx'; if (shown > o0) return story(o0, shown, doneAll ? end : ask1, doneAll ? 'Қорытынды' : 'Келесі сұрақ'); doneAll ? end() : ask1(); }); if (shown > o0) nx.textContent = 'Хикаяны жалғастыру'; set(w, dock(nx)); if (keys > k0) flyKey(); if (drawer) paintSide();
    }
    function flyKey() { snd.key(); const s = vis.querySelectorAll('.sp-keys span')[keys - 1]; if (s) s.classList.add('new'); if (keys >= need) { const c = vis.querySelector('.sp-chest'); openChest(c); } }
    function openChest(c) { c.dataset.f = '0'; [1, 2, 3, 4].forEach(f => setTimeout(() => { c.dataset.f = String(f); if (f === 1) snd.chest(); if (f === 4) { c.classList.add('glow'); snd.open(); } }, still ? 0 : 500 + f * 190)); }
    async function saveRun() {
      saved = true; let rs = rank().map(p => ({ n: p.name, s: p.score, ok: p.ok, t: p.team >= 0 ? TNAME[p.team] : undefined, q: Array.from({ length: N }, (_, k) => p.q[k] === undefined ? -1 : p.q[k]) })); if (!phone) rs = rs.filter(x => x.s || x.q.some(v => v >= 0)); if (team && !rs.length) rs = ts.map((s, t) => ({ n: TNAME[t] + ' команда', s, ok: 0 })).sort((a, b) => b.s - a.s); if (!rs.length) return;
      const title = (j.stops[i].t + ' (' + GAMES[G][0] + ')').slice(0, 120), m = /^q:(.+)/.exec(j.stops[i].src || ''); try { const row = { quiz_id: m ? m[1] : null, title, players: phone ? pl.size : rs.length, results: rs, qstats: stat }; const x = await sb.from('quiz_runs').insert(row); if (x.error) notify('Нәтиже сақталмады: ' + x.error.message, 'err'); if (phone) { const rows = rank().map((p, k) => ({ p, k })).filter(x => x.p.uid && !x.p.dq).map(x => ({ student_id: x.p.uid, score: x.p.score, ok: Math.min(N, x.p.q.filter(v => v === 1).length), rank: x.k + 1 })); if (rows.length) await sb.rpc('record_results', { p_title: title, p_total: N, p_players: pl.size, p_rows: rows }); } } catch { }
    }
    function end() {
      if (ph === 'end') return; ph = 'end'; clearInterval(tick); drawer = false; paintSide(); cnt.textContent = ''; const A = stat.filter(s => s.tot), acc = A.length ? Math.round(100 * A.reduce((s, x) => s + x.ok / Math.max(1, x.tot), 0) / A.length) : -1, L = rank().filter(p => !p.dq);
      if (phone) { const r = {}; rank().forEach((p, k) => { r[p.id] = { rank: k + 1, score: p.score, ok: Math.min(N, p.q.filter(v => v === 1).length), dq: p.dq, t: p.team }; }); msg = { ph: 'end', n: N, total: pl.size, top: L.slice(0, 10).map(p => ({ n: p.name, s: p.score })), r, nt: NT, ts: ts.slice() }; pushS(); } saveRun();
      const win = G === 'hero' ? shown >= tale.parts.length : G === 'chest' ? keys >= need : true, w = el('div', 'sp-paper sp-end'), hd = el('div', 'sp-eh'), tx = el('div'), order = ts.map((_, t) => t).sort((a, b) => ts[b] - ts[a]);
      tx.append(el('small', 'sp-kick', GAMES[G][0] + ' · ' + j.stops[i].t), el('h2', 'qh-h', team ? (NT > 1 && ts[order[0]] === ts[order[1]] ? 'Тең нәтиже' : TNAME[order[0]] + ' команда жеңді') : GU ? 'Болжам тексерілді' : G === 'chest' ? (win ? 'Сандық ашылды' : 'Сандық ашылмай қалды: ' + keys + ' / ' + need + ' кілт') : win ? 'Хикая соңына жетті' : 'Хикая ' + shown + '-бөлімде тоқтады'));
      if (GU) { let a = 0, b = 0; hist.forEach((h, k) => { if (!h || !h[1]) return; a += h[0][Q[k].c]; b += h[0].reduce((x, y) => x + y, 0); }); if (b) tx.appendChild(el('p', 'qh-s', 'Алғашқы болжамның ' + Math.round(100 * a / b) + '%-ы дұрыс болды.')); }
      if (G === 'chest' && win) tx.appendChild(el('p', 'sp-rew', j.reward || 'Білім – таусылмас қазына.')); if (!win) tx.appendChild(el('p', 'qh-s', 'Қиын сұрақтарды талдап, қайта ойнап көріңдер.')); if (team) tx.appendChild(el('p', 'qh-s', order.map(t => TNAME[t] + ': ' + ts[t]).join(' · ')));
      if (G === 'chest') { const c = el('div', 'sp-chest sm' + (win ? ' glow' : '')); c.dataset.f = win ? '4' : '0'; hd.appendChild(c); } else if (win) hd.appendChild(img('tale/cup.webp', 'sp-cup')); hd.append(tx); if (acc >= 0) { const a = el('div', 'sp-acc'); a.append(el('b', '', acc + '%'), el('small', '', GU ? 'талқылаудан кейін дұрыс' : 'бірінші реттен дұрыс')); hd.appendChild(a); } w.appendChild(hd);
      const cols = el('div', 'sp-cols'), l = el('div'), hard = A.map(s => ({ ...s, p: Math.round(100 * s.ok / Math.max(1, s.tot)) })).sort((a, b) => a.p - b.p); l.appendChild(el('h3', '', 'Сұрақтар, қиынынан бастап')); hard.forEach(s => { const r = el('div', 'sp-hq'), b = el('span', 'sp-pr'), f = el('i'); f.style.width = s.p + '%'; b.appendChild(f); r.append(el('span', 't', s.t), b, el('b', '', s.p + '%')); l.appendChild(r); }); cols.appendChild(l); if (pl.size) { const r = el('div'); r.append(el('h3', '', 'Оқушылар'), table()); cols.appendChild(r); } w.appendChild(cols);
      const d = el('div', 'sp-dock'); d.append(btn('qh-btn2', 'Қайта ойнау', () => { kill(); run(j, i, cfg, questions(j.stops[i].src)); }), btn('qh-btn2', leave(j), () => { kill(); map(j); }), el('span', 'sp-dt', ''), go(done1(j, i), () => { kill(); complete(j, i, acc, G); })); set(w, d); if (win) { snd.open(); try { if (!isTale()) confetti(); } catch { } }
    }
    if (phone) {
      ch = sb.channel('quiz:' + code, { config: { broadcast: { self: false }, presence: { key: 'host' } } });
      ch.on('presence', { event: 'sync' }, () => {
        if (!ch) return; const s = ch.presenceState(); Object.entries(s).forEach(([id, ms]) => { const nm = ms[0] && ms[0].name; if (!nm || id === 'host' || kicked.has(id)) return; if (!pl.has(id)) { let u = String(nm).slice(0, 20), n = 2; while ([...pl.values()].some(p => p.name === u)) u = String(nm).slice(0, 18) + ' ' + n++; const p = add(id, u); p.uid = ms[0].uid || null; p.av = ms[0].av || ''; if (team && ph !== 'lobby') { p.team = small(); tmap[id] = p.team; } SFX.pop(); } pl.get(id).here = true; });
        pl.forEach(p => { if (!s[p.id]) { if (ph === 'lobby') pl.delete(p.id); else p.here = false; } }); lobbyPaint(); paintAns(); if (drawer) paintSide();
      });
      ch.on('broadcast', { event: 'hello' }, ({ payload: m }) => { pushS(); const p = m && pl.get(m.id); if (p && p.st) send('info', { id: p.id, st: p.st, dq: p.dq }); });
      const all = () => { if (ph === 'q' && act().length && act().every(p => ans.has(p.id))) { const s0 = seq; setTimeout(() => { if (ph === 'q' && seq === s0) reveal(); }, 700); } };
      ch.on('broadcast', { event: 'away' }, ({ payload: m }) => { const p = m && pl.get(m.id); if (!p) return; p.st = Math.max(p.st, +m.n || 1); if (p.st >= 2 && !p.dq) { p.dq = true; p.score = 0; p.ok = 0; } SFX.bad(); paintAns(); if (drawer) paintSide(); all(); });
      ch.on('broadcast', { event: 'ans' }, ({ payload: m }) => { if (ph !== 'q' || paused || !m || m.qi !== seq) return; const p = pl.get(m.id), q = it.q; if (!p || p.dq || ans.has(m.id)) return; if (isNumQ(q)) { const v = parseNum(m.v); if (!Number.isFinite(v)) return; ans.set(m.id, { v, p: pts2(left) }); } else { const k = +m.c; if (!(k >= 0 && k < 4) || !q.o[k]) return; ans.set(m.id, { c: k, p: pts2(left) }); } paintAns(); SFX.pop(); all(); });
      ch.subscribe(async s => { if (dead) return; if (s === 'SUBSCRIBED') await ch.track({ host: true }); if ((s === 'CHANNEL_ERROR' || s === 'TIMED_OUT') && ph === 'lobby') { const w = el('div', 'sp-paper sp-mid'); w.append(el('p', '', 'Байланыс орнамады. Интернетті тексер немесе «Тақтада» режимін таңда.'), go('Картаға қайту', quit)); set(w); } });
    }
    lobby();
  }

  // ---------- Садақ: лақтырылған дене қозғалысы ----------
  const PLN = { earth: ['Жер', 9.8], mars: ['Марс', 3.7], moon: ['Ай', 1.6] };
  function tir(j, i, cfg) {
    scene('tir', true); chip.textContent = 'Садақ'; const NT = cfg.nt, total = NT * cfg.rounds, score = Array(NT).fill(0), hits = Array(NT).fill(0); let n = -1, K = null, A = { a: 30, v: 25 }, tries = 0, fly = null, trails = [], stuck = null, over = false, slow = false, vec = true, raf = 0, shake = 0, shots = 0, hitN = 0, stopT = false;
    const w = el('div', 'sp-tir'), cv = document.createElement('canvas'), g = cv.getContext('2d'), hud = el('div', 'sp-paper sp-hud'), bt = new Image(), sb2 = el('div', 'sp-sb'); bt.src = 'sapar/butt.webp'; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Садақ алаңы'); w.append(cv, sb2, hud); let W, Hh, dpr;
    const fit = () => { const r = w.getBoundingClientRect(); W = Math.max(320, r.width); Hh = Math.max(280, r.height); dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = Hh * dpr; }, stop = () => { stopT = true; cancelAnimationFrame(raf); removeEventListener('resize', fit); };
    onClose = async () => { if (!over && shots && !(await ask(stopQ(j)))) return; stop(); map(j); };
    const team = () => n % NT, range = (v, a, q) => v * v * Math.sin(2 * a * Math.PI / 180) / q;
    function task() { // шешімі бар есеп: L алдымен бүтін бұрыш пен жылдамдықтан құрылады
      n++; if (n >= total) return end(); const rd = Math.floor(n / NT), kind = cfg.kind === 'mix' ? rd % 2 ? 'vel' : 'ang' : cfg.kind, p = rd < 2 ? 'earth' : rd % 2 ? 'moon' : 'mars', q = PLN[p][1], a = kind === 'vel' ? [20, 30, 40, 45, 50, 60][Math.floor(R() * 6)] : 18 + Math.floor(R() * 40), v = 18 + Math.floor(R() * 15), L = Math.round(range(v, a, q)); K = { kind, p, q, a, v, L, r: L * .045 }; A = kind === 'ang' ? { a: 45, v } : { a, v: 25 }; tries = 0; trails = []; stuck = null; fly = null; draw1();
    }
    const sols = () => { if (K.kind === 'vel') return 'v = ' + NF(Math.sqrt(K.L * K.q / Math.sin(2 * K.a * Math.PI / 180))) + ' м/с'; const x = Math.asin(Math.min(1, K.L * K.q / (K.v * K.v))) * 90 / Math.PI; return 'α = ' + NF(x) + '°' + (90 - 2 * x > 1 ? ' немесе ' + NF(90 - x) + '°' : ''); };
    function board() { sb2.replaceChildren(); score.forEach((s, t) => { const b = el('span', t === team() && !over ? 'on' : ''); b.style.setProperty('--c', QCOL[t]); b.append(el('i'), (NT > 1 ? TNAME[t] : 'Сынып') + ' ', el('b', '', String(s))); sb2.appendChild(b); }); cnt.textContent = Math.min(n + 1, total) + ' / ' + total + ' кезек'; }
    let sl, nm; function draw1(msg) {
      board(); hud.replaceChildren(); const ang = K.kind === 'ang', l = el('div', 'sp-tk'), ttl = el('b', '', (NT > 1 ? TNAME[team()] + ' команда: ' : '') + (ang ? 'қандай бұрышпен ату керек?' : 'жебе қандай жылдамдықпен ұшуы керек?')); l.append(ttl, el('span', 'sp-giv', 'L = ' + K.L + ' м   ' + (ang ? 'v = ' + K.v + ' м/с' : 'α = ' + K.a + '°') + '   g = ' + NF(K.q) + ' м/с² (' + PLN[K.p][0] + ')')); if (msg) l.appendChild(el('span', 'sp-msg', msg)); hud.appendChild(l);
      const c = el('div', 'sp-aim'); if (stuck !== 'done') {
        sl = document.createElement('input'); sl.type = 'range'; sl.min = ang ? 5 : 5; sl.max = ang ? 80 : 45; sl.step = .5; nm = document.createElement('input'); nm.inputMode = 'decimal'; nm.className = 'sp-in'; const k = ang ? 'a' : 'v', put = (v, s) => { if (!Number.isFinite(v)) return; A[k] = clamp(v, +sl.min, +sl.max); if (s !== 's') sl.value = A[k]; if (s !== 'n') nm.value = fmtNum(A[k]); }; sl.setAttribute('aria-label', ang ? 'Бұрыш' : 'Жылдамдық'); nm.setAttribute('aria-label', ang ? 'Бұрыш, градус' : 'Жылдамдық, м/с'); sl.oninput = () => put(+sl.value, 's'); nm.oninput = () => put(parseNum(nm.value), 'n'); nm.onkeydown = e => { if (e.key === 'Enter') prim.click(); }; put(A[k]); cv.aim = v => put(v);
        const go1 = go('Ату', shoot); c.append(sl, nm, el('span', '', ang ? '°' : 'м/с'), go1); } else { cv.aim = null; c.append(go(n + 1 >= total ? 'Қорытынды' : 'Келесі кезек', task)); }
      const f = el('div', 'sp-tl'), fb = btn('qh-btn2', 'Формула', () => { fx1.hidden = !fx1.hidden; }), fx1 = el('span', 'sp-fx', 'L = v² · sin 2α / g'); fx1.hidden = true; const sw = btn('qh-btn2' + (slow ? ' on' : ''), 'Баяу', () => { slow = !slow; sw.classList.toggle('on', slow); }), vb = btn('qh-btn2' + (vec ? ' on' : ''), 'Векторлар', () => { vec = !vec; vb.classList.toggle('on', vec); }); f.append(fb, sw, vb, fx1); hud.append(c, f);
    }
    function shoot() { if (fly || stuck === 'done') return; tries++; shots++; const a = A.a * Math.PI / 180, T = 2 * A.v * Math.sin(a) / K.q; fly = { t: 0, a, v: A.v, k: Math.max(1, T / 2.6), T, p: [] }; prim.disabled = true; snd.bow(); shake = 1; }
    function land(y) { // y: нысана ортасынан ауытқу (м), null болса жерге түсті
      const f = fly; fly = null; trails.push(f.p); const hit = y !== null && Math.abs(y) <= K.r, z = hit ? [10, 8, 6, 4, 2][Math.min(4, Math.floor(Math.abs(y) / K.r * 5))] : 0, rg = range(f.v, f.a * 180 / Math.PI, K.q), info = 't = ' + NF(f.T) + ' с, ең биік нүкте ' + NF((f.v * Math.sin(f.a)) ** 2 / 2 / K.q) + ' м, ұшу қашықтығы ' + NF(rg) + ' м. ';
      if (hit) { snd.hit(); hitN++; const p = Math.max(1, tries === 1 ? z : z / 2); score[team()] += p; hits[team()]++; stuck = 'done'; const k = f.p[f.p.length - 1]; f.stick = k; setTimeout(() => snd.ok(), 260); draw1(info + 'Тиді: +' + p + ' ұпай.'); } else { snd.ground(); if (tries >= 2) { stuck = 'done'; draw1(info + 'Дұрыс жауап: ' + sols()); } else draw1(info + (rg > K.L ? 'Асып кетті.' : 'Жетпей қалды.') + ' Тағы бір жебе бар.'); } board();
    }
    // сызу
    const wood = (x0, y0, x1, y1) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, '#3a1d0c'); q.addColorStop(.5, '#8a5227'); q.addColorStop(1, '#3a1d0c'); return q; };
    function arrow(x, y, a, s) { g.save(); g.translate(x, y); g.rotate(-a); g.strokeStyle = '#5b3a1c'; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(-62 * s, 0); g.lineTo(0, 0); g.stroke(); g.strokeStyle = 'rgba(255,235,200,.5)'; g.lineWidth = s; g.beginPath(); g.moveTo(-60 * s, -1 * s); g.lineTo(-2 * s, -1 * s); g.stroke(); g.fillStyle = '#c9ccd0'; g.beginPath(); g.moveTo(9 * s, 0); g.lineTo(-3 * s, -4.2 * s); g.lineTo(-1 * s, 0); g.lineTo(-3 * s, 4.2 * s); g.fill(); g.fillStyle = '#a8332b'; g.beginPath(); g.moveTo(-46 * s, 0); g.lineTo(-53 * s, -6 * s); g.lineTo(-66 * s, -6 * s); g.lineTo(-61 * s, 0); g.lineTo(-66 * s, 6 * s); g.lineTo(-53 * s, 6 * s); g.fill(); g.restore(); }
    function vect(x, y, dx, dy, c, t, oy = 0) { const L = Math.hypot(dx, dy); if (L < 6) return; const a = Math.atan2(dy, dx); g.strokeStyle = g.fillStyle = c; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + dx, y + dy); g.stroke(); g.beginPath(); g.moveTo(x + dx + 5 * Math.cos(a), y + dy + 5 * Math.sin(a)); g.lineTo(x + dx - 9 * Math.cos(a - .5), y + dy - 9 * Math.sin(a - .5)); g.lineTo(x + dx - 9 * Math.cos(a + .5), y + dy - 9 * Math.sin(a + .5)); g.fill(); lab(t, x + dx + 16 * Math.cos(a), y + dy + 16 * Math.sin(a) + 5 + oy, c); }
    function lab(t, x, y, c, al) { g.font = '700 ' + Math.max(12, W * .0105) + 'px system-ui,sans-serif'; g.textAlign = al || 'center'; g.lineWidth = 4; g.strokeStyle = 'rgba(20,24,24,.62)'; g.lineJoin = 'round'; g.strokeText(t, x, y); g.fillStyle = c; g.fillText(t, x, y); }
    let lt = performance.now(); function frame(t) {
      if (stopT || !cv.isConnected) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (t - lt) / 1000); lt = t; if (document.hidden || !K) return; if (Math.abs(w.clientWidth - W) > 1 || Math.abs(w.clientHeight - Hh) > 1) fit();
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, Hh); const s = W * .78 / K.L, x0 = W * .11, gy = Hh - Math.max(hud.offsetHeight + 34, Hh * .24), hc = K.r * s * 1.42, y0 = gy - hc, X = m => x0 + m * s, Y = m => y0 - m * s, U = clamp(W / 1400, .5, 1.25);
      // сызғыш
      g.strokeStyle = 'rgba(255,250,235,.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, gy + 15); g.lineTo(X(K.L), gy + 15); const st = [1, 2, 5, 10, 20, 50, 100, 200].find(v => K.L / v <= 8) || 200; for (let m = 0; m <= K.L; m += st) { g.moveTo(X(m), gy + 10); g.lineTo(X(m), gy + 20); } g.stroke(); for (let m = 0; m < K.L - st * .6; m += st) lab(String(m), X(m), gy + 34, '#FFF8EC'); lab(K.L + ' м', X(K.L), gy + 34, '#FFE2A0');
      // нысана
      if (bt.complete && bt.naturalWidth) { const F = BUTT, h = 2 * K.r * s / F.r, ww = h * bt.naturalWidth / bt.naturalHeight; g.fillStyle = 'rgba(20,22,10,.35)'; g.beginPath(); g.ellipse(X(K.L) + ww * .12, gy + 3, ww * .52, 7 * U, 0, 0, 6.3); g.fill(); g.drawImage(bt, X(K.L) - ww * F.x, y0 - h * F.y, ww, h); }
      // іздер
      trails.forEach((p, k) => { g.setLineDash([3, 8]); g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = k === trails.length - 1 ? 'rgba(255,238,200,.95)' : 'rgba(255,255,255,.5)'; g.beginPath(); p.forEach((q, z) => z ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))); g.stroke(); g.setLineDash([]); const e = p[p.length - 1]; if (e) arrow(X(e[0]) + 7, Y(e[1]), e[2], U); });
      // садақ
      const a = fly ? fly.a : A.a * Math.PI / 180, B2 = 78 * U, pull = fly ? 0 : 26 * U + (K.kind === 'vel' ? (A.v - 5) * .55 * U : 10 * U), vib = shake > .02 ? Math.sin(t / 9) * 5 * shake : 0; shake *= .93; g.fillStyle = wood(x0 - 5, 0, x0 + 5, 0); g.fillRect(x0 - 5 * U, y0, 10 * U, hc + 2); g.save(); g.translate(x0, y0); g.rotate(-a); g.lineCap = 'round';
      const tipX = -16 * U - pull * .16; for (const sg of [-1, 1]) { g.strokeStyle = wood(0, 0, 0, sg * B2); g.lineWidth = 8 * U; g.beginPath(); g.moveTo(6 * U, 0); g.bezierCurveTo(12 * U, sg * B2 * .42, -14 * U, sg * B2 * .62, tipX, sg * B2 * .90); g.stroke(); g.lineWidth = 5 * U; g.strokeStyle = '#c99648'; g.beginPath(); g.moveTo(tipX, sg * B2 * .90); g.quadraticCurveTo(tipX - 3 * U, sg * B2 * .99, tipX + 7 * U, sg * B2 * 1.03); g.stroke(); } g.fillStyle = '#7a2a20'; g.fillRect(1 * U, -13 * U, 10 * U, 26 * U); g.strokeStyle = 'rgba(245,235,215,.95)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(tipX, -B2 * .9); g.lineTo(tipX - pull + vib, 0); g.lineTo(tipX, B2 * .9); g.stroke(); g.restore();
      if (!fly && stuck !== 'done') { const q = 72 * U + tipX - pull; arrow(x0 + Math.cos(a) * Math.max(16 * U, q + 4 * U), y0 - Math.sin(a) * Math.max(16 * U, q + 4 * U), a, U); g.strokeStyle = '#FFE2A0'; g.lineWidth = 2; g.setLineDash([5, 5]); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + 120 * U, y0); g.stroke(); g.setLineDash([]); g.beginPath(); g.arc(x0, y0, 92 * U, -a, 0); g.stroke(); lab(NF(A.a) + '°', x0 + 124 * U * Math.cos(a / 2), y0 - 124 * U * Math.sin(a / 2) + 5, '#FFE2A0'); }
      if (fly) {
        const f = fly, sub = 8, h = dt * f.k * (slow ? .35 : 1) / sub; for (let q = 0; q < sub; q++) { const px = f.v * Math.cos(f.a) * f.t; f.t += h; const x = f.v * Math.cos(f.a) * f.t, y = f.v * Math.sin(f.a) * f.t - K.q * f.t * f.t / 2, an = Math.atan2(f.v * Math.sin(f.a) - K.q * f.t, f.v * Math.cos(f.a)); if (px < K.L && x >= K.L) { const tm = K.L / (f.v * Math.cos(f.a)), yy = f.v * Math.sin(f.a) * tm - K.q * tm * tm / 2; if (Math.abs(yy) <= K.r) { f.p.push([K.L, yy, an]); land(yy); return; } } if (y <= -hc / s) { f.p.push([x, -hc / s, an]); land(null); return; } if (q === sub - 1) f.p.push([x, y, an]); }
        const e = f.p[f.p.length - 1], x = X(e[0]), y = Y(e[1]); g.setLineDash([3, 8]); g.lineWidth = 3; g.strokeStyle = 'rgba(255,238,200,.95)'; g.beginPath(); f.p.forEach((q, z) => z ? g.lineTo(X(q[0]), Y(q[1])) : g.moveTo(X(q[0]), Y(q[1]))); g.stroke(); g.setLineDash([]); g.fillStyle = 'rgba(20,22,10,.3)'; g.beginPath(); g.ellipse(x - 20 * U, gy + 2, 24 * U, 4 * U, 0, 0, 6.3); g.fill(); arrow(x, y, e[2], U);
        if (vec) { const q = 70 * U / f.v, vx = f.v * Math.cos(f.a), vy = f.v * Math.sin(f.a) - K.q * f.t; vect(x, y, vx * q, 0, '#8FD0FF', 'vₓ', 14); vect(x, y, 0, -vy * q, '#FFB08A', 'vᵧ'); vect(x, y, vx * q, -vy * q, '#FFF3C4', 'v', -14); }
      }
    }
    cv.onpointerdown = e => { if (fly || !cv.aim || K.kind !== 'ang') return; cv.setPointerCapture(e.pointerId); mv(e); cv.onpointermove = mv; }; cv.onpointerup = cv.onpointercancel = () => { cv.onpointermove = null; };
    const mv = e => { const r = cv.getBoundingClientRect(), gy = Hh - Math.max(hud.offsetHeight + 34, Hh * .24), y0 = gy - K.r * W * .78 / K.L * 1.42; const a = Math.atan2(y0 - (e.clientY - r.top), Math.max(1, e.clientX - r.left - W * .11)) * 180 / Math.PI; cv.aim && cv.aim(Math.round(clamp(a, 5, 80) * 2) / 2); };
    function end() {
      over = true; stop(); cnt.textContent = ''; const o = score.map((_, t) => t).sort((a, b) => score[b] - score[a]), acc = shots ? Math.round(100 * hitN / total) : 0, p = el('div', 'sp-paper sp-mid'); p.append(img('tale/cup.webp', 'sp-cup'), el('small', 'sp-kick', 'Садақ · ' + j.stops[i].t), el('h2', 'qh-h', NT === 1 ? score[0] + ' ұпай жиналды' : score[o[0]] === score[o[1]] ? 'Тең нәтиже' : TNAME[o[0]] + ' команда жеңді')); o.forEach(t => { const r = el('div', 'sp-tr'), c = el('i', 'sp-tc'); c.style.background = QCOL[t]; r.append(c, el('span', 'n', NT > 1 ? TNAME[t] + ' команда' : 'Сынып'), el('span', 'qh-s', hits[t] + ' / ' + cfg.rounds + ' тиді'), el('b', '', String(score[t]))); p.appendChild(r); });
      const d = el('div', 'sp-dock'); d.append(btn('qh-btn2', 'Қайта ойнау', () => tir(j, i, cfg)), btn('qh-btn2', leave(j), () => map(j)), el('span', 'sp-dt', ''), go(done1(j, i), () => complete(j, i, acc, 'tir'))); set(p, d); snd.open(); try { sb.from('quiz_runs').insert({ quiz_id: null, title: (j.stops[i].t + ' (Садақ)').slice(0, 120), players: NT, results: o.map(t => ({ n: NT > 1 ? TNAME[t] + ' команда' : 'Сынып', s: score[t], ok: hits[t] })) }).then(() => { }, () => { }); } catch { }
    }
    set(w); addEventListener('resize', fit); task(); fit(); raf = requestAnimationFrame(frame);
  }
  // нысана суретіндегі беттің ортасы (x, y) мен диаметрінің биіктікке қатынасы
  const BUTT = { x: .4, y: .404, r: .505 };

  // ---------- Ойын-сауық бетіндегі карточка ----------
  function banner() { const b = $('plSapar'); if (!b) return; const s = b.querySelector('.sp-bs'); const j = loc.get()[0]; if (s) s.textContent = j && j.stops ? j.title + ': ' + j.stops.filter(x => x.done).length + ' / ' + j.stops.length + ' бекет' : 'Сабақты карта бойымен жүргіз'; }
  let busy = false;
  // қысқа бөлік: сапарсыз, сабақтың кез келген жерінде
  window.saparQuick = async o => { if (busy || !$('qzHost').hidden) return; busy = true; try { SFX.unlock(); mount(); scene('valley'); onClose = exit; set(el('p', 'qh-s sp-load', 'Жүктелуде…')); await load(); if (!root.hidden) quick(o || {}, true); } finally { busy = false; } };
  window.saparOpen = async () => { if (busy || !$('qzHost').hidden) return; busy = true; try { SFX.unlock(); mount(); scene('valley'); chip.textContent = 'Сапар'; onClose = exit; set(el('p', 'qh-s sp-load', 'Жүктелуде…')); await load(); if (root.hidden) return; const j = J.length === 1 ? J[0] : null; j ? map(j) : home(); } finally { busy = false; } };
  banner();
})();
