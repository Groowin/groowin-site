/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Жұлдыздар және оларға дейінгі қашықтық", place: "Аспан атласы", about: "9, 11-сынып физикасы: параллакс, жұлдыздардың жарықтығы, температурасы, жарқырауы, эволюциясы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Playfair+Display:wght@700&family=PT+Serif:wght@400;700", page: "show.html" });
