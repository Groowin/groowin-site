/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Көлбеу жазықтық, ПӘК", place: "Балқаш жағасы", about: "7-сынып физикасы: көлбеу жазықтықтағы күштер, үйкеліс, механиканың алтын ережесі, пайдалы әрекет коэффициенті. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Andika:wght@400;700", page: "show.html" });
