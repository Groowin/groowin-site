/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Қозғалыстың салыстырмалылығы", place: "Дала пойызы", about: "7, 9, 10-сынып физикасы: санақ жүйесі, қозғалыстың салыстырмалылығы, жылдамдықтарды қосу. Вагон мен арбаны қолмен жүргізетін еркін 3D зертхана.", font: "Rubik:wght@400;500;600;700", page: "free.html", stage: "wide" });
