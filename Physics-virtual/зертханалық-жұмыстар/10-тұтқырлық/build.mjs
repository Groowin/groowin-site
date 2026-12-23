/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Тұтқырлық, Стокс формуласы", place: "Риддер бал омартасы", about: "10-сынып физикасы: тұтқырлық, Стокс формуласы, температураның әсері, ламинарлық және турбуленттік ағын. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Noto+Serif:wght@400;600;700", page: "show.html" });
