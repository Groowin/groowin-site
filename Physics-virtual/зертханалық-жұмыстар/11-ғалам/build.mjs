/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Галактикалар, Үлкен жарылыс", place: "Ғалам галереясы", about: "11-сынып физикасы: Галактика, галактика түрлері, Хаббл заңы, Ғаламның ұлғаюы, Үлкен жарылыс. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Exo+2:wght@400;700", page: "show.html" });
