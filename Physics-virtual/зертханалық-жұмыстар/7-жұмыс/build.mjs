/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Механикалық жұмыс және қуат", place: "Қостанай астық элеваторы", about: "7-сынып физикасы: механикалық жұмыс, көтеру жұмысы, қуат, қуат пен жылдамдық. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "IBM+Plex+Sans:wght@400;500;600;700", page: "show.html" });
