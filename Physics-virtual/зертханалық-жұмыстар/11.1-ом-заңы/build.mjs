/* Іске қосу: node build.mjs — дайын бетті Physics-virtual ішіне жазады */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { ISO_CSS } from "./kit/iso-kit.mjs";
import { benchSvg, PAINT_CSS, P, W, H, TOP } from "./bench.mjs";
import { dialFace } from "./shared.mjs";
const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(join(here, f), "utf8");
const plain = (f) => read(f).replace(/^import .*$/gm, "").replace(/^export /gm, "");
const css = ISO_CSS + PAINT_CSS + read("style.css");
const js = `const P=${JSON.stringify(P)},VIEW=[${W},${H-TOP}],TOP=${TOP};\n` + plain("model.mjs") + plain("shared.mjs") + plain("live.mjs");
const page = [["/*STYLE*/", css], ["<!--BENCH-->", benchSvg()], ["<!--DIAL_A-->", dialFace("A")], ["<!--DIAL_V-->", dialFace("V")], ["/*SCRIPT*/", js]].reduce((s, [a, b]) => s.replace(a, () => b), read("page.html"));
const out = join(here, "..", "..", "11.1 Тізбек бөлігі үшін Ом заңы зертханалық жұмыс.html");
writeFileSync(out, page);
console.log("✓", out.split("/").pop(), Math.round(page.length / 1024), "КБ");
