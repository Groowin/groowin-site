/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Температура және жылу алмасу", place: "Катонқарағай үйшігі", about: "8-сынып физикасы: температура, Цельсий мен Кельвин шкаласы, жылу өткізгіштік, конвекция, сәуле шығару, жылулық тепе-теңдік. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Piazzolla:wght@400;600;700;800", page: "show.html" });
