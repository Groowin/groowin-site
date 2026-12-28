/*
  Видео түсіндірмелер: video/<файл>.mp4 (1080p, faststart) және сол аттас .webp мұқабасы.
    LIST: файл: [аты, ұзақтығы]
    PLACE: аялдама → топ нөмірі (0..4) → осы топқа керек файлдар. Аялдаманың «Ереже» бетінде бәрі, сабақтың «Түсін» қадамында сол топтікі ғана шығады.
  Жаңа видео: файл мен мұқабаны video/ ішіне салып, екі кестеге жаз.
*/
(function () {
  const LIST = {
    '01-intro': ['Жол мен орын ауыстыру', '3:12'],
    '02-uniform': ['Бірқалыпты қозғалыс', '3:00'],
    '03-average-speed': ['Орташа жылдамдық', '2:44'],
    '04-river': ['Салыстырмалы қозғалыс және өзен', '3:14'],
    '05a-acceleration': ['Үдеу', '2:55'],
    '05b-acceleration': ['Жол формулалары', '3:37'],
    '06-kinematics': ['Графиктерді оқу', '3:09'],
    '07a-free-fall': ['Еркін түсу', '2:06'],
    '07b-throw-up': ['Тік жоғары лақтыру', '2:29'],
    '08-projectile': ['Көлденең және бұрыш жасай лақтыру', '2:55'],
    '09-circular': ['Шеңбер бойымен қозғалыс', '3:00'],
  };
  const PLACE = {
    rel: [['04-river', '01-intro'], ['04-river'], ['04-river'], ['04-river'], ['04-river']],
    speed: [['01-intro'], ['02-uniform'], ['03-average-speed'], ['06-kinematics'], ['02-uniform']],
    acc: [['05a-acceleration'], ['05b-acceleration'], ['05b-acceleration'], ['05b-acceleration'], ['06-kinematics']],
    fall: [['07a-free-fall'], ['07a-free-fall'], ['07b-throw-up'], ['07b-throw-up'], ['07b-throw-up']],
    thr: [['08-projectile'], ['08-projectile'], ['08-projectile'], ['08-projectile'], ['08-projectile']],
    circ: [['09-circular'], ['09-circular'], ['09-circular'], ['09-circular'], ['09-circular']],
  };
  const src = (f, x) => `video/${f}.${x}`;
  const of = (id, g) => { const p = PLACE[id] || []; return g == null ? [...new Set(p.flat())] : p[g] || []; };
  // Файл «Ойнату» басылғанда ғана жүктеледі
  const html = (id, g, head = '<h2>Видео түсіндірме</h2>') => {
    const l = of(id, g); if (!l.length) return '';
    return `<section class="film" aria-label="Видео түсіндірме">${head}<div class="video"><video src="${src(l[0], 'mp4')}" poster="${src(l[0], 'webp')}" controls playsinline preload="none" aria-label="${LIST[l[0]][0]}"></video></div>
      ${l.length > 1 ? `<ul class="reel">${l.map((f, i) => `<li><button type="button" data-f="${f}" data-quiet${i ? '' : ' aria-current="true"'}><img src="${src(f, 'webp')}" alt="" width="96" height="54" loading="lazy"><span><b>${LIST[f][0]}</b><small>${LIST[f][1]}</small></span></button></li>`).join('')}</ul>` : `<p class="reel-one"><b>${LIST[l[0]][0]}</b> <small>${LIST[l[0]][1]}</small></p>`}</section>`;
  };
  const bind = (root) => {
    const box = root.querySelector('.film'); if (!box) return; const v = box.querySelector('video');
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-f]'); if (!b) return; const f = b.dataset.f;
      if (!b.hasAttribute('aria-current')) { box.querySelectorAll('[aria-current]').forEach((x) => x.removeAttribute('aria-current')); b.setAttribute('aria-current', 'true'); v.poster = src(f, 'webp'); v.src = src(f, 'mp4'); v.setAttribute('aria-label', LIST[f][0]); }
      v.play().catch(() => {}); v.scrollIntoView({ block: 'nearest' });
    });
  };
  window.UBT = window.UBT || {}; window.UBT.film = { LIST, PLACE, of, html, bind };
})();
