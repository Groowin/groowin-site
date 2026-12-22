/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Шеңбер бойымен қозғалыс", place: "Сарыарқа велотрегі", about: "9, 10-сынып физикасы: период, жиілік, сызықтық және бұрыштық жылдамдық, центрге тартқыш үдеу. Дөңгелекті қолмен айналдыратын 3D зертхана.", font: "Rubik:ital,wght@0,400;0,600;0,700;0,800;1,700;1,800", stage: '<div id="over"></div><div id="hands"></div><p id="time" hidden></p>' });
