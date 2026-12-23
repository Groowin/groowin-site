/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Жылдамдық және графиктер", place: "Шымбұлақ аспалы жолы", about: "7-сынып физикасы: бірқалыпты қозғалыс, жылдамдық, орташа жылдамдық, қозғалыс графиктері. Кабинаны қолмен жүргізетін еркін 3D зертхана.", font: "Fira+Sans:wght@400;500;600;700", page: "free.html" });
