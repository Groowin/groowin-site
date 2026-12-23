/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Тізбектеп, параллель, Кирхгоф", place: "Қуыршақ театры", about: "8 және 10-сынып физикасы: өткізгіштерді тізбектеп және параллель жалғау, Кирхгоф ережелері. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Merriweather:wght@400;700", page: "show.html" });
