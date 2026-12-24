/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Өткізгіш, диэлектрик, конденсатор", place: "Радио шеберханасы", about: "8 және 10-сынып физикасы: электр өрісіндегі өткізгіштер мен диэлектриктер, электрсыйымдылық, конденсатор энергиясы, конденсаторларды жалғау. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Istok+Web:wght@400;700", page: "show.html" });
