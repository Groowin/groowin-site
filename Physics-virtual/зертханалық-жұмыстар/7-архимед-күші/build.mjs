/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Архимед күші", place: "Ақтау порты", about: "7, 10-сынып физикасы: Архимед күші, денелердің жүзу шарттары, кемелердің жүзуі, ауада жүзу. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Noto+Sans:wght@400;600;700;800", page: "show.html" });
