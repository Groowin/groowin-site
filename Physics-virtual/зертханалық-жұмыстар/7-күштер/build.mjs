/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Күштерді қосу", place: "Астана, Наурыз алаңы", about: "7, 9-сынып физикасы: күштерді қосу, қорытқы күш, параллелограмм ережесі, тепе-теңдік, күшті жіктеу. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Nunito+Sans:wght@400;600;700;800", page: "show.html" });
