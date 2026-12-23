/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Беттік керілу, капиллярлық", place: "Ботаникалық бақ жылыжайы", about: "10-сынып физикасы: сұйықтың беттік керілуі, беттік керілу күші, тамшы, жұғу және капиллярлық құбылыстар. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "SN+Pro:wght@400;600;700", page: "show.html" });
