/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Кристалл және аморфты денелер", place: "Минералдар мұражайы", about: "10-сынып физикасы: кристалдық тор, кристалл өсіру, аморфты денелер, балқу нүктесі, анизотропия. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Ysabeau+Office:wght@500;600;700", page: "show.html" });
