// مسابقة التميز — الإعدادات والدوال المشتركة
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore, collection, doc, onSnapshot, setDoc, addDoc, getDocs, getDoc, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { DATA } from "./data.js";
export { DATA };

export const firebaseConfig = {
  apiKey: "AIzaSyC-dHlqpB41T8Z4_AEb6-pwhDXWBNULGXY",
  authDomain: "excellence-school-71885.firebaseapp.com",
  projectId: "excellence-school-71885",
  storageBucket: "excellence-school-71885.firebasestorage.app",
  messagingSenderId: "536351487196",
  appId: "1:536351487196:web:a87793fff764c14e427019"
};
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);

export const MIN_POINTS = 200;
export const PTS_MIN = 10, PTS_MAX = 50;
export const CLASSES = DATA.cls["926956524"];
// قائمة الطلاب للعام الحالي (تُحدَّث من «عام دراسي جديد») + بداية العام (النقاط قبلها أرشيف)
export let YEAR_START = 0, YEAR = 1;
try { const rs = await getDoc(doc(db, "config", "roster")); if (rs.exists()) { const r = rs.data(); YEAR_START = r.start || 0; YEAR = r.year || 1; if (r.s) CLASSES.forEach((c, i) => { if (Array.isArray(r.s[i]) && DATA.stu[i]) DATA.stu[i][1] = r.s[i]; }); } } catch (e) { }
export const FORM_OBSERVERS = DATA.observers.filter(o => !/^خيار/.test(o));
const FORM = "https://docs.google.com/forms/d/e/1FAIpQLScSZG50DEYZOg3-KSyjtKc04sCt2ma1MxThM00XBAnmd2FyGA/formResponse";
const SHEET_ID = "1iJZt54wEaqsh4Jfo-LlZFF-80WHMIAvqQ_5EznnHKig", SHEET_NAME = "ردود النموذج 1";

export const $ = id => document.getElementById(id);
export const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const shortClass = c => { const p = String(c).split("-").map(x => x.trim()); const g = (p[0] || "").split(" ")[0].replace(/^اول/, "أول"); return p.length > 1 ? g + " " + p[p.length - 1] : String(c); };
export const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
export const fmtTime = ms => ms ? new Date(ms).toLocaleString("ar-SA-u-nu-latn", { dateStyle: "short", timeStyle: "short" }) : "";
export const store = { get: k => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } } };

// إجماليات الطلاب (تتجاهل المحذوف)
// عند تساوي النقاط فقط: من يظهر أولاً
const TIE_FIRST = ["عبدالرحمن خالد عودة"];
const tieFirst = s => TIE_FIRST.includes(s.name) ? 1 : 0;
export function totals(records) {
  const m = new Map();
  for (const r of records) {
    if (r.deleted || (r.ts || 0) < YEAR_START) continue;
    const k = r.cls + "|" + r.name;
    const o = m.get(k) || { name: r.name, cls: r.cls, short: shortClass(r.cls), points: 0, count: 0, last: 0 };
    o.points += Number(r.points) || 0; o.count++; o.last = Math.max(o.last, r.ts || 0);
    m.set(k, o);
  }
  return [...m.values()].sort((a, b) => b.points - a.points || tieFirst(b) - tieFirst(a) || a.name.localeCompare(b.name, "ar"));
}

export function listenRecords(cb, onErr) {
  return onSnapshot(collection(db, "records"), s => cb(s.docs.map(d => ({ id: d.id, ...d.data() })), s), onErr);
}
export function listenObservers(cb) {
  return onSnapshot(collection(db, "observers"), s => {
    const extra = s.docs.map(d => ({ id: d.id, ...d.data() }));
    const names = new Map(FORM_OBSERVERS.map(n => [n, { id: null, name: n, active: true, form: true }]));
    for (const o of extra) names.set(o.name, { ...names.get(o.name), ...o, form: FORM_OBSERVERS.includes(o.name) });
    cb([...names.values()]);
  }, () => cb(FORM_OBSERVERS.map(n => ({ name: n, active: true, form: true }))));
}

export function listenTeachers(cb) {
  return onSnapshot(collection(db, "teachers"), s => {
    const m = new Map(DATA.teachers.map(n => [n, { id: null, name: n, active: true, form: true }]));
    for (const d of s.docs) { const o = { id: d.id, ...d.data() }; m.set(o.name, { ...m.get(o.name), ...o, form: DATA.teachers.includes(o.name) }); }
    cb([...m.values()]);
  }, () => cb(DATA.teachers.map(n => ({ name: n, active: true, form: true }))));
}

export async function addLog(type, by, detail) {
  try { await addDoc(collection(db, "logs"), { type, by: by || "", detail: detail || "", ts: Date.now() }); } catch (e) { }
}

