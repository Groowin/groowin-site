/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Жарықтың таралуы, шағылуы, айналар", place: "Алматы метросы", about: "8 және 11-сынып физикасы: жарықтың түзусызықты таралуы, көлеңке, шағылу заңы, жазық және сфералық айналар. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Roboto:wght@400;700", page: "show.html" });
