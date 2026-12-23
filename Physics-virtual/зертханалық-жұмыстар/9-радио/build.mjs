/* Іске қосу: node build.mjs */
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";
import { buildLab } from "../ортақ/build.mjs";
buildLab(dirname(fileURLToPath(import.meta.url)), { title: "Электрмагниттік толқындар, радиобайланыс", place: "Ақкөл байланыс орталығы", about: "9 және 11-сынып физикасы: электрмагниттік толқынның пайда болуы, қасиеттері, радиобайланыс, модуляция, радар. Қолмен жұмыс істейтін еркін 3D зертхана.", font: "Roboto+Flex:wght@400;700", page: "show.html" });
