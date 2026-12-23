/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Еріксіз тербеліс, резонанс", place: "Алматы, Орталық саябақ", about: "9-сынып физикасы: еркін және еріксіз тербеліс, резонанс, меншікті жиілік, резонанстан қорғану. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Carlito:wght@400;700", page: "show.html" });
