/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Ампер, Лоренц күші, қозғалтқыш", place: "Астана электровоз зауыты", about: "8 және 10-сынып физикасы: Ампер күші, Лоренц күші, сол қол ережесі, электрқозғалтқыш, коллектор. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Open+Sans:wght@400;700", page: "show.html" });
