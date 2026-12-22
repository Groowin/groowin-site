/* Іске қосу: node build.mjs — дайын бетті Physics-virtual ішіне жазады */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(here, f), "utf8");
const files = ["../ортақ/flow.mjs", "../ортақ/guide.mjs", "../ортақ/nav.mjs", "../ортақ/audio.mjs", "../ортақ/three-kit.mjs", "model.mjs", "lesson.mjs", "sound.mjs", "lens.mjs", "world.mjs", "app.mjs"];
const outside = new Set(), inside = files.map(read).join("\n").replace(/^import .* from "(.*)";$/gm, (line, from) => { if (!from.startsWith(".")) outside.add(line); return ""; }).replace(/^export /gm, "");
const page = [["/*STYLE*/", read("../ортақ/guide.css") + read("style.css")], ["/*SCRIPT*/", [...outside].join("\n") + inside]].reduce((s, [a, b]) => s.replace(a, () => b), read("page.html"));
const name = "Өлшеу дәлдігі – Зергер шеберханасы.html"; writeFileSync(join(here, "..", "..", name), page); console.log("✓", name, Math.round(page.length / 1024), "КБ");
