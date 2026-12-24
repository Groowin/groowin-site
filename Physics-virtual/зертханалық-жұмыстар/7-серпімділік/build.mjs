/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Гук заңы", place: "Алматы Көкбазары", about: "7-сынып физикасы: серпімділік күші, Гук заңы, қатаңдық, серпімділік шегі. Серіппеге гир іліп, күш пен ұзаруды өлшейтін еркін 3D зертхана.", font: "Golos+Text:wght@400;500;600;700", page: "free.html" });
