// فهد — المساعد الشخصي لموقع الرصد ولوحة التحكم
const V = "12.0.0";
const CFG = { apiKey: "AIzaSyC-dHlqpB41T8Z4_AEb6-pwhDXWBNULGXY", authDomain: "excellence-school-71885.firebaseapp.com", projectId: "excellence-school-71885", appId: "1:536351487196:web:a87793fff764c14e427019" };
const SITE_KEY = "6LcUEkAuAAAAAAovFWuTBmMmjXc4OnwoZhArDZvP";
const GREETING = "هلا والله! أنا فهد، مساعدك الشخصي في هذا البرنامج، وصُممت بواسطة متوسطة إبراهيم العبدالوهاب. اسألني وين تلقى أي شيء وأنا أوديك له 👇";
const OUT = "عذراً، أنا مصمم بس لمساعدتك داخل هذا التطبيق 🙏 اسألني عن الرصد أو الصفوف أو المعلمين أو أي شيء في البرنامج.";

const $ = s => document.querySelector(s);
if (window.top !== window) throw new Error("fahd: inside frame");
const isDash = /dashboard/.test(location.pathname);
const wait = ms => new Promise(r => setTimeout(r, ms));
const nav = v => { const b = $(`.nav[data-v="${v}"]`); if (b) b.click(); };
const loggedOut = () => isDash && getComputedStyle($("#auth")).display !== "none";
const gateOpen = () => !isDash && $("#gate") && !$("#gate").hidden;

