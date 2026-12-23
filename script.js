/* =========================================================
   TIGER CLEAN · script.js (vanilla, sin librerías)
   Único lugar donde vive el número de WhatsApp.
   ========================================================= */
"use strict";
const WHATSAPP_NUMERO = "525651239173";

window.__tc = 1; // avisa al respaldo inline de que el script cargó

(function () {
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover:hover) and (pointer:fine)").matches;
  if (RM) root.classList.add("rm");

  /* ---------- 1. WhatsApp: una sola constante ---------- */
  const NUM = String(WHATSAPP_NUMERO || "").replace(/\D/g, "");
  const waURL = (msg) => NUM ? "https://wa.me/" + NUM + "?text=" + encodeURIComponent(msg) : "#cotizar";
  $$("[data-wa]").forEach((a) => {
    if (!NUM) { a.hidden = true; return; }
    a.href = waURL(a.dataset.msg || "Hola Tiger Clean, quiero cotizar el lavado de mi tapicería.");
    a.target = "_blank"; a.rel = "noopener";
  });
  const footTel = $("#footTel");
  if (footTel) {
    if (NUM) { const n = NUM.slice(-10); footTel.textContent = n.slice(0, 2) + " " + n.slice(2, 6) + " " + n.slice(6); }
    else footTel.parentElement.hidden = true;
  }
  if (!NUM) { const f = $("#waFlot"); if (f) f.hidden = true; const e = $("#enviar"); if (e) e.hidden = true; const p = $("#pronto"); if (p) p.hidden = false; }

  /* ---------- 2. Cargador ---------- */
  const carg = $("#cargador");
  function entrar() {
    root.classList.remove("cargando");
    root.classList.add("listo");
    setTimeout(() => $$(".hin").forEach((n) => n.classList.remove("hin")), 2600);
    startedHero = true;
  }
  let startedHero = false;
  if (carg) {
    const ring = $("#cargRing"), num = $("#cargN"), agua = $("#cargAgua");
    const DUR = RM ? 300 : 1500, t0 = performance.now();
    (function paso(now) {
      const p = clamp((now - t0) / DUR, 0, 1), e = 1 - Math.pow(1 - p, 2);
      const v = Math.round(e * 100);
      num.textContent = v;
      ring.setAttribute("stroke-dashoffset", String(100 - v));
      agua.style.setProperty("--c", v);
      if (p < 1) requestAnimationFrame(paso);
      else {
        carg.classList.add("salir"); entrar();
        setTimeout(() => carg.remove(), RM ? 400 : 800);
      }
    })(t0);
  } else entrar();

  /* ---------- 3. Revelados (IO + respaldo geométrico) ---------- */
  const revs = $$(".rev,.grp,.tit");
  const show = (n) => n.classList.add("is-in");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px", threshold: 0 });
    revs.forEach((n) => io.observe(n));
  }
  function geoReveal() {
    const h = innerHeight * 0.95;
    revs.forEach((n) => {
      if (n.classList.contains("is-in")) return;
      const r = n.getBoundingClientRect();
      if (r.top < h && r.bottom > 0) show(n);
    });
  }
  setTimeout(geoReveal, 2000);
  setTimeout(geoReveal, 4000);
  if (RM) revs.forEach(show);

  /* ---------- 4. Motor de scroll ---------- */
  const progEls = $$("[data-prog]");
  const hooks = {};
  const bar = $("#progreso"), hdr = $("#hdr");
  let ticking = false, lastY = scrollY, boost = 0;
  function updProg() {
    const vh = innerHeight;
    progEls.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) return;
      const kind = el.dataset.prog; let p;
      if (kind === "pin") { const t = el.offsetHeight - vh; p = t > 0 ? clamp(-r.top / t, 0, 1) : 0; }
      else if (kind === "out") p = clamp(-r.top / Math.max(1, r.height), 0, 1);
      else p = clamp((vh - r.top) / (vh + r.height), 0, 1);
      if (RM && kind === "pin") p = 1;
      el.style.setProperty("--" + (el.dataset.var || "p"), p.toFixed(4));
      if (hooks[el.id]) hooks[el.id](p, el);
    });
  }
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = scrollY, max = root.scrollHeight - innerHeight;
      bar.style.setProperty("--pg", max > 0 ? clamp(y / max, 0, 1).toFixed(4) : 0);
      hdr.classList.toggle("glass", y > 20);
      boost = Math.min(boost + Math.abs(y - lastY) * 0.05, 8); lastY = y;
      updProg(); geoReveal();
    });
  }
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", () => { srvSize(); onScroll(); }, { passive: true });

  /* ---------- 5. Hero: escáner antes/después ---------- */
  const scan = $("#scan"), esc = $("#escenario"), escIn = $("#escIn"), hero = $("#inicio");
  let sx = 50, ctrl = false, idle = 0, blend = 1, heroVis = true, dragging = false;
  const setX = (v) => { sx = v; scan.style.setProperty("--x", v.toFixed(2) + "%"); };
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const cyc0 = performance.now();
  function scanTick(now) {
    if (heroVis && startedHero && !RM) {
      if (ctrl) { if (!dragging && now - idle > 4000) { ctrl = false; blend = 0; } }
      else {
        const T = (now - cyc0) % 5600; let v;
        if (T < 3400) v = 100 - 100 * ease(T / 3400);
        else if (T < 4400) v = 0;
        else v = 100 * ease((T - 4400) / 1200);
        if (blend < 1) { blend = Math.min(1, blend + 0.03); setX(sx + (v - sx) * blend); } else setX(v);
      }
    }
    requestAnimationFrame(scanTick);
  }
  if (scan) {
    requestAnimationFrame(scanTick);
    const fromPtr = (e) => { const r = scan.getBoundingClientRect(); setX(clamp(((e.clientX - r.left) / r.width) * 100, 0, 100)); };
    scan.addEventListener("pointerdown", (e) => { dragging = true; ctrl = true; idle = performance.now(); fromPtr(e); try { scan.setPointerCapture(e.pointerId); } catch (_) {} });
    scan.addEventListener("pointermove", (e) => { if (dragging) { fromPtr(e); idle = performance.now(); } });
    const up = () => { dragging = false; idle = performance.now(); };
    scan.addEventListener("pointerup", up); scan.addEventListener("pointercancel", up);
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { heroVis = es[0].isIntersecting; }).observe(hero);
  }
  // Inclinación 3D del escenario
  if (esc && FINE && !RM) {
    esc.addEventListener("pointermove", (e) => {
      const r = esc.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5, ny = (e.clientY - r.top) / r.height - 0.5;
      escIn.style.setProperty("--ry", (nx * 12).toFixed(2) + "deg");
      escIn.style.setProperty("--rx", (-ny * 12).toFixed(2) + "deg");
    });
    esc.addEventListener("pointerleave", () => { escIn.style.setProperty("--ry", "0deg"); escIn.style.setProperty("--rx", "0deg"); });
  }

  /* ---------- 6. Burbujas (canvas) ---------- */
  function Burbujas(cv, host, nM, nD, repel) {
    const ctx = cv.getContext("2d"); if (!ctx) return;
    let w = 0, h = 0, dpr = 1, bs = [], vis = true, mx = -999, my = -999;
    const N = innerWidth >= 1024 ? nD : nM;
    function size() { dpr = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    const mk = (init) => ({ x: Math.random() * w, y: init ? Math.random() * h : h + 30, r: 3 + Math.random() * 19, vy: 0.25 + Math.random() * 0.75, ph: Math.random() * 6.28, fr: 0.6 + Math.random() * 1.2, ox: 0 });
    function draw(b) {
      const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
      g.addColorStop(0, "rgba(255,255,255,.6)"); g.addColorStop(0.6, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(46,196,255,.22)");
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 6.2832); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = "rgba(46,196,255,.5)"; ctx.lineWidth = 1; ctx.stroke();
      ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, Math.max(1, b.r * 0.2), 0, 6.2832); ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.fill();
    }
    function init() { size(); bs = Array.from({ length: RM ? 8 : N }, () => mk(true)); if (RM) { ctx.clearRect(0, 0, w, h); bs.forEach(draw); } }
    init();
    let t = 0;
    function frame() {
      requestAnimationFrame(frame);
      if (!vis || d.hidden || RM) return;
      t += 0.016; ctx.clearRect(0, 0, w, h);
      for (const b of bs) {
        b.y -= b.vy; b.x += Math.sin(t * b.fr + b.ph) * 0.5;
        if (repel) { const dx = b.x - mx, dy = b.y - my, dist = Math.hypot(dx, dy); if (dist < 120 && dist > 0) { b.x += (dx / dist) * (120 - dist) * 0.06; b.y += (dy / dist) * (120 - dist) * 0.06; } }
        if (b.y < -30) Object.assign(b, mk(false), { x: Math.random() * w });
        draw(b);
      }
    }
    if (!RM) requestAnimationFrame(frame);
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { vis = es[0].isIntersecting; }).observe(cv);
    if (repel && FINE) {
      host.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
      host.addEventListener("pointerleave", () => { mx = my = -999; });
    }
    addEventListener("resize", () => { const ow = w; size(); if (RM) { ctx.clearRect(0, 0, w, h); bs.forEach(draw); } else if (ow !== w) bs.forEach((b) => { b.x = Math.random() * w; }); }, { passive: true });
  }
  const cv1 = $("#burbujas"), cv2 = $("#burbujas2");
  if (cv1) Burbujas(cv1, hero, 28, 60, true);
  if (cv2) Burbujas(cv2, $("#cotizar"), 20, 40, false);

  /* ---------- 7. Menú móvil y enlaces activos ---------- */
  const burger = $("#burger"), menu = $("#menu");
  function menuToggle(open) {
    root.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", String(!open));
  }
  burger.addEventListener("click", () => menuToggle(!root.classList.contains("menu-open")));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => menuToggle(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape") menuToggle(false); });
  const navLinks = $$(".nav a");
  if ("IntersectionObserver" in window) {
    const map = {};
    navLinks.forEach((a) => { const s = $(a.getAttribute("href")); if (s) map[s.id] = a; });
    const ioN = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && map[e.target.id]) { navLinks.forEach((l) => l.classList.remove("act")); map[e.target.id].classList.add("act"); }
    }), { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach((id) => ioN.observe(d.getElementById(id)));
  }

  /* ---------- 8. Cintas: velocidad ligada al scroll ---------- */
  const bands = $$(".band__t");
  function bandsTick() {
    boost *= 0.94; if (boost < 0.01) boost = 0;
    if (!RM) bands.forEach((b) => { const a = b.getAnimations && b.getAnimations()[0]; if (a) a.playbackRate = 1 + boost; });
    requestAnimationFrame(bandsTick);
  }
  if (bands.length && !RM) requestAnimationFrame(bandsTick);

  /* ---------- 9. Promesa: texto que se enciende ---------- */
  const ptxt = $("#promesaTxt"), pchips = $("#promesaChips");
  let words = [];
  if (ptxt) {
    const parts = ptxt.textContent.trim().split(/(\s+)/);
    ptxt.textContent = "";
    parts.forEach((t) => { if (/^\s+$/.test(t)) ptxt.appendChild(d.createTextNode(" ")); else { const s = d.createElement("span"); s.className = "w"; s.textContent = t; ptxt.appendChild(s); words.push(s); } });
    if (RM) words.forEach((w) => w.style.setProperty("--l", 1));
  }
  hooks.promesa = (p) => {
    const q = clamp(p / 0.8, 0, 1) * words.length;
    words.forEach((w, i) => w.style.setProperty("--l", clamp(q - i, 0, 1).toFixed(3)));
    pchips.classList.toggle("on", p > 0.85);
  };
  if (RM && pchips) pchips.classList.add("on");

  /* ---------- 10. Servicios: scroll horizontal pinneado ---------- */
  const srv = $("#servicios"), pista = $("#srvPista"), srvFill = $("#srvFill"), srvCont = $("#srvCont");
  const desk = () => innerWidth >= 900 && !RM;
  function srvSize() {
    if (!srv) return;
    if (desk()) srv.style.height = (pista.scrollWidth - innerWidth + innerHeight) + "px";
    else { srv.style.height = ""; pista.style.transform = ""; srv.style.setProperty("--p", "0.5"); }
  }
  hooks.servicios = (p) => {
    if (!desk()) return;
    pista.style.transform = "translate3d(" + (-p * Math.max(0, pista.scrollWidth - innerWidth)).toFixed(1) + "px,0,0)";
    const i = Math.min(4, Math.floor(p * 5)) + 1;
    srvCont.textContent = "0" + i + "/05";
  };
  srvSize();
  addEventListener("load", () => { srvSize(); onScroll(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => { srvSize(); onScroll(); });
  if (!desk() && srv) srv.style.setProperty("--p", "0.5");

  /* ---------- 11. Resultados: marco que se expande + comparador ---------- */
  const res = $("#resultados"), cmp = $("#cmp"), rng = $("#cmpRng"), cmpA = $("#cmpA"), cmpD = $("#cmpD"), cap = $("#resCap");
  hooks.resultados = (p) => {
    const e = RM ? 1 : clamp(p / 0.55, 0, 1);
    res.style.setProperty("--e", e.toFixed(4));
    res.classList.toggle("fin", e >= 0.999);
    resVis = true;
  };
  let demo = true, resVis = false;
  const setC = (v) => { cmp.style.setProperty("--x", v.toFixed(2) + "%"); rng.value = v; };
  function cmpTick(now) {
    if (demo && resVis && !RM) setC(50 + 25 * Math.sin(now / 1400));
    resVis = false;
    requestAnimationFrame(cmpTick);
  }
  if (cmp) {
    requestAnimationFrame(cmpTick);
    rng.addEventListener("input", () => { demo = false; cmp.style.setProperty("--x", rng.value + "%"); });
    rng.addEventListener("pointerdown", () => { demo = false; });
    $$("#tabs button").forEach((b) => b.addEventListener("click", () => {
      $$("#tabs button").forEach((x) => { x.classList.remove("on"); x.setAttribute("aria-selected", "false"); });
      b.classList.add("on"); b.setAttribute("aria-selected", "true");
      cmp.classList.add("cambia");
      setTimeout(() => {
        cmpA.src = "assets/img/" + b.dataset.a; cmpD.src = "assets/img/" + b.dataset.d;
        cmpA.style.objectPosition = cmpD.style.objectPosition = b.dataset.pos;
        cmpA.alt = b.textContent + ": antes del lavado"; cmpD.alt = b.textContent + ": después del lavado";
        cap.textContent = b.dataset.cap; demo = false; setC(50); rng.value = 50;
        setTimeout(() => cmp.classList.remove("cambia"), 60);
      }, 260);
    }));
  }

  /* ---------- 12. Proceso: paso activo ---------- */
  const pasos = $$(".paso");
  hooks.procList = () => {
    const mid = innerHeight * 0.5; let best = null, bd = 1e9;
    pasos.forEach((p) => { const r = p.getBoundingClientRect(); const dd = Math.abs(r.top + r.height / 2 - mid); if (dd < bd) { bd = dd; best = p; } });
    pasos.forEach((p) => { const on = p === best; p.classList.toggle("act", on); if (on) p.classList.add("vist"); });
  };
  if (!pasos.length) { /* nada */ }
  if (!("IntersectionObserver" in window) || RM) pasos.forEach((p) => p.classList.add("act", "vist"));

  /* ---------- 13. Beneficios: foco y 3D ---------- */
  if (FINE) {
    $$(".tile").forEach((t) => {
      const inn = $(".tile__in", t);
      t.addEventListener("pointermove", (e) => {
        const r = inn.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        inn.style.setProperty("--mx", x + "px"); inn.style.setProperty("--my", y + "px");
        if (!RM && innerWidth >= 1024) { inn.style.setProperty("--ty", ((x / r.width - 0.5) * 14).toFixed(2) + "deg"); inn.style.setProperty("--tx", ((0.5 - y / r.height) * 14).toFixed(2) + "deg"); }
      });
      t.addEventListener("pointerleave", () => { inn.style.setProperty("--tx", "0deg"); inn.style.setProperty("--ty", "0deg"); });
    });
  }

  /* ---------- 14. Galería + lightbox ---------- */
  const lb = $("#lb"), lbImg = $("#lbImg"), lbCap = $("#lbCap"), lbWa = $("#lbWa");
  const gbtns = $$(".g button[data-lb]"); let gi = 0;
  function lbShow(i) {
    gi = (i + gbtns.length) % gbtns.length;
    const b = gbtns[gi];
    lbImg.src = b.dataset.lb; lbImg.alt = $("img", b).alt; lbCap.textContent = b.dataset.cap;
    if (NUM) { lbWa.href = waURL("Hola Tiger Clean, vi este caso (" + b.dataset.cap + ") y quiero pedir lo mismo para mi tapicería."); lbWa.target = "_blank"; lbWa.rel = "noopener"; }
    else lbWa.hidden = true;
  }
  if (lb && typeof lb.showModal === "function") {
    gbtns.forEach((b, i) => b.addEventListener("click", () => { lbShow(i); lb.showModal(); }));
    $("#lbX").addEventListener("click", () => lb.close());
    $("#lbP").addEventListener("click", () => lbShow(gi - 1));
    $("#lbN").addEventListener("click", () => lbShow(gi + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") lbShow(gi - 1); if (e.key === "ArrowRight") lbShow(gi + 1); });
  }

  /* ---------- 15. Videos ---------- */
  const vids = $$("#video video");
  let vErr = 0;
  vids.forEach((v) => {
    v.addEventListener("error", () => { if (++vErr >= vids.length) $("#video").hidden = true; });
    const btn = v.parentElement.querySelector(".snd");
    btn.addEventListener("click", () => { v.muted = !v.muted; btn.textContent = v.muted ? "🔇" : "🔊"; btn.setAttribute("aria-pressed", String(!v.muted)); btn.setAttribute("aria-label", v.muted ? "Activar sonido" : "Silenciar"); });
  });
  if ("IntersectionObserver" in window) {
    const ioV = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { const pr = v.play(); if (pr && pr.catch) pr.catch(() => {}); } else v.pause();
    }), { threshold: 0.4 });
    vids.forEach((v) => ioV.observe(v));
  }

  /* ---------- 16. FAQ: un acordeón a la vez ---------- */
  const dets = $$("#preguntas details");
  dets.forEach((x) => x.addEventListener("toggle", () => { if (x.open) dets.forEach((o) => { if (o !== x) o.open = false; }); }));

  /* ---------- 17. Cotizador ---------- */
  const form = $("#form"), nom = $("#nombre"), zona = $("#zona"), nota = $("#nota"), vista = $("#vista"), pz = $("#piezas"), err = $("#nombreErr");
  let piezas = 1;
  function mensaje() {
    const items = $$("input[name=item]:checked", form).map((i) => i.value);
    const n = nom.value.trim();
    let m = "Hola Tiger Clean, soy " + (n || "…") + ". Quiero cotizar el lavado de: " + (items.length ? items.join(", ") : "mi tapicería") + ". Piezas: " + piezas + ".";
    if (zona.value.trim()) m += " Zona: " + zona.value.trim() + ".";
    if (nota.value.trim()) m += " " + nota.value.trim();
    return m;
  }
  function render() { vista.textContent = mensaje(); pz.textContent = piezas; }
  form.addEventListener("input", render); form.addEventListener("change", render);
  $("#menos").addEventListener("click", () => { piezas = Math.max(1, piezas - 1); render(); });
  $("#mas").addEventListener("click", () => { piezas = Math.min(20, piezas + 1); render(); });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!nom.value.trim()) { err.textContent = "Dinos tu nombre para armar el mensaje."; nom.setAttribute("aria-invalid", "true"); nom.focus(); return; }
    err.textContent = ""; nom.removeAttribute("aria-invalid");
    if (!NUM) return;
    const w = window.open(waURL(mensaje()), "_blank", "noopener");
    if (!w) location.href = waURL(mensaje());
  });
  nom.addEventListener("input", () => { if (nom.value.trim()) { err.textContent = ""; nom.removeAttribute("aria-invalid"); } });
  render();

  /* ---------- 18. Botón flotante: burbuja ---------- */
  const wf = $("#waFlot");
  if (wf && NUM) setTimeout(() => { wf.classList.add("hablar"); setTimeout(() => wf.classList.remove("hablar"), 5000); }, 6000);

  /* ---------- 19. Halo y botones magnéticos ---------- */
  if (FINE && !RM) {
    const halo = $("#halo"); let hx = 0, hy = 0, tx = 0, ty = 0;
    addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      const t = e.target; halo.classList.toggle("on", !!(t.closest && t.closest(".oscura")));
    }, { passive: true });
    (function haloTick() { hx += (tx - hx) * 0.12; hy += (ty - hy) * 0.12; halo.style.transform = "translate3d(" + hx + "px," + hy + "px,0)"; requestAnimationFrame(haloTick); })();
    $$(".mag").forEach((b) => {
      b.addEventListener("pointermove", (e) => { const r = b.getBoundingClientRect(); b.style.transform = "translate(" + clamp((e.clientX - r.left - r.width / 2) * 0.2, -8, 8).toFixed(1) + "px," + clamp((e.clientY - r.top - r.height / 2) * 0.3, -8, 8).toFixed(1) + "px)"; });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------- arranque ---------- */
  onScroll();
  setTimeout(onScroll, 300);
  setTimeout(onScroll, 2200);
})();
