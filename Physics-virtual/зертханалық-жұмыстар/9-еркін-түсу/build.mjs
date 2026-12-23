/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Еркін түсу", place: "Бозжыра құзы", about: "9-сынып физикасы: еркін түсу, еркін түсу үдеуі, ауаның кедергісі. Шар мен қауырсынды Жерде, Марста, Айда қолмен түсіретін еркін 3D зертхана.", font: "PT+Sans:wght@400;700", page: "free.html" });
