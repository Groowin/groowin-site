/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Электр заряды, Кулон заңы, өріс", place: "Кілем тоқу шеберханасы", about: "8 және 10-сынып физикасы: денелердің электрленуі, электроскоп, Кулон заңы, зарядтың сақталу заңы, электр өрісі. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "PT+Serif:wght@400;700", page: "show.html" });
