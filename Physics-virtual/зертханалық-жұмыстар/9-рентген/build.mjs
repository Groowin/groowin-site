/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Рентген сәулелері", place: "Астана әуежайы", about: "9 және 11-сынып физикасы: рентген түтігі, сәуленің жұтылуы, қорғаныс, кристалдағы дифракция. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Exo+2:wght@400;700", page: "show.html" });
