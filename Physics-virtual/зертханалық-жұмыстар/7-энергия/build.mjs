/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Энергияның сақталу заңы", place: "Көктөбе саябағы", about: "7, 9, 10-сынып физикасы: потенциалдық, кинетикалық энергия, сақталу заңы. Роликті таудың төбелерін өз қолыңмен өзгертіп, арбаны жіберетін 3D зертхана.", font: "Balsamiq+Sans:wght@700&family=Mulish:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
