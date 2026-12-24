/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Қатты дененің қысымы", place: "Алтынемел, Әншіқұм", about: "7-сынып физикасы: қысым, қысымды азайту және арттыру, p = F/S. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Alegreya+Sans:wght@400;500;700;800", page: "show.html" });
