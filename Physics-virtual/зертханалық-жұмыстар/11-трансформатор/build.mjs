/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Трансформатор, энергияны тасымалдау", place: "Екібастұз қосалқы станциясы", about: "11-сынып физикасы: трансформатор, орам саны, қуаттың сақталуы, құйынды ток, электр энергиясын алысқа тасымалдау. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Arimo:wght@400;700", page: "show.html" });
