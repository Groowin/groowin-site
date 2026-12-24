/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Газдағы және вакуумдағы ток", place: "Неон шеберханасы", about: "10-сынып физикасы: газдағы ток, тәуелді және тәуелсіз разряд, ұшқын, неон түтігі, вакуумдағы ток, электрон шоғы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Scada:wght@400;700", page: "show.html" });