// ---- الأفعال المتاحة لكل صفحة ----
const RASD = [
  { id: "observer", d: "اختيار أو تغيير اسم الراصد", k: ["راصد", "الراصد", "اسمي", "تغيير", "مين يرصد"], t: () => gateOpen() ? "#gateList" : "#chg" },
  { id: "class", d: "اختيار الصف", k: ["صف", "الصف", "فصل", "شعبة", "اول", "ثاني", "ثالث"], t: () => "#classes" },
  { id: "student", d: "اختيار الطالب أو البحث عن طالب", k: ["طالب", "الطالب", "طلاب", "ابحث", "بحث", "اسم"], t: () => "#search" },
  { id: "points", d: "كتابة أو اختيار عدد النقاط", k: ["نقاط", "نقطه", "نقطة", "درجة", "درجات", "كم"], t: () => "#quick" },
  { id: "teacher", d: "اختيار اسم المعلم", k: ["معلم", "المعلم", "استاذ", "أستاذ", "مدرس"], t: () => "#tq" },
  { id: "date", d: "التاريخ (تلقائي)", k: ["تاريخ", "التاريخ", "يوم", "اليوم"], t: () => "#date" },
  { id: "send", d: "زر رصد النقاط وإرسالها", k: ["ارسل", "أرسل", "ارصد", "حفظ", "زر", "اعتمد", "تأكيد"], t: () => "#send" },
  { id: "recent", d: "جدول آخر الرصد", k: ["اخر", "آخر", "سجل", "قبل", "رصدت", "اللي رصدته"], t: () => "#recent" },
  { id: "display", d: "فتح شاشة العرض والترتيب", k: ["شاشة", "العرض", "ترتيب", "المراكز", "الاوائل"], go: "./" },
];
const DASH = [
  { id: "login", d: "تسجيل الدخول للوحة التحكم", k: ["دخول", "تسجيل", "كلمة المرور", "حساب"], t: () => "#auth .card" },
  { id: "overview", d: "نظرة عامة وإحصائيات", k: ["احصائيات", "إحصائيات", "نظرة", "ملخص", "عامة"], v: "overview", t: () => "#v-overview .stats" },
  { id: "rasd", d: "الرصد من داخل لوحة التحكم", k: ["ارصد", "رصد", "اضيف نقاط", "أضيف نقاط"], v: "rasd", t: () => "#v-rasd iframe" },
  { id: "records", d: "السجلات: كل الرصد مع البحث", k: ["سجلات", "السجلات", "كل الرصد"], v: "records", t: () => "#v-records .card" },
  { id: "edit_record", d: "تعديل رصد", k: ["تعديل", "عدل", "اعدل", "غير النقاط", "خطأ"], v: "records", t: () => "#recBody button[data-a=edit]" },
  { id: "delete_record", d: "حذف رصد أو استرجاعه", k: ["حذف", "احذف", "امسح", "استرجاع", "ارجاع رصد"], v: "records", t: () => "#recBody button[data-a=del]" },
  { id: "search_records", d: "البحث في السجلات بالاسم أو المعلم", k: ["ابحث في السجلات", "فلتر", "تصفية"], v: "records", t: () => "#fq" },
  { id: "students", d: "قائمة الطلاب ومجموع نقاطهم", k: ["طلاب", "الطلاب", "مجموع", "نقاط طالب", "طالب"], v: "students", t: () => "#sq" },
  { id: "observers", d: "الرصّاد: عرضهم وإيقافهم", k: ["رصاد", "الرصاد", "الرصّاد", "راصد"], v: "observers", t: () => "#obsList" },
  { id: "add_observer", d: "إضافة راصد جديد", k: ["اضافة راصد", "إضافة راصد", "اضيف راصد", "أضيف راصد", "راصد جديد"], v: "observers", t: () => "#obsForm" },
  { id: "teachers", d: "المعلمون وإزالة معلم", k: ["معلمين", "المعلمين", "المعلمون", "ازالة معلم", "إزالة معلم", "احذف معلم", "استاذ", "أستاذ"], v: "teachers", t: () => "#tList" },
  { id: "add_teacher", d: "إضافة معلم جديد", k: ["اضافة معلم", "إضافة معلم", "اضيف معلم", "أضيف معلم", "معلم جديد", "اضيف استاذ", "أضيف أستاذ"], v: "teachers", t: () => "#tForm" },
  { id: "logs", d: "سجل العمليات (من سوّى ماذا ومتى)", k: ["سجل العمليات", "عمليات", "مين عدل", "مين حذف", "تاريخ التعديلات"], v: "logs", t: () => "#logBody" },
  { id: "sync", d: "مزامنة الرصد مع شيت Google", k: ["مزامنة", "الشيت", "جوجل", "قوقل", "تحديث"], t: () => "#syncBtn" },
  { id: "logout", d: "تسجيل الخروج", k: ["خروج", "اطلع", "تسجيل الخروج"], t: () => "#logout" },
  { id: "display", d: "فتح شاشة العرض والترتيب", k: ["شاشة", "العرض", "المراكز", "الاوائل"], go: "./" },
];
const ACTIONS = isDash ? DASH : RASD;