// رصد جديد: يُحفظ في Firebase، ونسخة في نموذج Google (الشيت)
export async function submitRecord({ cls, name, points, teacher, observer }) {
  const ci = CLASSES.indexOf(cls), date = today();
  const rec = { name, cls, points: Number(points), date, teacher, observer, source: "site", ts: Date.now(), deleted: false };
  await addDoc(collection(db, "records"), rec);
  addLog("create", observer, `${name} ‹${shortClass(cls)}› +${points} — المعلم: ${teacher}`);
  let mirrored = false;
  if (ci >= 0 && FORM_OBSERVERS.includes(observer) && DATA.teachers.includes(teacher)) {
    const [y, m, d] = date.split("-"); const p = new URLSearchParams();
    p.append("entry.926956524", cls); p.append("entry." + DATA.stu[ci][0], name); p.append("entry.1188328972", String(points));
    p.append("entry.110817245_year", y); p.append("entry.110817245_month", String(+m)); p.append("entry.110817245_day", String(+d));
    p.append("entry.2007112045", teacher); p.append("entry.712830622", observer); p.append("pageHistory", `0,${ci + 1},10`);
    try { await fetch(FORM, { method: "POST", mode: "no-cors", body: p }); mirrored = true; } catch (e) { }
  }
  return { mirrored };
}

// ---- مزامنة الشيت ← Firebase (لا يُحذف شيء من الشيت) ----
function gviz(q) {
  return new Promise((res, rej) => {
    const cb = "__gv" + Math.random().toString(36).slice(2); const sc = document.createElement("script");
    const t = setTimeout(() => { delete window[cb]; sc.remove(); rej(new Error("timeout")); }, 25000);
    window[cb] = r => { clearTimeout(t); delete window[cb]; sc.remove(); r && r.table ? res(r.table) : rej(new Error("bad")); };
    sc.onerror = () => { clearTimeout(t); delete window[cb]; sc.remove(); rej(new Error("net")); };
    sc.src = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:json;responseHandler:${cb}&headers=1&sheet=${encodeURIComponent(SHEET_NAME)}&tq=${encodeURIComponent(q)}&_=${Date.now()}`;
    document.body.appendChild(sc);
  });
}
const gDate = v => { const m = /Date\((\d+),(\d+),(\d+)(?:,(\d+),(\d+),(\d+))?\)/.exec(String(v)); return m ? new Date(+m[1], +m[2], +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0)) : null; };
function hash(str) { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); }

let syncing = false;
export async function syncSheet(records, by) {
  if (syncing) return { added: 0, linked: 0 }; syncing = true;
  try {
    const tb = await gviz("select A,B,C,D,E,F,G,H,I,J,K,L,N,P,Q,R where B is not null");
    const linksSnap = await getDocs(collection(db, "links"));
    const links = new Set(linksSnap.docs.map(d => d.id)), linkedRecs = new Set(linksSnap.docs.map(d => d.data().recordId));
    const ids = new Set(records.map(r => r.id));
    const siteRecs = records.filter(r => r.source === "site" && !linkedRecs.has(r.id));
    const toAdd = [], toLink = [];
    for (const row of tb.rows) {
      const v = i => { const c = row.c[i]; return c && c.v != null ? c.v : ""; };
      const ts = gDate(v(0)); if (!ts) continue;
      const cls = String(v(1)).trim(); let name = "";
      for (let i = 2; i <= 11; i++) { const x = String(v(i)).trim(); if (x) { name = x; break; } }
      const points = Number(v(12)); if (!cls || !name || v(12) === "" || !isFinite(points)) continue;
      const key = "s" + hash(String(v(0)) + "|" + cls + "|" + name + "|" + points);
      if (ids.has(key) || links.has(key)) continue;
      const teacher = String(v(14)).trim(), observer = String(v(15)).trim();
      const i = siteRecs.findIndex(r => r.name === name && r.cls === cls && r.points === points && Math.abs(r.ts - ts.getTime()) < 20 * 60e3);
      if (i >= 0) { toLink.push([key, siteRecs[i].id]); siteRecs.splice(i, 1); continue; }
      const pd = gDate(v(13)); const dd = pd || ts;
      const date = `${dd.getFullYear()}-${String(dd.getMonth() + 1).padStart(2, "0")}-${String(dd.getDate()).padStart(2, "0")}`;
      toAdd.push([key, { name, cls, points, date, teacher, observer, source: "sheet", ts: ts.getTime(), deleted: false }]);
    }
    const run = async (items, fn) => { for (let i = 0; i < items.length; i += 80) await Promise.allSettled(items.slice(i, i + 80).map(fn)); };
    await run(toLink, ([k, rid]) => setDoc(doc(db, "links", k), { recordId: rid }));
    await run(toAdd, ([k, d]) => setDoc(doc(db, "records", k), d));
    if (toAdd.length) addLog("sync", by || "تلقائي", `استيراد ${toAdd.length} رصد من الشيت`);
    return { added: toAdd.length, linked: toLink.length };
  } finally { syncing = false; }
}

export async function recentLogs(n = 200) {
  const s = await getDocs(query(collection(db, "logs"), orderBy("ts", "desc"), limit(n)));
  return s.docs.map(d => ({ id: d.id, ...d.data() }));
}
