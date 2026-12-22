/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Молекулалар және диффузия", place: "Шымкент шайханасы", about: "7–10-сынып физикасы: заттың молекулалық құрылымы, бөлшектердің қозғалысы, диффузия және молекула өлшемі. Шайханада лупамен, тарымен, гүлмен және май тамшысымен тәжірибе жасайтын 3D зертхана.", font: "Literata:wght@700&family=Golos+Text:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