// ---- الذكاء الاصطناعي (Gemini عبر Firebase) ----
let modelP = null;
function model() {
  if (!modelP) modelP = (async () => {
    const A = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
    const C = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app-check.js`);
    const AI = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-ai.js`);
    const app = A.initializeApp(CFG, "fahd");
    C.initializeAppCheck(app, { provider: new C.ReCaptchaEnterpriseProvider(SITE_KEY), isTokenAutoRefreshEnabled: true });
    const ai = AI.getAI(app, { backend: new AI.GoogleAIBackend() });
    const list = ACTIONS.map(a => `- ${a.id}: ${a.d}`).join("\n");
    return AI.getGenerativeModel(ai, {
      model: "gemini-3.5-flash-lite",
      systemInstruction: `أنت "فهد"، المساعد الشخصي في ${isDash ? "لوحة تحكم" : "موقع رصد"} "مسابقة التميز" لمتوسطة إبراهيم العبدالوهاب. صممتك متوسطة إبراهيم العبدالوهاب.
تتكلم بلهجة سعودية ودودة ومختصرة (جملة أو جملتين).
مهمتك فقط: مساعدة المستخدم داخل هذا التطبيق وتوجيهه للمكان المناسب.
الأماكن المتاحة في هذه الصفحة:
${list}
رد دائماً بـ JSON فقط بهذا الشكل: {"action":"<id أو none>","reply":"<ردك>"}
- إذا السؤال عن مكان أو طريقة شيء في التطبيق: اختر أنسب action واشرح باختصار وين يضغط.
- إذا تحية أو سؤال عنك: action = none ورد بلطف.${isDash ? `
- إذا السؤال عن أرقام أو نقاط أو إحصائيات (طالب، صف، راصد، معلم، اليوم، الأسبوع، الأعلى، المجموع): action = "data" وجاوب من «البيانات الحالية» المرفقة مع السؤال فقط وبدقة، ويجوز أن يكون الرد عدة أسطر قصيرة. لا تخترع أرقاماً؛ إذا المعلومة غير موجودة قل ذلك.` : ""}
- إذا السؤال خارج التطبيق (معلومات عامة، برمجة، أي موضوع ثاني): action = none و reply = "${OUT}"`,
      generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
    });
  })();
  return modelP;
}
// بيانات الرصد (لوحة التحكم فقط) — تُستخدم لأسئلة الأرقام
let RECS = null;
if (isDash) import("./app.js?v=4").then(M => M.listenRecords(r => { RECS = { r, M }; })).catch(() => {});
function dataCtx() {
  if (!RECS) return "";
  const { r, M } = RECS, start = M.YEAR_START || 0, now = Date.now(), td = M.today();
  const live = r.filter(x => !x.deleted && (x.ts || 0) >= start);
  const add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
  const cls = {}, clsN = {}, obs = {}, obsW = {}, obsT = {}, tch = {}, tchN = {};
  let ptsT = 0, nT = 0, ptsW = 0, nW = 0;
  for (const x of live) {
    const p = +x.points || 0, c = M.shortClass(x.cls), w = now - (x.ts || 0) < 7 * 864e5, t = x.date === td;
    add(cls, c, p); add(clsN, c, 1); add(obs, x.observer || "—", 1); add(tch, x.teacher || "—", p); add(tchN, x.teacher || "—", 1);
    if (w) { add(obsW, x.observer || "—", 1); ptsW += p; nW++; } if (t) { add(obsT, x.observer || "—", 1); ptsT += p; nT++; }
  }
  const L = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ": " + v).join(" | ");
  const st = M.totals(r).map((s, i) => `${i + 1}. ${s.name} ‹${s.short}›: ${s.points} نقطة (${s.count} رصد)`).join("\n");
  return `تاريخ اليوم: ${td}
إجمالي الرصد: ${live.length} رصد، مجموع النقاط: ${live.reduce((a, x) => a + (+x.points || 0), 0)}
اليوم: ${nT} رصد، ${ptsT} نقطة | آخر 7 أيام: ${nW} رصد، ${ptsW} نقطة
النقاط حسب الصف: ${L(cls)}
عدد الرصد حسب الصف: ${L(clsN)}
عدد الرصد لكل راصد (الكل): ${L(obs)}
عدد الرصد لكل راصد (آخر 7 أيام): ${L(obsW) || "لا يوجد"}
عدد الرصد لكل راصد (اليوم): ${L(obsT) || "لا يوجد"}
النقاط حسب المعلم: ${L(tch)}
ترتيب الطلاب (الاسم ‹الصف›: النقاط):
${st || "لا يوجد رصد بعد"}`;
}
async function askAI(q) {
  const m = await model();
  const ctx = isDash ? dataCtx() : "";
  if (ctx) q = "البيانات الحالية:\n" + ctx + "\n\nسؤال المستخدم: " + q;
  const r = await Promise.race([m.generateContent(q), wait(ctx ? 35000 : 12000).then(() => { throw new Error("timeout"); })]);
  const j = JSON.parse(r.response.text());
  if (j.action === "data") return { action: null, reply: String(j.reply || ""), data: true };
  return { action: ACTIONS.find(a => a.id === j.action) || null, reply: String(j.reply || "") };
}
// فهم محلي احتياطي
const norm = s => s.replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").toLowerCase();
function askLocal(q) {
  const n = norm(q); let best = null, bs = 0;
  for (const a of ACTIONS) { let s = 0; for (const k of a.k) if (n.includes(norm(k))) s += k.length; if (s > bs) { bs = s; best = a; } }
  if (/^(هلا|السلام|مرحبا|اهلا|هاي)/.test(n)) return { action: null, reply: "هلا والله وغلا! وش أقدر أساعدك فيه؟" };
  if (/(من انت|مين انت|وش انت|عرف)/.test(n)) return { action: null, reply: GREETING };
  if (!best) return { action: null, reply: OUT };
  return { action: best, reply: `أبشر! هذا مكان «${best.d}» 👇` };
}

