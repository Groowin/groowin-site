/* Жұлдыздар: параллакс, жарықтық, Вин заңы, жарқырау, эволюция */
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
export const T_SUN = 5772, LY = 3.262, WIEN = 2.898e6;
export const parallax = (pc) => 1 / pc, lightYears = (pc) => pc * LY, flux = (d) => 1 / (d * d);
export const peak = (T) => WIEN / T, heatOf = (nm) => WIEN / nm, shine = (R, T) => R * R * (T / T_SUN) ** 4;
/* Абсолют қара дененің салыстырмалы сәулеленуі, λ – нм */
export const planck = (nm, T) => (500 / nm) ** 5 / (Math.exp(1.4388e7 / (nm * T)) - 1), relative = (nm, T) => planck(nm, T) / planck(peak(T), T);
export const CLASSES = [["O", 30000], ["B", 10000], ["A", 7500], ["F", 6000], ["G", 5200], ["K", 3700], ["M", 0]], classOf = (T) => CLASSES.find(([, low]) => T >= low)[0];
/* [аты, қашықтық пк, температура К, радиус (Күнмен)] */
export const FAMOUS = { alpha: ["Альфа Кентавр", 1.34, 5790, 1.22], sirius: ["Сириус", 2.64, 9900, 1.71], vega: ["Вега", 7.68, 9600, 2.5], arcturus: ["Арктур", 11.3, 4290, 25.4], betelgeuse: ["Бетельгейзе", 168, 3500, 760], rigel: ["Ригель", 260, 12100, 78], dwarf: ["Сириус B", 2.64, 25000, 0.0084], sun: ["Күн", 0, 5772, 1] };
export const kindOf = (R) => (R < 0.05 ? "ақ ергежейлі" : R < 8 ? "негізгі тізбек жұлдызы" : R < 100 ? "алып жұлдыз" : "аса алып жұлдыз");
/* Өмір жолы: массасы Күндей және Күннен 20 есе ауыр жұлдыз */
export const LIVES = { small: { mass: 1, years: "10 млрд жыл", steps: ["Тұмандық", "Туылуы", "Негізгі өмірі", "Қызыл алып", "Ақ ергежейлі"] }, large: { mass: 20, years: "10 млн жыл", steps: ["Тұмандық", "Туылуы", "Негізгі өмірі", "Аса жаңа", "Қара құрдым"] } };
