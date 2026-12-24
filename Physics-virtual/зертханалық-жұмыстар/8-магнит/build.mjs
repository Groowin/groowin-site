/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Магнит өрісі, электрмагнит", place: "Теміртау металл алаңы", about: "8 және 10-сынып физикасы: тұрақты магнит, магнит өрісі сызықтары, Жердің магнит өрісі, түзу токтың өрісі, электрмагнит. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Fira+Sans+Condensed:wght@400;700", page: "show.html" });
