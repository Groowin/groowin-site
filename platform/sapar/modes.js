// Сапар: рефлекс дуэлі, 3D Қыран ұшуы, 3D Нысана. Сұрағы кез келген пәннің жинағынан алынады.
window.SAPAR_MODES = A => {
  const { btn, ic, img, NF, clamp, snd, GAMES, still } = A, R = Math.random, L4 = 'ABCD';
  const div = (c, ...n) => { const d = el('div', c); d.append(...n); return d; };
  const sbar = (box, score, cur, NT) => { box.replaceChildren(); score.forEach((s, t) => { const b = el('span', t === cur ? 'on' : ''); b.style.setProperty('--c', QCOL[t]); b.append(el('i'), (NT > 1 ? TNAME[t] : 'Сынып') + ' ', el('b', '', String(s))); box.appendChild(b); }); };
  // бастау беті: ереже қысқа, басқару түсінікті
  function intro(j, i, g, lines, begin) {
    const w = el('div', 'sp-paper sp-mid sp-rule'); w.append(ic(GAMES[g][2]), el('small', 'sp-kick', GAMES[g][0]), el('h2', 'qh-h', j.stops[i].t || GAMES[g][0])); const u = el('ul', 'sp-tasks'); lines.forEach(t => u.appendChild(el('li', '', t))); w.append(u, A.go('Бастау', begin)); A.set(w); A.onClose = () => A.map(j);
  }
  // қорытынды: жеңімпаз, ұпай, қайта талдайтын сұрақтар
  function finish(j, i, g, cfg, again, r) {
    const NT = r.score.length, o = r.score.map((_, t) => t).sort((a, b) => r.score[b] - r.score[a]), w = el('div', 'sp-paper sp-mid sp-fin'), tie = NT > 1 && r.score[o[0]] === r.score[o[1]]; A.cnt(''); A.scene('dala');
    w.append(img('tale/cup.webp', 'sp-cup'), el('small', 'sp-kick', GAMES[g][0] + (j.stops[i].t && j.stops[i].t !== GAMES[g][0] ? ' · ' + j.stops[i].t : '')), el('h2', 'qh-h', NT === 1 ? r.score[0] + ' ұпай жиналды' : tie ? 'Тең нәтиже' : TNAME[o[0]] + ' команда жеңді'));
    o.forEach(t => { const x = el('div', 'sp-tr'), c = el('i', 'sp-tc'); c.style.background = QCOL[t]; x.append(c, el('span', 'n', NT > 1 ? TNAME[t] + ' команда' : 'Сынып'), el('span', 'qh-s', r.note[t]), el('b', '', String(r.score[t]))); w.appendChild(x); });
    if (r.miss.length) { const b = el('div', 'sp-miss'); b.appendChild(el('h3', '', 'Қайта талдайтын сұрақтар')); r.miss.slice(0, 6).forEach(q => { const x = el('div', ''); x.append(el('span', '', q.t), el('b', '', q.o[q.c])); b.appendChild(x); }); w.appendChild(b); }
    const d = el('div', 'sp-dock'); d.append(btn('qh-btn2', 'Қайта ойнау', again), btn('qh-btn2', A.leave(j), () => A.map(j)), el('span', 'sp-dt', ''), A.go(A.done1(j, i), () => A.complete(j, i, r.acc, g))); A.onClose = () => A.map(j); A.set(w, d); snd.open(); if (!A.isTale()) try { confetti(); } catch { }
    try { sb.from('quiz_runs').insert({ quiz_id: (/^q:(.+)/.exec(j.stops[i].src || '') || [])[1] || null, title: ((j.stops[i].t || 'Қысқа ойын') + ' (' + GAMES[g][0] + ')').slice(0, 120), players: NT, results: o.map(t => ({ n: NT > 1 ? TNAME[t] + ' команда' : 'Сынып', s: r.score[t], ok: r.ok[t] })) }).then(() => { }, () => { }); } catch { }
  }
  const guard = (j, stop, live) => { A.onClose = async () => { if (live() && !(await ask(A.stopQ(j)))) return; stop(); A.map(j); }; };

  // ---------- Рефлекс дуэлі ----------
  function duel(j, i, cfg, Q0) {
    const X = cfg.dk === 'x' || !Q0.length, step = [0, 1900, 1350, 950][cfg.spd] || 1350, lim = cfg.min ? Math.max(3, Math.floor(cfg.min * 60 / (X ? 9 : 24))) : 40, N = X ? Math.min(cfg.min ? lim : 9, 15) : Math.min(Q0.length, lim); A.scene('dala'); A.chip('Рефлекс дуэлі'); A.cnt('');
    let n = -1, ph = '', cur = -1, tm = 0, t0 = 0, score = [0, 0], best = [9999, 9999], ok = [0, 0], miss = [], locked = [0, 0], dead = false, flashes = 0, last = -1, ans = 0; const pads = [], w = el('div', 'sp-duel'), qb = el('div', 'sp-paper sp-dq'), mid = el('div', 'sp-dm'), card = el('div', 'sp-fl'), sub = el('p', 'sp-fs', ''), dk = el('div', 'sp-dock');
    mid.append(card, sub); [0, 1].forEach(t => { const p = btn('sp-drum', undefined), f = el('span', 'skin'); p.style.setProperty('--c', QCOL[t]); p.setAttribute('aria-label', TNAME[t] + ' дабыл'); f.append(el('b', '', '0')); p.append(f, el('em', '', TNAME[t]), el('small', '', '')); p.onpointerdown = e => { e.preventDefault(); hit(t); }; pads.push(p); });
    const key = e => { const t = { KeyA: 0, KeyL: 1 }[e.code]; if (t === undefined || e.repeat) return; e.preventDefault(); hit(t); }, stop = () => { dead = true; clearTimeout(tm); removeEventListener('keydown', key); };
    const say = (t, m) => { pads[t].lastChild.textContent = m; }, upd = () => pads.forEach((p, t) => { p.querySelector('b').textContent = score[t]; });
    const later = (f, ms) => { clearTimeout(tm); tm = setTimeout(() => { if (!dead && w.isConnected) f(); }, ms); };
    function next() {
      if (++n >= N) { stop(); const played = ok[0] + ok[1]; return finish(j, i, 'duel', cfg, () => duel(j, i, cfg, Q0), { score, ok, miss, acc: X ? -1 : Math.round(100 * played / N), note: best.map(b => b < 9999 ? 'ең жылдамы ' + NF(b / 1000, 2) + ' с' : '') }); }
      ph = 'wait'; cur = -1; flashes = 0; last = -1; locked = [0, 0]; pads.forEach((p, t) => { p.classList.remove('win', 'bad', 'off'); say(t, ''); }); A.cnt((n + 1) + ' / ' + N); card.className = 'sp-fl'; dk.replaceChildren(el('span', 'sp-dt', X ? '«СОҚ!» шыққанда ғана соғыңдар. Басқа сөзге алданба.' : 'Пернетақтада: сол жақ A, оң жақ L.'), btn('qh-btn2', 'Аяқтау', () => { n = N; next(); })); A.prim = null;
      if (X) { qb.hidden = true; card.textContent = 'Дайын бол'; sub.textContent = ''; ans = 0; return later(flash, 1200 + R() * 1200); }
      const q = Q0[n]; qb.hidden = false; qb.replaceChildren(el('div', 'sp-qt', q.t)); if (q.img) qb.appendChild(img(q.img, 'qh-img')); card.textContent = 'Оқыңдар…'; sub.textContent = 'Нұсқалар кезекпен шығады. Дұрысы шыққанда соқ.'; ans = q.c; later(flash, 2200 + q.t.length * 38);
    }
    const WRONG = ['ТҰР', 'КҮТ', 'САҚ БОЛ', 'ДАЙЫНДАЛ', 'ТОҚ!', 'СОҚПА!'];
    function flash() {
      ph = 'go'; flashes++; let txt; if (X) { const good = flashes > 1 && R() < .34 || flashes > 7; cur = good ? 0 : 1; do { txt = good ? 'СОҚ!' : WRONG[Math.floor(R() * WRONG.length)]; } while (!good && txt === card.textContent); }
      else { const q = Q0[n], must = flashes === q.o.length * 2 + 2; let k; do { k = must ? q.c : Math.floor(R() * q.o.length); } while (k === last || flashes === 1 && k === q.c && q.o.length > 2); last = cur = k; txt = q.o[k]; }
      t0 = performance.now(); card.textContent = txt; card.className = 'sp-fl on'; void card.offsetWidth; card.classList.add('pop'); card.classList.toggle('long', txt.length > 18); snd.step(); const d = X ? step * (.7 + R() * .5) : step + Math.min(900, txt.length * 22);
      later(() => { if (cur === ans && ph === 'go') { if (X) return flash(); if (flashes >= Q0[n].o.length * 2 + 2) return over(-1); } flash(); }, d);
    }
    function hit(t) {
      const p = pads[t]; p.classList.remove('beat'); void p.offsetWidth; p.classList.add('beat'); snd.ground(); if (ph !== 'go' || locked[t]) return; const ms = Math.round(performance.now() - t0);
      if (cur === ans) { score[t]++; ok[t]++; best[t] = Math.min(best[t], ms); say(t, NF(ms / 1000, 2) + ' с'); upd(); return over(t); }
      locked[t] = 1; p.classList.add('off'); say(t, 'Ерте! Келесіні күт'); snd.bad(); setTimeout(() => { if (dead || ph !== 'go') return; locked[t] = 0; p.classList.remove('off'); say(t, ''); }, step * 1.8);
    }
    function over(t) {
      ph = 'done'; clearTimeout(tm); if (t >= 0) { pads[t].classList.add('win'); snd.ok(); } else { snd.bad(); } if (!X) { card.textContent = Q0[n].o[ans]; card.classList.toggle('long', Q0[n].o[ans].length > 18); if (t < 0) miss.push(Q0[n]); } card.classList.remove('pop'); card.classList.add('right'); sub.textContent = t >= 0 ? TNAME[t] + ' жылдамырақ болды' : 'Ешкім үлгермеді. Дұрысы осы.';
      dk.replaceChildren(el('span', 'sp-dt', ''), btn('qh-btn2', 'Аяқтау', () => { n = N; next(); }), A.go(n + 1 >= N ? 'Қорытынды' : 'Келесі', next)); if (X) later(next, 2000);
    }
    w.append(pads[0], div('sp-dc', qb, mid), pads[1]); guard(j, stop, () => n >= 0 && !dead);
    intro(j, i, 'duel', X ? ['Тақтаға екі оқушы шығады, әрқайсысының өз дабылы бар.', '«СОҚ!» деген сөз шыққан сәтте дабылды бірінші соққан ұпай алады.', 'Басқа сөзге соқсаң, сәл уақытқа бұғатталасың.'] : ['Тақтаға екі оқушы шығады, әрқайсысының өз дабылы бар.', 'Нұсқалар кезекпен шығады. Дұрысы көрінген сәтте соқ.', 'Қате нұсқаға соқсаң, сәл уақытқа бұғатталасың.'], () => { A.set(w, dk); guard(j, stop, () => !dead); addEventListener('keydown', key); upd(); next(); });
  }

  // ---------- 3D ойындарға ортақ қабат ----------
  const tod = () => { const h = new Date().getHours(); return h < 6 || h > 20 ? 'night' : h > 17 ? 'dusk' : 'day'; };
  function stage3(j, name) {
    A.scene('valley'); A.chip(name); A.cnt(''); const w = el('div', 'sp-g3'), cv = el('div', 'sp-cv'), hud = el('div', 'sp-paper sp-h3'), q = el('div', 'sp-qt'), bar = el('div', 'qh-bar'), f = el('i'), os = el('div', 'sp-oc'), sb3 = el('div', 'sp-sb'), toast = el('div', 'sp-to'), dk = el('div', 'sp-dock'); bar.appendChild(f); hud.append(q, bar, os); w.append(cv, sb3, hud, toast); toast.hidden = true; return { w, cv, hud, q, f, os, sb3, toast, dk };
  }
  const load3 = () => import(new URL('sapar/g3d.js?v=' + (window.SAPAR_VER || '1'), location.href).href);
  const no3d = (j, e) => { console.warn(e); const w = el('div', 'sp-paper sp-mid'); w.append(el('h2', 'qh-h', '3D ашылмады'), el('p', 'qh-s', 'Бұл құрылғы не браузер 3D графиканы көрсете алмады. Басқа ойынды таңда.'), A.go('Артқа', () => A.map(j))); A.onClose = () => A.map(j); A.set(w); };
  const chips = (S, q, click) => { S.os.replaceChildren(...q.o.map((t, k) => { const b = btn('sp-oc1', undefined, () => click && click(k)); b.style.setProperty('--c', QCOL[k]); b.append(el('i', '', L4[k]), el('span', '', t)); return b; })); S.os.style.setProperty('--n', q.o.length); };
  const limit = (cfg, per, Q) => Q.slice(0, cfg.min ? Math.max(2, Math.floor(cfg.min * 60 / per)) : 40);

  // ---------- Қыран ұшуы ----------
  function eagle(j, i, cfg, Q0) {
    const sec = [0, 14, 10, 7][cfg.spd] || 10, NT = clamp(cfg.nt, 1, 4), Q = limit(cfg, sec + 6, Q0), S = stage3(j, 'Қыран ұшуы'), score = Array(NT).fill(0), ok = Array(NT).fill(0), str = Array(NT).fill(0), miss = []; let n = -1, E = null, dead = false, paused = false, tm = 0, wait = 0;
    const team = () => n % NT, stop = () => { dead = true; clearTimeout(tm); E && E.dispose(); E = null; }, run = async () => {
      A.set(el('p', 'qh-s sp-load', 'Табиғат салынып жатыр…')); guard(j, stop, () => n >= 0 && !dead); let G; try { G = await load3(); if (dead) return; A.set(S.w, S.dk); E = await G.eagle(S.cv, { season: A.season(), tod: tod(), still, onPass: pass, onItem: () => { score[team()] += 10; snd.key(); paint(); }, onLane: l => [...S.os.children].forEach((b, k) => b.classList.toggle('on', k === l)), onTime: (s, k) => { S.f.style.transform = 'scaleX(' + clamp(k, 0, 1) + ')'; } }); } catch (e) { stop(); return no3d(j, e); } if (dead) { E.dispose(); return; } window.__sp3 = E; dock(); next();
    };
    const paint = () => sbar(S.sb3, score, n < 0 ? -1 : team(), NT);
    const dock = () => { const p = btn('qh-btn2', paused ? '▶ Жалғастыру' : '⏸ Кідірту', () => { paused = !paused; E && E.pause(paused); p.textContent = paused ? '▶ Жалғастыру' : '⏸ Кідірту'; if (wait) { clearTimeout(tm); if (!paused) tm = setTimeout(next, 1600); } }); S.dk.replaceChildren(p, el('span', 'sp-dt', 'Бағыт: ← → пернелері не экранды басып ұста'), btn('qh-btn2', 'Аяқтау', end)); };
    function end() { const m = Math.max(0, n + (wait ? 1 : 0)); stop(); finish(j, i, 'eagle', cfg, () => eagle(j, i, cfg, Q0), { score, ok, miss, acc: m ? Math.round(100 * ok.reduce((a, b) => a + b, 0) / m) : 0, note: ok.map(v => v + ' дұрыс') }); }
    function next() { wait = 0; if (dead) return; if (n + 1 >= Q.length) { n++; return end(); } n++; const q = Q[n]; S.toast.hidden = true; S.q.textContent = (NT > 1 ? TNAME[team()] + ': ' : '') + q.t; chips(S, q, k => E.to(k)); A.cnt((n + 1) + ' / ' + Q.length); paint(); E.gate(q.o, sec + Math.min(4, q.t.length / 40)); snd.step(); }
    function pass(l) { const q = Q[n], t = team(), good = l === q.c; E.mark(l, q.c); [...S.os.children].forEach((b, k) => { b.classList.remove('on'); b.classList.add(k === q.c ? 'ok' : 'dim'); }); if (good) { str[t]++; ok[t]++; const p = 100 + 20 * (str[t] - 1); score[t] += p; snd.ok(); S.toast.textContent = 'Дұрыс! +' + p; } else { str[t] = 0; miss.push(q); snd.bad(); S.toast.textContent = 'Дұрысы: ' + q.o[q.c]; } S.toast.className = 'sp-to ' + (good ? 'ok' : 'bad'); S.toast.hidden = false; paint(); wait = 1; tm = setTimeout(next, good ? 2600 : 4200); }
    A.scene('valley'); intro(j, i, 'eagle', ['Бүркіт өзен бойымен өзі ұшады, сен бағытын ғана бұрасың.', 'Дұрыс жауап жазылған қақпадан өт.', 'Жолдағы алтын қауырсын да ұпай қосады.' + (NT > 1 ? ' Командалар кезектеседі.' : '')], run);
  }

  // ---------- Нысана ----------
  function aim(j, i, cfg, Q0) {
    const sec = [0, 40, 25, 15][cfg.spd] || 25, NT = clamp(cfg.nt, 1, 4), Q = limit(cfg, sec * .6 + 8, Q0), S = stage3(j, 'Нысана'), score = Array(NT).fill(0), ok = Array(NT).fill(0), miss = [], ret = el('div', 'sp-ret'); let n = -1, E = null, dead = false, paused = false, left = 0, ph = '', iv = 0, last = 0; S.w.appendChild(ret);
    const team = () => n % NT, stop = () => { dead = true; clearInterval(iv); E && E.dispose(); E = null; }, paint = () => sbar(S.sb3, score, n < 0 ? -1 : team(), NT);
    const run = async () => {
      A.set(el('p', 'qh-s sp-load', 'Алаң дайындалып жатыр…')); guard(j, stop, () => n >= 0 && !dead); try { const G = await load3(); if (dead) return; A.set(S.w, S.dk); E = await G.aim(S.cv, { season: A.season(), tod: tod(), still, onAim: (x, y, p) => { ret.style.left = x * 100 + '%'; ret.style.top = y * 100 + '%'; ret.style.setProperty('--p', 1 - p * .5); }, onShoot: () => snd.bow(), onHit: hit, onMiss: () => { snd.ground(); if (ph === 'q') { S.toast.className = 'sp-to'; S.toast.textContent = 'Мүлт кетті. Тағы ат!'; S.toast.hidden = false; setTimeout(() => { if (ph === 'q') S.toast.hidden = true; }, 1200); } } }); } catch (e) { stop(); return no3d(j, e); } if (dead) { E.dispose(); return; } window.__sp3 = E;
      iv = setInterval(() => { const t = performance.now(), d = t - last; last = t; if (ph !== 'q' || paused) return; left -= d; S.f.style.transform = 'scaleX(' + clamp(left / sec / 1000, 0, 1) + ')'; if (left <= 0) hit(-1, 0); }, 100); next();
    };
    const dock = m => { const p = btn('qh-btn2', paused ? '▶ Жалғастыру' : '⏸ Кідірту', () => { paused = !paused; E && E.pause(paused); p.textContent = paused ? '▶ Жалғастыру' : '⏸ Кідірту'; }); S.dk.replaceChildren(...(m ? [] : [p]), el('span', 'sp-dt', m ? '' : 'Нысананы басып ұста да, жібер'), btn('qh-btn2', 'Аяқтау', end), ...(m ? [m] : [])); if (!m) A.prim = null; };
    function end() { const m = n + (ph === 'done' ? 1 : 0); stop(); finish(j, i, 'aim', cfg, () => aim(j, i, cfg, Q0), { score, ok, miss, acc: m > 0 ? Math.round(100 * ok.reduce((a, b) => a + b, 0) / m) : 0, note: ok.map(v => v + ' дұрыс') }); }
    function next() { if (dead) return; if (n + 1 >= Q.length) return end(); n++; const q = Q[n]; ph = 'q'; left = sec * 1000; last = performance.now(); S.toast.hidden = true; ret.hidden = false; S.q.textContent = (NT > 1 ? TNAME[team()] + ': ' : '') + q.t; chips(S, q); A.cnt((n + 1) + ' / ' + Q.length); paint(); E.set(q.o, cfg.mv ? n < 2 ? 1 : 2 : 0); dock(); snd.step(); }
    function hit(k, ring) { if (ph !== 'q') return; ph = 'done'; const q = Q[n], t = team(), good = k === q.c; ret.hidden = true; E.reveal(q.c, k); [...S.os.children].forEach((b, z) => b.classList.add(z === q.c ? 'ok' : 'dim')); if (k >= 0) snd.hit(); if (good) { const p = 50 + ring * 10; score[t] += p; ok[t]++; setTimeout(() => snd.ok(), 200); S.toast.textContent = 'Дұрыс! +' + p; } else { miss.push(q); setTimeout(() => snd.bad(), 200); S.toast.textContent = (k < 0 ? 'Уақыт бітті. ' : '') + 'Дұрысы: ' + q.o[q.c]; } S.toast.className = 'sp-to ' + (good ? 'ok' : 'bad'); S.toast.hidden = false; paint(); dock(A.go(n + 1 >= Q.length ? 'Қорытынды' : 'Келесі сұрақ', next)); }
    A.scene('valley'); intro(j, i, 'aim', ['Дұрыс жауап жазылған нысананы тап.', 'Басып ұстап көзде, жібергенде жебе ұшады.', 'Ортасына жақын тисе, ұпай көбірек.' + (NT > 1 ? ' Командалар кезектеседі.' : '')], run);
  }
  return { duel, eagle, aim };
};
