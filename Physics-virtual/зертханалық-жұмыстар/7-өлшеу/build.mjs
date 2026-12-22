/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Өлшеу дәлдігі", place: "Зергер шеберханасы", about: "7, 10-сынып физикасы: бөлік құны, өлшеу қателігі, орташа мән. Сақинаны, моншақты, сымды сызғышпен, штангенциркульмен, микрометрмен өлшейтін еркін 3D зертхана.", font: "Bitter:wght@400;500;600;700", page: "free.html" });
