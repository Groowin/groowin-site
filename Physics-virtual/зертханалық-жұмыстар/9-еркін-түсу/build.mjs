/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Еркін түсу", place: "Бозжыра құзы", about: "9-сынып физикасы: еркін түсу, еркін түсу үдеуі. Тасты қолмен көтеріп жіберетін 3D құз; Жер, Ай, Марс.", font: "Golos+Text:wght@400;500;600;700&family=PT+Serif:wght@700", stage: '<div id="ruler"></div><div id="hands"></div><p id="time" aria-label="Уақыт">0,0 с</p>' });
