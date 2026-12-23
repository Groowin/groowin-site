/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Жұлдызды аспан, күнтізбе, уақыт", place: "Сарыарқа түні", about: "7, 9-сынып физикасы: жұлдызды аспан, Темірқазық, тәулік, сағаттық белдеу, жыл мезгілдері, Ай фазалары. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Alegreya+Sans:wght@400;700", page: "show.html" });
