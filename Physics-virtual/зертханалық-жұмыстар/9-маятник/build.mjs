/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Маятниктер, гармоникалық тербеліс", place: "Сағат шеберханасы", about: "9 және 11-сынып физикасы: жіпті және серіппелі маятник, тербеліс периоды, гармоникалық тербеліс, энергияның түрленуі, өшетін тербеліс. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "EB+Garamond:wght@500;700", page: "show.html" });
