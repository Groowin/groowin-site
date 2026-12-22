/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Қатты дененің қысымы", place: "Алтынемел, Әншіқұм", about: "7-сынып физикасы: қысым, қысым күші мен тіреу ауданы, паскаль, қысымды арттыру және азайту. Іздің тереңдігі бірден көрінетін 3D зертхана.", font: "Philosopher:wght@400;700&family=Ubuntu:wght@400;500;700", stage: '<div id="over"></div><div id="hands"></div><div id="board" aria-hidden="true"></div>' });
