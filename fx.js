// مؤثرات الواجهة: مؤشر ماوس مخصص، تموّج عند الضغط، ظهور تدريجي للبطاقات
(() => {
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const d = document;

  // خلفية متحركة
  const aur = d.createElement("div"); aur.className = "fx-aurora"; aur.setAttribute("aria-hidden", "true");
  aur.innerHTML = "<i></i><i></i><i></i>"; d.body.prepend(aur);

  // مؤشر الماوس
  if (false && fine) {
    d.documentElement.classList.add("fx-cursor-on");
    const dot = d.createElement("div"), ring = d.createElement("div");
    dot.className = "fx-dot"; ring.className = "fx-ring";
    dot.setAttribute("aria-hidden", "true"); ring.setAttribute("aria-hidden", "true");
    d.body.append(ring, dot);
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, shown = false, idle;
    const hot = "a,button,select,input,textarea,label,.chip,.nav,[role=button]";
    addEventListener("pointermove", e => {
      x = e.clientX; y = e.clientY;
      dot.style.transform = `translate(${x}px,${y}px)`;
      if (!shown) { shown = true; rx = x; ry = y; d.documentElement.classList.add("fx-cursor-show"); }
      ring.classList.toggle("hot", !!e.target.closest(hot));
      ring.classList.toggle("text", !!e.target.closest("input,textarea") && !e.target.closest("[type=checkbox],[type=radio]"));
      d.documentElement.classList.remove("fx-idle"); clearTimeout(idle);
      if (d.body.dataset.idle) idle = setTimeout(() => d.documentElement.classList.add("fx-idle"), 3000);
    }, { passive: true });
    addEventListener("pointerdown", () => ring.classList.add("down"));
    addEventListener("pointerup", () => ring.classList.remove("down"));
    d.addEventListener("pointerleave", () => { shown = false; d.documentElement.classList.remove("fx-cursor-show"); });
    const loop = () => { rx += (x - rx) * (calm ? 1 : .2); ry += (y - ry) * (calm ? 1 : .2); ring.style.transform = `translate(${rx}px,${ry}px)`; requestAnimationFrame(loop); };
    loop();
  }

  // تموّج عند الضغط
  if (!calm) d.addEventListener("pointerdown", e => {
    const t = e.target.closest(".btn,.chip,.nav"); if (!t) return;
    const r = t.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, w = d.createElement("span");
    w.className = "fx-ripple"; w.style.cssText = `width:${s}px;height:${s}px;left:${e.clientX - r.left - s / 2}px;top:${e.clientY - r.top - s / 2}px`;
    t.append(w); setTimeout(() => w.remove(), 600);
  });

  // ظهور تدريجي للبطاقات
  if (!calm && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("fx-in"); io.unobserve(en.target); } }), { threshold: .08 });
    const scan = () => d.querySelectorAll(".card:not(.fx-seen)").forEach((c, i) => { c.classList.add("fx-seen", "fx-rev"); c.style.setProperty("--fx-d", (i % 6) * 60 + "ms"); io.observe(c); });
    scan(); new MutationObserver(scan).observe(d.body, { childList: true, subtree: true });
  }
})();
