/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Күштерді қосу", place: "Астана, Наурыз алаңы", about: "7–10-сынып физикасы: тең әсерлі күш, қарсы күштер, параллелограмм ережесі, теңгеруші күш. Арқанды өз қолыңмен тартатын 3D зертхана.", font: "Kurale&family=Wix+Madefor+Display:wght@400;600;700;800", stage: '<div id="over"></div><div id="hands"></div><div id="board" aria-hidden="true"></div>' });
