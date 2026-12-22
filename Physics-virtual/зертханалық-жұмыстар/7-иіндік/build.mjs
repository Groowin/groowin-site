/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Иіндік және блок", place: "Абай атындағы опера театры", about: "7-сынып физикасы: иіндік, күш моменті, жылжымайтын және жылжымалы блок, механиканың алтын ережесі. Театр сахнасында әртістерді теңестіріп, декорацияны арқанмен көтеретін 3D зертхана.", font: "Lora:wght@700&family=Source+Sans+3:wght@400;600;700", stage: '<div id="over"></div><div id="hands"></div><div id="board"></div>' });
