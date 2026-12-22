/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Сұйық ағыны, Бернулли заңы", place: "Жоңғар қақпасы", about: "10-сынып физикасы: үзіліссіздік теңдеуі, Бернулли заңы, Торричелли формуласы. Арнаны қысып, желмен шатыр ұшыратын, суды шелекке түсіретін 3D зертхана.", font: "Raleway:wght@800&family=Onest:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
