/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Лақтырылған дене", place: "Отырар қамалы", about: "9, 10-сынып физикасы: көлденең және көкжиекке бұрыш жасай лақтырылған дененің қозғалысы. Зеңбіректі қолмен бұрып ататын еркін 3D зертхана.", font: "Bitter:wght@400;500;600;700", page: "free.html" });
