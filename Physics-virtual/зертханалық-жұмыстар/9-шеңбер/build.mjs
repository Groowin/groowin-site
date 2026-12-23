/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Шеңбер бойымен қозғалыс", place: "Сарыарқа велотрегі", about: "9, 10-сынып физикасы: период, жиілік, сызықтық және бұрыштық жылдамдық, центрге тартқыш үдеу. Велосипед доңғалағын қолмен айналдыратын еркін 3D зертхана.", font: "Commissioner:wght@400;500;600;700", page: "free.html" });
