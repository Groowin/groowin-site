/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Жылу мөлшері, отын", place: "Сайрам-Өгем лагері", about: "8-сынып физикасы: жылу мөлшері, меншікті жылу сыйымдылығы, жылу балансы және отын энергиясы. Кешкі лагерьде су қайнатып, белгісіз металды тауып, отын салыстыратын 3D зертхана.", font: "Roboto+Slab:wght@800&family=Fira+Sans:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
