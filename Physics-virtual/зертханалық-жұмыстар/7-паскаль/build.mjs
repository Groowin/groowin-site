/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Паскаль заңы, қатынас ыдыстар", place: "Өскемен шлюзі", about: "7-сынып физикасы: Паскаль заңы, гидравликалық пресс, қатынас ыдыстар, шлюз. Көлікті бір қолмен көтеріп, кемені шлюзден өткізетін 3D зертхана.", font: "Play:wght@400;700&family=Roboto+Condensed:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
