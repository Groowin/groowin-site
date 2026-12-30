/*
  Қозғалыс: беттер арасындағы ауысу мен оны өшіретін қосқыш.
    UBT.calm()             анимация өшірулі ме (құрылғы баптауы не осы жердегі қосқыш, localStorage: ubt-calm)
    move.set(true)         анимацияны өшіру
    move.star(a, b)        алтын жұлдыз бірінші элементтен екіншісіне парабола бойымен ұшады
    move.slide(app, dir)   жаңа беттің мазмұны жүрген бағыттан сырғып кіреді (1 алға, -1 артқа)
    move.grab(app)         кетер алдында көрініп тұрған стикерлердің орнын есте сақтайды, қайтарған функция жаңа беттегі орнына ұшырады
  Тәжірибелердің өзі (labs.js) мұнда жоқ: олар безендіру емес, сабақтың мазмұны.
*/
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)'), KEY = 'ubt-calm', root = document.documentElement;
  let off = false; try { off = localStorage.getItem(KEY) === '1'; } catch (e) { /* жеке режим */ }
  const calm = () => RM.matches || off, paint = () => { if (root) root.classList.toggle('calm', calm()); };
  const set = (v) => { off = v; try { if (v) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch (e) { /* жеке режим */ } paint(); };
  paint();
  const EASE = 'cubic-bezier(.2, .8, .2, 1)', STAR = '<svg viewBox="-12 -12 24 24"><path d="M0-11C1.3-2.7 2.7-1.3 11 0 2.7 1.3 1.3 2.7 0 11-1.3 2.7-2.7 1.3-11 0-2.7-1.3-1.3-2.7 0-11z"/></svg>';
  const mid = (e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  function star(a, b, then) {
    if (calm() || !a || !b || !a.isConnected || !b.isConnected || !b.animate) { if (then) then(); return; }
    const [x0, y0] = mid(a), [x1, y1] = mid(b), d = Math.hypot(x1 - x0, y1 - y0), h = Math.min(70, 14 + d * .16), T = Math.min(720, 340 + d * .5), e = document.createElement('span');
    e.className = 'fly-star'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = STAR; document.body.append(e);
    const N = 12, K = Array.from({ length: N + 1 }, (_, i) => { const k = i / N; return { transform: `translate(${x0 + (x1 - x0) * k}px, ${y0 + (y1 - y0) * k - 4 * h * k * (1 - k)}px) rotate(${(x1 < x0 ? -1 : 1) * 300 * k}deg) scale(${.7 + .5 * Math.sin(Math.PI * k)})` }; });
    const A = e.animate(K, { duration: T, easing: 'linear' }), end = () => { if (!e.isConnected) return; e.remove(); if (b.isConnected) b.animate([{ transform: 'scale(1.28)' }, { transform: 'none' }], { duration: 260, easing: EASE }); if (then) then(); };
    A.onfinish = end; A.oncancel = end;
  }
  function slide(app, dir) {
    if (calm() || !dir) return;
    const wide = innerWidth >= 900, dx = dir * (wide ? 64 : 34), l = [...app.querySelectorAll('.stage > *, .duo .rule > *, .flat .body > *, .split:not(.flat, .duo) .body, .duo .body > *')].filter((e) => !e.matches('.dots, .qq:has(> .rule)') || !e.closest('.duo'));
    l.forEach((e) => { if (e.matches('.dots') || !e.animate) return; const right = wide && e.getBoundingClientRect().left > innerWidth * .45; e.animate([{ transform: `translateX(${dx}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, delay: (right ? dir > 0 : dir < 0) ? 60 : 0, easing: EASE, fill: 'backwards' }); });
  }
  // Стикер картадан бетке, беттен картаға өзі ұшып барады: оқушы қайда кіргенін көзімен көреді
  function grab(app) {
    if (calm()) return () => {};
    const seen = {}; app.querySelectorAll('[data-stk]').forEach((e) => { const r = e.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < innerHeight) seen[e.dataset.stk] = r; });
    return (key) => {
      const r0 = seen[key], b = r0 && app.querySelector(`[data-stk="${key}"]`), g = b && b.querySelector('.stk'); if (!g || !g.animate) return;
      const r = b.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight || !r.width) return;
      const c = g.cloneNode(true); c.removeAttribute('class'); const e = document.createElement('span'); e.className = 'fly-stk'; e.setAttribute('aria-hidden', 'true'); e.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px`; e.append(c); document.body.append(e); g.style.visibility = 'hidden';
      const dx = r0.left - r.left, dy = r0.top - r.top, s = r0.width / r.width, A = e.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})` }, { transform: `translate(${dx * .4}px, ${dy * .4 - 46}px) scale(${(s + 1) / 2 * 1.08}) rotate(${dx > 0 ? -9 : 9}deg)`, offset: .5 }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.4, .1, .2, 1)' });
      const end = () => { e.remove(); g.style.visibility = ''; }; A.onfinish = end; A.oncancel = end;
    };
  }
  window.UBT.calm = calm; window.UBT.move = { set, star, slide, grab, get off() { return off; }, forced: () => RM.matches };
})();
