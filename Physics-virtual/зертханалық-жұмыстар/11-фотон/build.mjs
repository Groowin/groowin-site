/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Фотоэффект, фотондар", place: "Бәйтеректің алтын шары", about: "9 және 11-сынып физикасы: фотоэффект, Эйнштейн теңдеуі, фототок, тежейтін кернеу, Комптон эффектісі. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Ubuntu:wght@400;700", page: "show.html" });
