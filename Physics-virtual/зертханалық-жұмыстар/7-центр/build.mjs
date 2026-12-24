/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Массалар центрі", place: "Алматы Арбаты", about: "7-сынып физикасы: массалар центрін табу, екі дененің массалар центрі, тепе-теңдік түрлері, дененің аударылуы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Literata:opsz,wght@7..72,400;7..72,700", page: "show.html" });
