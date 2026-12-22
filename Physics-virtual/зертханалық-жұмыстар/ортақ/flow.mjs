/* Зертханалардың ортақ мінез-құлқы: элемент жасау, сан оқу, күту, бетті жылжыту. Көрініс пен стиль — әр зертхананың өзінде. */
export const byId = (id) => document.getElementById(id);
export const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
export const fmt = (v, d = 1) => v.toFixed(d).replace(".", ",");
/* «30 000» деп бос орынмен жазса да оқиды */
export const parseNumber = (raw) => { const s = raw.replace(/(\d)\s(?=\d{3}(?!\d))/g, "$1"); return /^\s*\d+([.,]\d+)?\s*$/.test(s) ? Number(s.replace(",", ".")) : NaN; };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
/* Кезең ауысқанда ескі қимылдар осы қатемен тоқтайды */
export class Stopped extends Error {}
export const ignoreStopped = (e) => { if (!(e instanceof Stopped)) throw e; };
export function createWaiter() {
  let run = 0; const list = [];
  return {
    get run() { return run; },
    next() { run++; list.splice(0).forEach((w) => w.no(new Stopped())); return run; },
    until: (test, id) => new Promise((ok, no) => { if (id !== run) no(new Stopped()); else list.push({ test, ok, no }); }),
    async pause(ms, id) { await wait(ms); if (id !== run) throw new Stopped(); },
    tick() { for (let i = list.length; i--;) if (list[i].test()) list.splice(i, 1)[0].ok(); },
  };
}
/* Саусақ басулы тұрғанда бет жылжымайды: әйтпесе саусақ астына басқа батырма келіп қалады */
export function createReveal() {
  let busy = false, later = null; const show = (e) => { if (busy) later = e; else e.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
  return { show, press() { busy = true; }, release() { busy = false; const e = later; later = null; if (e?.isConnected) setTimeout(() => show(e), 60); } };
}
/* Баяу құрылғыда сурет дәлдігін біртіндеп азайтады */
export function createPacer(renderer, resize) {
  let slow = 0, ratio = renderer.getPixelRatio();
  return (sec) => { slow = sec > 0.034 && sec < 0.5 ? slow + 1 : Math.max(0, slow - 1); if (slow > 45 && ratio > 0.7) { slow = 0; ratio *= 0.75; renderer.setPixelRatio(ratio); resize(); } };
}
export function markDone(id) { try { const k = "alaqan-done", s = new Set(JSON.parse(localStorage.getItem(k) || "[]")); s.add(id); localStorage.setItem(k, JSON.stringify([...s])); } catch { /* жад жабық болса, белгі сақталмайды */ } }
