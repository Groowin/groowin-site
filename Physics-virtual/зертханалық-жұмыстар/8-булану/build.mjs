/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Булану, қайнау, ылғалдылық", place: "Арасан моншасы", about: "8 және 10-сынып физикасы: булану, қайнау, меншікті булану жылуы, ауаның ылғалдылығы, шық нүктесі. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Arsenal:wght@400;700", page: "show.html" });
