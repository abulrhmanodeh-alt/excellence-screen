// سؤال الأسبوع — 64 قالب + أسبوع يبدأ من الجمعة (توقيت الرياض)
import { db, esc } from "./app.js?v=4";
import { doc, onSnapshot, setDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const PAL = [
  ["زمردي", "#0b2b25", "#f3ebd8", "#d4af5f"],
  ["ليلي", "#0f1b3d", "#eef2ff", "#7dd3fc"],
  ["عنابي", "#3b0d1a", "#fdeef0", "#f4b860"],
  ["فحمي", "#141414", "#f5f5f5", "#2dd4bf"],
  ["رملي", "#f3e7cf", "#2b2116", "#9a5b13"],
  ["سماوي", "#e3f2fa", "#0b2a3c", "#0e7490"],
  ["بنفسجي", "#24123d", "#f4edff", "#f0abfc"],
  ["نعناعي", "#e6f4e8", "#14361f", "#2f855a"],
];
const LAY = ["إطار", "شريط", "اقتباس", "جانبي", "دائرة", "خطوط", "مزدوج", "شارة"];
const AR = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
export const TEMPLATES = [];
for (let p = 0; p < 8; p++) for (let l = 0; l < 8; l++)
  TEMPLATES.push({ id: p * 8 + l, name: `${PAL[p][0]} · ${LAY[l]}`, bg: PAL[p][1], fg: PAL[p][2], ac: PAL[p][3], l });

const CSS = `
.qw{container-type:inline-size;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;border-radius:18px}
.qs{position:relative;overflow:hidden;width:100%;height:100%;min-height:0;box-sizing:border-box;background:var(--bg);color:var(--fg);border-radius:18px;padding:7cqw 7cqw;display:flex;flex-direction:column;justify-content:center;gap:4cqw;text-align:center;font-family:"Tajawal",sans-serif}
.qs .qk{font-weight:800;font-size:4.6cqw;color:var(--ac);letter-spacing:0;position:relative;z-index:1}
.qs .qt{font-weight:800;font-size:clamp(10px,7.2cqw,64px);line-height:1.45;white-space:pre-line;overflow-wrap:anywhere;position:relative;z-index:1}
.qs .qd{font-weight:700;font-size:3.6cqw;opacity:.75;position:relative;z-index:1}
.qs.small .qt{font-size:6.2cqw}
.qs.l0::after{content:"";position:absolute;inset:3cqw;border:.6cqw solid var(--ac);border-radius:12px;pointer-events:none}
.qs.l1{padding-top:16cqw}.qs.l1 .qk{position:absolute;top:0;inset-inline:0;background:var(--ac);color:var(--bg);padding:3cqw}
.qs.l2::before{content:"\\201D";position:absolute;top:-10cqw;inset-inline-start:3cqw;font-size:60cqw;line-height:1;color:var(--ac);opacity:.18;font-family:Georgia,serif}
.qs.l2{text-align:start}
.qs.l3{border-inline-start:3.2cqw solid var(--ac);text-align:start}
.qs.l4::before{content:"";position:absolute;width:70cqw;height:70cqw;border-radius:50%;background:var(--ac);opacity:.16;inset-inline-end:-25cqw;bottom:-30cqw}
.qs.l4::after{content:"";position:absolute;width:30cqw;height:30cqw;border-radius:50%;border:.8cqw solid var(--ac);opacity:.35;inset-inline-start:-8cqw;top:-8cqw}
.qs.l5{background:repeating-linear-gradient(135deg,var(--bg) 0 4cqw,color-mix(in srgb,var(--ac) 9%,var(--bg)) 4cqw 8cqw)}
.qs.l6::before{content:"";position:absolute;inset:2.4cqw;border:.4cqw solid var(--ac);border-radius:14px}
.qs.l6::after{content:"";position:absolute;inset:4.4cqw;border:.4cqw dashed var(--ac);border-radius:10px;opacity:.6}
.qs.l7 .qk{align-self:center;background:var(--ac);color:var(--bg);padding:1.6cqw 5cqw;border-radius:999px}
.qs.l7 .qt{padding-bottom:3cqw;border-bottom:.7cqw solid var(--ac)}
.qs.empty .qt{opacity:.8}
`;
if (!document.getElementById("qtpl-css")) { const s = document.createElement("style"); s.id = "qtpl-css"; s.textContent = CSS; document.head.append(s); }

export function slide(text, tpl, sub = "", extra = "", label = "سؤال الأسبوع") {
  const t = TEMPLATES[(tpl | 0) % 64] || TEMPLATES[0];
  return `<div class="qw"><div class="qs l${t.l} ${extra}" style="--bg:${t.bg};--fg:${t.fg};--ac:${t.ac}"><div class="qk">${esc(label)}</div><div class="qt">${esc(text)}</div>${sub ? `<div class="qd">${esc(sub)}</div>` : ""}</div></div>`;
}

// الأسبوع يبدأ يوم الجمعة بتوقيت الرياض
export function weekKey(ms = Date.now()) {
  const r = new Date(ms + 3 * 3600e3), back = (r.getUTCDay() - 5 + 7) % 7;
  return new Date(r.getTime() - back * 864e5).toISOString().slice(0, 10);
}
export function nextFriday(ms = Date.now()) {
  const k = weekKey(ms), d = new Date(k + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 7);
  return d.toISOString().slice(0, 10);
}
export const arDate = iso => { const [y, m, d] = iso.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d, 12)).toLocaleDateString("ar-SA-u-ca-gregory-nu-arab", { weekday: "long", day: "numeric", month: "long" }); };
export { AR };

