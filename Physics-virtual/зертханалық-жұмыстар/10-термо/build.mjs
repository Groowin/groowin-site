/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Термодинамика, жылу қозғалтқыштары", place: "Паровоз депосы", about: "8 және 10-сынып физикасы: ішкі энергия, термодинамика заңдары, іштен жану қозғалтқышы, жылу машинасының ПӘК-і, тоңазытқыш. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Vollkorn:wght@400;700;800", page: "show.html" });
