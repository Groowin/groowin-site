/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Ньютон заңдары", place: "Медеу мұзайдыны", about: "7, 9, 10-сынып физикасы: инерция, күш, масса, үдеу, Ньютонның үш заңы. Шананы тартқышпен қолмен тартатын еркін 3D мұзайдын.", font: "Nunito:wght@400;600;700;800", page: "free.html" });
