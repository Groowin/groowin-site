/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Сұйық ағыны, Бернулли заңы", place: "Жоңғар қақпасы", about: "10-сынып физикасы: ағынның үздіксіздігі, Бернулли заңы, қанаттың көтеруші күші, Торричелли формуласы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Roboto+Slab:wght@400;500;600;700", page: "show.html" });
