/*
  ҰБТ физика: карта, аялдама (тәжірибе, ереже, есеп), қорытынды тест, қате дәптері.
  Мазмұн kinematika.js-те, тәжірибелер labs.js-те, карта суреті map.js-те.
  Прогресс Groowin SDK арқылы аккаунтта сақталады (кілт app:ubt:progress).
*/
(function () {
  const { stations, Stage, map, fmt } = window.UBT;
  const app = document.getElementById('app'), $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ALL = stations.flatMap((s) => s.tasks.map((t) => ({ s, t }))), byId = Object.fromEntries(ALL.map((x) => [x.t.id, x]));

  /* ---------- Формула: $…$ ішіндегі қысқа жазу → HTML ---------- */
  function tex(s) {
    let i = 0;
    const group = (o, c) => { let d = 0; const a = i; for (; i < s.length; i++) { if (s[i] === o) d++; if (s[i] === c && !--d) break; } const r = s.slice(a + 1, i); i++; return r; };
    const arg = () => (s[i] === '(' ? tex(group('(', ')')) : tex(s[i++]));
    let h = '';
    while (i < s.length) {
      const c = s[i];
      if (c === '{') { const g = group('{', '}'); let d = 0, k = 0; for (; k < g.length; k++) { if (g[k] === '{') d++; if (g[k] === '}') d--; if (!d && g[k] === '/' && g[k + 1] === '/') break; } h += `<span class="fr"><span>${tex(g.slice(0, k))}</span><span class="sr">/</span><span>${tex(g.slice(k + 2))}</span></span>`; }
      else if (c === '√') { i++; h += `<span class="rt">√<span>${arg()}</span></span>`; }
      else if (c === '_') { i++; h += `<sub>${arg()}</sub>`; }
      else if (c === '^') { i++; h += `<sup>${arg()}</sup>`; }
      else if (c === '~') { i++; h += `<span class="vec">${tex(s[i++])}</span>`; }
      else if (/^(sin|cos)/.test(s.slice(i, i + 3))) { h += `<span class="fn">${s.slice(i, i + 3)}</span>`; i += 3; }
      else if (c === 'ν') { h += '<i class="nu">ν</i>'; i++; } // бұл қаріпте ν мен v бірдей көрінеді
      else if (/[a-zA-Zα-ωΔ]/.test(c)) { h += `<i>${c}</i>`; i++; }
      else if ('=+−≠'.includes(c)) { h += `<span class="op">${c}</span>`; i++; }
      else { h += esc(c); i++; }
    }
    return h;
  }
  const T = (s) => String(s).split('$').map((x, i) => (i % 2 ? `<span class="m">${tex(x)}</span>` : esc(x))).join('');

  /* ---------- Прогресс ---------- */
  let P = { q: {}, log: {}, seen: {}, test: null };
  let store = { get() { try { return JSON.parse(localStorage.getItem('ubt-progress')); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('ubt-progress', JSON.stringify(v)); } catch (e) { /* жеке режим */ } } };
  const load = () => { const v = store.get('progress', null); if (v && v.q) P = { log: {}, seen: {}, test: null, ...v }; };
  const save = () => store.set('progress', P);
  const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const plus = (k) => { const d = new Date(); d.setDate(d.getDate() + k); return day(d); };
  const mastered = (l = ALL.map((x) => x.t)) => l.filter((t) => P.q[t.id] && P.q[t.id].ok).length;
  // Қате есеп ертең, сосын 3 және 7 күннен кейін қайта келеді; үш рет дұрыс шықса, дәптерден кетеді
  function record(id, ok) {
    const q = P.q[id] || {}; q.n = (q.n || 0) + 1; q.ok = ok ? 1 : 0;
    if (!ok) { q.box = 0; q.due = plus(1); } else if (q.box != null) { q.box++; if (q.box > 2) { delete q.box; delete q.due; } else q.due = plus([1, 3, 7][q.box]); }
    P.q[id] = q; const l = P.log[day()] || { n: 0, ok: 0 }; l.n++; l.ok += ok ? 1 : 0; l.m = mastered(); P.log[day()] = l; save();
  }
  const book = () => Object.entries(P.q).filter(([id, q]) => q.box != null && byId[id]).map(([id, q]) => ({ id, ...q }));
  const due = () => book().filter((q) => q.due <= day());
  const ratio = (s) => mastered(s.tasks) / s.tasks.length;
  const current = () => { const i = stations.findIndex((s) => ratio(s) < .6); return i < 0 ? stations.length : i; };

  /* ---------- Есепті құру ---------- */
  function rng(seed) {
    let x = (seed * 2654435761) >>> 0 || 1;
    const f = () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
    for (let i = 0; i < 5; i++) f();
    const r = { f, int: (a, b, s = 1) => a + s * Math.floor(f() * (Math.floor((b - a) / s) + 1)), pick: (l) => l[Math.floor(f() * l.length)], not: (v, g) => { let y; do y = g(); while (y === v); return y; }, shuffle: (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; } };
    return r;
  }
  const show = (v, unit) => (typeof v === 'number' ? fmt(v) : v) + (unit ? '\u00a0' + unit : '');
  function build(task, seed) {
    for (let k = 0; k < 200; k++) {
      const r = rng(seed + k * 7919), o = task.make(r), type = o.type || 'one';
      if (type === 'many') return { ...o, type, id: task.id, lvl: task.lvl, opts: r.shuffle(o.opts).map(([s, ok, why]) => ({ s, ok, why })) };
      if (type === 'match') { const ord = r.shuffle(o.right.map((_, i) => i)); return { ...o, type, id: task.id, lvl: task.lvl, right: ord.map((i) => o.right[i]), key: o.key.map((i) => ord.indexOf(i)) }; }
      const R = show(o.right, o.unit), used = new Set([R]), wrong = [];
      for (const [x, why] of o.wrong) { const s = show(x, o.unit); if (used.has(s) || (typeof x === 'number' && !isFinite(x))) continue; used.add(s); wrong.push({ s, why, x, ok: false }); if (wrong.length === 3) break; }
      if (wrong.length < 3) continue;
      return { ...o, type, id: task.id, lvl: task.lvl, opts: r.shuffle([{ s: R, ok: true, x: o.right }, ...wrong]) };
    }
    throw new Error('Есеп құрылмады: ' + task.id);
  }
  window.UBT.build = build; window.UBT.all = ALL;

  /* ---------- Ұсақ бөлшектер ---------- */
  const I = {
    back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', me: '<path d="M4 5v15h16"/><path d="M7 16c4 0 6-8 12-9"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', no: '<path d="M7 7l10 10M17 7L7 17"/>',
    rel: '<path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5"/>', speed: '<path d="M4 4v16h16M7 16L18 7"/>', acc: '<path d="M4 4v16h16M7 17c6 0 9-4 10-11"/>', fall: '<path d="M12 4v15M6 13l6 6 6-6"/>', thr: '<path d="M3 18C6 5 17 5 20 17M16 14.5l4 3 2-4.5"/>', circ: '<path d="M19 9a8 8 0 1 0 1 5M20 4v5h-5"/>', test: '<path d="M5 13l4.5 4.5L19 7"/>',
  };
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="ic">${I[k]}</svg>`;
  const bar = (title, right = '', back = '#/') => `<header class="bar"><a class="round" href="${back}" aria-label="Артқа">${svg('back')}</a><h1>${esc(title)}</h1><div class="bar-r">${right}</div></header>`;
  const lvl = (n) => `<span class="lvl" aria-label="Күрделілігі ${n}, ең жоғарысы 3">${[1, 2, 3].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  function graph(g) {
    const W = 320, H = 200, x0 = 40, y0 = 164, w = 250, h = 136, X = Math.max(...g.lines.flat().map((p) => p[0])), Y = Math.max(...g.lines.flat().map((p) => p[1])) * 1.1;
    const px = (v) => x0 + v / X * w, py = (v) => y0 - v / Y * h, xs = [...new Set(g.lines.flat().map((p) => p[0]))], ys = g.names ? [] : [...new Set(g.lines.flat().map((p) => p[1]))];
    return `<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="График: ${g.lines.map((l, i) => (g.names ? g.names[i] + '-сызық ' : '') + l.map((p) => p.map(fmt).join('; ')).join(', ')).join('. ')}">
      ${g.area ? `<path d="M${px(g.lines[0][0][0])} ${y0}${g.lines[0].map((p) => `L${px(p[0])} ${py(p[1])}`).join('')}L${px(g.lines[0].at(-1)[0])} ${y0}z" fill="#fff" opacity=".5"/>` : ''}
      ${xs.map((v) => `<path d="M${px(v)} ${y0}V${py(Y)}" class="gl"/><text x="${px(v)}" y="${y0 + 20}" text-anchor="middle">${fmt(v)}</text>`).join('')}${ys.map((v) => `<path d="M${x0} ${py(v)}H${x0 + w}" class="gl"/><text x="${x0 - 8}" y="${py(v) + 5}" text-anchor="end">${fmt(v)}</text>`).join('')}
      <path d="M${x0} 14V${y0}H${x0 + w + 16}" class="ax"/><text x="${x0 + 8}" y="20">${g.y}</text><text x="${W}" y="${y0 - 8}" text-anchor="end">${g.x}</text>
      ${g.lines.map((l, i) => `<path d="${l.map((p, j) => `${j ? 'L' : 'M'}${px(p[0])} ${py(p[1])}`).join('')}" class="ln"/>${g.names ? `<text class="nm" x="${px(l[1][0]) + 8}" y="${py(l[1][1]) + 5}">${g.names[i]}</text>` : ''}`).join('')}</svg>`;
  }
  let stage = null, leave = null;
  const lab = (el, o) => { if (stage) stage.stop(); stage = el ? Stage(el, o) : null; return stage; };

  /* ---------- Карта ---------- */
  let ballAt = null, homeY = 0;
  function home() {
    const cur = current(), names = [...stations.map((s) => s.name), 'Кинематика тесті'], d = due().length, started = Object.keys(P.q).length > 0;
    const go = cur < stations.length ? { h: '#/t/' + stations[cur].id, n: stations[cur].name } : { h: '#/test', n: 'Кинематика тесті' };
    document.title = 'ҰБТ физика';
    app.className = 'home';
    app.innerHTML = `<section class="hero"><div class="in"><header class="top">${fromHub ? '<a class="round" href="/Groowin-hub/" aria-label="Хабқа қайту">' + svg('back') + '</a>' : ''}<b>ҰБТ физика</b><a class="round" href="#/me" aria-label="Менің жолым${d ? ', қайталайтын есеп: ' + d : ''}">${svg('me')}${d ? `<em>${d}</em>` : ''}</a></header>
      <h1>Физика жолы</h1><p>Кинематикадан ғарышқа дейін. Қазір бірінші бөлім ашық.</p>
      <a class="btn" href="${go.h}">${started ? 'Жалғастыру' : 'Бастау'}<span>${esc(go.n)}</span></a>${d ? `<a class="lnk" href="#/due">Қайталайтын есеп: ${d}</a>` : ''}</div></section>
      <section class="band kin" style="--c:#5CC9F5" aria-label="Кинематика"><div class="in"><h2>Кинематика</h2><div class="route"></div></div></section>
      ${map.SECTIONS.map((s, i) => `<section class="band${s.dark ? ' dark' : ''}${s.last ? ' last' : ''}" style="--c:${s.c}" data-b="${i}"><div class="in"><h2>${s.name}</h2>${i ? '' : '<p>Келесі ашылатын бөлім</p>'}</div></section>`).join('')}`;
    const draw = (move) => {
      const box = $('.route'); if (!box) return;
      const W = box.clientWidth, K = map.kin(W), Kd = map.D(K.pts), done = map.D(K.pts.slice(0, K.stops[cur] + 1));
      box.style.height = K.h + 'px';
      box.innerHTML = `<svg width="${W}" height="${K.h}" aria-hidden="true"><path d="${Kd}" class="way"/><path d="${done}" class="way done"/>${K.dots.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="tick"/>`).join('')}</svg>
        ${K.nodes.map((p, i) => { const s = stations[i], k = s ? ratio(s) : P.test ? P.test.ok / P.test.n : 0, side = i === 6 ? 'l' : p[0] < W / 2 ? 'r' : 'l';
          return `<a class="node ${side}${i === cur ? ' cur' : ''}" href="${s ? '#/t/' + s.id : '#/test'}" style="left:${p[0]}px;top:${p[1]}px;--n:${s ? s.color : '#fff'};--k:${k * 360}deg"><span class="ring"><span>${svg(s ? s.icon : 'test')}</span></span><b>${esc(names[i])}</b><small>${s ? `${mastered(s.tasks)} / ${s.tasks.length} есеп` : P.test ? `${P.test.ok} / ${P.test.n}` : '15 есеп'}</small></a>`; }).join('')}
        <span class="ball" aria-hidden="true"></span>`;
      const ball = $('.ball', box), end = K.stops[cur], from = move && !calm ? (ballAt == null ? 0 : K.stops[ballAt]) : end;
      const put = (i) => { const p = K.pts[Math.round(i)]; ball.style.transform = `translate(${p[0]}px, ${p[1] - 44}px)`; };
      ballAt = cur; put(from);
      if (from !== end) { const t0 = performance.now(), T1 = Math.min(2600, 500 + Math.abs(end - from) * 9); (function tick(now) { if (!ball.isConnected) return; const q = Math.min(1, Math.max(0, now - t0) / T1), e = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2; put(from + (end - from) * e); if (q < 1) requestAnimationFrame(tick); else ball.classList.add('rest'); })(t0); } else ball.classList.add('rest');
      map.SECTIONS.forEach((s, i) => {
        const b = $(`[data-b="${i}"] .in`), w = b.clientWidth, h = b.clientHeight, o = s.f(w, h), old = $('svg', b); if (old) old.remove();
        b.insertAdjacentHTML('afterbegin', `<svg width="${w}" height="${h}" aria-hidden="true">${s.dark ? o.x : ''}<path d="${o.d}" class="way"/>${s.dark ? '' : o.x}${o.end ? `<circle cx="${o.end[0]}" cy="${o.end[1]}" r="34" fill="#FFE05C"/><text x="${o.end[0]}" y="${o.end[1] + 7}" class="fin">ҰБТ</text>` : ''}</svg>`);
      });
    };
    draw(true);
    let w0 = innerWidth; const rs = () => { if (innerWidth !== w0) { w0 = innerWidth; draw(); } };
    addEventListener('resize', rs);
    scrollTo(0, homeY);
    leave = () => { homeY = scrollY; removeEventListener('resize', rs); };
  }

  /* ---------- Аялдама ---------- */
  const TABS = ['Тәжірибе', 'Ереже', 'Есептер'];
  function station(s, tab) {
    document.title = s.name + ' | ҰБТ физика';
    const tabs = `<nav class="tabs" aria-label="Аялдама бөлімдері">${TABS.map((t, i) => `<a href="#/t/${s.id}/${i}"${i === tab ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>`;
    app.className = 'st'; app.style.setProperty('--c', s.color);
    if (tab === 2) { quiz({ title: s.name, tabs, items: [...s.tasks].sort((a, b) => a.lvl - b.lvl).map((t) => ({ t, s })), next: stations[stations.indexOf(s) + 1] }); return; }
    app.innerHTML = bar(s.name) + `<div class="split"><section class="stage"></section><section class="sheet">${tabs}<div class="body"></div></section></div>`;
    const st = $('.stage'), body = $('.body');
    if (tab === 1) {
      const y = s.video && /(?:youtu\.be\/|v=|embed\/)([\w-]{11})/.exec(s.video);
      st.classList.add('formulas');
      st.innerHTML = `<ul>${s.rules.map(([f, t]) => `<li><div>${T(f)}</div><p>${T(t)}</p></li>`).join('')}</ul>`;
      body.innerHTML = `${s.video ? `<div class="video">${y ? `<iframe src="https://www.youtube-nocookie.com/embed/${y[1]}" title="${esc(s.name)}" allowfullscreen loading="lazy"></iframe>` : `<video src="${esc(s.video)}" controls playsinline preload="metadata"></video>`}</div>` : ''}
        <h2>Осы жерде жиі қателеседі</h2><ol class="traps">${s.traps.map((t) => `<li>${T(t)}</li>`).join('')}</ol><a class="btn" href="#/t/${s.id}/2">Есептерге өту</a>`;
      return;
    }
    const p = s.predict, both = { lab: s.lab, p: p.a, ghost: p.b, la: p.la, lb: p.lb, alt: p.q };
    const more = `<a class="lnk" href="/groowin-site/Physics-virtual/PhysicsLab.html#${s.more}">3D тәжірибе (PhysicsLab)</a>`;
    const free = () => {
      lab(st, { lab: s.lab, p: { ...p.a }, free: true, alt: s.name });
      body.innerHTML = `<h2>Өзің өзгертіп көр</h2><div class="slot"></div><div class="row"><a class="btn" href="#/t/${s.id}/1">Ережеге өту</a>${more}</div><button type="button" class="lnk" data-again>Болжамға қайту</button>`;
      $('.slot').append($('.lab-p', st), $('.lab-read', st));
      $('[data-again]').onclick = ask;
    };
    const ask = () => {
      lab(st, { ...both, auto: false }); st.classList.add('wait');
      body.innerHTML = `<h2>Алдымен болжап көр</h2><p class="q">${T(p.q)}</p><div class="opts">${p.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}"><i></i><span>${T(o)}</span></button>`).join('')}</div>`;
      body.onclick = (e) => {
        const b = e.target.closest('.opt'); if (!b) return; body.onclick = null;
        const i = +b.dataset.i; st.classList.remove('wait');
        body.querySelectorAll('.opt').forEach((x) => { x.disabled = true; }); b.classList.add('sel');
        body.insertAdjacentHTML('beforeend', '<p class="hint">Тәжірибе жүріп жатыр…</p>');
        if (innerWidth < 900) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
        let once = false;
        lab(st, { ...both, done: () => {
          if (once || !body.isConnected) return; once = true;
          P.seen[s.id] = 1; save();
          body.querySelectorAll('.opt').forEach((x, j) => { if (j === p.right) x.classList.add('good'); else if (j === i) x.classList.add('bad'); });
          $('.hint', body).outerHTML = `<div class="fb ${i === p.right ? 'good' : 'bad'}" role="status"><b>${i === p.right ? 'Болжамың дұрыс' : 'Болжамың басқаша шықты'}</b><p>${T(p.say)}</p></div><div class="row"><button type="button" class="btn" data-free>Өзің өзгертіп көр</button><a class="lnk" href="#/t/${s.id}/1">Ережеге өту</a></div>`;
          $('[data-free]').onclick = free;
          $('.fb', body).scrollIntoView({ block: innerWidth < 900 ? 'center' : 'nearest', behavior: calm ? 'auto' : 'smooth' });
        } });
      };
    };
    if (P.seen[s.id]) free(); else ask();
  }

  /* ---------- Есептер ---------- */
  // o: { title, items, tabs, exam, next, back }
  function quiz(o) {
    const seed0 = Date.now() % 1e9, Q = o.items.map((x, i) => ({ ...x, q: build(x.t, seed0 + i * 101), sel: null, done: false, ok: false }));
    let at = 0, far = 0, review = false; const t0 = Date.now(); let clock = 0;
    app.className = 'st'; if (o.color) app.style.setProperty('--c', o.color);
    app.innerHTML = bar(o.title, o.exam ? '<output class="clock">0:00</output>' : '', o.back) + `<div class="split"><section class="stage ask"></section><section class="sheet">${o.tabs || ''}<div class="body"></div></section></div>`;
    const st = $('.stage'), body = $('.body');
    const mm = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    if (o.exam) { clock = setInterval(() => { const c = $('.clock'); if (c) c.textContent = mm(Date.now() - t0); }, 1000); leave = () => clearInterval(clock); }

    const judge = (z) => { const q = z.q; z.ok = q.type === 'one' ? z.sel != null && q.opts[z.sel].ok : q.type === 'many' ? q.opts.every((x, i) => x.ok === (z.sel || []).includes(i)) : q.key.every((k, i) => (z.sel || [])[i] === k); z.done = true; };
    const filled = (z) => (z.q.type === 'one' ? z.sel != null : z.q.type === 'many' ? (z.sel || []).length > 0 : (z.sel || []).filter((x) => x != null).length === z.q.left.length);

    function dots() {
      return `<nav class="dots" aria-label="Есептер">${Q.map((z, i) => { const known = z.done && (!o.exam || review); return `<button type="button" data-go="${i}" class="${known ? (z.ok ? 'ok' : 'no') : z.sel != null && o.exam ? 'has' : ''}${i === at ? ' at' : ''}" ${i > far && !review ? 'disabled' : ''} aria-label="${i + 1}-есеп${known ? (z.ok ? ', дұрыс' : ', қате') : ''}"${i === at ? ' aria-current="step"' : ''}></button>`; }).join('')}</nav>`;
    }
    function paint() {
      const z = Q[at], q = z.q, known = z.done && (!o.exam || review);
      if (stage) lab(null);
      app.style.setProperty('--c', o.color || z.s.color);
      st.innerHTML = `${dots()}<div class="qq">${o.exam || o.mix ? `<p class="from">${esc(z.s.name)}</p>` : ''}${lvl(q.lvl)}<p class="q">${T(q.q)}</p>${q.graph ? graph(q.graph) : ''}</div><div class="lab" hidden></div>`;
      let h = '';
      if (q.type === 'match') {
        h = q.left.map((l, i) => `<fieldset class="mt"><legend>${T(l)}</legend>${q.right.map((x, j) => { const on = (z.sel || [])[i] === j; return `<button type="button" class="opt sm${on ? ' sel' : ''}${known ? (q.key[i] === j ? ' good' : on ? ' bad' : '') : ''}" data-m="${i},${j}" aria-pressed="${on}" ${known ? 'disabled' : ''}><i></i><span>${T(x)}</span></button>`; }).join('')}</fieldset>`).join('');
      } else {
        h = `${q.type === 'many' ? '<p class="hint">Бірнеше жауап дұрыс</p>' : ''}<div class="opts${q.type === 'many' ? ' many' : ''}">${q.opts.map((x, i) => { const on = q.type === 'many' ? (z.sel || []).includes(i) : z.sel === i; return `<button type="button" class="opt${on ? ' sel' : ''}${known ? (x.ok ? ' good' : on ? ' bad' : '') : ''}" data-i="${i}" aria-pressed="${on}" ${known ? 'disabled' : ''}><i></i><span>${T(x.s)}${known && q.type === 'many' && on !== x.ok ? `<small>${T(x.why)}</small>` : ''}</span></button>`; }).join('')}</div>`;
      }
      if (known) {
        const w = q.type === 'one' && z.sel != null && !z.ok ? q.opts[z.sel] : null, see = q.see;
        h += `<div class="fb ${z.ok ? 'good' : 'bad'}" role="status"><b>${z.ok ? 'Дұрыс' : z.sel == null ? 'Жауап берілмеді' : 'Қате'}</b>${w ? `<p>${T(w.why)}</p>` : ''}${see ? `<button type="button" class="btn alt" data-see>${w ? 'Қатеңді көр' : 'Тәжірибеден көр'}</button>` : ''}</div>
          <details class="sol"${z.ok ? '' : ' open'}><summary>Шешуі</summary>${q.sol.map((x) => `<p>${T(x)}</p>`).join('')}</details>
          <button type="button" class="btn" data-next>${review ? (at < Q.length - 1 ? 'Келесі' : 'Қорытынды') : at < Q.length - 1 ? 'Келесі есеп' : 'Қорытынды'}</button>`;
      } else h += o.exam ? `<div class="row"><button type="button" class="btn" data-next>${at < Q.length - 1 ? 'Келесі' : 'Тестті аяқтау'}</button></div>` : `<button type="button" class="btn" data-check ${filled(z) ? '' : 'disabled'}>Тексеру</button>`;
      body.innerHTML = h;
      const d = $('.dots .at', st); if (d) d.parentNode.scrollLeft = d.offsetLeft - d.parentNode.clientWidth / 2;
    }
    function see(z) {
      const q = z.q, e = q.see, el = $('.lab', st), w = q.type === 'one' && z.sel != null && !z.ok ? q.opts[z.sel] : null, num = w && typeof w.x === 'number' && w.x > 0 ? w.x : null;
      const g = w && e.ghost ? (e.tag || num ? e.ghost(num) : null) : z.ok && e.tag ? e.ghost(null) : null, sp = num && e.stamp ? e.stamp(num) : null;
      el.hidden = false; st.classList.add('live');
      lab(el, { lab: e.lab, p: e.p, ghost: g, stamp: sp, la: w && !e.tag ? 'дұрысы' : 'есептегі дене', lb: e.tag || 'сенің жауабың', alt: q.q.replace(/\$/g, '') });
      el.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    }
    function go(i) { at = i; far = Math.max(far, i); st.classList.remove('live'); paint(); scrollTo(0, 0); }
    function finish() {
      clearInterval(clock); if (stage) lab(null);
      if (o.exam && !review) { Q.forEach((z) => { judge(z); record(z.t.id, z.ok); }); P.test = { ok: Q.filter((z) => z.ok).length, n: Q.length, at: day() }; save(); o.time = Date.now() - t0; review = true; far = Q.length - 1; }
      const bad = Q.filter((z) => !z.ok), good = Q.length - bad.length, c = $('.clock'); if (c) c.textContent = mm(o.time);
      app.style.setProperty('--c', o.color || Q[0].s.color);
      const rows = o.exam ? stations.map((s) => { const l = Q.filter((z) => z.s === s); return `<li><a href="#/t/${s.id}/1"><b>${esc(s.name)}</b><span>${l.map((z) => `<i class="${z.ok ? 'ok' : ''}"></i>`).join('')}<span class="sr">${l.filter((z) => z.ok).length} / ${l.length}</span></span></a></li>`; }).join('') : '';
      st.classList.remove('live');
      st.innerHTML = `${dots()}<div class="qq end"><p class="big">${good}<small>/ ${Q.length}</small></p><p class="q">${!bad.length ? 'Бәрі дұрыс.' : good >= Q.length * .6 ? 'Жақсы. Қате кеткендері дәптеріңде, ертең басқа сандармен қайта келеді.' : 'Ережені тағы бір қарап шық. Қате кеткендері ертең басқа сандармен қайта келеді.'}</p></div>`;
      st.querySelector('.at')?.classList.remove('at');
      body.innerHTML = `${rows ? `<h2>Тақырыптар бойынша</h2><ul class="by">${rows}</ul>` : ''}${bad.length ? `<h2>Қате кеткені</h2><ul class="miss">${bad.map((z) => `<li><button type="button" data-go="${Q.indexOf(z)}"><span>${T(z.q.q)}</span>${svg('next')}</button></li>`).join('')}</ul>` : ''}
        <div class="row">${bad.length ? '<button type="button" class="btn" data-redo>Қателерді қайта шығару</button>' : ''}${o.next ? `<a class="btn${bad.length ? ' alt' : ''}" href="#/t/${o.next.id}">Келесі: ${esc(o.next.name)}</a>` : ''}<a class="lnk" href="#/">Картаға</a></div>`;
      review = true; scrollTo(0, 0); app.focus({ preventScroll: true });
    }
    app.onclick = (e) => {
      const b = e.target.closest('button'); if (!b || !app.contains(b)) return; const z = Q[at], d = b.dataset;
      if (d.go != null) { go(+d.go); return; }
      if (d.redo != null) { const bad = Q.filter((x) => !x.ok).map((x) => ({ t: x.t, s: x.s })); quiz({ ...o, exam: false, mix: o.exam || o.mix, items: bad }); scrollTo(0, 0); return; }
      if (d.see != null) { see(z); return; }
      if (d.next != null) { if (at < Q.length - 1) go(at + 1); else finish(); return; }
      if (d.check != null) { judge(z); record(z.t.id, z.ok); paint(); const f = $('.fb', body); if (f) f.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); return; }
      if (d.i != null && b.classList.contains('opt')) { const i = +d.i; if (z.q.type === 'many') { const l = z.sel || []; z.sel = l.includes(i) ? l.filter((x) => x !== i) : [...l, i]; if (!z.sel.length) z.sel = null; } else z.sel = i; }
      else if (d.m) { const [i, j] = d.m.split(',').map(Number); z.sel = [...(z.sel || z.q.left.map(() => null))]; z.sel[i] = j; } else return;
      const key = d.i != null ? `[data-i="${d.i}"]` : `[data-m="${d.m}"]`; paint(); const f = $(key, body); if (f) f.focus({ preventScroll: true });
    };
    paint();
  }

  function test() {
    document.title = 'Кинематика тесті | ҰБТ физика';
    const r = rng(Date.now() % 1e9), n = [2, 3, 3, 3, 2, 2];
    const items = r.shuffle(stations.flatMap((s, i) => r.shuffle(s.tasks).slice(0, n[i]).map((t) => ({ t, s })))).sort((a, b) => a.t.lvl - b.t.lvl);
    quiz({ title: 'Кинематика тесті', exam: true, items, color: '#7FB2FF' });
  }
  function repeat() {
    const l = due().length ? due() : book();
    if (!l.length) { location.replace('#/me'); return; }
    document.title = 'Қате дәптері | ҰБТ физика';
    quiz({ title: 'Қате дәптері', mix: true, items: l.map((q) => byId[q.id]), back: '#/me' });
  }

  /* ---------- Менің жолым ---------- */
  function me() {
    document.title = 'Менің жолым | ҰБТ физика';
    const days = Object.keys(P.log).sort(), N = ALL.length, m = mastered(), b = book(), d = due();
    app.className = 'st'; app.style.setProperty('--c', '#7BD98A');
    const D0 = (x) => Math.round((Date.parse(x) - Date.parse(days[0])) / 864e5);
    let g = '', say = 'Алғашқы есебіңді шығар, нүктең сонда қозғала бастайды.';
    if (days.length) {
      const pts = [[0, 0], ...days.map((x) => [D0(x) + 1, P.log[x].m || 0])], last = pts.at(-1), wk = pts.filter((p) => p[0] >= last[0] - 7)[0], v = (last[1] - wk[1]) / Math.max(1, last[0] - wk[0]), left = v > 0 ? Math.ceil((N - last[1]) / v) : null;
      const X = Math.max(7, last[0] + Math.min(left ?? 3, 14)), W = 360, H = 250, px = (x) => 34 + x / X * (W - 50), py = (y) => H - 34 - y / N * (H - 60);
      const e = left != null ? [Math.min(X, last[0] + left), Math.min(N, last[1] + v * (X - last[0]))] : null;
      g = `<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="Меңгерген есептер саны күн бойынша"><path d="M34 ${py(N)}H${W - 10}" class="gl"/><text x="${W - 10}" y="${py(N) - 8}" text-anchor="end">кинематика толық, ${N} есеп</text><path d="M34 14V${H - 34}H${W - 8}" class="ax"/><text x="${W - 8}" y="${H - 12}" text-anchor="end">күн</text>
        ${e ? `<path d="M${px(last[0])} ${py(last[1])}L${px(e[0])} ${py(e[1])}" class="ln next"/>` : ''}<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${px(p[0])} ${py(p[1])}`).join('')}" class="ln"/><circle cx="${px(last[0])}" cy="${py(last[1])}" r="10" fill="#15173D"/></svg>`;
      say = m >= N ? 'Кинематиканы толық меңгердің.' : left == null ? 'Соңғы күндері нүктең орнында тұр.' : days.length < 2 ? 'Ертең тағы шығарсаң, жылдамдығың дәлірек көрінеді.' : `Жылдамдығың: күніне ${fmt(v)} есеп. Осы қарқынмен кинематика ${left} күнде бітеді.`;
    }
    app.innerHTML = bar('Менің жолым') + `<div class="split"><section class="stage ask"><div class="qq"><p class="big">${m}<small>/ ${N}</small></p>${g}<p class="q">${say}</p></div></section><section class="sheet"><div class="body"><h2>Қате дәптері</h2>
      ${b.length ? `<p class="lead">Қате кеткен есеп 1, 3 және 7 күннен кейін басқа сандармен қайта келеді.</p><ul class="nb">${stations.map((s) => { const l = b.filter((q) => byId[q.id].s === s); return l.length ? `<li style="--n:${s.color}"><i></i><b>${esc(s.name)}</b><span>${l.length}</span></li>` : ''; }).join('')}</ul><a class="btn" href="#/due">${d.length ? 'Бүгінгісін шығару: ' + d.length : 'Қазір қайталау'}</a>` : '<p class="lead">Әзірге бос. Қате кеткен есептер осында жиналады.</p><a class="btn" href="#/">Картаға</a>'}</div></section></div>`;
  }

  /* ---------- Бағыт және есік ---------- */
  function route() {
    if (leave) { leave(); leave = null; }
    if (stage) { stage.stop(); stage = null; }
    app.onclick = null; app.removeAttribute('style');
    const [, a, b, c] = location.hash.split('/'), s = stations.find((x) => x.id === b);
    if (a === 't' && s) station(s, Math.min(2, Math.max(0, +c || 0)));
    else if (a === 'test') test(); else if (a === 'due') repeat(); else if (a === 'me') me(); else { home(); return; }
    scrollTo(0, 0); app.focus({ preventScroll: true });
  }
  let fromHub = false;
  try { const r = new URL(document.referrer); if (r.origin === location.origin && r.pathname.startsWith('/Groowin-hub')) sessionStorage.setItem('ubt-hub', '1'); fromHub = !!sessionStorage.getItem('ubt-hub'); } catch (e) { /* referrer жоқ */ }

  function door(kind) {
    removeEventListener('hashchange', route); if (stage) { stage.stop(); stage = null; } app.onclick = null; app.className = 'door';
    const v = { wait: ['Ашылып жатыр…', ''], signin: ['Аккаунтыңа кір', '<button type="button" class="btn" data-in>Google арқылы кіру</button>'], closed: ['Әзірге жабық', '<p>Дайындық жасалып жатыр. Бұл аккаунтқа рұқсат берілмеген.</p>'], offline: ['Байланыс жоқ', '<button type="button" class="btn" data-re>Қайта көру</button>'] }[kind];
    app.innerHTML = `<div><b>ҰБТ физика</b><h1>${v[0]}</h1>${v[1]}</div>`;
    const i = $('[data-in]'), r = $('[data-re]'); if (i) i.onclick = () => window.Groowin.signIn(); if (r) r.onclick = () => location.reload();
  }
  const open = () => { load(); addEventListener('hashchange', route); route(); };
  // Есік: хабқа рұқсаты бар аккаунт қана кіреді. Бұл — есік, құлып емес: беттің коды ашық репода тұр
  async function boot() {
    if (location.hostname !== 'groowin.github.io') { open(); return; }
    if (!window.Groowin) { door('offline'); return; }
    let ok = null; try { const c = JSON.parse(localStorage.getItem('groowin-gate')); ok = c && c.ok && Date.now() - (c.at || 0) < 30 * 864e5; } catch (e) { /* рұқсат кэші жоқ */ }
    const g = window.Groowin.init('ubt'); store = window.Groowin.store;
    document.addEventListener('groowin:app-synced', (e) => { if ((e.detail.keys || []).includes('app:ubt:progress')) { load(); if (/^#?\/?$|^#\/me/.test(location.hash)) route(); } });
    const early = ok && window.Groowin.user; if (early) open(); else door('wait');
    const r = await g;
    if (r.allowed) { if (!early) open(); } else if (r.user) door('closed'); else if (!window.Groowin.user) door('signin'); else if (!early) door('offline');
  }
  if (!window.UBT_TEST) boot();
})();
