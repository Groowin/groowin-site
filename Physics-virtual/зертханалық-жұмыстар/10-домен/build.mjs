/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Заттың магниттік қасиеттері", place: "Дыбыс жазу студиясы", about: "10-сынып физикасы: домендер, ферромагнетик, парамагнетик, диамагнетик, Кюри нүктесі, магниттік жазу. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Spectral:wght@400;700", page: "show.html" });
