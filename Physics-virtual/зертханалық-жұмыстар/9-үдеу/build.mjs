/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Теңүдемелі қозғалыс", place: "Киіз үйдегі науа", about: "9, 10-сынып физикасы: теңүдемелі қозғалыс, үдеу, жолдардың қатынасы. Шарды қолмен жіберіп, науаны көлбеулететін еркін 3D зертхана.", font: "Lora:wght@400;500;600;700", page: "free.html" });