// ---- الواجهة ----
const css = `
#fahd-btn{position:fixed;inset-inline-start:18px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:60;width:74px;height:74px;border-radius:50%;border:0;padding:0;background:radial-gradient(circle at 35% 30%,#2b4a52,#0f2329);box-shadow:0 10px 26px -6px rgba(0,0,0,.6),0 0 0 3px rgba(233,185,73,.55);cursor:pointer;transition:transform .2s cubic-bezier(.23,1,.32,1)}
#fahd-btn:active{transform:scale(.94)}
#fahd-btn:focus-visible{outline:3px solid #e9b949;outline-offset:3px}
#fahd-btn .tip{position:absolute;bottom:84px;inset-inline-start:0;white-space:nowrap;background:#e9b949;color:#2b1d00;font-weight:800;font-size:14px;padding:7px 12px;border-radius:12px;box-shadow:0 8px 20px -8px rgba(0,0,0,.5);animation:fhTip 3s ease-in-out infinite}
#fahd-btn .tip::after{content:"";position:absolute;top:100%;inset-inline-start:26px;border:7px solid transparent;border-top-color:#e9b949}
@keyframes fhTip{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.fahd-face{width:100%;height:100%;display:block}
.fahd-face .bob{animation:fhBob 3.2s ease-in-out infinite;transform-origin:50% 60%}
@keyframes fhBob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-2px) rotate(-3deg)}}
.fahd-face .eye{animation:fhBlink 4.5s infinite;transform-origin:center;transform-box:fill-box}
@keyframes fhBlink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
.fahd-face .mouth{transform-origin:center;transform-box:fill-box}
.talking .fahd-face .mouth{animation:fhTalk .22s ease-in-out infinite alternate}
@keyframes fhTalk{from{transform:scaleY(.35)}to{transform:scaleY(1.25)}}
#fahd-panel{position:fixed;inset-inline-start:18px;bottom:calc(104px + env(safe-area-inset-bottom));z-index:61;width:min(370px,calc(100vw - 36px));max-height:min(560px,calc(100dvh - 130px));display:flex;flex-direction:column;background:linear-gradient(165deg,rgba(24,52,60,.97),rgba(11,27,32,.97));border:1px solid rgba(233,185,73,.35);border-radius:20px;box-shadow:0 24px 60px -16px rgba(0,0,0,.75);backdrop-filter:blur(12px);opacity:0;transform:translateY(12px) scale(.96);transform-origin:bottom left;pointer-events:none;transition:opacity .22s cubic-bezier(.23,1,.32,1),transform .22s cubic-bezier(.23,1,.32,1)}
[dir=rtl] #fahd-panel{transform-origin:bottom right}
#fahd-panel.open{opacity:1;transform:none;pointer-events:auto}
.fh-head{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(160,210,205,.14)}
.fh-head .av{width:44px;height:44px;flex:none}
.fh-head b{font-size:17px}.fh-head small{display:block;color:#7f9e9b;font-weight:700;font-size:12px}
.fh-head .x{margin-inline-start:auto;display:flex;gap:6px}
.fh-head .x button{width:34px;height:34px;border-radius:10px;border:1px solid rgba(160,210,205,.2);background:transparent;color:#eef6f5;font-size:16px;cursor:pointer}
.fh-msgs{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:9px}
.fh-m{max-width:88%;padding:10px 13px;border-radius:15px;font-size:15px;line-height:1.55;animation:fhIn .25s cubic-bezier(.23,1,.32,1)}
@keyframes fhIn{from{opacity:0;transform:translateY(6px)}}
.fh-m.bot{background:rgba(31,176,143,.14);border:1px solid rgba(31,176,143,.3);align-self:flex-start;border-end-start-radius:5px}
.fh-m.me{background:#e9b949;color:#2b1d00;font-weight:700;align-self:flex-end;border-end-end-radius:5px}
.fh-m.typing{display:flex;gap:4px}.fh-m.typing i{width:7px;height:7px;border-radius:50%;background:#7fdcc4;animation:fhDot 1s infinite}.fh-m.typing i:nth-child(2){animation-delay:.15s}.fh-m.typing i:nth-child(3){animation-delay:.3s}
@keyframes fhDot{50%{transform:translateY(-4px);opacity:.5}}
.fh-sug{display:flex;flex-wrap:wrap;gap:6px;padding:0 14px 10px}
.fh-sug button{border:1px solid rgba(160,210,205,.25);background:rgba(8,20,24,.6);color:#d8ece9;border-radius:999px;padding:6px 11px;font:inherit;font-size:13px;cursor:pointer}
.fh-form{display:flex;gap:8px;padding:12px;border-top:1px solid rgba(160,210,205,.14)}
.fh-form input{flex:1;font:inherit;font-size:15px;padding:10px 12px;border-radius:12px;border:1px solid rgba(160,210,205,.25);background:#081418;color:#eef6f5}
.fh-form button{border:0;border-radius:12px;padding:0 14px;font:inherit;font-weight:800;background:linear-gradient(135deg,#27c7a1,#16977a);color:#03231c;cursor:pointer}
#fahd-fly{position:fixed;top:0;left:0;width:62px;height:62px;z-index:70;pointer-events:none;opacity:0;filter:drop-shadow(0 10px 18px rgba(0,0,0,.55))}
#fahd-fly.on{opacity:1}
#fahd-fly .hand{position:absolute;bottom:-10px;left:-18px;font-size:30px;animation:fhPoint .6s ease-in-out infinite alternate}
@keyframes fhPoint{to{transform:translate(-6px,-3px)}}
.fahd-spot{outline:3px solid #e9b949!important;outline-offset:5px;border-radius:12px;animation:fhSpot 1.1s ease-in-out 4;position:relative;z-index:5}
@keyframes fhSpot{50%{outline-color:rgba(233,185,73,.15);box-shadow:0 0 0 12px rgba(233,185,73,.12)}}
@media (prefers-reduced-motion:reduce){#fahd-btn .tip,.fahd-face .bob,.fahd-face .eye,.fahd-spot,#fahd-fly .hand{animation:none}}
@media (max-width:560px){#fahd-btn{width:62px;height:62px}#fahd-panel{bottom:calc(90px + env(safe-area-inset-bottom))}}`;

