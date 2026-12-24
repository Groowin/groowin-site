/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Радиоактивтілік, ыдырау заңы", place: "Курчатов", about: "9, 11-сынып физикасы: альфа, бета, гамма сәулелері, жартылай ыдырау периоды, радиоактивті қатар. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Fira+Sans:wght@400;700", page: "show.html" });
