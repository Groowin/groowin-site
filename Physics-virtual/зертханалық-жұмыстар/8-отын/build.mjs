/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Жылу мөлшері, отын", place: "Сайрам-Өгем лагері", about: "8-сынып физикасы: жылу мөлшері, меншікті жылу сыйымдылық, жылу балансы, отынның жану жылуы, қыздырғыштың ПӘК-і. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Roboto+Condensed:wght@400;600;700;800", page: "show.html" });
