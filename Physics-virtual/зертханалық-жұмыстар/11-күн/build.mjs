/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Күн жүйесі, планеталардың қозғалысы", place: "Планетарий", about: "7, 9, 11-сынып физикасы: Күн жүйесі, планеталар, Кеплер заңдары, Күннің құрылысы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Geologica:wght@400;700", page: "show.html" });
