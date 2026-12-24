/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Нанотехнология", place: "Таза бөлме", about: "11-сынып физикасы: нанометр масштабы, бет ауданы, туннельдік микроскоп, графен, нанотүтікше, кванттық нүкте. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Commissioner:wght@400;700", page: "show.html" });
