/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Байланыс энергиясы, ядролық реакциялар", place: "Алатау реакторы", about: "9, 11-сынып физикасы: масса ақауы, байланыс энергиясы, уранның бөлінуі, тізбекті реакция, ядролық реактор, термоядролық синтез. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "IBM+Plex+Sans:wght@400;700", page: "show.html" });
