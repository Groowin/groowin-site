/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Линзалар, көз, оптикалық аспаптар", place: "Ассы-Түрген обсерваториясы", about: "8 және 11-сынып физикасы: жинағыш және шашыратқыш линза, оптикалық күш, көз, көзілдірік, телескоп. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Commissioner:wght@400;700", page: "show.html" });
