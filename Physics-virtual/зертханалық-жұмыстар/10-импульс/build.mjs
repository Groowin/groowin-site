/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Импульс, реактивті қозғалыс", place: "Орбитадағы станция", about: "9, 10-сынып физикасы: импульс, импульстің сақталу заңы, реактивті қозғалыс. Салмақсыздықта баллон лақтырып, модульдерді түйістіріп, кемені ұшыратын 3D зертхана.", font: "Inter+Tight:wght@700;800&family=IBM+Plex+Sans:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
