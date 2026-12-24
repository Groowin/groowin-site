/* Арнайы салыстырмалылық теориясы; жылдамдық c үлесімен */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), V_MAX = 0.99;
export const gamma = (b) => 1 / Math.sqrt(1 - b * b), addSpeeds = (u, v) => (u + v) / (1 + u * v), shorten = (len, b) => len / gamma(b);
/* Кинетикалық энергия, mc² үлесімен → жылдамдық */
export const trueSpeed = (k) => Math.sqrt(1 - 1 / (1 + k) ** 2), newtonSpeed = (k) => Math.sqrt(2 * k);
/* Жарық сағаты: t уақыттан кейін сәуленің айналар арасындағы орны, 0 – төменгі, 1 – жоғарғы */
export const bounce = (t, b) => { const u = (t / gamma(b)) % 2; return u < 1 ? u : 2 - u; };
