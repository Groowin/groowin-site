/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "ЭҚК, токтың жұмысы мен қуаты", place: "Асхана", about: "8 және 10-сынып физикасы: электр қозғаушы күш, ішкі кедергі, токтың жұмысы мен қуаты, Джоуль–Ленц заңы, сақтандырғыш. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Geist:wght@400;700", page: "show.html" });
