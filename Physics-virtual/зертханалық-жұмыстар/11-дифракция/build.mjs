/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Дифракция, поляризация", place: "Марқакөл жағасы", about: "11-сынып физикасы: жарық дифракциясы, дифракциялық тор, поляризация, Малюс заңы, Брюстер бұрышы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Podkova:wght@400;700", page: "show.html" });
