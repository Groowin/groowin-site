/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Атмосфералық қысым", place: "Хан Тәңірі шыңы", about: "7-сынып физикасы: атмосфералық қысым, Магдебург жарты шарлары, Торричелли тәжірибесі, барометр, манометр, су сорғысы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Mulish:wght@400;600;700;800", page: "show.html" });
