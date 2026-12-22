/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Температура және жылу алмасу", place: "Катонқарағай үйшігі", about: "8 және 10-сынып физикасы: температура, ішкі энергия, жылу өткізгіштік, конвекция және сәуле шығару. Қысқы үйшікте су, тиын, шам, спираль және пешпен тәжірибе жасайтын 3D зертхана.", font: "Piazzolla:wght@800&family=Commissioner:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
