/* Іске қосу: node build.mjs — «Алақандағы физика.html» бетін жазады және сілтемелерді тексереді */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { SECTIONS } from "./topics.mjs";
import { PLACES } from "./places.mjs";
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, "..", ".."), read = (f) => readFileSync(join(here, f), "utf8");
const topics = SECTIONS.flatMap(([, , t]) => t), files = topics.flatMap(([, , labs]) => (labs || []).map(([, f]) => f)), lost = files.filter((f) => !existsSync(join(root, f)));
if (lost.length) throw new Error(`Файл жоқ: ${lost.join(", ")}`);
const ids = topics.map((t) => t[3]?.id).filter(Boolean), twice = ids.filter((id, i) => ids.indexOf(id) !== i);
if (twice.length) throw new Error(`Тақырып id-і қайталанды: ${twice.join(", ")}`);
const covered = (g, last) => { const seen = new Set(topics.flatMap(([, r]) => (r[g] ? r[g][0].split(", ").flatMap((p) => { const [a, b = a] = p.split("–").map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); }) : []))); return Array.from({ length: last }, (_, i) => i + 1).filter((p) => !seen.has(p)); };
for (const [g, last] of [[7, 39], [8, 41], [9, 43], [10, 52], [11, 51]]) { const miss = covered(g, last); if (miss.length) console.log(`${g}-сынып, тізімге кірмеген §: ${miss.join(", ")}`); }
const nowhere = [...ids, "ohm"].filter((id) => !PLACES[id]); if (nowhere.length) throw new Error(`Картада орны жоқ: ${nowhere.join(", ")}`);
const unnamed = SECTIONS.flatMap(([, , list]) => list).filter(([, , labs, extra]) => labs?.length && !extra?.id); if (unnamed.length !== 1) throw new Error(`id-сіз тек Ом зертханасы болуы керек: ${unnamed.map(([t]) => t).join("; ")}`);
const image = `data:image/webp;base64,${readFileSync(join(here, "көл.webp")).toString("base64")}`;
const webp = (f) => `data:image/webp;base64,${readFileSync(join(here, f)).toString("base64")}`, [helpers, ...rest] = read("app.js").split("\n");
/* MAPBOX – карта суретінің Меркатор проекциясындағы шеті (карта-жасау.py → box.json) */
const js = `const SECTIONS=${JSON.stringify(SECTIONS)};\nconst PLACES=${JSON.stringify(PLACES)}, MAPBOX={x0: 0.622772216796875, x1: 0.748870849609375, y0: 0.305328369140625, y1: 0.381439208984375}, MAP_IMAGE="${webp("карта.webp")}", MAP_HEIGHT="${webp("биіктік.webp")}";\n${helpers}\n${read("flight.js")}\n${rest.join("\n")}`;
const page = [["/*STYLE*/", read("style.css")], ["/*HERO*/", image], ["/*SCRIPT*/", js]].reduce((s, [a, b]) => s.replace(a, () => b), read("page.html"));
writeFileSync(join(root, "Алақандағы физика.html"), page);
console.log("✓ Алақандағы физика.html", Math.round(page.length / 1024), "КБ;", topics.length, "тақырып,", topics.filter((t) => t[2]).length, "дайын");
