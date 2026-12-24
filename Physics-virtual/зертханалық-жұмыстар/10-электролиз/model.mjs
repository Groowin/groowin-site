/* Электролиз: иондар, Фарадей заңы, судың ыдырауы */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), FARADAY = 96485;
/* Электрохимиялық эквивалент, мг/Кл: k = M / (z·F) */
export const METAL = { cu: { name: "Мыс", M: 63.55, z: 2 }, ag: { name: "Күміс", M: 107.87, z: 1 }, ni: { name: "Никель", M: 58.69, z: 2 } };
export const equivalent = (id) => METAL[id].M / (METAL[id].z * FARADAY) * 1000;
/* Масса, г */
export const mass = (id, I, t) => equivalent(id) * I * t / 1000;
/* Тұз ерітіндісінің шамы: 0…1; қант ерітіндісі ток өткізбейді */
export const glow = (stuff, spoons) => (stuff === "salt" ? spoons / (spoons + 1.2) : 0);
/* Электродтағы газ көлемі, мл (бөлме температурасында 24 л/моль) */
export const gas = (I, t, z) => I * t / (z * FARADAY) * 24000;
