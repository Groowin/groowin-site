/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Масса, көлем, тығыздық", place: "Шарын каньоны", about: "7-сынып физикасы: масса, көлем, тығыздық, заттың қалқуы. Кернді таразыға, мензуркаға қойып өлшейтін еркін 3D зертхана.", font: "Source+Sans+3:wght@400;500;600;700", stage: "corner", page: "free.html" });
