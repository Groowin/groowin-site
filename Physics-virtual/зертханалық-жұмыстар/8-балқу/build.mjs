/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Балқу және қатаю", place: "Ұлытау ұстаханасы", about: "8-сынып физикасы: балқу, қатаю, балқу температурасы, меншікті балқу жылуы. Ұстаханада көрік басып мұз ерітіп, металдарды пешке салып, қалайыдан асық құятын 3D зертхана.", font: "Tektur:wght@800&family=Golos+Text:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
