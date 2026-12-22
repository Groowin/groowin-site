/* Жұмыс бағаны: пайдалы бөлігі мен үйкеліске кеткені. v: { force, way, useful, lost, max, eta, hide } */
export function createWorkBar(box) {
  let last = "";
  return (v) => {
    const id = JSON.stringify(v); if (id === last) return; last = id; const q = (k, t) => (v.hide.includes(k) ? "?" : t), part = (n) => (n / v.max * 100).toFixed(1), all = v.useful + v.lost, secret = v.hide.includes("spent") || v.hide.includes("useful");
    box.innerHTML = `<div class="nums"><p><span>Арқан күші F</span><b>${v.force}\u00a0Н</b></p><p><span>Тартылған арқан</span><b>${v.way}\u00a0м</b></p><p><span>Жұмсалған жұмыс</span><b>${q("spent", `${all}\u00a0Дж`)}</b></p><p class="eta"><span>ПӘК</span><b>${q("eta", v.eta)}</b></p></div><div class="bar" aria-hidden="true"><i class="use" style="width:${part(v.useful)}%"></i><i class="lost" style="width:${part(v.lost)}%"></i></div><div class="key"><span class="k1">Көтеруге: <b>${q("useful", `${v.useful}\u00a0Дж`)}</b></span><span class="k2">Үйкеліске: <b>${secret ? "?" : `${v.lost}\u00a0Дж`}</b></span></div>`;
  };
}
