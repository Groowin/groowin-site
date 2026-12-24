/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Дыбыс", place: "Ұлытау бөктері", about: "9 және 11-сынып физикасы: дыбыс көзі, жиілігі мен қаттылығы, дыбыстың таралуы, жаңғырық, дыбыс резонансы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Inter:wght@400;700", page: "show.html" });
