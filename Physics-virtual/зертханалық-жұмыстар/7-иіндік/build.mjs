/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Иіндік және блок", place: "Абай атындағы опера театры", about: "7-сынып физикасы: иіндік, күш моменті, блоктар, полиспаст, шығыр, механиканың алтын ережесі. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Philosopher:wght@400;700", page: "show.html" });
