/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Паскаль заңы, қатынас ыдыстар", place: "Өскемен шлюзі", about: "7-сынып физикасы: Паскаль заңы, сұйық ішіндегі қысым p = ρgh, қатынас ыдыстар, гидравликалық пресс, шлюз. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Ubuntu:wght@400;500;700", page: "show.html" });