// فهد: رأس فهد كرتوني (تصميم أصلي)
const FACE = `<span class="fahd-face fh-circle" aria-hidden="true">فهد</span>`;

const st = document.createElement("style"); st.textContent = css + `.fh-circle{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;font-weight:800;font-size:20px;color:#e9b949;font-family:inherit;line-height:1}.fh-head .av .fh-circle,#fahd-fly .fh-circle{font-size:15px;background:radial-gradient(circle at 35% 30%,#2b4a52,#0f2329);box-shadow:0 0 0 2px rgba(233,185,73,.55)}.talking .fh-circle{animation:fhPulse 1s ease-in-out infinite}@keyframes fhPulse{50%{box-shadow:0 0 0 6px rgba(233,185,73,.35)}}@media (prefers-reduced-motion:reduce){.talking .fh-circle{animation:none}}`; document.head.append(st);
const btn = document.createElement("button");
btn.id = "fahd-btn"; btn.type = "button"; btn.setAttribute("aria-label", "فهد، مساعدك الشخصي"); btn.setAttribute("aria-expanded", "false");
btn.innerHTML = FACE + `<span class="tip">أنا فهد 👋 اضغط علي</span>`;
const panel = document.createElement("section");
panel.id = "fahd-panel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "فهد المساعد الشخصي");
panel.innerHTML = `<div class="fh-head"><div class="av">${FACE}</div><div><b>فهد</b><small>مساعدك الشخصي • ذكاء اصطناعي</small></div><div class="x"><button type="button" id="fh-mute" aria-label="كتم الصوت">🔊</button><button type="button" id="fh-close" aria-label="إغلاق">✕</button></div></div>
<div class="fh-msgs" id="fh-msgs" aria-live="polite"></div><div class="fh-sug" id="fh-sug"></div>
<form class="fh-form" id="fh-form"><input id="fh-in" autocomplete="off" placeholder="اسأل فهد… مثلاً: وين أختار الصف؟" aria-label="اكتب سؤالك لفهد"><button>إرسال</button></form>`;
const fly = document.createElement("div"); fly.id = "fahd-fly"; fly.setAttribute("aria-hidden", "true"); fly.innerHTML = FACE + `<span class="hand">👈</span>`;
document.body.append(panel, btn, fly);

