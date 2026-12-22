/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Көлбеу жазықтық, ПӘК", place: "Балқаш жағасы", about: "7-сынып физикасы: көлбеу жазықтық, пайдалы және жұмсалған жұмыс, пайдалы әсер коэффициенті. Балқаш жағасында шығырды айналдырып, қайықты пирске шығаратын 3D зертхана.", font: "Bitter:wght@700&family=Rubik:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
