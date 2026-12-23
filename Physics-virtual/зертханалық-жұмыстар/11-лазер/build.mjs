/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Лазер, бөлшектің толқындық қасиеті", place: "Нұр Әлем", about: "11-сынып физикасы: лазер, еріксіз сәуле шығару, де Бройль толқыны, электрон интерференциясы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Nunito:wght@400;700", page: "show.html" });