export function listenWeek(cb, onErr) {
  let key = weekKey(), un = null;
  const sub = () => { un && un(); un = onSnapshot(doc(db, "weekly", key), s => cb(s.exists() ? { id: s.id, ...s.data() } : null, key), onErr); };
  sub();
  setInterval(() => { const k = weekKey(); if (k !== key) { key = k; sub(); } }, 60000);
}
const pack = ({ text, tpl, by, ans }) => ({ text: String(text).trim(), ans: String(ans || "").trim(), tpl: tpl | 0, by: String(by || "").slice(0, 90), ts: Date.now() });
export async function createWeek(q) { await setDoc(doc(db, "weekly", weekKey()), pack(q)); }
export async function saveWeek(key, q) { await setDoc(doc(db, "weekly", key), pack(q)); }
// يوم الخميس (توقيت الرياض) تُعرض الإجابة بدل السؤال
export const isAnswerDay = (ms = Date.now()) => new Date(ms + 3 * 3600e3).getUTCDay() === 4;
export function weekSlide(q, cls = "") {
  if (!q) return slide("لم يتم وضع سؤال الأسبوع بعد", 0, "", "empty " + cls);
  if (isAnswerDay() && q.ans) return slide("إجابة السؤال: " + q.ans, q.tpl, q.text, cls, "إجابة سؤال الأسبوع");
  return slide(q.text, q.tpl, q.by || "", cls);
}
export function listenTent(cb) { return onSnapshot(doc(db, "config", "tent"), s => cb(!!(s.exists() && s.data().on)), () => cb(false)); }
export function listenHonor(cb) { return onSnapshot(doc(db, "config", "honor"), s => { const d = s.exists() ? s.data() : {}; cb({ on: !!d.on, idx: d.idx | 0, p4: !!d.p4, p4i: d.p4i | 0 }); }, () => cb({ on: false, idx: 0, p4: false, p4i: 0 })); }
export async function setHonor(patch) { await setDoc(doc(db, "config", "honor"), { ...patch, ts: Date.now() }, { merge: true }); }
export function listenFlag(n, cb) { return onSnapshot(doc(db, "config", n), s => cb(!!(s.exists() && s.data().on)), () => cb(false)); }
export async function setFlag(n, on) { await setDoc(doc(db, "config", n), { on: !!on, ts: Date.now() }); }
export async function setTent(on) { await setDoc(doc(db, "config", "tent"), { on: !!on, ts: Date.now() }); }
