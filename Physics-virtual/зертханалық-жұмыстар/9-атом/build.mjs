/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Резерфорд тәжірибесі, атом құрылысы", place: "Есік мұражайы", about: "9 және 11-сынып физикасы: Томсон мен Резерфорд модельдері, алтын фольга тәжірибесі, ядро көлемі, атом құрылысы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Philosopher:wght@400;700", page: "show.html" });
