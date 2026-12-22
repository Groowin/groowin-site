/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Лақтырылған дене", place: "Отырар қамалы", about: "9, 10-сынып физикасы: көлденең және көкжиекке бұрыш жасай лақтырылған дененің қозғалысы, №2 зертханалық жұмыс. Тасты қолмен тартып ататын 3D алаң.", font: "Noto+Sans:wght@400;600;700;800&family=Yeseva+One", stage: '<div id="over"></div><div id="hands"></div><p id="time" aria-label="Уақыт">0,0 с</p>' });
