/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Масса, көлем, тығыздық", place: "Шарын каньоны", about: "7-сынып физикасы: масса, көлем және тығыздық. Геологтар лагеріндегі 3D зертхана: таразы, мензурка, жылтыр тас.", font: "Golos+Text:wght@400;600;700;800&family=Montserrat:wght@700;800", stage: '<div class="gauge" id="gauge"></div>' });
