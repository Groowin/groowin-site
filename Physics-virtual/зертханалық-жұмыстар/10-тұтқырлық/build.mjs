/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Тұтқырлық, Стокс формуласы", place: "Риддер бал омартасы", about: "10-сынып физикасы: сұйықтың тұтқырлығы, Стокс формуласы. Шарды суға, глицеринге, балға тастап, балдың тұтқырлығын өлшейтін 3D зертхана.", font: "Alegreya:wght@800&family=Noto+Sans:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
