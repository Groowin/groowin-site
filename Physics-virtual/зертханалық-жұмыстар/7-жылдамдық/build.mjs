/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Жылдамдық және графиктер", place: "Шымбұлақ аспалы жолы", about: "7-сынып физикасы: бірқалыпты қозғалыс, жылдамдық, орташа жылдамдық, жол–уақыт графигі. Таудағы аспалы жолдың 3D моделі.", font: "Commissioner:wght@400;600;700;800", stage: '<div id="graph"></div><div id="pad"></div><div id="grip" hidden></div>' });
