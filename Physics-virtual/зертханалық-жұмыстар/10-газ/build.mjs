/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Идеал газ және газ заңдары", place: "Түркістан әуе шары алаңы", about: "10-сынып физикасы: газ қысымы, изотермалық, изобаралық, изохоралық процестер, күй теңдеуі. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Cuprum:wght@400;600;700", page: "show.html" });
