/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
const stage = '<div class="gauge"><div class="who" role="group" aria-label="Кімнің көзімен қараймыз"><button type="button" id="seePlatform" aria-pressed="true">Платформадан</button><button type="button" id="seeWagon" aria-pressed="false">Вагон ішінен</button></div><div id="axes"></div><p id="clock">t = 0,0 с</p></div>';
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Қозғалыстың салыстырмалылығы", place: "Дала пойызы", about: "7, 9, 10-сынып физикасы: санақ жүйесі және қозғалыстың салыстырмалылығы. Қысқы даладағы пойыздың 3D моделі, екі бақылаушы.", font: "Nunito:wght@400;600;700;800;900", stage });
