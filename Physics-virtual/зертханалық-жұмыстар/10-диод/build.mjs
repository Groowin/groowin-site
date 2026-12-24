/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Жартылай өткізгіштер, диод", place: "Күн электр станциясы", about: "10-сынып физикасы: жартылай өткізгіштердің меншікті және қоспалы өткізгіштігі, p–n ауысу, диод, күн батареясы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Google+Sans:wght@400;700", page: "show.html" });
