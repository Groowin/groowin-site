/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Шамалар мен векторлар", place: "Бурабай көлі", about: "7-сынып физикасы: скаляр және вектор, жол және орын ауыстыру, векторларды қосу, проекция. Бурабай көлінде векторды қолмен тартатын еркін 3D зертхана.", font: "Onest:wght@400;500;600;700", stage: "pairs", page: "free.html" });