const SUG = isDash ? ["وين أضيف معلم؟", "كيف أعدل رصد؟", "وين سجل العمليات؟", "وين أضيف راصد؟"] : ["وين أختار الصف؟", "كيف أختار الطالب؟", "وين أحط النقاط؟", "وين أغير الراصد؟"];
$("#fh-sug").innerHTML = SUG.map(s => `<button type="button">${s}</button>`).join("");

let muted = localStorage.getItem("fahd-mute") === "1"; $("#fh-mute").textContent = muted ? "🔇" : "🔊";
const CLIPS = { greet: "fahd-greet.mp3", sorry: "fahd-sorry.mp3", go: "fahd-go.mp3", hi: "fahd-hi.mp3" };
let cur = null;
const ACL = new Set(["observer","class","student","points","teacher","date","send","recent","display","login","overview","rasd","records","edit_record","delete_record","search_records","observers","add_teacher","students","add_observer","teachers","logs","sync","logout","unknown"]);
function say(text, kind) {
  const all = [btn, panel];
  const stop = () => all.forEach(e => e.classList.remove("talking"));
  if (cur) { cur.pause(); cur = null; stop(); }
  if (!kind) { if (text === GREETING) kind = "greet"; else if (text === OUT || /عذراً|عذرا/.test(text)) kind = "sorry"; else if (/^(هلا|أهلا|اهلا|مرحبا|السلام)/.test(text)) kind = "hi"; else if (/ما فهمت|وضّح|وضح لي|ما وضح/.test(text)) kind = "a:unknown"; }
  if (muted || !kind) return;
  const src = kind.startsWith("a:") ? "fahd-a-" + kind.slice(2) + ".mp3" : CLIPS[kind];
  const au = new Audio(new URL(src, document.baseURI).href); cur = au;
  au.onplay = () => all.forEach(e => e.classList.add("talking"));
  au.onended = au.onerror = au.onpause = stop;
  au.play().catch(stop);
}
function add(text, who = "bot") { const m = document.createElement("div"); m.className = "fh-m " + who; m.textContent = text; $("#fh-msgs").append(m); $("#fh-msgs").scrollTop = 1e9; return m; }

