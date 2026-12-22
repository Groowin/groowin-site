/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Гук заңы", place: "Алматы Көкбазары", about: "7-сынып физикасы: деформация, серпімділік күші, Гук заңы, қатаңдық. Өз қолыңмен серіппелі таразы жасайтын 3D зертхана.", font: "Onest:wght@400;600;700&family=Pangolin", stage: '<div id="over"></div><div id="hands"></div><div id="paper"><div id="chart"></div><div id="pen"></div></div>' });
