/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Электролиз, Фарадей заңы", place: "Мыс зауыты", about: "8 және 10-сынып физикасы: электролиттердегі ток, электролиз, мыспен қаптау, Фарадей заңы, суды ыдырату. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "TikTok+Sans:wght@400;700", page: "show.html" });
