/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Үйкеліс күші", place: "Қарағанды шахтасы", about: "7-сынып физикасы: тыныштық, сырғанау және домалау үйкелісі, үйкеліс коэффициенті. Жәшікті өз қолыңмен тартып өлшейтін 3D зертхана.", font: "Geologica:wght@400;600;700;800", stage: '<div id="over"></div><div id="hands"></div><div id="panel"><div id="clock"></div><div id="trace"></div></div>' });
