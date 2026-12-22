export const FAST = "#a3124a", FORCE = "#0b5c8a", INK = "#17402a";
/* Әткеншек тақта: бір жағы көтерілсе, екінші жағы түседі. v: { a: [атауы, мәні], b: [атауы, мәні], tilt: −1…1, note } */
export function createSeesaw(box) {
  let last = "";
  return (v) => { const id = JSON.stringify(v); if (id === last) return; last = id; if (!box.firstChild) box.innerHTML = '<p class="side fast"><span></span><b></b></p><div class="saw"><svg viewBox="0 -14 200 76" aria-hidden="true"><path d="M100 30 L116 60 H84 Z" fill="#8fbf9a"/><g><rect x="14" y="26" width="172" height="8" rx="4" fill="#f4f7e8"/><circle cx="24" cy="18" r="11" fill="#ff7fae"/><circle cx="176" cy="18" r="11" fill="#7fd0f2"/></g></svg><p class="note2"></p></div><p class="side slow"><span></span><b></b></p>';
    const [a, mid, b] = box.children; [[a, v.a], [b, v.b]].forEach(([n, [name, value]]) => { n.children[0].textContent = name; n.children[1].textContent = value; }); mid.querySelector("g").style.transform = `rotate(${(v.tilt * 13).toFixed(1)}deg)`; mid.lastChild.textContent = v.note || ""; };
}
