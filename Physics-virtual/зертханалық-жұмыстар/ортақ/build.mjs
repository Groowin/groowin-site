/* Зертхананы бір HTML бетке жинайды: әр зертхананың build.mjs-і осыны шақырады */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { basename, dirname, join } from "node:path";
import { execFileSync } from "node:child_process";
import { INTRO_TEXT } from "./intro-text.mjs";
const common = dirname(fileURLToPath(import.meta.url)), SHARED = ["flow.mjs", "guide.mjs", "nav.mjs", "audio.mjs", "three-kit.mjs", "people.mjs", "stage.mjs", "lesson-ui.mjs", "grips.mjs"], OWN = ["model.mjs", "lesson.mjs", "sound.mjs", "gauge.mjs", "chart.mjs", "particles.mjs", "rocket.mjs", "world.mjs", "app.mjs"];
export function buildLab(dir, { title, place, about, font, stage = "", page: sheet = "page.html" }) {
  const read = (d, f) => readFileSync(join(d, f), "utf8"), scene = existsSync(join(dir, "world.mjs")) ? read(dir, "world.mjs") : "", wild = scene.includes("ортақ/nature.mjs"), landscape = [...(wild || scene.includes("ортақ/globe.mjs") ? ["globe.mjs"] : []), ...(wild ? ["nature.mjs"] : [])], outside = new Set(), extra = read(dir, "app.mjs").includes("ортақ/marks.mjs") ? ["marks.mjs"] : ({ "free.html": ["intro.mjs", "plain.mjs", "free-plot.mjs", "free-ui.mjs", "real-kit.mjs", ...landscape], "show.html": ["intro.mjs", "plain.mjs", "show-ui.mjs", "real-kit.mjs", ...(existsSync(join(dir, "world.mjs")) && read(dir, "world.mjs").includes("ортақ/spectrum.mjs") ? ["spectrum.mjs"] : []), ...landscape] })[sheet] || [], code = [...[...SHARED, ...extra].map((f) => read(common, f)), ...OWN.filter((f) => existsSync(join(dir, f))).map((f) => read(dir, f))].join("\n"), intro = INTRO_TEXT[basename(dir)]; if (extra.includes("intro.mjs") && !intro) throw new Error(`intro-text.mjs ішінде жоқ: ${basename(dir)}`);
  const script = (intro ? `const INTRO = ${JSON.stringify(intro)};\n` : "") + code.replace(/^import .* from "(.*)";$/gm, (line, from) => { if (!from.startsWith(".")) outside.add(line); return ""; }).replace(/^export /gm, "");
  /* Модульдер бір аумаққа жиналады: аты қайталанса, бет ашылмай қалады, сондықтан жазбай тұрып тексеріледі */
  execFileSync(process.execPath, ["--input-type=module", "--check"], { input: [...outside].join("\n") + script, stdio: ["pipe", "ignore", "inherit"] });
  const slots = { TITLE: title, PLACE: place, ABOUT: about, FONT: font, STAGE: stage, STYLE: read(common, "base.css") + read(common, "guide.css") + (extra.includes("intro.mjs") ? read(common, "intro.css") : "") + (sheet === "page.html" ? "" : (sheet === "free.html" ? read(common, "show.css") : "") + read(common, sheet.replace(".html", ".css"))) + read(dir, "style.css"), SCRIPT: [...outside].join("\n") + script };
  const page = read(common, sheet).replace(/\{\{([A-Z]+)\}\}/g, (_, k) => slots[k]), name = `${title} – ${place}.html`; writeFileSync(join(common, "..", "..", name), page); console.log("✓", name, Math.round(page.length / 1024), "КБ");
}
