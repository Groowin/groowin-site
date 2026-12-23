/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Салыстырмалылық теориясы", place: "Жұлдызаралық кеме", about: "11-сынып физикасы: жарық жылдамдығының тұрақтылығы, уақыттың баяулауы, ұзындықтың қысқаруы, жылдамдықтың шегі. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Play:wght@400;700", page: "show.html" });
