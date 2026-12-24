/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Дисперсия, интерференция", place: "Хан Шатыр", about: "11-сынып физикасы: жарық дисперсиясы, кемпірқосақ, Юнг тәжірибесі, жұқа қабыршақтағы интерференция. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Balsamiq+Sans:wght@400;700", page: "show.html" });
