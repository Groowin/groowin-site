/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Электрмагниттік индукция, генератор", place: "Қапшағай СЭС", about: "8 және 10-сынып физикасы: электрмагниттік индукция, Фарадей заңы, Ленц ережесі, өздік индукция, генератор. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Noto+Sans+Display:wght@400;700", page: "show.html" });
