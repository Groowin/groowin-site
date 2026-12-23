/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Гаусс теоремасы, потенциал", place: "Геологтар шатыры", about: "8 және 10-сынып физикасы: электр өрісінің ағыны, Гаусс теоремасы, потенциал, кернеу, эквипотенциал беттер, біртекті өріс. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Montserrat:wght@500;600;700", page: "show.html" });
