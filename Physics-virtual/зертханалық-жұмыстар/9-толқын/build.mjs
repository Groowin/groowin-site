/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Механикалық толқындар", place: "Алакөл жағажайы", about: "9 және 11-сынып физикасы: көлденең және бойлық толқындар, толқын ұзындығы мен жылдамдығы, тұрғын толқын, интерференция, дифракция. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "PT+Sans+Caption:wght@400;700", page: "show.html" });
