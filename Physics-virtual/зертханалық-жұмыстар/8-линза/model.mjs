/* Линзалар, көз, оптикалық аспаптар */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
/* 1/F = 1/d + 1/f; f > 0 – шын, f < 0 – жалған кескін; өсуі – теріс болса, төңкерілген */
export const image = (d, F) => (Math.abs(d - F) < 1e-6 ? Infinity : d * F / (d - F)), growth = (d, F) => -image(d, F) / d;
/* Экран f-тен ауса, нүкте дөңгелекке айналады: радиусы линзаның ашықтығына тәуелді */
export const smear = (open, f, screen) => (f > 0 && Number.isFinite(f) ? open * Math.abs(screen - f) / f : open);
/* Көз: торқабыққа дейін 17 мм (ауадағы баламасы), бұлшықет күшті ACCOM диоптрийге дейін арттырады */
export const DEPTH = 0.017, REST = 1 / DEPTH, ACCOM = 4, EYES = { normal: { name: "Қалыпты", off: 0 }, near: { name: "Жақыннан көргіш", off: 3 }, far: { name: "Алыстан көргіш", off: -3 } }, GLASSES = { none: 0, minus: -3, plus: 3 };
export const eye = (kind, glasses, d) => { const low = REST + EYES[kind].off, need = REST + 1 / d - GLASSES[glasses], power = clamp(need, low, low + ACCOM), error = power - need, focus = 1 / (power + GLASSES[glasses] - 1 / d); return { power, effort: (power - low) / ACCOM, error, focus }; };
/* Телескоп: ұзындықтар см */
export const OBJECTIVE = 100, zoom = (F2) => OBJECTIVE / F2;
