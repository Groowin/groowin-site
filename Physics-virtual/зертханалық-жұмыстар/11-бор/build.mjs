/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Бор постулаттары, Франк–Герц", place: "Медеу баспалдағы", about: "11-сынып физикасы: Бор постулаттары, энергия деңгейлері, фотон жұту мен шығару, Франк–Герц тәжірибесі. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Golos+Text:wght@400;700", page: "show.html" });
