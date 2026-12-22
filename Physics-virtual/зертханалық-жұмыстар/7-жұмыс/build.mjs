/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Механикалық жұмыс және қуат", place: "Қостанай астық элеваторы", about: "7 және 9-сынып физикасы: механикалық жұмыс, қуат. Қапты өз қолыңмен көтеріп, тасып, арбаны тартып, шығырды іске қосатын 3D зертхана.", font: "Podkova:wght@700&family=Inter:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
