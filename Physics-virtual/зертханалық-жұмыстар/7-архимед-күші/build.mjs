/* Іске қосу: node build.mjs — дайын бетті Physics-virtual ішіне жазады */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(here, f), "utf8");
const parts = ["../ортақ/guide.mjs", "../ортақ/nav.mjs", "model.mjs", "lesson.mjs", "sound.mjs", "world.mjs", "app.mjs"].map(read).join("\n");
const js = parts.replace(/^import .* from "\.\.?\/.*$/gm, "").replace(/^export /gm, "");
const page = [["/*STYLE*/", read("../ортақ/guide.css") + read("style.css")], ["/*SCRIPT*/", js]].reduce((s, [a, b]) => s.replace(a, () => b), read("page.html"));
const out = join(here, "..", "..", "Архимед күші – Ақтау порты.html");
writeFileSync(out, page);
console.log("✓", out.split("/").pop(), Math.round(page.length / 1024), "КБ");