let greeted = false;
function open() { panel.classList.add("open"); btn.setAttribute("aria-expanded", "true"); btn.querySelector(".tip")?.remove(); if (!greeted) { greeted = true; add(GREETING); say(GREETING); } setTimeout(() => $("#fh-in").focus(), 150); }
function close() { panel.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); if ("speechSynthesis" in window) speechSynthesis.cancel(); btn.focus(); }
btn.onclick = () => panel.classList.contains("open") ? close() : open();
$("#fh-close").onclick = close;
$("#fh-mute").onclick = () => { muted = !muted; localStorage.setItem("fahd-mute", muted ? "1" : "0"); $("#fh-mute").textContent = muted ? "🔇" : "🔊"; if (muted && cur) cur.pause(); };
document.addEventListener("keydown", e => { if (e.key === "Escape" && panel.classList.contains("open")) close(); });
$("#fh-sug").onclick = e => { const b = e.target.closest("button"); if (b) ask(b.textContent); };
$("#fh-form").onsubmit = e => { e.preventDefault(); const q = $("#fh-in").value.trim(); if (q) { $("#fh-in").value = ""; ask(q); } };

let busy = false;
async function ask(q) {
  if (busy) return; busy = true; add(q, "me");
  const ty = document.createElement("div"); ty.className = "fh-m bot typing"; ty.innerHTML = "<i></i><i></i><i></i>"; $("#fh-msgs").append(ty); $("#fh-msgs").scrollTop = 1e9;
  let res; try { res = await askAI(q); } catch (e) { res = askLocal(q); }
  ty.remove();
  if (res.action && loggedOut() && res.action.id !== "login") res = { action: DASH[0], reply: "لازم تسجّل دخول أول بحساب المدير، هذا مكان الدخول 👇" };
  if (res.action && gateOpen() && res.action.id !== "observer") res = { action: RASD[0], reply: "أول شيء اختر اسمك كراصد من هنا 👇 بعدها أوديك لأي مكان تبيه." };
  add(res.reply); if (!res.data) { const aid = typeof res.action === "string" ? res.action : res.action && res.action.id; say(res.reply, aid && aid !== "none" ? (ACL.has(aid) ? "a:" + aid : "go") : undefined); }
  if (res.action) await goTo(res.action);
  busy = false;
}

async function goTo(a) {
  if (a.go) { await wait(1200); location.href = a.go; return; }
  if (a.v) { nav(a.v); await wait(350); }
  const sel = a.t && a.t(); const el = sel && (document.querySelector(sel));
  if (!el) return;
  const wasOpen = panel.classList.contains("open"); panel.classList.remove("open");
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  let last = -1; for (let i = 0; i < 25; i++) { await wait(80); const tp = el.getBoundingClientRect().top; if (Math.abs(tp - last) < 1) break; last = tp; }
  const r = el.getBoundingClientRect(), b = btn.getBoundingClientRect();
  fly.style.transition = "none"; fly.style.transform = `translate(${b.left + 6}px,${b.top + 6}px) scale(.6)`; fly.classList.add("on");
  await wait(30);
  const x = Math.max(8, Math.min(innerWidth - 74, r.right + 10)), y = Math.max(8, Math.min(innerHeight - 80, r.top + r.height / 2 - 31));
  fly.style.transition = "transform .9s cubic-bezier(.77,0,.175,1)"; fly.style.transform = `translate(${x}px,${y}px) scale(1)`;
  await wait(900);
  { const r2 = el.getBoundingClientRect(); fly.style.transition = "transform .25s ease"; fly.style.transform = `translate(${Math.max(8, Math.min(innerWidth - 74, r2.right + 10))}px,${Math.max(8, Math.min(innerHeight - 80, r2.top + r2.height / 2 - 31))}px) scale(1)`; }
  el.classList.add("fahd-spot"); if (el.matches("input,select")) el.focus({ preventScroll: true });
  await wait(4200);
  el.classList.remove("fahd-spot"); fly.classList.remove("on");
  if (wasOpen) panel.classList.add("open");
}
