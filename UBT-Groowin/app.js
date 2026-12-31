/*
  ҰБТ физика: карта, аялдама (тәжірибе, ереже, есеп топтары), қорытынды тест, қате дәптері, стикер альбомы.
  Мазмұн kinematika.js пен esep/-те, тәжірибелер labs.js-те, карта map.js-те, артқы әлем world.js-те, стикерлер stickers.js-те.
  Прогресс Groowin SDK арқылы аккаунтта сақталады (кілт app:ubt:progress).
*/
(function () {
  const { stations, Stage, map, fmt, world, sticker, STICKERS, sound: snd } = window.UBT;
  const app = document.getElementById('app'), $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const { calm, move } = window.UBT;
  const ALL = window.UBT.all = stations.flatMap((s) => s.tasks.map((t) => ({ s, t }))), base = window.UBT.base, byId = Object.fromEntries([...ALL, ...base.tasks.map((t) => ({ s: base, t }))].map((x) => [x.t.id, x]));

  // Бөлімдер: әр аялдаманың sec белгісі бар (жоғы кинематика). Карта тек кинематиканікі, тест екеуінде де бар
  // Тест: 15 есеп. h адресі, k прогрестегі кілті, stk 10 дұрысқа берілетін стикер, go артқы сахна.
  // per: әр аялдамадан неше есеп. Жоқ болса, әр тақырыптан кемі біреуден алынады, нәтижесі де тақырыппен шығады
  const TESTS = { kin: { test: 'Кинематика тесті', h: '#/test', k: 'test', stk: 'orda', go: 6.35, per: [2, 3, 3, 3, 2, 2] }, dyn: { test: 'Динамика тесті', h: '#/test/dyn', k: 'tdyn', stk: 'qalqan', go: 4 } };
  const SECS = [['kin', 'Кинематика'], ['dyn', 'Динамика']].map(([id, n]) => ({ id, n, l: stations.filter((s) => (s.sec || 'kin') === id), ...TESTS[id] })).filter((x) => x.l.length), kin = SECS[0].l;
  const secOf = (s) => SECS.find((x) => x.l.includes(s)), sceneOf = (s) => (s.scene != null ? s.scene : kin.indexOf(s) + 1);

  /* ---------- Формула: $…$ ішіндегі қысқа жазу → HTML ---------- */
  function tex(s) {
    let i = 0;
    const group = (o, c) => { let d = 0; const a = i; for (; i < s.length; i++) { if (s[i] === o) d++; if (s[i] === c && !--d) break; } const r = s.slice(a + 1, i); i++; return r; };
    const arg = () => (s[i] === '(' ? tex(group('(', ')')) : tex(s[i++]));
    let h = '';
    while (i < s.length) {
      const c = s[i];
      if (c === '{') { const g = group('{', '}'); let d = 0, k = 0; for (; k < g.length; k++) { if (g[k] === '{') d++; if (g[k] === '}') d--; if (!d && g[k] === '/' && g[k + 1] === '/') break; } h += `<span class="fr"><span>${tex(g.slice(0, k))}</span><span class="sr">/</span><span>${tex(g.slice(k + 2))}</span></span>`; }
      else if (c === '√') { i++; h += `<span class="rt"><span class="sr">√</span><span>${arg()}</span></span>`; }
      else if (c === '_') { i++; h += `<sub>${arg()}</sub>`; }
      else if (c === '^') { i++; h += `<sup>${arg()}</sup>`; }
      else if (c === '~') { i++; h += `<span class="vec">${tex(s[i++])}</span>`; }
      else if (/^(sin|cos|tg)/.test(s.slice(i, i + 3))) { const f = s.slice(i, i + (s[i] === 't' ? 2 : 3)); h += `<span class="fn">${f}</span>`; i += f.length; }
      else if (/[a-zA-Zα-ωΔ]/.test(c)) { h += `<i>${c}</i>`; i++; }
      else if ('=+−≠±'.includes(c)) { h += `<span class="op">${c}</span>`; i++; }
      else { h += esc(c); i++; }
    }
    return h;
  }
  const say = (x) => esc(x).replace(/(\d) (?=(?:км|см|мм|м|сағ|с|мин|Н\/м|кН|Н|кг|г|т)(?![а-яәғқңөұүһі]))/g, '$1\u00a0').replace(/(\d-|\/)(?=[а-яәғқңөұүһі])/g, '$1\u2060').replace(/([\d)]) ([:·]) (?=[\d(])/g, '$1\u00a0$2\u00a0');
  const T = (s) => String(s).split('$').map((x, i) => (i % 2 ? `<span class="m">${tex(x)}</span>` : say(x))).join('');
  // Есептің шарты: берілген шамалар мен теңдеулер ерекшеленеді, сұрағы бөлек жолда тұрады. «1-сызық» сияқты нөмірлер берілгенге жатпайды
  const GIVEN = /((?<![\d,а-яәғқңөұүһіa-z-])−?\d+(?:,\d+)?(?:√\d+)?(?!\d|,\d|-(?!секунд)|√)(?:-секунд[а-яәғқңөұүһі]*|°|[ \u00a0](?:км\/сағ|км\/мин|м\/мин|см\/с|м\/с²|м\/с|рад\/с|км|см|мм|м|сағ|мин|с|рет|есе|айналым|тіс|метр|Н\/м|кН|Н|кг|г|т)(?![а-яәғқңөұүһі²]))?)/i;
  const given = (s) => String(s).split('$').map((x, i) => (i % 2 ? `<span class="m${/[^<>≠]=/.test(x) ? ' g' : ''}">${tex(x)}</span>` : x.split(GIVEN).map((y, k) => (k % 2 ? `<b class="g">${say(y)}</b>` : say(y))).join(''))).join('');
  const parts = (s) => String(s).split(/(?<=[.?!]) (?=[\dА-ЯӘҒҚҢӨҰҮҺІA-Z«$])/).reduce((l, x) => { const p = l.at(-1); if (p != null && (p.split('$').length - 1) % 2) l[l.length - 1] = p + ' ' + x; else l.push(x); return l; }, []);
  const task = (s) => {
    const l = parts(s), ask = (x) => /\?$|(?:тап|белгіле|сәйкестендір|өрнекте|таңда|келтір)\.$/.test(x), a = l.findIndex(ask); if (l.length < 2 || a < 0) return `<p class="q">${given(s)}</p>`;
    let z = a; while (z + 1 < l.length && ask(l[z + 1])) z++;
    return `${a ? `<p class="q">${given(l.slice(0, a).join(' '))}</p>` : ''}<p class="q${a ? ' ask' : ''}">${given(l.slice(a, z + 1).join(' '))}</p>${z + 1 < l.length ? `<p class="q note">${given(l.slice(z + 1).join(' '))}</p>` : ''}`;
  };

  /* ---------- Прогресс ---------- */
  let P = { q: {}, log: {}, seen: {}, stk: {}, les: {}, vid: {}, test: null };
  let store = { get() { try { return JSON.parse(localStorage.getItem('ubt-progress')); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('ubt-progress', JSON.stringify(v)); } catch (e) { /* жеке режим */ } } };
  const load = () => { const v = store.get('progress', null); if (v && v.q) P = { log: {}, seen: {}, stk: {}, les: {}, vid: {}, test: null, ...v }; };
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
  // Топ меңгерілді: сегіз есептің алтауы дұрыс. Аялдама өтілді: үш топ меңгерілді, сонда стикері де беріледі
  const group = (s, g) => s.tasks.filter((t) => t.g === g).sort((a, b) => a.lvl - b.lvl);
  const held = (s, g) => mastered(group(s, g)) >= Math.ceil(group(s, g).length * .75);
  const passed = (s) => s.groups.filter((_, g) => held(s, g)).length >= 3;
  const current = () => { const i = kin.findIndex((s) => !passed(s)); return i < 0 ? kin.length : i; }; // картадағы жұлдыздың орны
  const nextGroup = (s) => { const g = s.groups.findIndex((_, i) => !held(s, i)); return g < 0 ? 5 : g; };
  // Жаңа стикерлер: бір алынғаны қайта жоғалмайды
  function award() {
    const m = mastered(), got = [...stations.filter(passed).map((s) => s.stk), ...SECS.filter((x) => P[x.k] && P[x.k].ok >= 10).map((x) => x.stk), ...Object.keys(STICKERS).filter((k) => STICKERS[k].at && m >= STICKERS[k].at)].filter((k) => !P.stk[k]);
    if (got.length) { got.forEach((k) => { P.stk[k] = day(); }); save(); } return got;
  }

  const { build, rng } = window.UBT;

  /* ---------- Ұсақ бөлшектер ---------- */
  const I = {
    ask: '<path d="M8.6 9a3.5 3.5 0 1 1 5.2 3c-1.2.7-1.8 1.3-1.8 2.6M12 18.4v.1"/>', film: '<path d="M8.5 5.5v13l10-6.5z"/>', rule: '<path d="M5 19.5v-14A2.5 2.5 0 0 1 7.5 3H19v18H7a2 2 0 0 1 0-4h12"/>', eye: '<path d="M2.5 12C5 7.5 8.3 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.8 6.5-9.5 6.5S5 16.5 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>', redo: '<path d="M20 12a8 8 0 1 1-2.5-5.8L20 8.5M20 3.5v5h-5"/>', map: '<path d="M9 4L3.5 6.5v13L9 17l6 3 5.5-2.5v-13L15 7z"/><path d="M9 4v13M15 7v13"/>', list: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>', box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>', rocket: '<path d="M9 14.5c0-5 3-10 11-10.5-.5 8-5.5 11-10.5 11zM9 10.5H5.5L3.5 13.5l4 .5M13.5 15v3.5l-3 2-.5-4M6 17l-2.5 3.5"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', me: '<path d="M4 5v15h16"/><path d="M7 16c4 0 6-8 12-9"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', no: '<path d="M7 7l10 10M17 7L7 17"/>',
    rel: '<path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5"/>', speed: '<path d="M4 4v16h16M7 16L18 7"/>', acc: '<path d="M4 4v16h16M7 17c6 0 9-4 10-11"/>', fall: '<path d="M12 4v15M6 13l6 6 6-6"/>', thr: '<path d="M3 18C6 5 17 5 20 17M16 14.5l4 3 2-4.5"/>', circ: '<path d="M19 9a8 8 0 1 0 1 5M20 4v5h-5"/>', test: '<path d="M5 13l4.5 4.5L19 7"/>',
  };
  const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" class="ic">${I[k]}</svg>`;
  // Қосымша батырма: ашық дөңгелек пен қысқа атауы
  const lk = (k, name, attr, n) => { const a = /href=/.test(attr) ? 'a' : 'button'; return `<${a} class="lnk"${a === 'a' ? '' : ' type="button"'} ${attr}><i class="round">${svg(k)}${n ? `<em>${n}</em>` : ''}</i><span>${name}</span></${a}>`; };
  const AUTHOR = '<p class="author" lang="en">By Magzomova Aruzhan</p>';
  const bar = (title, right = '', back = '#/') => `<header class="bar"><a class="round" href="${back}" aria-label="Артқа">${svg('back')}</a><h1>${esc(title)}</h1><div class="bar-r">${AUTHOR}${right}${snd.button()}</div></header>`;
  function graph(g) {
    const W = 320, H = 210, x0 = 44, w = 222, top = 26, h = 144, all = g.lines.flat(), tk = g.ticks || {};
    const X = Math.max(...all.map((p) => p[0])), hi = Math.max(0, ...all.map((p) => p[1])), lo = Math.min(0, ...all.map((p) => p[1])), pad = (hi - lo) * .08 || 1, Y1 = hi + (hi ? pad : 0), Y0 = lo - (lo ? pad : 0);
    const px = (v) => x0 + v / X * w, py = (v) => top + (Y1 - v) / (Y1 - Y0) * h, y0 = py(0), xs = tk.x || [...new Set(all.map((p) => p[0]))], ys = tk.y || (g.names ? [] : [...new Set(all.map((p) => p[1]))]);
    // Сызық аттары: доға болса төбесінде, әйтпесе соңында; бір-біріне түспейді
    const nm = g.names ? g.lines.map((l, i) => { const e = l.at(-1), k = l.reduce((a, p) => (p[1] > a[1] ? p : a)), arc = l.length > 8 && k !== e && k !== l[0]; return { i, x: arc ? px(k[0]) - 5 : px(e[0]) + 9, y: arc ? py(k[1]) - 7 : py(e[1]) + 5 }; }) : [];
    nm.slice().sort((a, b) => a.y - b.y).forEach((p, i, l) => l.slice(0, i).forEach((q) => { if (Math.abs(q.x - p.x) < 14 && p.y - q.y < 17) p.y = q.y + 17; }));
    const uy = nm.some((p) => p.x > x0 + w && p.y > y0 + 4 && p.y < y0 + 34) ? y0 - 9 : y0 + 20;
    return `<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="График, ${g.x} бойынша ${g.y}: ${g.lines.map((l, i) => (g.names ? g.names[i] + '-сызық ' : '') + l.filter((_, j) => l.length < 9 || j % Math.ceil(l.length / 6) === 0 || j === l.length - 1).map((p) => p.map(fmt).join('; ')).join(', ')).join('. ')}">
      ${g.area ? `<path d="M${px(g.lines[0][0][0])} ${y0}${g.lines[0].map((p) => `L${px(p[0])} ${py(p[1])}`).join('')}L${px(g.lines[0].at(-1)[0])} ${y0}z" class="fill"/>` : ''}
      ${xs.map((v) => (v ? `<path d="M${px(v)} ${top}V${top + h}" class="gl"/>` : '') + `<text x="${px(v)}" y="${top + h + 20}" text-anchor="middle">${fmt(v)}</text>`).join('')}${ys.map((v) => `<path d="M${x0} ${py(v)}H${x0 + w}" class="gl"/><text x="${x0 - 8}" y="${py(v) + 5}" text-anchor="end">${fmt(v)}</text>`).join('')}
      <path d="M${x0} 12V${top + h}M${x0} ${y0}H${W - 6}" class="ax"/><text x="${x0 + 8}" y="15" class="un">${g.y}</text><text x="${W}" y="${uy}" text-anchor="end" class="un">${g.x}</text>
      ${g.lines.map((l, i) => `<path d="${l.map((p, j) => `${j ? 'L' : 'M'}${px(p[0])} ${py(p[1])}`).join('')}" class="ln n${i}"/>`).join('')}${nm.map((p) => `<text class="nm n${p.i}" x="${p.x}" y="${p.y}">${g.names[p.i]}</text>`).join('')}</svg>`;
  }
  const table = (t) => `<div class="tbl"><table>${t.map((r) => `<tr><th scope="row">${T(r[0])}</th>${r.slice(1).map((x) => `<td>${T(x)}</td>`).join('')}</tr>`).join('')}</table></div>`;
  let stage = null, leave = null;
  const lab = (el, o) => { if (stage) stage.stop(); stage = el ? Stage(el, o) : null; return stage; };

  /* ---------- Карта ---------- */
  const STAR = '<svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="M0-11C1.3-2.7 2.7-1.3 11 0 2.7 1.3 1.3 2.7 0 11-1.3 2.7-2.7 1.3-11 0-2.7-1.3-1.3-2.7 0-11z"/></svg>';
  const smooth = (k) => k * k * (3 - 2 * k);
  let ballAt = null, homeY = 0, seenM = null;
  // Картаның алдындағы кіріспе: бірлік пен формула
  const start = () => { const k = base.groups.filter((_, g) => held(base, g)).length; return `<a class="v-door" href="#/u/base"><span class="th fx" aria-hidden="true">${T('$v={s//t}$')}</span><span><b>Бірлік пен формула</b><small>${k ? `${k} / ${base.groups.length} сабақ бітті` : 'осыдан баста, 2 сабақ'}</small></span>${svg('next')}</a>`; };
  /* Профиль: аты, суреті, нәтижесі. Әлі есеп шығармаған адамға нөлдер көрсетілмейді */
  const first = () => { const u = window.Groowin && window.Groowin.user; return (u && String(u.name || '').trim().split(/\s+/)[0]) || 'Оқушы'; };
  const face = () => { const u = window.Groowin && window.Groowin.user, src = u && /^https:\/\//.test(u.avatar || '') ? u.avatar : ''; return `<span class="face" aria-hidden="true"><b>${esc(first()[0].toUpperCase())}</b>${src ? `<img src="${esc(src)}" alt="" referrerpolicy="no-referrer" onerror="this.remove()">` : ''}</span>`; };
  const streak = () => { let k = 0; for (let i = P.log[day()] ? 0 : 1; P.log[plus(-i)]; i++) k++; return k; };
  function who() {
    const l = Object.values(P.log), n = l.reduce((a, x) => a + (x.n || 0), 0), ok = l.reduce((a, x) => a + (x.ok || 0), 0), k = streak();
    const st = n ? [[n, 'есеп шығардың'], [Math.round(ok / n * 100) + '%', 'дұрыс жауап'], ...(k > 1 ? [[k, 'күн қатарынан']] : [])] : [];
    return `<div class="who"><a class="who-a" href="#/me" aria-label="Менің жолым">${face()}<b>${esc(first())}</b>${svg('next')}</a>${st.length ? `<p class="who-n">${st.map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join('')}</p>` : ''}<p class="who-s">${SECS.map((x) => { const t = x.l.flatMap((s) => s.tasks), m = mastered(t); return `<button type="button" data-to="${x.id}"><span>${x.n}</span><i style="--k:${m / t.length * 100}%"></i><span class="sr">${m} / ${t.length} есеп</span></button>`; }).join('')}</p></div>`;
  }
  // Картасыз бөлім: екі аялдама, әрқайсысында бес сабақ, соңында тест, бәрі бірден көрініп тұрады
  const sect = (x) => { const t = x.l.flatMap((s) => s.tasks); return `<section class="sec" id="${x.id}" aria-label="${x.n}"><div class="head"><h2>${x.n}</h2><p>${mastered(t)} / ${t.length} есеп</p></div><div class="sec-l">${x.l.map((s) => `<div class="sec-c" style="--c:${s.color}"><a class="sec-h" href="#/u/${s.id}"><span class="st-box${P.stk[s.stk] ? ' own' : ''}" data-stk="${s.stk}">${sticker(s.stk)}</span><span><b>${esc(s.name)}</b><small>${mastered(s.tasks)} / ${s.tasks.length} есеп</small></span></a>${sabaq.rows(s)}</div>`).join('')}<a class="sec-t" href="${x.h}"><span class="st-box${P.stk[x.stk] ? ' own' : ''}" data-stk="${x.stk}">${sticker(x.stk)}</span><span><b>${x.test}</b><small>${P[x.k] ? `${P[x.k].ok} / ${P[x.k].n}` : '15 есеп'}</small></span>${svg('next')}</a></div></section>`; };
  const kinT = kin.flatMap((s) => s.tasks), kinN = kinT.length, kinM = () => mastered(kinT);
  function home() {
    const cur = current(), was = stations.find((s) => s.id === P.last && !passed(s)), names = [...kin.map((s) => s.name), SECS[0].test], exam = SECS.find((x) => !P[x.k]) || SECS[0], d = due().length, started = ALL.some((x) => P.q[x.t.id]), first = !started && sabaq.next(base) != null, s0 = was || (started ? kin[cur] || (P.test && stations.find((s) => !passed(s))) : stations.find((s) => sabaq.has(s)));
    const go = first ? { h: '#/u/base/next', n: base.groups[sabaq.next(base)] } : s0 ? { h: sabaq.has(s0) ? `#/u/${s0.id}/next` : '#/t/' + s0.id + (P.seen[s0.id] ? '/2/' + nextGroup(s0) : ''), n: s0.name } : { h: exam.h, n: exam.test };
    document.title = 'ҰБТ физика';
    app.className = 'home';
    app.innerHTML = `<section class="hero"><header class="top">${fromHub ? '<a class="round" href="/Groowin-hub/" aria-label="Хабқа қайту">' + svg('back') + '</a>' : ''}<b>ҰБТ физика</b>${AUTHOR}${snd.button()}</header>
      <div class="say"><h1>Физика жолы</h1></div>
      <div class="pile" aria-hidden="true"><span>${sticker('tulpar')}</span><span>${sticker('saqa')}</span><span>${sticker('alma')}</span></div>
      <div class="cta"><a class="btn" href="${go.h}">${started ? 'Жалғастыру' : 'Жолға шығу'}<span>${esc(go.n)}</span></a><div class="lks">${d ? lk('redo', 'Қайталайтын есеп', 'href="#/due"', d) : ''}${lk('rocket', 'Зымыран<span class="wd"> ұшыру</span>', 'href="zymyran.html"')}</div></div>${who()}</section>
      <section class="kin" id="kin" aria-label="Кинематика"><div class="head"><h2>Кинематика</h2><p><span data-m>${seenM ?? kinM()}</span> / ${kinN} есеп</p></div>${start()}${film.door()}<div class="route"></div></section>${SECS.slice(1).map(sect).join('')}
      <section class="next" aria-label="Келесі бөлімдер"><h2>Келесі бөлімдер</h2><div class="sky"></div></section>`;
    let marks = [];
    const draw = (roll) => {
      const box = $('.route'); if (!box) return;
      const W = box.clientWidth, K = map.kin(W), Kd = map.D(K.pts), done = map.D(K.pts.slice(0, K.stops[cur] + 1));
      box.style.height = K.h + 'px';
      box.innerHTML = `<svg width="${W}" height="${K.h}" aria-hidden="true"><path d="${Kd}" class="way glow"/><path d="${Kd}" class="way"/><path d="${done}" class="way glow done"/><path d="${done}" class="way done"/>${K.dots.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" class="tick"/>`).join('')}</svg>
        ${K.nodes.map((p, i) => { const s = kin[i], k = s ? ratio(s) : P.test ? P.test.ok / P.test.n : 0, side = i === 6 ? 'l' : p[0] < W / 2 ? 'r' : 'l', own = s ? s.stk : 'orda';
          return `<a class="node ${side}${i === cur ? ' cur' : ''}${P.stk[own] ? ' own' : ''}" href="${s ? (sabaq.has(s) ? '#/u/' : '#/t/') + s.id : '#/test'}" style="left:${p[0]}px;top:${p[1]}px;--c:${s ? s.color : '#FFD98A'};--k:${k * 360}deg"><span class="ring"></span><span class="st-box" data-stk="${own}">${sticker(own)}</span><span class="tag"><b>${esc(names[i])}</b><small>${s ? `${mastered(s.tasks)} / ${s.tasks.length} есеп${sabaq.has(s) ? '<br>толық сабақ' : ''}` : P.test ? `${P.test.ok} / ${P.test.n}` : '15 есеп'}</small></span></a>`; }).join('')}
        <span class="ball" aria-hidden="true">${STAR}</span>`;
      const ball = $('.ball', box), end = K.stops[cur], from = roll && !calm() ? (ballAt == null ? 0 : K.stops[ballAt]) : end;
      const put = (i, up) => { const p = K.pts[Math.round(i)]; ball.style.transform = `translate(${p[0]}px, ${p[1] - up * 66}px)`; };
      ballAt = cur; put(from, from === end ? 1 : 0);
      if (from !== end) { const t0 = performance.now(), T1 = Math.min(2600, 500 + Math.abs(end - from) * 9); (function tick(now) { if (!ball.isConnected) return; const q = Math.min(1, Math.max(0, now - t0) / T1), e = q < .5 ? 2 * q * q : 1 - 2 * (1 - q) ** 2; put(from + (end - from) * e, smooth(Math.max(0, q * 5 - 4))); if (q < 1) requestAnimationFrame(tick); else ball.classList.add('rest'); })(t0); } else ball.classList.add('rest');
      const sk = $('.sky'), N = map.sky(sk.clientWidth); sk.style.height = N.h + 'px';
      sk.innerHTML = `<svg width="${sk.clientWidth}" height="${N.h}" aria-hidden="true"><path d="M${N.stars[0].x} -120V40${N.stars.map((p) => `L${p.x} ${p.y}`).join('')}" class="orbit"/></svg><ol>${N.stars.map((p, i) => `<li class="${p.side}${p.big ? ' main' : ''}" style="left:${p.x}px;top:${p.y}px">${STAR}<span>${p.name}${i ? '' : '<small>келесі ашылады</small>'}</span></li>`).join('')}</ol>`;
      const top = box.getBoundingClientRect().top + scrollY, t2 = sk.getBoundingClientRect().top + scrollY;
      marks = [[innerHeight * .55, 0], ...K.nodes.slice(0, 6).map((p, i) => [top + p[1], i + 1]), [top + K.nodes[6][1], 6.35], [t2 + 160, 7]];
      scene(true);
    };
    // Көзге түскен аялдаманың сахнасы ашылады, екі ортада сахналар араласады
    const scene = (now) => {
      const y = scrollY + innerHeight * .5; let v = marks[0][1];
      for (let i = 1; i < marks.length; i++) { const [a, p] = marks[i - 1], [b, q] = marks[i]; if (y >= b) v = q; else if (y > a) { v = p + (q - p) * smooth((y - a) / (b - a)); break; } }
      world.go(v, now === true); world.quiet(Math.max(0, v - 6.35) * .75); world.parallax(Math.min(1, scrollY / innerHeight) * 2);
    };
    // Санағыш: соңғы көргеннен бері меңгерілген есептер тықылдап қосылады
    const mk = $('[data-m]'), m1 = kinM(); let stopM = () => {};
    if (seenM != null && m1 !== seenM) { const io = 'IntersectionObserver' in window ? new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); stopM = snd.count(seenM, m1, Math.min(1, m1 / kinN + .2), (x) => { mk.textContent = x; }); seenM = m1; } }) : null; if (io) io.observe(mk); else { mk.textContent = m1; seenM = m1; } } else seenM = m1;
    world.quiet(0); draw(true);
    app.querySelectorAll('[data-to]').forEach((b) => { b.onclick = () => $('#' + b.dataset.to).scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); });
    let w0 = innerWidth; const rs = () => { if (innerWidth !== w0) { w0 = innerWidth; draw(); } };
    addEventListener('resize', rs); addEventListener('scroll', scene, { passive: true });
    scrollTo(0, homeY); scene(true);
    leave = () => { stopM(); homeY = scrollY; removeEventListener('resize', rs); removeEventListener('scroll', scene); world.parallax(0); };
  }

  /* ---------- Аялдама ---------- */
  const TABS = ['Тәжірибе', 'Ереже', 'Есептер'];
  // Сабағы бар аялдамада алдында «Сабақ» бетбелгісі тұрады (tab = -1), видеонікі tab = 'v'
  const tabsOf = (s, tab) => s === base ? '' : `<nav class="tabs" aria-label="Аялдама бөлімдері">${sabaq.has(s) ? `<a href="#/u/${s.id}"${tab === -1 ? ' aria-current="page"' : ''}>Сабақ</a>` : ''}${TABS.map((t, i) => `<a href="#/t/${s.id}/${i}"${i === tab ? ' aria-current="page"' : ''}>${t}</a>${i ? '' : `<a href="#/v/${s.id}"${tab === 'v' ? ' aria-current="page"' : ''}>Видео</a>`}`).join('')}</nav>`;
  // Аялдаманың мұқабасы: стикері, меңгерілген есебі. Сабақтар тізімі мен есеп топтарында бірдей
  const cover = (s) => { if (!s.stk) return `<div class="rule"><span class="f">${T('$v = {s//t}$')}</span></div><p class="big">${mastered(s.tasks)}<small>/ ${s.tasks.length}</small></p><p class="q">Есеп шығарудың алдындағы екі сабақ.</p>`; const own = P.stk[s.stk], nm = `«${STICKERS[s.stk].name}» стикері сенікі.`; return `<div class="show${own ? ' own' : ''}" data-stk="${s.stk}">${sticker(s.stk)}</div><p class="big">${mastered(s.tasks)}<small>/ ${s.tasks.length}</small></p><p class="q">${own ? nm : `Үш топты меңгерсең, ${nm}`}</p>`; };
  function station(s, tab, g) {
    const X = secOf(s), sec = X.l; world.go(sceneOf(s)); world.quiet(tab ? 1 : .68);
    document.title = s.name + ' | ҰБТ физика';
    P.last = s.id; const tabs = tabsOf(s, tab);
    app.className = 'st'; app.style.setProperty('--c', s.color);
    if (tab === 2 && g != null) {
      // Топ не аралас жиын: араласқа алдымен меңгерілмегендер түседі
      const mix = g >= s.groups.length, rest = (t) => (P.q[t.id] && P.q[t.id].ok ? 1 : 0), sh = rng(Date.now() % 1e9).shuffle;
      const items = mix ? sh(s.tasks).sort((a, b) => rest(a) - rest(b)).slice(0, 10).sort((a, b) => a.lvl - b.lvl) : group(s, g), up = sec[sec.indexOf(s) + 1];
      const next = !mix ? (g + 1 < s.groups.length ? { h: `#/t/${s.id}/2/${g + 1}`, n: s.groups[g + 1] } : { h: `#/t/${s.id}/2/5`, n: 'Аралас' }) : up ? { h: (sabaq.has(up) ? '#/u/' : '#/t/') + up.id, n: up.name } : { h: X.h, n: X.test };
      quiz({ title: mix ? 'Аралас' : s.groups[g], items: items.map((t) => ({ t, s })), next, back: `#/t/${s.id}/2`, of: s }); return;
    }
    app.innerHTML = bar(s.name) + `<div class="split"><section class="stage"></section><section class="sheet">${tabs}<div class="body"></div></section></div>`;
    const st = $('.stage'), body = $('.body');
    if (tab === 2) {
      const ng = nextGroup(s);
      st.classList.add('cover');
      st.innerHTML = cover(s);
      const row = (h, n, l, cur) => `<li><a href="${h}"${cur ? ' class="cur"' : ''}><span><b>${esc(n)}</b>${l ? `<span class="beads">${l.map((t) => { const q = P.q[t.id]; return `<i class="${q ? (q.ok ? 'ok' : 'no') : ''}"></i>`; }).join('')}</span><span class="sr">${mastered(l)} / ${l.length}</span>` : '<small>Осы аялдаманың 10 есебі</small>'}</span>${svg('next')}</a></li>`;
      body.innerHTML = `<h2>Есеп топтары</h2><ul class="sets">${s.groups.map((n, i) => row(`#/t/${s.id}/2/${i}`, n, group(s, i), i === ng)).join('')}${row(`#/t/${s.id}/2/5`, 'Аралас', null, ng === 5)}</ul>`;
      return;
    }
    if (tab === 1) {
      st.classList.add('formulas');
      st.innerHTML = `<ul>${s.rules.map(([f, t]) => `<li><div>${T(f)}</div><p>${T(t)}</p></li>`).join('')}</ul>`;
      body.innerHTML = `<h2>Осы жерде жиі қателеседі</h2><ol class="traps">${s.traps.map((t) => `<li>${T(t)}</li>`).join('')}</ol><a class="btn" href="#/t/${s.id}/2">Есептерге өту</a>`;
      return;
    }
    const p = s.predict, both = { lab: s.lab, p: p.a, ghost: p.b, la: p.la, lb: p.lb, alt: p.q };
    const more = lk('box', '3D тәжірибе (PhysicsLab)', `href="/groowin-site/Physics-virtual/PhysicsLab.html#${s.more}"`);
    const free = () => {
      lab(st, { lab: s.lab, p: { ...p.a }, free: true, alt: s.name });
      body.onclick = null; body.innerHTML = `<h2>Өзің өзгертіп көр</h2><div class="slot"></div><div class="row"><a class="btn" href="#/t/${s.id}/1">Ережеге өту</a>${more}</div>${lk('redo', 'Болжамға қайту', 'data-again')}`;
      $('.slot').append($('.lab-p', st), $('.lab-read', st));
      $('[data-again]').onclick = ask;
    };
    const ask = () => {
      lab(st, { ...both, auto: false }); st.classList.add('wait');
      body.innerHTML = `<h2>Алдымен болжап көр</h2><p class="q">${T(p.q)}</p><div class="opts">${p.opts.map((o, i) => `<button type="button" class="opt" data-i="${i}"><i></i><span>${T(o)}</span></button>`).join('')}</div>${lk('next', 'Болжамсыз өту', 'data-skip' + (boss() ? '' : ' hidden'))}`;
      $('[data-skip]', body).onclick = free;
      body.onclick = (e) => {
        const b = e.target.closest('.opt'); if (!b) return; body.onclick = null;
        const i = +b.dataset.i; st.classList.remove('wait');
        body.querySelectorAll('.opt').forEach((x) => { x.disabled = true; }); b.classList.add('sel');
        body.insertAdjacentHTML('beforeend', '<p class="hint">Тәжірибе жүріп жатыр…</p>');
        if (innerWidth < 900) scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
        let once = false;
        lab(st, { ...both, done: () => {
          if (once || !body.isConnected) return; once = true;
          P.seen[s.id] = 1; save();
          body.querySelectorAll('.opt').forEach((x, j) => { if (j === p.right) x.classList.add('good'); else if (j === i) x.classList.add('bad'); });
          $('.hint', body).outerHTML = `<div class="fb ${i === p.right ? 'good' : 'bad'}" role="status"><b>${i === p.right ? 'Болжамың дұрыс' : 'Болжамың басқаша шықты'}</b><p>${T(p.say)}</p></div><div class="row"><button type="button" class="btn" data-free>Өзің өзгертіп көр</button>${lk('rule', 'Ережеге өту', `href="#/t/${s.id}/1"`)}</div>`;
          $('[data-free]').onclick = free;
          $('.fb', body).scrollIntoView({ block: innerWidth < 900 ? 'center' : 'nearest', behavior: calm() ? 'auto' : 'smooth' });
        } });
      };
    };
    if (P.seen[s.id]) free(); else ask();
  }

  /* ---------- Есептер ---------- */
  // o: { title, items, tabs, exam, next, back }
  const boss = () => !!window.Groowin && window.Groowin.role === 'admin'; // рөлді хаб сервері береді: админ есептің кез келгеніне бірден өтеді
  // Компьютерде негізгі батырма сол бағанның астында, телефонда парақтың соңында (style.css оны экранның астына бекітеді)
  const foot = (el, to = $('.stage')) => { if (!el) return; if (WIDE.matches) { el.classList.add('foot'); to.append(el); } else if (el.closest('.stage')) $('.body').append(el); };
  const WIDE = matchMedia('(min-width: 900px)'); // компьютерде көмекші батырмалар әрқашан астыңғы жолақта
  const SLIDE = ['.qq', '.opts, .mts']; // түсіндірме шыққанда сұрақ жоғары баяу жылжиды (сыймаса, жауаптар да)
  function quiz(o) {
    const seed0 = Date.now() % 1e9, Q = o.items.map((x, i) => ({ ...x, q: build(x.t, seed0 + i * 101), sel: null, done: false, ok: false }));
    let at = 0, far = 0, review = false; const t0 = Date.now(); let clock = 0; world.quiet(1); if (o.of) world.go(sceneOf(o.of));
    app.className = 'st'; if (o.color) app.style.setProperty('--c', o.color);
    app.innerHTML = bar(o.title, o.exam ? '<output class="clock">0:00</output>' : '', o.back) + `<div class="split flat">${o.tabs || ''}<section class="stage ask"></section><section class="sheet"><div class="body"></div></section></div>`;
    const own = o.of ? o.of.stk : ''; if (own) $('.bar h1').insertAdjacentHTML('beforebegin', `<span class="mark" data-stk="${own}" aria-hidden="true">${sticker(own)}</span>`); // аялдаманың белгісі, дұрыс жауапта бір секіреді
    const st = $('.stage'), body = $('.body'), flat = (on) => st.parentNode.classList.toggle('flat', on); // Компьютерде: сұрақ үстінде, жауаптар астында
    const mm = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    if (o.exam) { clock = setInterval(() => { const c = $('.clock'); if (c) c.textContent = mm(Date.now() - t0); }, 1000); leave = () => clearInterval(clock); }

    const judge = (z) => { const q = z.q; z.ok = q.type === 'one' ? z.sel != null && q.opts[z.sel].ok : q.type === 'many' ? q.opts.every((x, i) => x.ok === (z.sel || []).includes(i)) : q.key.every((k, i) => (z.sel || [])[i] === k); z.done = true; };
    const aid = (z) => !o.exam && sabaq.has(z.s, z.t.g);
    const filled = (z) => (z.q.type === 'one' ? z.sel != null : z.q.type === 'many' ? (z.sel || []).length > 0 : (z.sel || []).filter((x) => x != null).length === z.q.left.length);

    function dots() {
      return `<nav class="dots" aria-label="Есептер">${Q.map((z, i) => { const known = z.done && (!o.exam || review); return `<button type="button" data-go="${i}" class="${known ? (z.ok ? 'ok' : 'no') : z.sel != null && o.exam ? 'has' : ''}${i === at ? ' at' : ''}" ${i > far && !review && !boss() ? 'disabled' : ''} aria-label="${i + 1}-есеп${known ? (z.ok ? ', дұрыс' : ', қате') : ''}"${i === at ? ' aria-current="step"' : ''}></button>`; }).join('')}</nav>`;
    }
    function paint() {
      const z = Q[at], q = z.q, known = z.done && (!o.exam || review);
      if (stage) lab(null); flat(true);
      app.style.setProperty('--c', o.color || z.s.color); if (!o.of && !o.exam) world.go(sceneOf(z.s));
      st.innerHTML = `${dots()}<div class="qq">${o.exam || o.mix ? `<p class="from">${esc(z.s.name)}</p>` : ''}<div class="tx">${task(q.q)}</div>${q.graph ? graph(q.graph) : ''}${q.table ? table(q.table) : ''}</div><div class="lab" hidden></div>`;
      let h = '';
      if (q.type === 'match') {
        h = `<div class="mts">${q.left.map((l, i) => `<fieldset class="mt${q.right.every((x) => x.replace(/\$/g, '').length < 23) ? ' two' : ''}"><legend>${T(l)}</legend>${q.right.map((x, j) => { const on = (z.sel || [])[i] === j; return `<button type="button" class="opt sm${on ? ' sel' : ''}${known ? (q.key[i] === j ? ' good' : on ? ' bad' : '') : ''}" data-m="${i},${j}" aria-pressed="${on}" ${known ? 'disabled' : ''}><i></i><span>${T(x)}</span></button>`; }).join('')}</fieldset>`).join('')}</div>`;
      } else {
        h = `${q.type === 'many' ? '<p class="hint">Бірнеше жауап дұрыс</p>' : ''}<div class="opts${q.type === 'many' ? ' many' : ((n) => (n > 12 ? '' : n > 8 ? ' two wide' : ' two'))(Math.max(...q.opts.map((x) => x.s.replace(/\$/g, '').replace(/[=≠−+]/g, ' $& ').length)))}">${q.opts.map((x, i) => { const on = q.type === 'many' ? (z.sel || []).includes(i) : z.sel === i; return `<button type="button" class="opt${on ? ' sel' : ''}${known ? (x.ok ? ' good' : on ? ' bad' : '') : ''}" data-i="${i}" aria-pressed="${on}" ${known ? 'disabled' : ''}><i></i><span>${T(x.s)}${known && q.type === 'many' && on !== x.ok ? `<small>${T(x.why)}</small>` : ''}</span></button>`; }).join('')}</div>`;
      }
      if (known) {
        const w = q.type === 'one' && z.sel != null && !z.ok ? q.opts[z.sel] : null, see = q.see;
        const more = (see ? lk('eye', w ? 'Қатеңді көр' : 'Тәжірибеден көр', 'data-see') : '') + (!z.ok && aid(z) ? lk('rule', 'Ереже', 'data-help') : '') + (!z.ok && film.has(z.s, z.t.g) ? lk('film', 'Видео', 'data-film') : '');
        const sol = q.sol.map((x, i) => `<p class="${/^\$[^$]+\$$/.test(x) ? 'f' : q.type === 'one' && i && i === q.sol.length - 1 && /\d/.test(x) ? 'end' : ''}">${T(x)}</p>`).join(''), fwd = `<button type="button" class="btn" data-next>${at < Q.length - 1 ? (review ? 'Келесі' : 'Келесі есеп') : 'Қорытынды'}</button>`;
        // Телефонда жауап астынан шығатын парақта: сұрақ пен варианттар көрініп тұрады, шешуі басқанда ғана ашылады
        if (!WIDE.matches) h += `<div class="pop"><div class="res"><div class="fb ${z.ok ? 'good' : 'bad'}" role="status"><b>${z.ok ? 'Дұрыс' : z.sel == null ? 'Жауап берілмеді' : 'Қате'}</b>${w ? `<p>${T(w.why)}</p>` : ''}</div><div class="aids">${lk('list', 'Шешуі', 'data-sol aria-expanded="false"')}${more}</div><div class="sol" hidden>${sol}</div></div><div class="act">${fwd}</div></div>`;
        else h += `<div class="res"><div class="fb ${z.ok ? 'good' : 'bad'}" role="status"><b>${z.ok ? 'Дұрыс' : z.sel == null ? 'Жауап берілмеді' : 'Қате'}</b>${w ? `<p>${T(w.why)}</p>` : ''}</div>
          <details class="sol"${z.ok ? '' : ' open'}><summary class="lnk"><i class="round">${svg('list')}</i><span>Шешуі</span></summary>${sol}</details></div>
          <div class="act">${more}${fwd}</div>`;
      } else h += o.exam ? `<div class="act"><button type="button" class="btn" data-next>${at < Q.length - 1 ? 'Келесі' : 'Тестті аяқтау'}</button></div>` : `<div class="act">${aid(z) ? lk('ask', 'Көмек', 'data-help') : ''}${film.has(z.s, z.t.g) ? lk('film', 'Видео', 'data-film') : ''}<button type="button" class="btn" data-check ${filled(z) ? '' : 'disabled'}>Тексеру</button></div>`;
      body.innerHTML = h;
      const d = $('.dots .at', st); if (d) d.parentNode.scrollLeft = d.offsetLeft - d.parentNode.clientWidth / 2;
      const pop = $('.pop', body), l = pop && $('.opts', body); if (l) l.style.scrollMarginBottom = pop.offsetHeight + 12 + 'px';
    }
    function see(z) {
      const q = z.q, e = q.see, el = $('.lab', st), w = q.type === 'one' && z.sel != null && !z.ok ? q.opts[z.sel] : null, num = w && typeof w.x === 'number' && w.x > 0 ? w.x : null;
      const g = w && e.ghost ? (e.tag || num ? e.ghost(num) : null) : z.ok && e.tag ? e.ghost(null) : null, sp = num && e.stamp ? e.stamp(num) : null;
      el.hidden = false; st.classList.add('live'); flat(false); const sb = $('[data-see]', body); if (sb) sb.remove();
      lab(el, { lab: e.lab, p: e.p, ghost: g, stamp: sp, la: w && !e.tag ? 'дұрысы' : 'есептегі дене', lb: e.tag || 'сенің жауабың', alt: q.q.replace(/\$/g, '') });
      el.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
    }
    function go(i) { const dir = Math.sign(i - at); world.quiet(1); at = i; far = Math.max(far, i); st.classList.remove('live'); st.parentNode.classList.remove('solo'); paint(); scrollTo(0, 0); move.slide(app, dir); }
    function finish() {
      clearInterval(clock); if (stage) lab(null);
      if (o.exam && !review) { Q.forEach((z) => { judge(z); record(z.t.id, z.ok); }); P[o.exam.k] = { ok: Q.filter((z) => z.ok).length, n: Q.length, at: day() }; save(); o.time = Date.now() - t0; review = true; far = Q.length - 1; }
      const bad = Q.filter((z) => !z.ok), good = Q.length - bad.length, c = $('.clock'); if (c) c.textContent = mm(o.time);
      app.style.setProperty('--c', o.color || Q[0].s.color);
      // Тест: алдымен ең әлсіз екі тақырып, қалғаны жиналып тұрады
      const row = (x) => `<li><a href="#/${sabaq.has(x.s) ? 'u/' + x.s.id + (x.g == null ? '' : '/' + x.g) : `t/${x.s.id}/1`}"><b>${esc(x.g == null ? x.s.name : x.s.groups[x.g])}</b><span>${x.l.map((z) => `<i class="${z.ok ? 'ok' : ''}"></i>`).join('')}<span class="sr">${x.k} / ${x.l.length}</span></span></a></li>`;
      const by = o.exam ? (o.exam.per ? stations.map((s) => [s]) : o.exam.l.flatMap((s) => s.groups.map((_, g) => [s, g]))).map(([s, g]) => { const l = Q.filter((z) => z.s === s && (g == null || z.t.g === g)); return { s, g, l, k: l.filter((z) => z.ok).length }; }).filter((x) => x.l.length).sort((a, b) => a.k / a.l.length - b.k / b.l.length) : [], weak = by.filter((x) => x.k < x.l.length).slice(0, 2), rest = by.filter((x) => !weak.includes(x));
      const list = bad.length ? `<ul class="miss">${bad.map((z) => `<li><button type="button" data-go="${Q.indexOf(z)}"><span>${T(z.q.q)}</span>${svg('next')}</button></li>`).join('')}</ul>` : '', fold = (n, k, x) => `<details class="fold"><summary><b>${n}</b><span>${k}</span></summary>${x}</details>`;
      st.classList.remove('live'); flat(false); const won = award(); world.quiet(.350); if (!bad.length || won.length) world.pulse();
      st.innerHTML = `${dots()}<div class="qq end">${won.length ? `<div class="won">${won.map((k) => `<figure>${sticker(k)}<figcaption>${STICKERS[k].name}</figcaption></figure>`).join('')}</div>` : ''}<p class="big"><span data-n>${good}</span><small>/ ${Q.length}</small></p><p class="q">${!bad.length ? 'Бәрі дұрыс.' : good >= Q.length * .6 ? 'Жақсы. Қате кеткендері дәптеріңде, ертең басқа сандармен қайта келеді.' : 'Ережені тағы бір қарап шық. Қате кеткендері ертең басқа сандармен қайта келеді.'}</p></div>`;
      st.querySelector('.at')?.classList.remove('at');
      body.innerHTML = `${!o.exam ? (list ? `<h2>Қате кеткені</h2>${list}` : '') : !weak.length ? `<h2>Тақырыптар бойынша</h2><ul class="by">${rest.map(row).join('')}</ul>` : `<h2>Алдымен осыны қайтала</h2><ul class="by weak">${weak.map(row).join('')}</ul>${rest.length ? fold('Қалған тақырыптар', rest.length, `<ul class="by">${rest.map(row).join('')}</ul>`) : ''}${fold('Қате кеткен есептер', bad.length, list)}`}
        <div class="row">${bad.length ? '<button type="button" class="btn" data-redo>Қателерді қайта шығару</button>' : ''}${o.next ? `<a class="btn${bad.length ? ' alt' : ''}" href="${o.next.h}">Келесі: ${esc(o.next.n)}</a>` : ''}${lk('map', 'Картаға', 'href="#/"')}</div>`; foot($('.row', body)); st.parentNode.classList.toggle('solo', !o.exam && !bad.length);
      snd.count(0, good, good / Q.length, (x) => { const e = $('[data-n]', st); if (e) e.textContent = x; }, 250 + good * 90); if (won.length) snd.play('fanfare', .9, .9);
      review = true; scrollTo(0, 0); app.focus({ preventScroll: true });
    }
    app.onclick = (e) => {
      const b = e.target.closest('button'); if (!b || !app.contains(b)) return; const z = Q[at], d = b.dataset;
      if (d.go != null) { go(+d.go); return; }
      if (d.redo != null) { const bad = Q.filter((x) => !x.ok).map((x) => ({ t: x.t, s: x.s })); quiz({ ...o, exam: false, mix: o.exam || o.mix, items: bad }); scrollTo(0, 0); return; }
      if (d.see != null) { see(z); return; }
      if (d.sol != null) { const s = $('.sol', body), on = s.hidden; s.hidden = !on; b.setAttribute('aria-expanded', on); if (on) s.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); return; }
      if (d.help != null) { sabaq.help(z.s, z.t.g, z.done ? null : z.q); return; }
      if (d.film != null) { film.dialog(z.s, z.t.g); return; }
      if (d.next != null) { if (at < Q.length - 1) go(at + 1); else finish(); return; }
      if (d.check != null) { const y0 = !calm() ? SLIDE.map((q) => { const e = $(q, app); return e ? e.getBoundingClientRect().top : 0; }) : null; judge(z); record(z.t.id, z.ok); paint(); if (y0) SLIDE.forEach((q, i) => { const e = $(q, app), dy = e ? y0[i] - e.getBoundingClientRect().top : 0; if (dy && e.animate) e.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2, .8, .2, 1)' }); }); snd.play(z.ok ? 'good' : 'bad'); if (z.ok) { world.pulse(); move.star($('.opt.good > i', body), $('.dots .at', st)); const m = $('.mark'); if (m) { m.classList.remove('hop'); void m.offsetWidth; m.classList.add('hop'); } } const f = $('.pop', body) ? $('.opts', body) : $('.fb', body); if (f) f.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); return; }
      if (d.i != null && b.classList.contains('opt')) { const i = +d.i; if (z.q.type === 'many') { const l = z.sel || []; z.sel = l.includes(i) ? l.filter((x) => x !== i) : [...l, i]; if (!z.sel.length) z.sel = null; } else z.sel = i; }
      else if (d.m) { const [i, j] = d.m.split(',').map(Number); z.sel = [...(z.sel || z.q.left.map(() => null))]; z.sel[i] = j; } else return;
      const key = d.i != null ? `[data-i="${d.i}"]` : `[data-m="${d.m}"]`; paint(); const f = $(key, body); if (f) f.focus({ preventScroll: true });
    };
    // Компьютерде: A, B, C, D (не 1, 2, 3, 4) таңдайды, Enter тексереді, содан кейін келесіге өтеді. Орыс, қазақ пернетақтасында да солай
    onkey = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return; const el = e.target.closest ? e.target.closest('button, a, summary, video') : null;
      if (e.key === 'Enter') { if (el && !(el.classList.contains('opt') && el.classList.contains('sel'))) return; const b = $('[data-check]:not(:disabled), [data-next]', body); if (b && !e.repeat && !(o.exam && !review && !filled(Q[at]))) { e.preventDefault(); b.click(); } return; }
      const k = /^(?:Key([A-F])|(?:Digit|Numpad)([1-6]))$/.exec(e.code || ''); if (!k || e.repeat || Q[at].q.type === 'match') return;
      const b = $(`.opt[data-i="${k[1] ? k[1].charCodeAt(0) - 65 : k[2] - 1}"]:not(:disabled)`, body); if (b) { e.preventDefault(); b.click(); }
    };
    paint();
  }
  // Сабақ пен болжамдағы жалғыз таңдау да A, B, C (не 1, 2, 3) пернесімен басылады
  const anykey = (e) => {
    const k = /^(?:Key([A-F])|(?:Digit|Numpad)([1-6]))$/.exec(e.code || ''); if (!k || e.repeat || e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
    const b = $(`.body .opt[data-i="${k[1] ? k[1].charCodeAt(0) - 65 : k[2] - 1}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); }
  };
  let onkey = null; document.addEventListener('keydown', (e) => (onkey || anykey)(e));

  function test(x) {
    document.title = x.test + ' | ҰБТ физика';
    world.go(x.go, true); const r = rng(Date.now() % 1e9), some = (s, l, k) => r.shuffle(l).slice(0, k).map((t) => ({ t, s }));
    const pick = () => { const l = r.shuffle(x.l.flatMap((s) => s.groups.map((_, g) => some(s, group(s, g), 2)))); return [...l.map((y) => y[0]), ...l.map((y) => y[1])].slice(0, 15); };
    const items = r.shuffle(x.per ? x.l.flatMap((s, i) => some(s, s.tasks, x.per[i])) : pick()).sort((a, b) => a.t.lvl - b.t.lvl);
    quiz({ title: x.test, exam: x, items, color: '#FFD98A' });
  }
  function repeat() {
    const l = due().length ? due() : book();
    if (!l.length) { location.replace('#/me'); return false; }
    document.title = 'Қате дәптері | ҰБТ физика';
    quiz({ title: 'Қате дәптері', mix: true, items: l.map((q) => byId[q.id]), back: '#/me' });
  }

  /* ---------- Менің жолым ---------- */
  function me() {
    document.title = 'Менің жолым | ҰБТ физика';
    const days = Object.keys(P.log).sort(), N = ALL.length, m = mastered(), b = book(), d = due();
    app.className = 'st'; app.style.setProperty('--c', '#FFD98A'); world.go(0); world.quiet(1);
    const D0 = (x) => Math.round((Date.parse(x) - Date.parse(days[0])) / 864e5);
    let g = '', say = 'Алғашқы есебіңді шығар, нүктең сонда қозғала бастайды.';
    if (days.length && m) {
      const pts = [[0, 0], ...days.map((x) => [D0(x) + 1, P.log[x].m || 0])], last = pts.at(-1), wk = pts.filter((p) => p[0] >= last[0] - 7)[0], v = (last[1] - wk[1]) / Math.max(1, last[0] - wk[0]), left = v > 0 ? Math.ceil((N - last[1]) / v) : null;
      const X = Math.max(7, last[0] + Math.min(left ?? 3, 14)), W = 360, H = 250, px = (x) => 34 + x / X * (W - 50), py = (y) => H - 34 - y / N * (H - 60);
      const e = left != null ? [Math.min(X, last[0] + left), Math.min(N, last[1] + v * (X - last[0]))] : null;
      g = `<svg class="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="Меңгерген есептер саны күн бойынша"><path d="M34 ${py(N)}H${W - 10}" class="gl"/><text x="${W - 10}" y="${py(N) - 8}" text-anchor="end">барлығы ${N} есеп</text><path d="M34 14V${H - 34}H${W - 8}" class="ax"/><text x="${W - 8}" y="${H - 12}" text-anchor="end">күн</text>
        ${e ? `<path d="M${px(last[0])} ${py(last[1])}L${px(e[0])} ${py(e[1])}" class="ln next"/>` : ''}<path d="${pts.map((p, i) => `${i ? 'L' : 'M'}${px(p[0])} ${py(p[1])}`).join('')}" class="ln"/><circle cx="${px(last[0])}" cy="${py(last[1])}" r="10" class="me"/></svg>`;
      say = m >= N ? 'Барлық есепті меңгердің.' : left == null ? 'Соңғы күндері нүктең орнында тұр.' : days.length < 2 ? 'Ертең тағы шығарсаң, жылдамдығың дәлірек көрінеді.' : `Жылдамдығың: күніне ${fmt(v)} есеп. Осы қарқынмен ${left} күнде бәрін бітіресің.`;
    }
    app.innerHTML = bar('Менің жолым') + `<div class="split"><section class="stage ask"><div class="me-top">${face()}<b>${esc(first())}</b><button type="button" class="sw" role="switch" aria-checked="${!move.off}" data-calm><span>Анимация</span><i></i></button></div><div class="qq"><p class="big">${m}<small>/ ${N}</small></p>${g}<p class="q">${say}</p></div></section><section class="sheet"><div class="body"><h2>Стикерлер</h2><ul class="album">${Object.keys(STICKERS).map((k) => { const x = STICKERS[k], s = stations.find((y) => y.stk === k), e = SECS.find((y) => y.stk === k), own = P.stk[k]; return `<li class="${own ? 'own' : ''}">${sticker(k)}<b>${x.name}</b><small>${own ? 'сенікі' : s ? esc(s.name) : e ? e.test + 'нде 10 дұрыс' : x.at + ' есеп'}</small></li>`; }).join('')}</ul><div class="book"><h2>Қате дәптері</h2>
      ${b.length ? `<p class="lead">Қате кеткен есеп 1, 3 және 7 күннен кейін басқа сандармен қайта келеді.</p><ul class="nb">${[base, ...stations].map((s) => { const l = b.filter((q) => byId[q.id].s === s); return l.length ? `<li style="--n:${s.color}"><i></i><b>${esc(s.name)}</b><span>${l.length}</span></li>` : ''; }).join('')}</ul><a class="btn" href="#/due">${d.length ? 'Бүгінгісін шығару: ' + d.length : 'Қазір қайталау'}</a>` : '<p class="lead">Әзірге бос. Қате кеткен есептер осында жиналады.</p><a class="btn" href="#/">Картаға</a>'}</div></div></section></div>`; foot($('.book'));
    $('[data-calm]').onclick = (e) => { const b = e.currentTarget, on = b.getAttribute('aria-checked') !== 'true'; move.set(!on); b.setAttribute('aria-checked', on); world.quiet(1); };
  }

  const film = window.UBT.film({ app, $, T, esc, bar, svg, world, save, prog: () => P, calm, sceneOf, SECS, tabs: tabsOf, lk, foot });
  const sabaq = window.UBT.sabaq({ app, $, T, task, esc, bar, svg, lab, graph, world, save, prog: () => P, held, group, quiz, calm, move, sceneOf, cover, rng, snd, tabs: tabsOf, film, lk, foot, bye: (f) => { leave = f; } });

  /* ---------- Бағыт және есік ---------- */
  // Ашық тұрған қойынды ескі нұсқада қалып қоймасын: жаңасы шықса, келесі бетке өткенде өзі жаңарады
  const MINE = +(/[?&]v=(\d+)/.exec((document.currentScript || {}).src || '') || [])[1] || 0; let newer = 0, asked = 0;
  const peek = () => { if (!MINE || document.hidden || Date.now() - asked < 6e4) return; asked = Date.now(); fetch('index.html', { cache: 'no-store' }).then((r) => (r.ok ? r.text() : '')).then((t) => { newer = +(/app\.js\?v=(\d+)/.exec(t) || [])[1] || 0; }).catch(() => {}); };
  const renew = () => { if (newer <= MINE) return false; try { if (sessionStorage.getItem('ubt-v') === String(newer)) return false; sessionStorage.setItem('ubt-v', newer); } catch (e) { return false; } location.replace(location.pathname + '?v=' + newer + location.hash); return true; };
  document.addEventListener('visibilitychange', peek);
  // Ауысу бағыты: тереңге не алға кірсе 1, қайтса -1. Сабақ қадамында алтын жұлдыз ескі қадамнан жаңасына ұшады
  let was = null;
  const spot = () => { const [, a, b, c, e] = location.hash.split('/'); return { a: a || '', b, c, e, deep: !a ? 0 : (a === 'u' && c) || (a === 't' && e) ? 2 : a === 't' || a === 'u' || (a === 'v' && b) ? 1 : .5, tab: a === 'u' ? 0 : a === 'v' ? 2 : c === '1' ? 3 : c === '2' ? 4 : 1 }; };
  function shift(from, land, hadStep) {
    const to = was = spot(); if (!from) return; const step = $('.rail [aria-current] i', app), step0 = step && hadStep != null ? app.querySelectorAll('.rail i')[hadStep] : null, k = step ? [...app.querySelectorAll('.rail i')].indexOf(step) : -1;
    const dir = step0 && k !== hadStep ? Math.sign(k - hadStep) : to.deep !== from.deep ? Math.sign(to.deep - from.deep) : to.deep === 1 && to.b === from.b ? Math.sign(to.tab - from.tab) : +(to.c || 0) < +(from.c || 0) ? -1 : 1;
    if (to.a) move.slide(app, dir); if (step0 && step0 !== step) move.star(step0, step);
    const s = stations.find((x) => x.id === (to.b || from.b)); if (s) land(s.stk);
  }
  function route(ev) {
    if (renew()) return; peek();
    const from = ev === true ? null : was, land = move.grab(app), at = $('.rail [aria-current]', app), hadStep = at && from && from.a === 'u' ? [...at.parentNode.children].indexOf(at) : null, same = () => from && spot().b === from.b && spot().c === from.c;
    if (leave) { leave(); leave = null; }
    if (stage) { stage.stop(); stage = null; }
    app.onclick = null; onkey = null; app.removeAttribute('style');
    const [, a, b, c, e] = location.hash.split('/'), s = stations.find((x) => x.id === b);
    const done = () => { if (location.hash.endsWith('/next')) return; if (a) { scrollTo(0, 0); app.focus({ preventScroll: true }); } if (ev === true) was = spot(); else shift(from, land, same() ? hadStep : null); };
    if (a === 'u' && b === base.id) { if (c === 'next' && ALL.some((x) => P.q[x.t.id])) { location.replace(base.then.h + '/next'); return; } sabaq.route(base, c, e); done(); return; }
    if (a === 't' && s) station(s, Math.min(2, Math.max(0, +c || 0)), e == null || e === '' ? null : Math.min(5, Math.max(0, +e || 0)));
    else if (a === 'u' && s && sabaq.has(s)) { P.last = s.id; sabaq.route(s, c, e); } else if (a === 'v') { if (s) { P.last = s.id; leave = film.page(s, c, e); } else film.all(); } else if (a === 'test') test(SECS.find((x) => x.id === b) || SECS[0]); else if (a === 'due') { if (repeat() === false) return; } else if (a === 'me') me(); else home();
    done();
  }
  let fromHub = false;
  try { const r = new URL(document.referrer); if (r.origin === location.origin && r.pathname.startsWith('/Groowin-hub')) sessionStorage.setItem('ubt-hub', '1'); fromHub = !!sessionStorage.getItem('ubt-hub'); } catch (e) { /* referrer жоқ */ }

  function door(kind) {
    removeEventListener('hashchange', route); if (stage) { stage.stop(); stage = null; } app.onclick = null; app.className = 'door';
    const v = { wait: ['Ашылып жатыр…', ''], signin: ['Аккаунтыңа кір', '<button type="button" class="btn" data-in>Google арқылы кіру</button>'], closed: ['Әзірге жабық', '<p>Дайындық жасалып жатыр. Бұл аккаунтқа рұқсат берілмеген.</p>'], offline: ['Байланыс жоқ', '<button type="button" class="btn" data-re>Қайта көру</button>'] }[kind];
    world.go(0); world.quiet(0); app.innerHTML = `<div>${sticker('orda')}<b>ҰБТ физика</b><h1>${v[0]}</h1>${v[1]}</div>`;
    const i = $('[data-in]'), r = $('[data-re]'); if (i) i.onclick = () => window.Groowin.signIn(); if (r) r.onclick = () => location.reload();
  }
  // Лендинг: кірмеген адамға әрқашан, кіргенге алғаш рет қана ашылады
  const land = () => { location.replace('zymyran.html'); };
  const fresh = () => { try { return !localStorage.getItem('ubt-zymyran'); } catch (e) { return false; } };
  const open = () => { load(); addEventListener('hashchange', route); route(); };
  // Есік: хабқа рұқсаты бар аккаунт қана кіреді. Бұл — есік, құлып емес: беттің коды ашық репода тұр
  async function boot() {
    if (location.hostname !== 'groowin.github.io') { open(); return; }
    if (!window.Groowin) { door('offline'); return; }
    if (!location.hash && (!window.Groowin.user || fresh())) { land(); return; }
    let ok = null; try { const c = JSON.parse(localStorage.getItem('groowin-gate')); ok = c && c.ok && Date.now() - (c.at || 0) < 30 * 864e5; } catch (e) { /* рұқсат кэші жоқ */ }
    const g = window.Groowin.init('ubt'); store = window.Groowin.store;
    document.addEventListener('groowin:app-synced', (e) => { if ((e.detail.keys || []).includes('app:ubt:progress')) { load(); if (/^#?\/?$|^#\/me/.test(location.hash)) route(true); } });
    const early = ok && window.Groowin.user; if (early) open(); else door('wait');
    const r = await g;
    if (r.allowed) { if (!early) open(); else if (boss()) { document.querySelectorAll('.dots button').forEach((b) => { b.disabled = false; }); const k = $('[data-skip]'); if (k) k.hidden = false; } } else if (r.user) door('closed'); else if (!window.Groowin.user) door('signin'); else if (!early) door('offline');
  }
  if (!window.UBT_TEST) { document.body.insertAdjacentHTML('beforeend', window.UBT.stickerDefs); world.init(); boot(); }
})();
