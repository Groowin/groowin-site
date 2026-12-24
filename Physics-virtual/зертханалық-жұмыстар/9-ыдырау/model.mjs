/* Радиоактивтілік: магнит өрісіндегі жол, бөгет, жартылай ыдырау, уран қатары */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* Өріс сызыққа қарай бағытталса (B > 0), жоғары ұшқан α солға, β оңға бұрылады; радиустары көрсету үшін жақындатылған */
export const CURVE = { alpha: { sign: -1, r: 6 }, beta: { sign: 1, r: 2.3 }, gamma: { sign: 0, r: Infinity } };
export const track = (kind, B, s) => { const c = CURVE[kind]; if (!c.sign || Math.abs(B) < 0.01) return [0, s]; const R = c.r / Math.abs(B), a = s / R; return [c.sign * Math.sign(B) * R * (1 - Math.cos(a)), R * Math.sin(a)]; };
/* Бөгеттен өтетін үлес */
export const PASS = { alpha: { paper: 0, alum: 0, lead: 0 }, beta: { paper: 0.94, alum: 0, lead: 0 }, gamma: { paper: 1, alum: 0.96, lead: 0.05 } }, BACKGROUND = 20, SOURCE = 600;
export const counts = (kind, plate, down) => BACKGROUND + SOURCE * (down ? PASS[kind][plate] : 1);
/* Әр атомның ыдырау уақыты, жартылай ыдырау периодымен */
export const ATOMS = 400, left = (n0, periods) => n0 * 2 ** -periods;
export const lives = (rand = Math.random) => Array.from({ length: ATOMS }, () => -Math.log2(1 - rand())), alive = (list, periods) => list.reduce((n, t) => n + (t > periods ? 1 : 0), 0);
/* Уран-238 қатары: [таңба, атауы, Z, A, жартылай ыдырау периоды, ыдырауы] */
export const CHAIN = [["U", "уран-238", 92, 238, "4,5 млрд жыл", "alpha"], ["Th", "торий-234", 90, 234, "24 күн", "beta"], ["Pa", "протактиний-234", 91, 234, "1,2 минут", "beta"], ["U", "уран-234", 92, 234, "245 мың жыл", "alpha"], ["Th", "торий-230", 90, 230, "75 мың жыл", "alpha"], ["Ra", "радий-226", 88, 226, "1600 жыл", "alpha"], ["Rn", "радон-222", 86, 222, "3,8 күн", "alpha"], ["Po", "полоний-218", 84, 218, "3,1 минут", "alpha"], ["Pb", "қорғасын-214", 82, 214, "27 минут", "beta"], ["Bi", "висмут-214", 83, 214, "20 минут", "beta"], ["Po", "полоний-214", 84, 214, "0,16 мс", "alpha"], ["Pb", "қорғасын-210", 82, 210, "22 жыл", "beta"], ["Bi", "висмут-210", 83, 210, "5 күн", "beta"], ["Po", "полоний-210", 84, 210, "138 күн", "alpha"], ["Pb", "қорғасын-206", 82, 206, "тұрақты", ""]];
