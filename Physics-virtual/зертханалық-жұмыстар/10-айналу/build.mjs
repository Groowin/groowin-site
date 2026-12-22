/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Инерция және импульс моменті", place: "Алматы циркі", about: "10-сынып физикасы: инерция моменті, импульс моменті және оның сақталу заңы. Цирк аренасында гирілерді айналдырып, диск пен құрсауды жарыстырып, өнерпазды айналдыратын 3D зертхана.", font: "Nunito:wght@900&family=Noto+Sans:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
