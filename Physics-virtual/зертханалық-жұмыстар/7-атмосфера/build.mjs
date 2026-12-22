/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Атмосфералық қысым", place: "Хан Тәңірі шыңы", about: "7-сынып физикасы: атмосфералық қысым, барометр, манометр, поршеньді сорғы. Стақанды төңкеріп, шыңға шығып, судың 10 метрлік шегін табатын 3D зертхана.", font: "Noto+Serif:wght@700&family=Golos+Text:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
