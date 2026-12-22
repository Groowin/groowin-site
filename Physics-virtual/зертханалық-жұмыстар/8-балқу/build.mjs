/* Іске қосу: node build.mjs */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
const here = dirname(fileURLToPath(import.meta.url));
buildLab(here, { title: "Балқу және қатаю", place: "Физика кабинеті", about: "8-сынып физикасы: балқу, қатаю, балқу температурасы, меншікті балқу жылуы. Мұзды, нафталинді және металдарды қыздырып, суытып көретін еркін 3D зертхана.", font: "Onest:wght@400;500;600;700", page: "free.html", stage: readFileSync(join(here, "panel.html"), "utf8") });
