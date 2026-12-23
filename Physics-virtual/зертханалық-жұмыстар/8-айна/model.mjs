/* Жарықтың таралуы, шағылуы, айналар. Ұзындықтар – көрініс бірлігінде */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), RAD = Math.PI / 180;
/* 1. Радиусы ball шардың көлеңкесі: near – шамнан шарға дейін, far – шамнан экранға дейін, lamp – шамның радиусы */
export const shade = (ball, lamp, near, far) => { const k = (far - near) / near, full = ball + (ball - lamp) * k, half = ball + (ball + lamp) * k, cover = lamp ? Math.min(1, (ball / (far - near) / (lamp / far)) ** 2) : 1; return { full, half, cover }; };
/* 2. Кедір-бұдыр беттің әр жеріндегі еңкіштігі, градус. Шағылу заңы әр нүктеде орындалады */
export const BUMPS = [9, -14, 5, 17, -11], bounce = (angle, tilt) => angle - 2 * tilt;
/* 3. Жазық айна x = 0 жазықтығында: кескін және сәуленің айнаға түсетін нүктесі */
export const twin = ([x, y, z]) => [-x, y, z], hitOn = (p, eye) => { const q = twin(p), t = -eye[0] / (q[0] - eye[0]); return [0, eye[1] + (q[1] - eye[1]) * t, eye[2] + (q[2] - eye[2]) * t]; };
/* 4. Сфералық айна: 1/F = 1/d + 1/f. Ойыс айнада F > 0, дөңес айнада F < 0; f > 0 – шын кескін, f < 0 – жалған */
export const focus = (d, F) => (Math.abs(d - F) < 1e-6 ? Infinity : d * F / (d - F)), grown = (d, F) => -focus(d, F) / d;
