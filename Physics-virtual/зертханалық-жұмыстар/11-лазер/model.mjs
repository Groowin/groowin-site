/* Лазер және де Бройль толқыны */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), PLANCK = 6.626e-34, MASS = { electron: 9.109e-31, proton: 1.673e-27, ball: 0.43 };
/* Дақтың ені, метр: шам жайылады, лазер метріне 1 мм ғана кеңейеді */
export const spotWidth = (source, metres) => (source === "lamp" ? 0.02 + 0.7 * metres : 0.002 + 0.001 * metres);
export const waveLength = (mass, speed) => PLANCK / (mass * speed), byVoltage = (U) => 1.2264 / Math.sqrt(U);
/* Лазер кристалы: ROWS қатар, әр қатарда COLS атом; фотон тура жүреді, айнадан қайтады */
export const ROWS = 3, COLS = 11, LEAK = 0.5, MEET = 0.1, FLIGHT = 1.3;
export function createLaser(rand = Math.random) {
  const atoms = Array.from({ length: ROWS * COLS }, () => 0), photons = [], out = [], side = []; let flux = 0;
  return {
    atoms, photons, out, side, get flux() { return flux; }, get up() { return atoms.reduce((a, b) => a + (b > 0 ? 1 : 0), 0); },
    step(dt, pump) {
      let gone = 0; atoms.forEach((a, i) => { if (!a) { if (rand() < 1.6 * pump * dt) atoms[i] = 1; } else if (rand() < 0.28 * dt) { atoms[i] = 0; const row = Math.floor(i / COLS), x = (i % COLS + 0.5) / COLS; if (rand() < 0.3) photons.push({ row, x, d: rand() < 0.5 ? 1 : -1 }); else side.push({ row, x, a: (rand() < 0.5 ? 1 : -1) * (0.7 + rand() * 1.7), u: 0 }); } });
      for (let k = photons.length - 1; k >= 0; k--) {
        const p = photons[k], from = p.x; p.x += p.d * dt * FLIGHT; const lo = Math.min(from, p.x), hi = Math.max(from, p.x); let eaten = false;
        for (let c = 0; c < COLS && !eaten; c++) { const x = (c + 0.5) / COLS; if (x <= lo || x > hi || rand() > MEET) continue; const i = p.row * COLS + c; if (atoms[i]) { atoms[i] = 0; photons.push({ row: p.row, x: p.x - p.d * 0.03, d: p.d }); } else { atoms[i] = 1; eaten = true; } }
        if (eaten) { photons.splice(k, 1); continue; } if (p.x <= 0) { p.x = -p.x; p.d = 1; } if (p.x >= 1) { if (rand() < LEAK) { photons.splice(k, 1); out.push({ row: p.row, u: 0 }); gone += 1; } else { p.x = 2 - p.x; p.d = -1; } }
      }
      for (const list of [out, side]) { for (const q of list) q.u += dt * FLIGHT; while (list.length && list[0].u > 0.75) list.shift(); } flux += gone * 0.7 - flux * 0.7 * dt; if (!dt) flux = Math.max(0, flux); return gone;
    },
  };
}
/* Экрандағы орын, z: жолақ аралығы толқын ұзындығына тура пропорционал */
export const fringe = (U) => 4.2 * byVoltage(U), chance = (z, U, slits) => { const wide = Math.exp(-((z / 0.62) ** 2)); return slits === 2 ? wide * Math.cos(Math.PI * z / fringe(U)) ** 2 : wide; };
export const landing = (U, slits, rand = Math.random) => { for (;;) { const z = (rand() - 0.5) * 2.3; if (rand() < chance(z, U, slits)) return z; } };
