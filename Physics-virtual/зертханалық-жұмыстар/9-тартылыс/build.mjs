/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Тартылыс және салмақ", place: "Байқоңыр ғарыш айлағы", about: "7, 9, 10-сынып физикасы: ауырлық күші, салмақ, салмақсыздық, бүкіләлемдік тартылыс заңы, ғарыштық жылдамдықтар. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Exo+2:wght@400;600;700;800", page: "show.html" });
