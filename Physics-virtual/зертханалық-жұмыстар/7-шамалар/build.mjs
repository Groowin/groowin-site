/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Шамалар мен векторлар", place: "Бурабай көлі", about: "7-сынып физикасы: физикалық шамалар, бірліктер, скаляр және вектор. Бурабай көлінің 3D моделі.", font: "Manrope:wght@400;600;700;800" });
