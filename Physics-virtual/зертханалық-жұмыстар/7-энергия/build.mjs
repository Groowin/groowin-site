/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Энергияның сақталу заңы", place: "Көктөбе саябағы", about: "7–9-сынып физикасы: потенциалдық, кинетикалық, серпімді энергия, энергияның сақталу заңы. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Raleway:wght@500;600;700;800", page: "show.html" });
