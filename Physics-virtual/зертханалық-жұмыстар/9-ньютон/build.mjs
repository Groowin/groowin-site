/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Ньютон заңдары", place: "Медеу мұзайдыны", about: "7, 9, 10-сынып физикасы: инерция, күш, масса, Ньютонның үш заңы. Шананы арқаннан қолмен тартатын 3D мұзайдын.", font: "Exo+2:wght@400;600;700;800", stage: '<div id="over"></div><div id="hands"></div><div id="tablo"></div>' });
