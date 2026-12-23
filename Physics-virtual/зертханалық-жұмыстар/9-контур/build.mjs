/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Электрмагниттік тербелістер", place: "Астана, Қазақконцерт сахнасы", about: "9 және 11-сынып физикасы: тербелмелі контур, Томсон формуласы, өшетін және өшпейтін тербелістер, генератор. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Source+Serif+4:wght@400;700", page: "show.html" });
