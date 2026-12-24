/*
  Кіру: PhysicsLab пен зертханаларды Groowin хабына кірген адам ғана ашады.
  Аккаунт хаб пен платформаға ортақ (бір домен, бір localStorage). Кірмеген адам хабқа барып, кірген соң осы бетке қайтады.
  Бұл — есік, құлып емес: беттің коды ашық репода тұр.
  Компьютерден файл болып ашылса немесе жергілікті серверде тексерілмейді.
*/
(function () {
  if (location.hostname !== 'groowin.github.io') return;
  try {
    const s = JSON.parse(localStorage.getItem('sb-bllkkofusnxwuynuvvnn-auth-token'));
    if (s && s.access_token && s.refresh_token) return;
  } catch (e) { /* сессия оқылмады: кірмеген деп санаймыз */ }
  document.documentElement.style.visibility = 'hidden';
  if (window.top !== window) return;   // iframe ішінде сыртқы беттің өзі тексереді
  const back = new URL(location.href);
  // Тікелей сілтемемен келген: кіріп қайтқанда «хабқа қайту» батырмасы шықпайды
  let hub = false;
  try { const r = new URL(document.referrer); hub = r.origin === location.origin && r.pathname.startsWith('/Groowin-hub/'); } catch (e) { /* referrer жоқ */ }
  if (!hub) back.searchParams.set('direct', '1');
  location.replace('/Groowin-hub/?return=' + encodeURIComponent(back.href));
})();
