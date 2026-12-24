/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Үйкеліс күші", place: "Қарағанды шахтасы", about: "7-сынып физикасы: тыныштық, сырғанау және домалау үйкелісі, үйкеліс коэффициенті. Білеушені тартып, күшін өлшейтін еркін 3D зертхана.", font: "Geologica:wght@400;500;600;700", stage: "pairs corner", page: "free.html" });
