/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Жылулық сәулелену, Планк гипотезасы, спектрлер", place: "Ұста дүкені", about: "9 және 11-сынып физикасы: жылулық сәулелену, Вин заңы, Стефан–Больцман заңы, Планк гипотезасы, сызықтық спектрлер. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Bitter:wght@400;700", page: "show.html" });
