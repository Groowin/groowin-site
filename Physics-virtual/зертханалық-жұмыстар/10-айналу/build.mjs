/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Инерция және импульс моменті", place: "Алматы циркі", about: "10-сынып физикасы: инерция моменті, күш моменті, импульс моментінің сақталу заңы, домалау, гироскоп. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Podkova:wght@400;600;800", page: "show.html" });
