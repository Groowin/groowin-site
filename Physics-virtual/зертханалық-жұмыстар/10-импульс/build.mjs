/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Импульс, реактивті қозғалыс", place: "Орбитадағы станция", about: "9–10-сынып физикасы: дене импульсі, күш импульсі, импульстің сақталу заңы, реактивті қозғалыс. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Play:wght@400;700", page: "show.html" });
