import { DENSITY, LIQUID, weight, lift, verdict, SHIP } from "./model.mjs";
const cube = [1, 1, 1];
export const LOADS = {
  concrete: { kind: "concrete", size: cube, volume: 1, mass: DENSITY.concrete },
  block: { kind: "concrete", size: [2, 1, 1], volume: 2, mass: DENSITY.concrete * 2 },
  steel: { kind: "steel", size: cube, volume: 1, mass: DENSITY.steel },
  granite: { kind: "granite", size: cube, volume: 1, mass: DENSITY.granite },
  birch: { kind: "birch", size: [1.27, 1, 1], volume: 1, mass: DENSITY.birch },
  ice: { kind: "ice", size: cube, volume: 1, mass: DENSITY.ice },
  sub: { kind: "sub", size: [1.6, 0.9, 0.9], volume: 1, mass: 1 },
};
export const STEPS = ["Өлше", "Салыстыр", "Зертте", "Болжа", "Кеме"];
const c = LOADS.concrete, air = weight(c.mass), push = lift(LIQUID.water, c.volume);
const test = (load, text, liquid, answer, note, depth) => ({ s: 2, kind: "compare", load, liquid, move: true, start: 2.2, text, depth, answer, note });
const fate = (load, name, note) => ({ s: 3, kind: "fate", load, start: -1.7, text: `${name}. Су ішінде жіберсек, не болады?`, answer: ["sink", "hover", "rise"].indexOf(verdict(LOADS[load].mass, LOADS[load].volume, 1)), note });
export const TASKS = [
  { s: 0, kind: "num", load: "concrete", start: 2.2, text: "Бетон кубтың ауадағы салмағын таразыдан оқы.", label: "P₁", unit: "Н", target: air, tol: 0.1, log: "Ауадағы салмағы P₁", bad: "Таразыға қайта қара: сары қораптағы сан." },
  { s: 0, kind: "dip", load: "concrete", move: true, text: "Енді кубты суға толық батыр.", hint: "Кубты төмен қарай сүйре немесе «Түсір» батырмасын басып тұр." },
  { s: 0, kind: "num", load: "concrete", move: true, wet: true, text: "Суда таразы қаншаны көрсетіп тұр?", label: "P₂", unit: "Н", target: air - push, tol: 0.1, log: "Судағы салмағы P₂", bad: "Куб суға толық батып тұрсын, сосын таразыны оқы." },
  { s: 0, kind: "num", load: "concrete", move: true, wet: true, up: true, text: "Куб суда жеңілдеді. Су оны қандай күшпен жоғары итеріп тұр?", hint: "Ауадағы салмақтан судағы салмақты алып таста.", label: "Fᴀ = P₁ − P₂ =", unit: "Н", target: push, tol: 0.1, log: "Кері итеруші күш Fᴀ", bad: "P₁ мен P₂ журналда жазулы тұр. Біріншісінен екіншісін азайт." },
  { s: 1, kind: "num", load: "concrete", move: true, wet: true, up: true, text: "Куб суды ығыстырды, ол су ыдысқа құйылды. Қанша су ақты?", hint: "Оң жақтағы ыдыстың шкаласын оқы.", label: "V", unit: "см³", target: 1000, tol: 40, log: "Ығысқан су V", bad: "Шкаладағы судың шетіне қара. Бір кіші бөлік — 100 см³." },
  { s: 1, kind: "num", load: "concrete", move: true, wet: true, up: true, text: "Осы судың салмағы қанша?", hint: "1000 см³ судың массасы 1 кг. g = 9,8 Н/кг.", label: "P = m·g =", unit: "Н", target: push, tol: 0.2, log: "Ығысқан судың салмағы", bad: "1 кг-ды 9,8 Н/кг-ға көбейт." },
  { s: 1, kind: "pick", load: "concrete", move: true, wet: true, up: true, text: "Кері итеруші күш пен ығысқан судың салмағын салыстыр.", options: ["Күш салмақтан үлкен", "Екеуі тең", "Күш салмақтан кіші"], answer: 1, bad: "Журналдағы екі санға қара: Fᴀ және ығысқан судың салмағы.", law: ["Сұйыққа батқан денені ығысқан сұйықтың салмағына тең күш жоғары итереді. Бұл — Архимед заңы.", "Fᴀ = ρ·g·V"] },
  test("block", "Көлемі 2 есе үлкен. Суға батыр: Fᴀ өзгере ме?", "water", 1, "Көлем 2 есе артты, Fᴀ да 2 есе артты."),
  test("steel", "Болат куб: көлемі бұрынғыдай, өзі әлдеқайда ауыр. Fᴀ өзгере ме?", "water", 0, "Масса әсер етпейді: көлем бірдей болса, Fᴀ бірдей."),
  test("concrete", "Бетон кубты түбіне дейін түсір. Fᴀ өзгере ме?", "water", 0, "Тереңдік әсер етпейді: толық батқан соң Fᴀ тұрақты.", -2.9),
  test("concrete", "Судың орнында глицерин, ол судан тығыз. Fᴀ өзгере ме?", "glycerin", 1, "Сұйық тығыз болса, Fᴀ үлкен."),
  { s: 2, kind: "pick", load: "concrete", liquid: "glycerin", move: true, up: true, text: "Сонымен, Архимед күші неге тәуелді?", options: ["Батқан көлем мен сұйықтың тығыздығына", "Дененің массасы мен тереңдікке", "Осының бәріне"], answer: 0, bad: "Журналды қара: қай тәжірибеде Fᴀ 9,8 Н болып қала берді?", done: "Дұрыс. Формулада да сол тұр: Fᴀ = ρ·g·V." },
  fate("granite", "Гранит тас", "Ауырлық күші Архимед күшінен үлкен: тас батады."),
  fate("birch", "Қайың бөренесі", "Архимед күші үлкен: бөрене қалқып шығады. Бетінде екі күш теңеседі."),
  fate("sub", "Сүңгуір қайық", "Екі күш тең: қайық су ішінде тоқтап тұра береді."),
  fate("ice", "Мұз", "Мұз судан сәл жеңіл. Қалқып шығады, бірақ көлемінің ондан бірі ғана судан көрініп тұрады."),
  { s: 4, kind: "ship", load: null, text: "Кеме ақ сызыққа дейін ғана батсын. Ең көбі неше контейнер тиеуге болады?", answer: Math.round(SHIP.area * SHIP.line - SHIP.mass) },
];
export const FATES = ["Батады", "Су ішінде қалады", "Қалқып шығады"];
