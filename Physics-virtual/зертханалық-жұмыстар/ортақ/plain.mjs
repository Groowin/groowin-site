/* Сан жазуы: ондық үтір, дұрыс минус */
export const plain = (v, n = 1) => { const t = v.toFixed(n); return (Number(t) === 0 ? t.replace("-", "") : t).replace(".", ",").replace("-", "−"); };
