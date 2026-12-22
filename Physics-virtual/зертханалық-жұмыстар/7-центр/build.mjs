/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Массалар центрі", place: "Алматы Арбаты", about: "7, 10-сынып физикасы: массалар центрі, тепе-теңдік түрлері, аударылмау шарты. Ойыншық шеберінің үстелінде тақтайшаны іліп, гантельді теңестіріп, құламайтын қуыршақ жасайтын 3D зертхана.", font: "Playpen+Sans:wght@700&family=PT+Sans:wght@400;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
