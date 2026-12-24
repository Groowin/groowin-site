/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Айнымалы ток, резонанс", place: "Ерейментау жел паркі", about: "11-сынып физикасы: айнымалы ток, әсерлік мән, катушка мен конденсатордың кедергісі, фаза ығысуы, қуат, кернеулер резонансы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Brygada+1918:wght@500;700", page: "show.html" });
