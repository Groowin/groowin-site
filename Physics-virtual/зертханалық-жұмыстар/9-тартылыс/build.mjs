/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Тартылыс және салмақ", place: "Байқоңыр ғарыш айлағы", about: "7, 9, 10-сынып физикасы: ауырлық күші, салмақ, салмақсыздық, бүкіләлемдік тартылыс заңы. Қолмен жасалатын 3D тәжірибелер.", font: "Fira+Sans:wght@400;600;700&family=Oswald:wght@500;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="dial"></div>' });
