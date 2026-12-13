/* =========================================================
   Alexander & Viola — interactive layer
   No dependencies. Edit CONFIG below.
   ========================================================= */
(() => {
  "use strict";

  const CONFIG = {
    // Countdown target (Swedish summer time, UTC+2). Adjust to the ceremony time.
    weddingDate: new Date("2027-07-17T15:00:00+02:00"),
    // Paste a form endpoint (e.g. https://formspree.io/f/xxxxxxx) to receive RSVPs by email.
    // Left empty, answers are only kept in the guest's own browser (demo mode).
    rsvpEndpoint: "",
    defaultLang: "sv" // "sv" or "en" — guests can switch with the SV/EN button
  };

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const rand = (a, b) => a + Math.random() * (b - a);
  const PALETTE = ["#b8492f", "#e8b4a6", "#c49a4a", "#e8cf94", "#9fb178", "#fffaf3"];

  /* ---------------- i18n ---------------- */
  let lang = CONFIG.defaultLang;
  try { lang = localStorage.getItem("av-lang") || lang; } catch (e) {}
  const t = (key) => (window.I18N[lang] && window.I18N[lang][key]) || window.I18N.en[key] || key;

  function applyLang() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach((el) => { el.innerHTML = t(el.dataset.i18n); });
    $$(".lang [data-lang]").forEach((s) => s.classList.toggle("is-active", s.dataset.lang === lang));
    if (scratch && !scratch.done) scratch.paint();
  }
  $("#langToggle").addEventListener("click", () => {
    lang = lang === "en" ? "sv" : "en";
    try { localStorage.setItem("av-lang", lang); } catch (e) {}
    applyLang();
  });

  /* ---------------- split letters ---------------- */
  $$(".split").forEach((el) => {
    let i = 0;
    el.innerHTML = [...el.dataset.text].map((c) => `<span class="ch" style="--i:${i++}">${c}</span>`).join("");
  });

  /* ---------------- loader ---------------- */
  const start = () => {
    document.body.classList.remove("is-loading");
    requestAnimationFrame(() => document.body.classList.add("is-ready"));
    setTimeout(() => burst(innerWidth / 2, innerHeight * 0.42, 70, "mixed"), 1500);
  };
  window.addEventListener("load", () => setTimeout(start, reduceMotion ? 0 : 1500));

  /* ---------------- nav ---------------- */
  const nav = $(".nav"), burger = $("#burger"), links = $("#navLinks");
  burger.addEventListener("click", () => {
    const open = burger.getAttribute("aria-expanded") !== "true";
    burger.setAttribute("aria-expanded", open);
    links.classList.toggle("is-open", open);
  });
  $$("a", links).forEach((a) => a.addEventListener("click", () => {
    burger.setAttribute("aria-expanded", "false");
    links.classList.remove("is-open");
  }));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      $$("a", links).forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  $$("main section[id]").forEach((s) => spy.observe(s));

  /* ---------------- reveal on scroll ---------------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------------- scroll-linked effects ---------------- */
  const bar = $(".progress span"), tlLine = $(".timeline__line"), timeline = $("#timeline");
  const venue = $("#venue"), venueBg = $(".venue__bg");
  let ticking = false;
  function onScroll() {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    nav.classList.toggle("is-scrolled", y > 40);

    const r = timeline.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
    tlLine.style.setProperty("--p", p);

    const vr = venue.getBoundingClientRect();
    if (vr.bottom > 0 && vr.top < innerHeight && !reduceMotion) {
      venueBg.style.setProperty("--py", `${(vr.top + vr.height / 2 - innerHeight / 2) * -0.25}px`);
    }
    ticking = false;
  }
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------------- countdown ---------------- */
  const cdEls = Object.fromEntries($$(".cd__num").map((el) => [el.dataset.unit, el]));
  function tick() {
    let diff = Math.max(0, CONFIG.weddingDate - Date.now());
    if (diff === 0) {
      $("#countdown").innerHTML = `<p class="script" style="font-size:2.6rem;margin:0">${t("cd.done")}</p>`;
      return;
    }
    const vals = {
      days: Math.floor(diff / 864e5),
      hours: Math.floor(diff / 36e5) % 24,
      minutes: Math.floor(diff / 6e4) % 60,
      seconds: Math.floor(diff / 1e3) % 60
    };
    for (const [k, v] of Object.entries(vals)) {
      const s = k === "days" ? String(v).padStart(3, "0") : String(v).padStart(2, "0");
      const el = cdEls[k];
      if (el.textContent !== s) {
        el.textContent = s;
        el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
      }
    }
    setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  tick();

  /* ---------------- falling petals ---------------- */
  const pc = $("#petals"), pctx = pc.getContext("2d");
  let petals = [], W = 0, H = 0, DPR = 1, mouse = { x: -999, y: -999 };
  function resize() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    for (const c of [pc, fxc]) { c.width = W * DPR; c.height = H * DPR; }
    pctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    fctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const target = Math.round(Math.min(46, W / 30));
    while (petals.length < target) petals.push(makePetal(true));
    petals.length = target;
  }
  function makePetal(anywhere) {
    const sparkle = Math.random() < 0.22;
    return {
      x: rand(0, W), y: anywhere ? rand(-H, H) : rand(-80, -20),
      s: sparkle ? rand(1.5, 3) : rand(7, 15),
      vy: rand(0.35, 1.1), vx: rand(-0.3, 0.3),
      rot: rand(0, Math.PI * 2), vr: rand(-0.02, 0.02),
      sway: rand(0, Math.PI * 2), swaySpeed: rand(0.008, 0.02),
      flip: rand(0, Math.PI * 2),
      color: sparkle ? "#e8cf94" : ["#e8b4a6", "#f2cfc4", "#d9765a", "#fff3ea", "#e9a090"][Math.floor(rand(0, 5))],
      sparkle, a: rand(0.55, 0.95)
    };
  }
  function drawPetals() {
    pctx.clearRect(0, 0, W, H);
    for (const p of petals) {
      p.sway += p.swaySpeed; p.flip += 0.03;
      p.x += p.vx + Math.sin(p.sway) * 0.6;
      p.y += p.vy;
      p.rot += p.vr;
      // gentle push away from the cursor
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
      if (d2 < 14000) { const f = (14000 - d2) / 14000; p.x += (dx / Math.sqrt(d2 + 1)) * f * 4; p.y += (dy / Math.sqrt(d2 + 1)) * f * 2; }
      if (p.y > H + 30 || p.x < -40 || p.x > W + 40) Object.assign(p, makePetal(false));

      pctx.save();
      pctx.translate(p.x, p.y);
      pctx.rotate(p.rot);
      pctx.globalAlpha = p.a;
      if (p.sparkle) {
        const tw = 0.5 + 0.5 * Math.sin(p.flip * 3);
        pctx.fillStyle = p.color; pctx.globalAlpha = p.a * tw;
        star(pctx, p.s * 2.2);
      } else {
        pctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.7 + 0.3);
        const g = pctx.createLinearGradient(-p.s, 0, p.s, 0);
        g.addColorStop(0, p.color); g.addColorStop(1, "#ffffff");
        pctx.fillStyle = g;
        pctx.beginPath();
        pctx.moveTo(0, -p.s);
        pctx.bezierCurveTo(p.s, -p.s * 0.6, p.s * 0.8, p.s * 0.6, 0, p.s);
        pctx.bezierCurveTo(-p.s * 0.8, p.s * 0.6, -p.s, -p.s * 0.6, 0, -p.s);
        pctx.fill();
      }
      pctx.restore();
    }
    requestAnimationFrame(drawPetals);
  }
  function star(c, r) {
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const rr = i % 2 ? r * 0.28 : r, a = (i * Math.PI) / 4;
      c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    c.closePath(); c.fill();
  }

  /* ---------------- particle fx (confetti, hearts, sparkles) ---------------- */
  const fxc = $("#fx"), fctx = fxc.getContext("2d");
  let parts = [], fxRunning = false;
  function spawn(p) { parts.push(p); if (!fxRunning) { fxRunning = true; requestAnimationFrame(fxLoop); } }
  function burst(x, y, n = 40, kind = "confetti") {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      const k = kind === "mixed" ? (Math.random() < 0.3 ? "heart" : "confetti") : kind;
      const a = rand(0, Math.PI * 2), v = rand(3, k === "heart" ? 7 : 11);
      spawn({
        k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - rand(2, 5),
        g: k === "heart" ? 0.12 : 0.22, drag: 0.975,
        s: k === "heart" ? rand(8, 16) : rand(6, 11),
        rot: rand(0, 6.28), vr: rand(-0.25, 0.25),
        color: k === "heart" ? ["#b8492f", "#e8b4a6", "#d9765a"][i % 3] : PALETTE[i % PALETTE.length],
        life: 1, decay: rand(0.006, 0.012)
      });
    }
  }
  function rain(n = 160) {
    if (reduceMotion) return;
    for (let i = 0; i < n; i++) {
      spawn({
        k: Math.random() < 0.2 ? "heart" : "confetti",
        x: rand(0, W), y: rand(-H * 0.8, -10), vx: rand(-1, 1), vy: rand(2, 5),
        g: 0.05, drag: 0.995, s: rand(6, 12), rot: rand(0, 6.28), vr: rand(-0.2, 0.2),
        color: PALETTE[i % PALETTE.length], life: 1, decay: 0.004
      });
    }
  }
  function heartPath(c, s) {
    c.beginPath();
    c.moveTo(0, s * 0.3);
    c.bezierCurveTo(0, 0, -s * 0.5, 0, -s * 0.5, s * 0.3);
    c.bezierCurveTo(-s * 0.5, s * 0.6, 0, s * 0.8, 0, s);
    c.bezierCurveTo(0, s * 0.8, s * 0.5, s * 0.6, s * 0.5, s * 0.3);
    c.bezierCurveTo(s * 0.5, 0, 0, 0, 0, s * 0.3);
    c.fill();
  }
  function fxLoop() {
    fctx.clearRect(0, 0, W, H);
    parts = parts.filter((p) => p.life > 0 && p.y < H + 50);
    for (const p of parts) {
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life -= p.decay;
      fctx.save();
      fctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
      fctx.translate(p.x, p.y); fctx.rotate(p.rot);
      fctx.fillStyle = p.color;
      if (p.k === "heart") { fctx.translate(0, -p.s / 2); heartPath(fctx, p.s); }
      else if (p.k === "spark") { star(fctx, p.s); }
      else { fctx.scale(1, Math.cos(p.rot * 2)); fctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
      fctx.restore();
    }
    if (parts.length) requestAnimationFrame(fxLoop);
    else { fxRunning = false; fctx.clearRect(0, 0, W, H); }
  }

  resize();
  addEventListener("resize", resize);
  if (!reduceMotion) requestAnimationFrame(drawPetals);

  /* ---------------- cursor + sparkle trail ---------------- */
  const cursor = $(".cursor");
  let cx = -100, cy = -100, tx = -100, ty = -100, lastSpark = 0;
  addEventListener("pointermove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    if (e.pointerType !== "mouse") return;
    tx = e.clientX; ty = e.clientY;
    cursor.classList.add("is-on");
    const now = performance.now();
    if (!reduceMotion && now - lastSpark > 28) {
      lastSpark = now;
      spawn({ k: "spark", x: tx + rand(-4, 4), y: ty + rand(-4, 4), vx: rand(-0.6, 0.6), vy: rand(-0.4, 0.8),
        g: 0.02, drag: 0.98, s: rand(2.5, 5), rot: 0, vr: 0.05,
        color: Math.random() < 0.5 ? "#c49a4a" : "#e8b4a6", life: 1, decay: 0.03 });
    }
  });
  document.addEventListener("pointerleave", () => { cursor.classList.remove("is-on"); mouse.x = mouse.y = -999; });
  if (finePointer) {
    (function follow() {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cursor.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(follow);
    })();
    document.addEventListener("pointerover", (e) => {
      cursor.classList.toggle("is-hover", !!e.target.closest("a, button, .tilt, summary, label, .scratch"));
    });
  }

  // tiny heart burst on clicks in empty space
  addEventListener("click", (e) => {
    if (e.target.closest("a, button, input, textarea, label, summary, .tilt, .scratch, form")) return;
    burst(e.clientX, e.clientY, 14, "heart");
  });

  /* ---------------- magnetic buttons ---------------- */
  if (finePointer && !reduceMotion) {
    $$(".magnetic").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------------- 3D invitation card ---------------- */
  const tilt = $("#tilt");
  if (finePointer && !reduceMotion) {
    tilt.addEventListener("pointermove", (e) => {
      const r = tilt.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      tilt.style.setProperty("--ry", `${(px - 0.5) * 22}deg`);
      tilt.style.setProperty("--rx", `${(0.5 - py) * 18}deg`);
      $$(".tilt__glare", tilt).forEach((g) => {
        g.style.setProperty("--gx", `${px * 100}%`);
        g.style.setProperty("--gy", `${py * 100}%`);
      });
    });
    tilt.addEventListener("pointerleave", () => {
      tilt.style.setProperty("--ry", "0deg");
      tilt.style.setProperty("--rx", "0deg");
    });
  }
  const flipCard = () => {
    tilt.classList.toggle("is-flipped");
    const r = tilt.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 26, "mixed");
  };
  tilt.addEventListener("click", flipCard);
  tilt.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flipCard(); } });

  /* ---------------- schedule cards tilt ---------------- */
  if (finePointer && !reduceMotion) {
    $$(".tilt-sm").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = "transform .1s ease-out, background .5s, box-shadow .5s";
        el.style.transform = `perspective(700px) rotateX(${-py * 14}deg) rotateY(${px * 14}deg) translateY(-6px)`;
      });
      el.addEventListener("pointerleave", () => {
        el.style.transition = "transform .7s cubic-bezier(.22,1,.36,1), background .5s, box-shadow .5s";
        el.style.transform = "";
      });
    });
  }

  /* ---------------- scratch card ---------------- */
  const scratch = (() => {
    const cv = $("#scratch"), ctx = cv.getContext("2d");
    const state = { done: false, touched: false, paint };
    let drawing = false, last = null, strokes = 0;

    function paint() {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
      cv.width = r.width * d; cv.height = r.height * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      const g = ctx.createLinearGradient(0, 0, r.width, r.height);
      g.addColorStop(0, "#b8893c"); g.addColorStop(0.3, "#f3dc9e"); g.addColorStop(0.5, "#c49a4a");
      g.addColorStop(0.7, "#f6e5b5"); g.addColorStop(1, "#a7782f");
      ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
      // foil texture
      for (let i = 0; i < 260; i++) {
        ctx.fillStyle = `rgba(255,255,255,${rand(0.05, 0.3)})`;
        ctx.fillRect(rand(0, r.width), rand(0, r.height), rand(1, 3), rand(1, 3));
      }
      ctx.fillStyle = "rgba(255,255,255,.5)";
      for (let i = 0; i < 14; i++) { ctx.save(); ctx.translate(rand(0, r.width), rand(0, r.height)); star(ctx, rand(3, 7)); ctx.restore(); }
      ctx.fillStyle = "rgba(80, 50, 15, .75)";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = `${Math.max(34, r.width / 9)}px "Great Vibes", cursive`;
      ctx.fillText(t("secret.foil"), r.width / 2, r.height / 2 - 6);
      ctx.font = `500 12px Jost, sans-serif`;
      ctx.fillText("✦  A  &  V  ✦", r.width / 2, r.height / 2 + r.width / 12);
    }
    function pos(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function scrape(p) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 46; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x, p.y); ctx.stroke();
      last = p;
      if (++strokes % 12 === 0) check();
    }
    function check() {
      const { data } = ctx.getImageData(0, 0, cv.width, cv.height);
      let clear = 0, total = 0;
      for (let i = 3; i < data.length; i += 4 * 40) { total++; if (data[i] < 20) clear++; }
      if (clear / total > 0.5) finish();
    }
    function finish() {
      if (state.done) return;
      state.done = true;
      cv.classList.add("is-done");
      const r = cv.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height / 2, 60, "mixed");
    }
    cv.addEventListener("pointerdown", (e) => { drawing = true; state.touched = true; last = null; cv.setPointerCapture(e.pointerId); scrape(pos(e)); });
    cv.addEventListener("pointermove", (e) => {
      if (!drawing) return;
      const p = pos(e); scrape(p);
      if (Math.random() < 0.35) spawn({ k: "confetti", x: e.clientX, y: e.clientY, vx: rand(-2, 2), vy: rand(-3, 0),
        g: 0.25, drag: 0.98, s: rand(3, 5), rot: rand(0, 6), vr: 0.2, color: "#c49a4a", life: 1, decay: 0.03 });
    });
    const stop = () => { drawing = false; last = null; check(); };
    cv.addEventListener("pointerup", stop);
    cv.addEventListener("pointercancel", stop);
    addEventListener("resize", () => { if (!state.touched) paint(); });
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (!state.touched) paint(); });
    paint();
    return state;
  })();

  /* ---------------- RSVP ---------------- */
  const form = $("#rsvpForm"), status = $("#rsvpStatus"), attendFields = $("#attendFields");
  const guestOut = $("#guestCount");
  let guests = 1;
  $$("input[name=attending]", form).forEach((r) => r.addEventListener("change", () => {
    attendFields.classList.toggle("is-hidden", form.attending.value === "no");
  }));
  $$("[data-step]", form).forEach((b) => b.addEventListener("click", () => {
    guests = Math.min(10, Math.max(1, guests + Number(b.dataset.step)));
    guestOut.textContent = guests;
    guestOut.classList.remove("bump"); void guestOut.offsetWidth; guestOut.classList.add("bump");
  }));
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.classList.remove("is-error");
    const name = form.name.value.trim(), email = form.email.value.trim();
    const okName = name.length > 1, okEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    form.name.parentElement.classList.toggle("is-invalid", !okName);
    form.email.parentElement.classList.toggle("is-invalid", !okEmail);
    if (!okName || !okEmail) { status.textContent = t("rsvp.invalid"); status.classList.add("is-error"); return; }

    const attending = form.attending.value;
    const payload = {
      name, email, attending,
      guests: attending === "yes" ? guests : 0,
      diet: form.diet.value.trim(), song: form.song.value.trim(),
      message: form.message.value.trim(), lang, sentAt: new Date().toISOString()
    };
    const btn = $("button[type=submit] span", form);
    btn.textContent = t("rsvp.sending");
    try {
      if (CONFIG.rsvpEndpoint) {
        const res = await fetch(CONFIG.rsvpEndpoint, {
          method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(res.status);
      } else {
        const saved = JSON.parse(localStorage.getItem("av-rsvps") || "[]");
        saved.push(payload); localStorage.setItem("av-rsvps", JSON.stringify(saved));
        console.info("[RSVP demo mode] Set CONFIG.rsvpEndpoint in js/main.js to receive answers.", payload);
      }
      status.textContent = t(attending === "yes" ? "rsvp.thanksYes" : "rsvp.thanksNo");
      if (attending === "yes") { rain(180); const r = form.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 60, "heart"); }
      else { const r = form.getBoundingClientRect(); burst(r.left + r.width / 2, r.bottom - 60, 30, "heart"); }
      form.reset(); guests = 1; guestOut.textContent = "1"; attendFields.classList.remove("is-hidden");
    } catch (err) {
      status.textContent = t("rsvp.error"); status.classList.add("is-error");
    } finally {
      btn.textContent = t("rsvp.send");
    }
  });

  /* ---------------- FAQ: one open at a time ---------------- */
  $$(".accordion details").forEach((d) => d.addEventListener("toggle", () => {
    if (d.open) $$(".accordion details").forEach((o) => { if (o !== d) o.open = false; });
  }));

  /* ---------------- footer love button ---------------- */
  const heartBtn = $("#heartBtn"), heartCount = $("#heartCount");
  let loves = Number(localStorage.getItem("av-loves") || 0);
  heartCount.textContent = loves;
  heartBtn.addEventListener("click", (e) => {
    loves++; localStorage.setItem("av-loves", loves); heartCount.textContent = loves;
    const r = heartBtn.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top, 18, "heart");
  });

  applyLang();
})();
