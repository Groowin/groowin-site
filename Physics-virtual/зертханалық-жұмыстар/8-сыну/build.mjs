/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Жарықтың сынуы, толық ішкі шағылу", place: "Думан мұхиттанариумы", about: "8 және 11-сынып физикасы: жарықтың сыну заңы, сыну көрсеткіші, толық ішкі шағылу, жарық талшығы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Rubik:wght@400;700", page: "show.html" });
