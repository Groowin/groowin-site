/*
  Видео түсіндірмелер: video/<файл>.mp4 (1080p, faststart) және сол аттас .webp мұқабасы. Субтитрі кадрдың ішінде.
    LIST:  файл → { n: аты, len: ұзақтығы (с), ch: [[секунд, тарау], …], task: [аялдама, топ] } — реті сериямен бірдей.
    PLACE: аялдама → топ нөмірі (0..4) → [файл, тарау нөмірі]: осы топқа ең жақын түсіндірме сол тараудан басталады.
  Беттер: #/v барлық видео, #/v/<аялдама>[/<файл>[/<тарау>]] ойнатқыш. Есеп үстінде dialog(): есеп пен таңдаған жауап орнында қалады.
  Тоқтаған жері осы құрылғыда (localStorage: ubt-video), көрілгені прогресте P.vid[файл] = 1.
  Жаңа видео: файл мен мұқабаны video/ ішіне салып, екі кестеге жаз.
*/
(function () {
  const LIST = {
    '01-intro': { n: 'Жол мен орын ауыстыру', len: 192, task: ['speed', 0], ch: [[0, 'Жұмбақ: 400 м жүгірді, орын ауыстыру 0'], [18.5, 'Санақ жүйесі'], [37.7, 'Материялық нүкте'], [57.7, 'Жол мен орын ауыстыру'], [90.9, 'Қағазға жазайық'], [115.9, 'Есеп: шығысқа 3 км, солтүстікке 4 км'], [157.5, 'Жиі кететін қате'], [167.3, 'Жұмбақтың жауабы']] },
    '02-uniform': { n: 'Бірқалыпты қозғалыс', len: 180, task: ['speed', 1], ch: [[0, 'Жұмбақ: екі көлік қайда кездеседі'], [12.9, 'Бірқалыпты қозғалыс деген не'], [24.7, 'Жылдамдық: $v = {s//t}$'], [45.5, 'км/сағ пен м/с'], [53.5, 'Жол: $s = vt$'], [64.9, 'Координата: $x = x_0 + vt$'], [83.3, 'Кері жүрсе, $v$ теріс'], [91.5, 'Графиктер'], [104.1, 'Есеп: кездесу'], [147.1, 'Жиі кететін қате'], [153.5, 'Қорытынды']] },
    '03-average-speed': { n: 'Орташа жылдамдық', len: 164, task: ['speed', 2], ch: [[0, 'Жұмбақ: барарда 40, қайтарда 60'], [15.3, 'Орташа жылдамдық деген не'], [39.1, 'Есептейік: 48 км/сағ'], [77.1, 'Тексеру: екі елес көлік'], [105.3, 'Уақыт тең бе, жол тең бе'], [124.1, 'Есеп: жолдың екі жартысы'], [149.3, 'Жиі кететін қате'], [157.3, 'Жұмбақтың жауабы']] },
    '04-river': { n: 'Салыстырмалы қозғалыс және өзен', len: 194, task: ['rel', 3], ch: [[0, 'Жұмбақ: қайық неге ығады'], [12.1, 'Жылдамдық кімге қатысты'], [29.5, 'Жылдамдықтарды қосу'], [51.1, 'Ағыспен және ағысқа қарсы'], [59.7, 'Перпендикуляр жылдамдықтар'], [68.9, 'Өзеннен өту уақыты мен ығысу'], [97.1, 'Дәл қарсы жету'], [129.5, 'Есеп: ені 100 м өзен'], [164.1, 'Жиі кететін қате'], [176.9, 'Қорытынды']] },
    '05a-acceleration': { n: 'Үдеу', len: 175, task: ['acc', 0], ch: [[0, 'Жұмбақ: тежелу жолы неге 4 есе'], [27.1, 'Үдеу деген не'], [67.1, 'Үдеу: $a = {v − v_0//t}$'], [93.7, 'Жылдамдық: $v = v_0 + at$'], [113.5, 'Тежелу: үдеу теріс'], [140.9, 'Өзіңді тексер'], [158.1, 'Қорытынды']] },
    '05b-acceleration': { n: 'Жол формулалары', len: 217, task: ['acc', 1], ch: [[0, 'Жұмбақ: тежелу жолы неге 4 есе'], [15.1, 'Аудан жолды береді'], [35.7, 'Орташа жылдамдық арқылы'], [58.1, 'Жол: $s = v_0t + {at^2//2}$'], [78.3, 'Уақытсыз: $v^2 − v_0^2 = 2as$'], [101.5, 'n-секундтағы жол'], [124.9, 'Есеп: тежелу'], [163.1, 'Жұмбақтың жауабы: неге 4 есе'], [182.5, 'Жиі кететін қате'], [194.5, 'Қорытынды']] },
    '06-kinematics': { n: 'Графиктерді оқу', len: 189, task: ['speed', 3], ch: [[0, 'Жұмбақ: сызық төмен түсті'], [13.1, '$x(t)$ графигі'], [53.7, '$v(t)$ графигі'], [96.5, '$a(t)$ графигі'], [122.9, 'Есеп: графиктен үдеу мен жол'], [151.9, 'Жиі кететін қате'], [162.5, 'Қорытынды']] },
    '07a-free-fall': { n: 'Еркін түсу', len: 126, task: ['fall', 0], ch: [[0, 'Жұмбақ: тиын ба, қауырсын ба'], [8.9, 'Графиктерді еске түсірейік'], [16.7, 'Еркін түсу деген не'], [38.1, 'Жылдамдық: $v = gt$'], [59.5, 'Биіктік: $h = {gt^2//2}$'], [76.5, 'Уақытсыз: $v = √(2gh)$'], [92.9, 'Тексеру: 20 м көпір'], [110.5, 'Вакуумда және ауада']] },
    '07b-throw-up': { n: 'Тік жоғары лақтыру', len: 149, task: ['fall', 2], ch: [[0, 'Өткенді еске түсірейік'], [6.5, 'Тік жоғары лақтыру'], [19.3, 'Жылдамдық: $v = v_0 − gt$'], [34.3, 'Биіктік: $y = v_0t − {gt^2//2}$'], [48.3, 'Көтерілу уақыты'], [59.1, 'Ең үлкен биіктік'], [69.1, 'Ұшу уақыты'], [77.9, 'Есеп: 20 м/с жоғары'], [120.3, 'Жиі кететін қате'], [131.3, 'Қорытынды']] },
    '08-projectile': { n: 'Көлденең және бұрыш жасай лақтыру', len: 175, task: ['thr', 0], ch: [[0, 'Жұмбақ: қай доп бұрын жетеді'], [12.7, 'Екі тәуелсіз қозғалыс'], [33.5, 'Көлденең лақтыру'], [56.9, 'Есеп: биіктігі 20 м'], [90.5, 'Бұрыш жасай лақтыру'], [125.1, 'Мысал: 30°'], [141.1, 'Жиі кететін қате'], [158.1, 'Жұмбақтың жауабы']] },
    '09-circular': { n: 'Шеңбер бойымен қозғалыс', len: 180, task: ['circ', 0], ch: [[0, 'Жұмбақ: үдеу бар ма'], [13.7, 'Жылдамдықтың бағыты өзгереді'], [32.7, 'Жылдамдық пен үдеу қайда бағытталған'], [48.1, 'Формулалар'], [86.1, 'Карусельдегі екі бала'], [103.3, 'Есеп: 36 км/сағ, радиусы 50 м'], [144.5, 'Жиі кететін қателер'], [162.3, 'Жұмбақтың жауабы']] },
    'd01-newton-first-law': { n: 'Ньютонның бірінші заңы', len: 206, task: ['force', 0], ch: [[0, 'Жұмбақ: қорап неге алға ұшты'], [17.6, 'Күш деген не'], [41.8, 'Тең әрекетті күш'], [73.8, 'Инерция: Галилей ойы'], [104.2, 'Ньютонның бірінші заңы'], [129.6, 'Инерттілік пен масса'], [147.6, 'Есеп: тарту күші 2000 Н'], [180, 'Жұмбақтың жауабы']] },
    'd02-newton-second-law': { n: 'Ньютонның екінші заңы', len: 197, task: ['force', 1], ch: [[0, 'Жұмбақ: 1000 және 1500 кг, күш бірдей'], [17.4, 'Өткенді еске түсірейік'], [27.6, 'Күш жылдамдықты өзгертеді'], [43.6, 'Тәжірибе: күш 2 есе артық'], [62.8, 'Тәжірибе: масса 2 есе артық'], [80.4, 'Екінші заң: $a = {F//m}$'], [114.6, 'Есеп: үдеу, жылдамдық, жол'], [157.8, 'Жиі кететін қателер'], [175.4, 'Жұмбақтың жауабы']] },
    'd03-newton-third-law': { n: 'Ньютонның үшінші заңы', len: 192, task: ['force', 2], ch: [[0, 'Жұмбақ: қайсысына көбірек күш түсті'], [14.6, 'Күш жалғыз бола ма'], [39.2, 'Жұптың заңы: $~F_(12) = −~F_(21)$'], [59.8, 'Жұптың төрт белгісі'], [76, 'Күштер тең болса, неге қозғаламыз'], [88.2, 'Көлік пен тіркеме'], [103.6, 'Жұп күштер неге жойылмайды'], [112.8, '$mg$ мен $N$ жұп па'], [141.4, 'Есеп: екі конькиші'], [165.2, 'Жұмбақтың жауабы']] },
    'd04-forces': { n: 'Ауырлық, серпімділік, тіреу', len: 174, task: ['force', 3], ch: [[0, 'Жұмбақ: көлік неге төмен отырды'], [10.6, 'Ауырлық күші: $F = mg$'], [43.4, 'Серпімділік күші'], [55, 'Гук заңы: $F = kx$'], [82.6, 'Тіреу реакциясы'], [104.2, '$N$ әрқашан $mg$-ге тең бе'], [122.6, 'Есеп: серіппеге 4 кг ілінді'], [150.2, 'Жұмбақтың жауабы']] },
    'd05-friction': { n: 'Үйкеліс күші', len: 204, task: ['force', 4], ch: [[0, 'Жұмбақ: мұзда неге ұзақ тоқтайды'], [15.2, 'Үйкеліс деген не'], [29.4, 'Тыныштық үйкелісі'], [58.2, 'Сырғанау үйкелісі: $F = μN$'], [87.6, 'Домалау үйкелісі'], [100.6, 'Жиі кететін қате'], [126.2, 'Есеп: 20 кг жәшік'], [167, 'Мұзда неге 7 есе ұзын'], [177.4, 'Жұмбақтың жауабы']] },
    'd06-weight-lift': { n: 'Салмақ, лифт, салмақсыздық', len: 181, task: ['motion', 0], ch: [[0, 'Жұмбақ: артық 12 кг қайдан шықты'], [16, 'Масса, ауырлық күші, салмақ'], [40.8, 'Тыныштық не бірқалыпты қозғалыс'], [61.4, 'Үдеу жоғары: $P = m(g + a)$'], [84.2, 'Үдеу төмен: $P = m(g − a)$'], [104.6, 'Салмақсыздық'], [126.6, 'Есеп: лифт төмен түсіп тежелді'], [157.2, 'Жұмбақтың жауабы']] },
    'd07-inclined-plane': { n: 'Көлбеу жазықтық', len: 179, task: ['motion', 1], ch: [[0, 'Жұмбақ: көлік мұзда неге сырғыды'], [18.2, 'Еңістегі денеге үш күш'], [41, 'Ауырлық күшін жіктеу'], [64.6, 'Әр ось бойынша $F = ma$'], [88.6, 'Тұра ма, сырғи ма'], [111.4, 'Екі жиі қате'], [126.8, 'Есеп: бұрышы 30°'], [153.6, 'Жұмбақтың жауабы']] },
    'd08-connected-bodies': { n: 'Байланысқан денелер', len: 209, task: ['motion', 2], ch: [[0, 'Жұмбақ: тіркеуіш қандай күшпен тартады'], [17.2, 'Байланысқан денелер деген не'], [35.6, 'Керілу күші'], [62.2, 'Есепті қалай шығарамыз'], [93.8, 'Көлік пен тіркеме'], [114.2, 'Блок және екі жүк'], [146, 'Есеп: үстелдегі және ілулі жүк'], [178.8, 'Жиі кететін қате'], [194.2, 'Жұмбақтың жауабы']] },
    'd09-circular-forces': { n: 'Бұрылыс пен көпірдегі күштер', len: 180, task: ['motion', 3], ch: [[0, 'Жұмбақ: мұзда неге тура кетеді'], [13.6, 'Бұрылғанда не өзгереді'], [28.6, 'Үдеу: $a = {v^2//R}$'], [37.4, 'Күш: $F = {mv^2//R}$'], [49.2, '«Центрге тартқыш күш» жаңа күш пе'], [65.4, 'Бұрылыста не ұстайды'], [79.2, 'Ең үлкен жылдамдық'], [101.2, 'Дөңес көпір'], [120, 'Ойыс жер'], [126, 'Есеп: 1,5 т көлік көпірде'], [151.2, 'Жиі кететін қате'], [158.4, 'Жұмбақтың жауабы']] },
  };
  const PLACE = {
    rel: [['01-intro', 1], ['04-river', 3], ['04-river', 3], ['04-river', 5], ['04-river', 4]],
    speed: [['01-intro', 3], ['02-uniform', 5], ['03-average-speed', 1], ['06-kinematics', 1], ['02-uniform', 8]],
    force: [['d01-newton-first-law', 4], ['d02-newton-second-law', 5], ['d03-newton-third-law', 2], ['d04-forces', 1], ['d05-friction', 2]],
    motion: [['d06-weight-lift', 3], ['d07-inclined-plane', 2], ['d08-connected-bodies', 3], ['d09-circular-forces', 3]], // тартылыс заңына видео әзірге жоқ
    acc: [['05a-acceleration', 1], ['05b-acceleration', 1], ['05b-acceleration', 6], ['05b-acceleration', 5], ['06-kinematics', 2]],
    fall: [['07a-free-fall', 2], ['07a-free-fall', 4], ['07b-throw-up', 1], ['07b-throw-up', 3], ['07b-throw-up', 3]],
    thr: [['08-projectile', 2], ['08-projectile', 4], ['08-projectile', 4], ['08-projectile', 4], ['08-projectile', 4]],
    circ: [['09-circular', 3], ['09-circular', 3], ['09-circular', 2], ['09-circular', 4], ['01-intro', 3]],
  };
  const FILES = Object.keys(LIST), src = (f, x) => `video/${f}.${x}`, mm = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const of = (id) => FILES.filter((f) => (PLACE[id] || []).some((p) => p[0] === f)), at = (id, g) => (PLACE[id] || [])[g] || null;

  // Тоқтаған жер: тек осы құрылғыда, видео көрген сайын серверге жүктеме түспейді
  const KEY = 'ubt-video', RATES = [1, 1.25, 1.5, .75];
  const mem = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const keep = (k, v) => { try { const m = mem(); if (v == null) delete m[k]; else m[k] = v; localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) { /* жеке режим */ } };
  const resume = (f) => { const t = mem()[f]; return t > 5 && t < LIST[f].len - 8 ? t : 0; };

  window.UBT = window.UBT || {};
  window.UBT.film = Object.assign(function (kit) {
    const { app, $, T, esc, bar, svg, world, save, prog, calm, sceneOf, SECS, tabs, lk, foot } = kit;
    const seen = (f) => !!(prog().vid || {})[f];
    const ink = (s) => T(s);

    /* ---------- Ойнатқыш ---------- */
    // o: { file, ch: тарау нөмірі не null (онда тоқтаған жерінен), chaps: тарау тізімін қай элементке салу, end(f): соңындағы батырмалар }
    function player(box, o) {
      const f = o.file, L = LIST[f]; let start = o.ch != null ? L.ch[o.ch][0] : resume(f), asked = o.ch != null, tick = 0, cur = -1;
      const rate = RATES.includes(mem().rate) ? mem().rate : 1;
      box.innerHTML = `<div class="video"><video src="${src(f, 'mp4')}" poster="${src(f, 'webp')}" controls playsinline preload="none" aria-label="${esc(L.n)}"></video><div class="v-end" hidden></div><button type="button" class="round v-x" data-small aria-label="Кішірейту">${svg('no')}</button></div>
        <div class="v-bar"><p class="v-now"></p><span class="v-btn"><button type="button" data-back aria-label="10 секунд артқа">−10 с</button><button type="button" data-rate></button><button type="button" data-big hidden>Үлкейту</button></span></div>`;
      const v = $('video', box), wrap = $('.video', box), now = $('.v-now', box), end = $('.v-end', box), rb = $('[data-rate]', box);
      const list = o.chaps; if (list) list.innerHTML = `<ol class="chaps">${L.ch.map(([t, n], i) => `<li><button type="button" data-c="${i}"><span>${mm(t)}</span><b>${ink(n)}</b></button></li>`).join('')}</ol>`;
      const speed = (r) => { v.defaultPlaybackRate = r; v.playbackRate = r; rb.textContent = String(r).replace('.', ',') + '×'; rb.setAttribute('aria-label', `Жылдамдығы ${String(r).replace('.', ',')}. Өзгерту`); };
      const where = (t) => { let i = 0; L.ch.forEach(([s], j) => { if (t >= s - .05) i = j; }); return i; };
      const mark = (t, idle) => {
        const i = where(t); if (i === cur && !idle) return; cur = i;
        now.innerHTML = idle && !asked && start ? `Тоқтаған жерің: ${mm(start)}` : ink(L.ch[i][1]);
        if (list) list.querySelectorAll('[data-c]').forEach((b) => { if (+b.dataset.c === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      };
      const play = () => { const p = v.play(); if (p && p.catch) p.catch(() => {}); };
      // play() басу ішінде бірден шақырылады (iPhone солай талап етеді), орнына дерегі келген соң барады
      const seek = (t) => { end.hidden = true; if (v.readyState >= 1) v.currentTime = t; else start = t; mark(t); };
      const jump = (i) => { asked = true; seek(L.ch[i][0]); play(); if (innerWidth < 900) wrap.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); };
      const store = () => { if (v.readyState >= 1) keep(f, v.ended || v.currentTime < 5 ? null : Math.round(v.currentTime)); };
      const done = () => { if (seen(f)) return; const P = prog(); P.vid = P.vid || {}; P.vid[f] = 1; save(); };
      speed(rate); mark(start, true);
      v.addEventListener('loadedmetadata', () => { if (start) v.currentTime = Math.min(start, (v.duration || L.len) - 1); });
      v.addEventListener('play', () => { end.hidden = true; cur = -1; mark(v.readyState >= 1 ? v.currentTime : start); });
      v.addEventListener('timeupdate', () => { if (v.readyState < 1 || v.seeking) return; mark(v.currentTime); if (Math.abs(v.currentTime - tick) > 10) { tick = v.currentTime; store(); } if (!v.paused && v.currentTime > (v.duration || L.len) - 6) done(); });
      v.addEventListener('pause', store); addEventListener('pagehide', store);
      v.addEventListener('ratechange', () => { if (RATES.includes(v.playbackRate)) { keep('rate', v.playbackRate); speed(v.playbackRate); } });
      v.addEventListener('ended', () => {
        done(); keep(f, null); start = 0; if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {}); else if (v.webkitDisplayingFullscreen) v.webkitExitFullscreen();
        small(); if (o.end) { end.innerHTML = o.end(f) + lk('redo', 'Қайта көру', 'data-again'); end.hidden = false; }
      });
      v.addEventListener('error', () => { if (v.error && v.error.code !== 1) now.textContent = 'Видео ашылмады. Интернетті тексеріп, қайта бас.'; });
      // Хаб қосымшасының ішінде браузердің толық экраны жоқ, сонда өзіміз үлкейтеміз
      const big = $('[data-big]', box), key = (e) => { if (e.key === 'Escape' && wrap.classList.contains('big')) { e.preventDefault(); small(); } };
      const small = () => { if (!wrap.classList.contains('big')) return; wrap.classList.remove('big'); document.documentElement.classList.remove('v-big'); big.focus({ preventScroll: true }); };
      big.hidden = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled || v.webkitSupportsFullscreen || v.webkitEnterFullscreen);
      addEventListener('keydown', key, true);
      const click = (e) => {
        const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
        if (d.c != null) jump(+d.c); else if (d.back != null) { if (v.readyState >= 1) seek(Math.max(0, v.currentTime - 10)); } else if (d.rate != null) speed(RATES[(RATES.indexOf(v.defaultPlaybackRate) + 1) % RATES.length]);
        else if (d.again != null) { seek(0); play(); } else if (d.big != null) { wrap.classList.add('big'); document.documentElement.classList.add('v-big'); $('[data-small]', wrap).focus(); } else if (d.small != null) small();
      };
      box.addEventListener('click', click); if (list) list.addEventListener('click', click);
      return { v, stop() { store(); small(); removeEventListener('pagehide', store); removeEventListener('keydown', key, true); v.pause(); v.removeAttribute('src'); v.load(); } };
    }

    /* ---------- Беттер ---------- */
    const row = (f, h, on) => `<li><a href="${h}"${on ? ' aria-current="true"' : ''}><span class="th"><img src="${src(f, 'webp')}" alt="" width="112" height="63" loading="lazy">${!seen(f) && resume(f) ? `<i style="width:${resume(f) / LIST[f].len * 100}%"></i>` : ''}</span><span><b>${esc(LIST[f].n)}</b><small>${mm(LIST[f].len)}${seen(f) ? ', көрдің' : ''}</small></span></a></li>`;
    const home = (f) => LIST[f].task[0], url = (f) => `#/v/${home(f)}/${f}`;
    const toTask = (f) => `#/t/${LIST[f].task[0]}/2/${LIST[f].task[1]}`, nextOf = (f) => FILES[FILES.indexOf(f) + 1];
    const all = () => {
      const n = FILES.filter(seen).length, min = Math.round(FILES.reduce((a, f) => a + LIST[f].len, 0) / 60), go = FILES.find((f) => !seen(f)) || FILES[0];
      document.title = 'Видео түсіндірмелер | ҰБТ физика'; world.go(0); world.quiet(1); app.className = 'st'; app.style.setProperty('--c', '#FFD98A');
      app.innerHTML = bar('Видео түсіндірмелер') + `<div class="split"><section class="stage ask"><div class="qq"><p class="big">${n}<small>/ ${FILES.length}</small></p><p class="q">${n === FILES.length ? 'Барлық видеоны көрдің.' : n ? 'видео көрдің.' : `${FILES.length} видео, ${min} минут.`}</p><p class="row"><a class="btn" href="${url(go)}">${n && n < FILES.length ? 'Жалғастыру' : 'Басынан бастау'}</a></p></div></section><section class="sheet"><div class="body">${SECS.map((x) => { const l = FILES.filter((f) => x.l.some((s) => s.id === LIST[f].task[0])); return l.length ? `<h2>${x.n}</h2><ul class="reel">${l.map((f) => row(f, url(f))).join('')}</ul>` : ''; }).join('')}</div></section></div>`; foot($('.row', app));
    };
    function page(s, file, c) {
      const l = of(s.id), f = LIST[file] ? file : l.find((x) => !seen(x) && home(x) === s.id) || l.find((x) => home(x) === s.id) || l[0], L = LIST[f], nx = nextOf(f), i = c == null || c === '' ? null : Math.min(L.ch.length - 1, Math.max(0, +c || 0));
      document.title = `${L.n}: видео | ҰБТ физика`; world.go(sceneOf(s)); world.quiet(1); app.className = 'st'; app.style.setProperty('--c', s.color);
      const others = l.includes(f) ? l : [f, ...l];
      app.innerHTML = bar(L.n) + `<div class="split"><section class="stage cine"><div class="film"></div></section><section class="sheet">${tabs(s, 'v')}<div class="body"><h2>Тараулар</h2><div class="slot"></div><div class="row"><a class="btn" href="${toTask(f)}">Есебін шығару</a>${nx ? `${lk('next', 'Келесі: ' + esc(LIST[nx].n), `href="${url(nx)}"`)}` : ''}</div>${others.length > 1 ? `<h2>Осы аялдаманың видеолары</h2><ul class="reel">${others.map((x) => row(x, `#/v/${s.id}/${x}`, x === f)).join('')}</ul>` : ''}<p>${lk('list', 'Барлық видео', 'href="#/v"')}</p></div></section></div>`; const r = $('.body > .row', app); foot(r); if (r.classList.contains('foot')) { const p = $('.body > p', app); r.append(p.firstElementChild); p.remove(); }
      const p = player($('.film', app), { file: f, ch: i, chaps: $('.slot', app), end: () => `<a class="btn" href="${toTask(f)}">Есебін шығару</a>${nx ? `<a class="btn alt" href="${url(nx)}">Келесі видео</a>` : ''}` });
      return () => p.stop();
    }

    /* ---------- Сабақ ішінде және есеп үстінде ---------- */
    function inline(box, s, g) { const a = at(s.id, g); if (!a) return () => {}; box.classList.add('film'); const p = player(box, { file: a[0], ch: a[1] }); return () => p.stop(); }
    function dialog(s, g) {
      const a = at(s.id, g); if (!a) return; const dl = document.createElement('dialog'); dl.className = 'help v-dlg'; dl.style.setProperty('--c', s.color); dl.setAttribute('aria-label', 'Видео түсіндірме');
      dl.innerHTML = `<div class="help-top"><h2>${esc(LIST[a[0]].n)}</h2><button type="button" class="round" data-x aria-label="Жабу">${svg('no')}</button></div><div class="film"></div><div class="slot"></div>`;
      document.body.append(dl); const p = player($('.film', dl), { file: a[0], ch: a[1], chaps: $('.slot', dl) });
      const shut = () => { if (!dl.isConnected) return; p.stop(); if (dl.open && dl.close) dl.close(); dl.remove(); removeEventListener('hashchange', shut); };
      dl.addEventListener('close', shut); dl.addEventListener('cancel', (e) => { if (document.documentElement.classList.contains('v-big')) e.preventDefault(); });
      dl.addEventListener('click', (e) => { if (e.target === dl || e.target.closest('[data-x]')) shut(); }); addEventListener('hashchange', shut);
      if (dl.showModal) dl.showModal(); else dl.setAttribute('open', '');
    }
    const door = () => { const n = FILES.filter(seen).length; return `<a class="v-door" href="#/v"><span class="th"><img src="${src('01-intro', 'webp')}" alt="" width="112" height="63"></span><span><b>Видео түсіндірмелер</b><small>${n ? `${n} / ${FILES.length} көрдің` : `${FILES.length} видео, ${Math.round(FILES.reduce((a, f) => a + LIST[f].len, 0) / 60)} минут`}</small></span>${svg('next')}</a>`; };
    return { all, page, inline, dialog, has: (s, g) => !!at(s.id, g), door };
  }, { LIST, PLACE, of, at, FILES });
})();
