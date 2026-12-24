/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Металдағы ток, асқынөткізгіштік", place: "Суық зертхана", about: "8 және 10-сынып физикасы: металдардағы электр тогы, Толмен–Стюарт тәжірибесі, кедергінің температураға тәуелділігі, асқынөткізгіштік. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Inter+Tight:wght@400;700", page: "show.html" });
