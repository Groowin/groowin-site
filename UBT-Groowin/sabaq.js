/*
  Сабақ: есеп тобын бес қадаммен үйретеді. Мазмұны sabaq/<аялдама>.js-те, форматы сол файлдың басында.
    Көр → Түсін → Бірге шығар → Көмекпен шығар → Өзің шығар (бұрынғы сегіз есеп)
  Бағыттар: #/u/<аялдама> тізім, #/u/<аялдама>/next келесі сабақ, #/u/<аялдама>/<топ>[/<қадам>].
  Прогресс P.les['speed.2'] = аяқталған қадам саны (0..4). Бесінші қадам топ меңгерілгенде жабылады.
  help(s, g, first): есеп үстінде ашылатын терезе. Есептің өзі, сандары мен таңдаған жауабы орнында қалады.
*/
(function () {
  const STEPS = ['Көр', 'Түсін', 'Бірге шығар', 'Көмекпен шығар', 'Өзің шығар'];
  window.UBT.sabaq = function (kit) {
    const { app, $, T, task, esc, bar, svg, lab, graph, world, save, prog, held, group, quiz, calm, move, sceneOf, cover, rng, snd, film, bye, lk } = kit, L = window.UBT.lessons || {};
    const has = (s, g) => !!(L[s.id] && (g == null || L[s.id][g])), key = (s, g) => s.id + '.' + g, at = (s, g) => (prog().les || {})[key(s, g)] || 0;
    const next = (s) => { const g = s.groups.findIndex((_, i) => !held(s, i)); return g < 0 ? null : g; };
    const mark = (s, g, k) => { const P = prog(); P.les = P.les || {}; if ((P.les[key(s, g)] || 0) < k) { P.les[key(s, g)] = k; save(); } };
    // Телефонда батырма экранның астында тұр, сондықтан соның үстіндегі сөзді (say) көрсетеміз
    const show = (el, say) => { el = say && innerWidth < 900 ? say : el; if (el) el.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); };
    const back = (s) => '#/u/' + s.id;

    /* ---------- Сабақтар тізімі ---------- */
    const rows = (s, cur) => `<ul class="sets">${s.groups.map((n, g) => {
      const k = held(s, g) ? 5 : at(s, g); return `<li><a href="#/u/${s.id}/${g}"${g === cur ? ' class="cur"' : ''}><span><b>${esc(n)}</b><span class="beads">${STEPS.map((_, i) => `<i class="${i < k ? 'ok' : ''}"></i>`).join('')}</span><span class="sr">${k} / 5 қадам</span></span>${svg('next')}</a></li>`; }).join('')}</ul>`;
    function list(s) {
      world.go(sceneOf(s)); world.quiet(.75); document.title = s.name + ': сабақтар | ҰБТ физика';
      app.className = 'st'; app.style.setProperty('--c', s.color);
      app.innerHTML = bar(s.name) + `<div class="split"><section class="stage cover">${cover(s)}</section><section class="sheet">${kit.tabs(s, -1)}<div class="body"><h2>Сабақтар</h2>${rows(s, next(s))}</div></section></div>`;
    }

    /* ---------- Бір қадам ---------- */
    const rail = (s, g, k) => `<nav class="rail" aria-label="Сабақ қадамдары">${STEPS.map((n, i) => `<a href="#/u/${s.id}/${g}/${i}" class="${i < at(s, g) || (i === 4 && held(s, g)) ? 'ok' : ''}"${i === k ? ' aria-current="step"' : ''} aria-label="${i + 1}-қадам: ${n}"><i>${i + 1}</i></a>`).join('')}</nav>`;
    const chain = (l) => l.map(([a, b]) => `<li>${a ? `<b>${T(a)}</b>` : ''}<span>${T(b)}</span></li>`).join('');
    const rule = (r) => `<div class="rule"><p class="f${r.long ? ' long' : ''}">${T(r.f)}</p><dl>${r.legend.map(([a, b]) => `<div><dt>${T(a)}</dt><dd>${T(b)}</dd></div>`).join('')}</dl></div>`;

    function open(s, g, k) {
      const d = L[s.id][g], name = s.groups[g], url = (i) => `#/u/${s.id}/${g}/${i}`;
      document.title = `${name}: ${STEPS[k].toLowerCase()} | ҰБТ физика`; world.go(sceneOf(s)); world.quiet(k ? 1 : .68);
      if (k === 4) {
        mark(s, g, 4); const n = g + 1 < s.groups.length ? { h: `#/u/${s.id}/${g + 1}`, n: s.groups[g + 1] } : s.then || { h: `#/t/${s.id}/2/5`, n: 'Аралас' };
        quiz({ title: name, items: group(s, g).map((t) => ({ t, s })), next: n, of: s, back: back(s), tabs: rail(s, g, 4) }); return;
      }
      app.className = 'st'; app.style.setProperty('--c', s.color);
      app.innerHTML = bar(name, '', back(s)) + `<div class="split">${rail(s, g, k)}<section class="stage"></section><section class="sheet"><div class="body"></div></section></div>`;
      const st = $('.stage'), body = $('.body'), onward = (label) => `<a class="btn" href="${url(k + 1)}">${label || 'Келесі: ' + STEPS[k + 1].toLowerCase()}</a>`;
      [see, learn, work, guide][k]();

      function see() {
        body.innerHTML = `<h2>${STEPS[0]}</h2><p class="q">${T(d.see.text)}</p><div class="slot"></div><p class="near" role="status"></p><div class="end-row">${lk('next', 'Өткізіп жіберу', `href="${url(1)}"`)}</div>`;
        let won = false; const near = $('.near', body);
        const S = lab(st, { ...d.see.lab, free: true, change(A) {
          if (won) return; if (!d.see.goal(A)) { near.textContent = d.see.near(A); return; }
          won = true; near.remove(); mark(s, g, 1); snd.play('coin', .8); world.pulse(); $('.rail', app).outerHTML = rail(s, g, 0);
          $('.end-row', body).outerHTML = `<div class="fb good" role="status"><b>Таптың</b><p>${T(d.see.ok)}</p></div>${onward()}`; show($('.fb', body).nextElementSibling, $('.fb', body));
        } });
        $('.slot', body).append($('.lab-p', st), $('.lab-read', st)); return S;
      }

      function learn() {
        const c = d.rule.check, ord = rng(Date.now() % 1e9).shuffle(c.opts); st.classList.add('ask');
        st.innerHTML = `<div class="qq">${rule(d.rule)}</div>`;
        const quizz = `<p class="q">${T(c.q)}</p>${c.graph ? graph(c.graph) : ''}<div class="opts${c.opts.length === 3 && c.opts.every((o) => o[0].length < 16) ? ' trio' : ''}">${ord.map((o, i) => `<button type="button" class="opt" data-i="${i}"><i></i><span>${T(o[0])}</span></button>`).join('')}</div>`, more = `${d.rule.say.map((x) => `<p class="para">${T(x)}</p>`).join('')}<p class="tip">${T(d.rule.tip)}</p>`;
        // Компьютерде екі қатар: формула | шамалары, видео | түсіндірме мен сұрақ. Түсіндірмесіне батырманың жанында дайын орын бар, бет секірмейді
        if (innerWidth >= 900) {
          const pic = film.has(s, g); st.parentNode.classList.add('duo');
          body.innerHTML = `<div class="${pic ? 'slot-v' : 'slot-l'}"></div><div class="ck"><h2 class="sr">${STEPS[1]}</h2><div class="tell">${more}</div><h3>Түсіндің бе, тексерейік</h3><div class="ask-c">${quizz}</div><div class="fwd"><p class="say" role="status"></p><a class="btn" aria-disabled="true">${'Келесі: ' + STEPS[2].toLowerCase()}</a></div></div>`;
          if (pic) bye(film.inline($('.slot-v', body), s, g)); else lab($('.slot-l', body), { ...d.see.lab, p: { ...d.see.lab.p, ...(d.see.show || {}) } });
          if (document.documentElement.scrollHeight > innerHeight + 4) st.parentNode.classList.add('tight'); // мәтіні ұзын сабақ бір экранға сыйсын
          choose(ord, () => { mark(s, g, 2); $('.rail', app).outerHTML = rail(s, g, 1); $('.fwd .btn', body).outerHTML = onward(); $('.fwd .btn', body).focus({ preventScroll: true }); show($('.fwd', body)); return null; }, body, true); return;
        }
        body.innerHTML = `<h2>${STEPS[1]}</h2><div class="slot-v"></div>${more}<h3>Түсіндің бе, тексерейік</h3>${quizz}<div class="say"></div>`;
        const box = $('.slot-v', body), stop = film.inline(box, s, g); bye(stop);
        // Телефонда екі бет: алдымен ереже мен видео, сосын жеке бетте сұрақ
        {
          const ask = $('h3', body), part = []; for (let e = ask; e; e = e.nextElementSibling) part.push(e); part.forEach((e) => e.remove());
          body.insertAdjacentHTML('beforeend', '<button type="button" class="btn" data-ask data-quiet>Түсіндім, тексерейік</button>');
          $('[data-ask]', body).onclick = () => {
            stop(); bye(() => {}); st.parentNode.classList.add('flat'); const q = part.filter((e) => e.matches('.q, .graph')); st.innerHTML = `<div class="qq"><p class="from">${ask.textContent}</p></div>`; $('.qq', st).append(...q);
            body.innerHTML = ''; body.append(...part.filter((e) => e !== ask && !q.includes(e))); body.insertAdjacentHTML('beforeend', lk('rule', 'Ережеге қайту', 'data-rule'));
            $('[data-rule]', body).onclick = () => { body.onclick = null; st.parentNode.classList.remove('flat'); learn(); scrollTo(0, 0); }; scrollTo(0, 0); app.focus({ preventScroll: true });
          };
        }
        choose(ord, () => { const b = $('[data-rule]', body); if (b) b.remove(); mark(s, g, 2); $('.rail', app).outerHTML = rail(s, g, 1); return onward(); });
      }

      const why = (say, o, b) => { say.className = 'say ' + (o[1] ? 'good' : 'bad'); say.innerHTML = `<b>${o[1] ? 'Дұрыс.' : 'Байқа.'}</b> ${T(o[2] || '')}`; if (b.getBoundingClientRect().bottom > innerHeight) show(say); };
      // Дұрысын тапқанша таңдай береді, әр қатесі түсіндіріледі
      function choose(ord, done, box = body, own = false) { // own: түсіндірме батырманың жанындағы дайын орынға шығады
        box.onclick = (e) => {
          const b = e.target.closest('.opt'); if (!b || b.disabled) return; const o = ord[+b.dataset.i], say = $('.say', box);
          b.disabled = true; snd.play(o[1] ? 'good' : 'bad');
          if (!o[1]) { b.classList.add('bad'); choose.miss = (choose.miss || 0) + 1; if (own) { why(say, o, b); return; } say.innerHTML = `<div class="fb bad" role="status"><b>Байқа</b><p>${T(o[2])}</p></div>`; show($('.fb', say)); return; }
          box.onclick = null; b.classList.add('good'); box.querySelectorAll('.opt').forEach((x) => { x.disabled = true; }); if (own) why(say, o, b); move.star($('i', b), $('.rail [aria-current] i', app));
          const h = done(o); if (h != null) { say.innerHTML = `<div class="fb good" role="status"><b>Дұрыс</b>${o[2] ? `<p>${T(o[2])}</p>` : ''}</div>${h}`; show(say.lastElementChild, say.firstElementChild); }
        };
      }

      function work() {
        const w = d.work; let i = 0; st.classList.add('ask'); st.innerHTML = `<div class="qq">${task(w.q)}${w.graph ? graph(w.graph) : ''}</div>`;
        const paint = (move) => {
          const end = i >= w.steps.length - 1;
          body.innerHTML = `<h2>${STEPS[2]}</h2><ol class="chain">${chain(w.steps.slice(0, i + 1))}</ol>${end ? `<p class="ans">${T(w.ans)}</p>${onward('Енді сенің кезегің: ' + STEPS[3].toLowerCase())}` : `<p class="hint">Келесі қадамды алдымен ойша болжап көр.</p><button type="button" class="btn" data-more data-quiet>Келесі қадам</button>`}`;
          if (end) { mark(s, g, 3); $('.rail', app).outerHTML = rail(s, g, 2); }
          const b = $('[data-more]', body); if (b) b.onclick = () => { i++; snd.play(i >= w.steps.length - 1 ? 'coin' : 'tick', .4 + i * .12); paint(true); };
          if (move) { const li = $('.chain li:last-child', body); li.classList.add('in'); const z = $('.btn', body); z.focus({ preventScroll: true }); show(z, z.previousElementSibling); }
        }; paint(false);
      }

      function guide() {
        let r, h; const old = guide.last; for (let j = 0; j < 9; j++) { r = rng((Date.now() + j * 7919) % 1e9); h = d.help(r); if (h.q !== old) break; } guide.last = h.q; const solved = []; let i = 0; choose.miss = 0;
        st.classList.add('ask'); st.parentNode.classList.add('flat'); st.innerHTML = `<div class="qq"><div class="tx">${task(h.q)}</div>${h.graph ? graph(h.graph) : ''}</div>`;
        const paint = (move) => {
          const end = i >= h.steps.length, z = h.steps[i], ord = end ? [] : r.shuffle(z.opts);
          body.innerHTML = `<h2>${STEPS[3]}</h2>${solved.length ? `<ol class="chain">${chain(solved.map((x) => ['', x]))}</ol>` : ''}${end
            ? `<div class="fb good" role="status"><b>${choose.miss ? 'Шықты' : 'Қатесіз шықты'}</b><p>${choose.miss > 1 ? 'Осындай есепті басқа сандармен тағы бір рет шығарып көр, сонда қолың үйренеді.' : 'Енді көмексіз шығаруға дайынсың.'}</p></div><div class="row">${choose.miss > 1 ? `<button type="button" class="btn" data-again>Тағы бір есеп</button><a class="btn alt" href="${url(4)}">${STEPS[4]}</a>` : `${onward()}${lk('redo', 'Тағы бір есеп', 'data-again')}`}</div>`
            : `<p class="q ask-q">${T(z.ask)}</p><div class="opts">${ord.map((o, j) => `<button type="button" class="opt" data-i="${j}"><i></i><span>${T(o[0])}</span></button>`).join('')}</div><div class="say"></div>`}`;
          if (end) { mark(s, g, 4); $('.rail', app).outerHTML = rail(s, g, 3); snd.play('coin', 1); world.pulse(); $('[data-again]', body).onclick = () => { guide(); scrollTo(0, 0); }; } else choose(ord, () => { solved.push(z.then); i++; setTimeout(() => { if (body.isConnected) paint(true); }, calm() ? 0 : 650); return null; });
          if (move) { const li = $('.chain li:last-child', body); if (li) li.classList.add('in'); show(end ? $('.row', body) : $('.opts', body), end && $('.fb', body)); }
        }; paint(false);
      }
    }

    /* ---------- Есеп үстіндегі көмек ---------- */
    function help(s, g, q) {
      const d = L[s.id][g], w = d.work, dl = document.createElement('dialog'), first = q && q.sol.length > 1 ? q.sol[0] : null; dl.className = 'help'; dl.style.setProperty('--c', s.color); dl.setAttribute('aria-label', 'Көмек');
      dl.innerHTML = `<div class="help-top"><h2>Көмек</h2><button type="button" class="round" data-x aria-label="Жабу">${svg('no')}</button></div>${first ? `<details><summary>Осы есептің бірінші қадамы</summary><p>${T(first)}</p></details>` : ''}<details open><summary>Ереже</summary>${rule(d.rule)}${d.rule.say.map((x) => `<p>${T(x)}</p>`).join('')}<p class="tip">${T(d.rule.tip)}</p></details><details><summary>Ұқсас есептің шешуі</summary>${task(w.q)}${w.graph ? graph(w.graph) : ''}<ol class="chain">${chain(w.steps)}</ol></details>`;
      document.body.append(dl); const shut = () => { if (dl.open && dl.close) dl.close(); dl.remove(); removeEventListener('hashchange', shut); };
      dl.addEventListener('close', shut); dl.onclick = (e) => { if (e.target === dl || e.target.closest('[data-x]')) shut(); }; addEventListener('hashchange', shut);
      if (dl.showModal) dl.showModal(); else dl.setAttribute('open', '');
    }

    function route(s, a, b) {
      if (!a) { list(s); return; }
      if (a === 'next') { const g = next(s); location.replace(g == null ? (s.then ? s.then.h : `#/t/${s.id}/2/5`) : `#/u/${s.id}/${g}`); return; }
      const g = Math.min(s.groups.length - 1, Math.max(0, +a || 0)); open(s, g, b == null || b === '' ? Math.min(4, at(s, g)) : Math.min(4, Math.max(0, +b || 0)));
    }
    return { route, help, has, next, rows, STEPS };
  };
})();
