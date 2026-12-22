/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
const clock = '<button type="button" id="clock" aria-label="Секундомерді тоқтату"><svg viewBox="0 0 120 126"><rect x="51" y="0" width="18" height="15" rx="4" fill="#c43d17"/><circle cx="60" cy="68" r="53" fill="#fffdf6" stroke="#1b2f6b" stroke-width="7"/><path d="M60 22v9M60 105v9M14 68h9M97 68h9" stroke="#1b2f6b" stroke-width="4"/><g id="hand"><path d="M60 66V27" stroke="#c43d17" stroke-width="5" stroke-linecap="round"/></g><rect x="33" y="70" width="54" height="28" rx="7" fill="#1b2f6b"/><text id="time" x="60" y="92" font-size="23" font-weight="800" fill="#fff" text-anchor="middle">0,0</text></svg></button>';
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Теңүдемелі қозғалыс", place: "Киіз үйдегі науа", about: "9, 10-сынып физикасы: теңүдемелі қозғалыс, үдеу, №1 зертханалық жұмыс. Шарды қолмен ұстап жіберетін 3D науа.", font: "Nunito+Sans:wght@400;600;700;800;900", stage: `<div id="hands"></div>${clock}<div id="strip"></div>` });
