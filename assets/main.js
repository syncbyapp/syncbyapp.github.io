/* SYNCBY official site behaviour.
   Buy buttons: set the Stripe Payment Links here when they are issued
   (Phase 3 item 15). Empty = button stays inert (pre-launch). */
const STRIPE_LINKS_JPY = { ads: "https://buy.stripe.com/00w7sE3t75ZT8U73Hk7Zu06", cap: "https://buy.stripe.com/5kQdR21kZcohfivb9M7Zu07", playlist: "https://buy.stripe.com/aFadR21kZbkd3zNcdQ7Zu08", pro: "https://buy.stripe.com/eVq28k4xbfAtdancdQ7Zu09" };
const STRIPE_LINKS_USD = { ads: "https://buy.stripe.com/4gMbIU2p39c51rFcdQ7Zu0a", cap: "https://buy.stripe.com/00w3cod3H73X8U72Dg7Zu0b", playlist: "https://buy.stripe.com/4gM4gs0gVag99Yb7XA7Zu0c", pro: "https://buy.stripe.com/7sYeV68Nr3RL0nB6Tw7Zu0d" };
const STRIPE_LINKS = document.documentElement.lang === "en" ? STRIPE_LINKS_USD : STRIPE_LINKS_JPY;

document.querySelectorAll("[data-buy]").forEach((el) => {
  const url = STRIPE_LINKS[el.dataset.buy];
  if (url) el.href = url;
});

/* ---------- pre-launch gating: download & buy stay locked until
   2026-12-25 00:00 JST, then unlock automatically ---------- */
(() => {
  const LAUNCH_AT = new Date("2026-12-25T00:00:00+09:00").getTime();
  if (Date.now() >= LAUNCH_AT) return;
  const EN = document.documentElement.lang === "en";
  const zone = document.getElementById("launch-zone");
  const cd = { d: document.getElementById("cd-d"), h: document.getElementById("cd-h"),
               m: document.getElementById("cd-m"), s: document.getElementById("cd-s") };
  if (zone) zone.hidden = false;
  const tick = () => {
    const ms = LAUNCH_AT - Date.now();
    if (ms <= 0) { location.reload(); return; }
    const p2 = (n) => String(n).padStart(2, "0");
    if (cd.d) cd.d.textContent = p2(Math.floor(ms / 864e5));
    if (cd.h) cd.h.textContent = p2(Math.floor(ms / 36e5) % 24);
    if (cd.m) cd.m.textContent = p2(Math.floor(ms / 6e4) % 60);
    if (cd.s) cd.s.textContent = p2(Math.floor(ms / 1e3) % 60);
  };
  tick(); setInterval(tick, 1000);
  const lock = (el, label) => {
    el.classList.add("is-locked");
    el.removeAttribute("href");
    el.setAttribute("aria-disabled", "true");
    el.addEventListener("click", (e) => e.preventDefault());
    el.childNodes.forEach((n) => { if (n.nodeType === 3 && n.textContent.trim()) n.textContent = label; });
  };
  document.querySelectorAll('a[href*="github.com/syncbyapp/syncby/releases"]').forEach((el) => lock(el, EN ? "Coming Dec 25" : "12月25日公開"));
  document.querySelectorAll("[data-buy]").forEach((el) => lock(el, EN ? "On Sale Dec 25" : "12月25日発売"));
})();

/* ---------- hero waveform: layered sine lines drifting slowly
   behind the phone, like a music equalizer wave ---------- */
(() => {
  const canvas = document.getElementById("wave-canvas");
  if (!canvas) return;
  const hero = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const LAYERS = [
    { color: "rgba(255, 200, 61, 0.30)", width: 2.2, f1: 0.006, f2: 0.013, a1: 44, a2: 16, s1: 0.32, s2: 0.21, ph: 0 },
    { color: "rgba(255, 200, 61, 0.16)", width: 1.2, f1: 0.016, f2: 0.027, a1: 20, a2: 9, s1: 0.95, s2: 0.7, ph: 1.3 },
    { color: "rgba(94, 234, 212, 0.17)", width: 1.8, f1: 0.008, f2: 0.017, a1: 34, a2: 12, s1: 0.24, s2: 0.30, ph: 2.1 },
    { color: "rgba(167, 139, 250, 0.12)", width: 1.6, f1: 0.007, f2: 0.019, a1: 40, a2: 14, s1: 0.4, s2: 0.26, ph: 5.3 },
    { color: "rgba(245, 245, 247, 0.10)", width: 1.4, f1: 0.005, f2: 0.011, a1: 54, a2: 20, s1: 0.18, s2: 0.14, ph: 4.2 },
    { color: "rgba(94, 234, 212, 0.10)", width: 1.1, f1: 0.021, f2: 0.033, a1: 13, a2: 6, s1: 1.25, s2: 0.9, ph: 3.4 },
  ];
  let W = 0, H = 0, raf = 0, running = false;
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; H = hero.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  const draw = (t) => {
    ctx.clearRect(0, 0, W, H);
    let mid = H * 0.52;
    if (W <= 820) {
      // on SP, anchor the wave just above the hero eyebrow pill
      const eb = hero.querySelector(".eyebrow");
      if (eb) mid = eb.getBoundingClientRect().top - hero.getBoundingClientRect().top - 75;
    }
    const time = t / 1000;
    for (const L of LAYERS) {
      // slow per-layer "breathing": amplitude and baseline wander so the
      // wave never repeats the same shape for long
      const breathe = 0.72 + 0.28 * Math.sin(time * 0.13 + L.ph * 3.1) * Math.sin(time * 0.071 + L.ph);
      const drift = Math.sin(time * 0.09 + L.ph * 2.3) * 14;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 4) {
        const env = (0.25 + 0.75 * Math.sin(Math.PI * x / W)) * breathe;
        const swell = 1 + 0.35 * Math.sin(x * 0.0021 + time * 0.23 + L.ph * 5.0);
        const y = mid + drift
          + Math.sin(x * L.f1 + time * L.s1 + L.ph) * L.a1 * env * swell
          + Math.sin(x * L.f2 - time * L.s2 + L.ph * 1.7) * L.a2 * env;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = L.color; ctx.lineWidth = L.width; ctx.stroke();
    }
  };
  const loop = (t) => { if (!running) return; draw(t); raf = requestAnimationFrame(loop); };
  const start = () => { if (!running && !reduced) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  resize();
  if (reduced) { draw(1200); }
  else {
    new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? start() : stop())), { threshold: 0 }).observe(hero);
    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  }
  let rsz; window.addEventListener("resize", () => { clearTimeout(rsz); rsz = setTimeout(() => { resize(); if (reduced) draw(1200); }, 250); });
})();

/* ---------- scroll reveal ---------- */
const revealIO = new IntersectionObserver(
  (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } }),
  { threshold: 0.18 }
);
document.querySelectorAll(".reveal, .step-row").forEach((el) => revealIO.observe(el));

/* ---------- footer mosaic: hexagon cells cycling colours ----------
   Mirrors the app's Home mosaic: each cell crossfades to another colour
   on its own 9–13 s period (1.2 s fade). Colours sampled from the app. */
(() => {
  const canvas = document.getElementById("mosaic-canvas");
  if (!canvas) return;
  const zone = canvas.parentElement;
  const ctx = canvas.getContext("2d");
  const PALETTE = ["#5b2444", "#212946", "#80542a", "#45584b", "#5a4664", "#55441b",
                   "#6f657c", "#274b4f", "#6e3b2a", "#31456b", "#715c1f", "#3d3157"];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cells = [], W = 0, H = 0, startY = 0, running = false, raf = 0, last = 0;

  function build() {
    const r = zone.getBoundingClientRect();
    W = Math.max(300, Math.floor(r.width)); H = Math.max(300, Math.floor(r.height));
    canvas.width = W; canvas.height = H;
    cells = [];
    const faq = zone.querySelector("#faq");
    startY = faq ? faq.offsetTop + Math.floor(faq.offsetHeight / 2) : 0;
    const fadeTop = zone.querySelector(".fade-top");
    if (fadeTop) fadeTop.style.top = startY + "px";
    const s = 62, pw = 60, ph = 52; // app mosaic geometry
    const cols = Math.ceil(W / pw) + 2, rows = Math.ceil(H / ph) + 2;
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cx = col * pw + (row % 2 ? 30 : 0) - 12;
        const cy = row * ph - 8 + s / 2;
        if (cy < startY) continue; // mosaic starts at the FAQ middle (Figma)
        if (Math.random() < 0.25) continue; // gaps, like the app field
        cells.push({
          cx, cy, r: s / 2 + 0.8, // cell gap ≈5px (half of the previous ≈10px)
          ci: Math.floor(Math.random() * PALETTE.length),
          next: -1, t0: performance.now() + Math.random() * 6000,
          period: 9000 + Math.random() * 4000, fade: 0,
        });
      }
    }
  }
  function hexPath(c) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 3 * i - Math.PI / 2;
      const x = c.cx + c.r * Math.cos(a), y = c.cy + c.r * Math.sin(a);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }
  function mix(a, b, t) {
    const pa = [1, 3, 5].map((i) => parseInt(a.substr(i, 2), 16));
    const pb = [1, 3, 5].map((i) => parseInt(b.substr(i, 2), 16));
    return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(",")})`;
  }
  function draw(now) {
    ctx.clearRect(0, 0, W, H);
    for (const c of cells) {
      let col = PALETTE[c.ci];
      if (!reduced) {
        if (c.next < 0 && now > c.t0 + c.period) { c.next = Math.floor(Math.random() * PALETTE.length); c.t0 = now; }
        if (c.next >= 0) {
          const t = Math.min(1, (now - c.t0) / 1200);
          col = mix(PALETTE[c.ci], PALETTE[c.next], t);
          if (t >= 1) { c.ci = c.next; c.next = -1; c.t0 = now; c.period = 9000 + Math.random() * 4000; }
        }
      }
      const depth = (c.cy - startY) / Math.max(1, H - startY);
      const alpha = depth < 0.18 ? (depth / 0.18) * 0.5 : 0.5;
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.fillStyle = col;
      hexPath(c); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function loop(now) {
    if (!running) return;
    if (now - last > 33) { draw(now); last = now; }
    raf = requestAnimationFrame(loop);
  }
  window.addEventListener("load", build);
  if (window.ResizeObserver) {
    let rzT = 0;
    new ResizeObserver(() => { clearTimeout(rzT); rzT = setTimeout(build, 200); }).observe(zone);
  }
  const visIO = new IntersectionObserver((es) => {
    const vis = es[0].isIntersecting;
    if (vis && !running) { running = true; raf = requestAnimationFrame(loop); }
    if (!vis && running) { running = false; cancelAnimationFrame(raf); }
  }, { rootMargin: "200px" });
  build(); draw(performance.now());
  visIO.observe(zone);
  let rsz; window.addEventListener("resize", () => { clearTimeout(rsz); rsz = setTimeout(() => { build(); draw(performance.now()); }, 250); });
})();

/* ---------- SP carousels: dots + features auto-advance ---------- */
const isSP = () => window.matchMedia("(max-width: 820px)").matches;
document.querySelectorAll(".carousel").forEach((track) => {
  const dotsBox = track.parentElement.querySelector(".dots");
  const items = track.classList.contains("pricing-carousel") ? [...track.querySelectorAll(".price-card")] : [...track.children];
  if (dotsBox) items.forEach((_, i) => { const d = document.createElement("span"); if (i === 0) d.className = "on"; dotsBox.appendChild(d); });
  const indexOf = () => {
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0, bd = 1e9;
    items.forEach((it, i) => { const c = it.offsetLeft + it.offsetWidth / 2; const d = Math.abs(c - mid); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  const syncDots = () => { if (dotsBox) [...dotsBox.children].forEach((d, i) => d.classList.toggle("on", i === indexOf())); };
  const cio = new IntersectionObserver((es) => { if (es[0].isIntersecting) { items.forEach((it) => it.classList.add("in")); cio.disconnect(); } }, { threshold: 0.1 });
  cio.observe(track);
  track.addEventListener("scroll", () => requestAnimationFrame(syncDots), { passive: true });
  track._syncDots = syncDots; track._indexOf = indexOf; track._items = items;
});
/* features: auto-advance every ~4 s on SP (Figma spec) */
const feat = document.querySelector(".feature-grid.carousel");
if (feat) {
  let timer = setInterval(() => {
    if (!isSP() || document.hidden) return;
    const items = feat._items; let next = feat._indexOf() + 1;
    if (next >= items.length) next = 0;
    feat.scrollTo({ left: items[next].offsetLeft - (feat.clientWidth - items[next].offsetWidth) / 2, behavior: "smooth" });
  }, 4000);
  feat.addEventListener("pointerdown", () => clearInterval(timer), { once: true });
}
/* pricing: on SP, start with the PRO card centred (Figma spec) */
const pricing = document.querySelector(".pricing-carousel");
if (pricing) {
  const centrePro = () => {
    const pro = pricing.querySelector(".price-card.pro");
    if (pro) pricing.scrollLeft = pro.offsetLeft - (pricing.clientWidth - pro.offsetWidth) / 2;
    pricing._syncDots && pricing._syncDots();
  };
  const proIO = new IntersectionObserver((es) => {
    if (es[0].isIntersecting && isSP()) {
      centrePro();
      setTimeout(centrePro, 350);
      setTimeout(centrePro, 900);
      proIO.disconnect();
    }
  }, { threshold: 0.3 });
  proIO.observe(pricing);
}

/* ---------- floating download button (SP): pins after the hero CTA
   and stays visible to the very bottom (Kei, 2026-12-01; the footer
   has 120px bottom padding so it never covers the footer content) ---------- */
(() => {
  const fab = document.querySelector(".floating-dl");
  if (!fab) return;
  function update() { fab.classList.toggle("show", window.scrollY > 700); }
  window.addEventListener("scroll", update, { passive: true });
  update();
})();

/* ---------- AI memo copy ---------- */
document.querySelectorAll("[data-copy-memo]").forEach((btn) => {
  btn.addEventListener("click", async () => {
    const src = document.getElementById("memo-text");
    if (!src) return;
    try { await navigator.clipboard.writeText(src.textContent.trim()); }
    catch { /* clipboard unavailable: select-and-copy fallback is skipped */ }
    const old = btn.textContent;
    btn.textContent = btn.dataset.copied || "Copied";
    setTimeout(() => { btn.textContent = old; }, 2200);
  });
});

/* Honey buttons: on hover, hexagon fragments burst and shrink away —
   a nod to the app's sync-completion animation. */
(() => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const COLORS = ["#FFC83D", "#FFD76B", "#B57E14", "#FFF3D6", "#0B0B0E"];
  document.querySelectorAll(".btn-primary").forEach((btn) => {
    let busy = false;
    btn.addEventListener("mouseenter", () => {
      if (busy || btn.classList.contains("is-locked")) return;
      busy = true;
      setTimeout(() => { busy = false; }, 850);
      const r = btn.getBoundingClientRect();
      for (let i = 0; i < 16; i++) {
        const p = document.createElement("span");
        p.className = "burst-p";
        const size = 5 + Math.random() * 8;
        p.style.width = size + "px";
        p.style.height = size + "px";
        p.style.background = COLORS[i % COLORS.length];
        p.style.left = (r.width / 2 + (Math.random() * 12 - 6)) + "px";
        p.style.top = (r.height / 2 + (Math.random() * 8 - 4)) + "px";
        btn.appendChild(p);
        const ang = Math.random() * Math.PI * 2;
        const dist = 46 + Math.random() * 84;
        const dx = Math.cos(ang) * dist;
        const dy = Math.sin(ang) * dist - 14;
        const rot = Math.round(Math.random() * 260 - 130);
        const anim = p.animate([
          { transform: "translate(-50%, -50%) rotate(0deg) scale(1)", opacity: 1 },
          { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) rotate(" + rot + "deg) scale(0)", opacity: 0.9 }
        ], { duration: 620 + Math.random() * 320, easing: "cubic-bezier(.17,.67,.35,1)" });
        anim.onfinish = () => p.remove();
      }
    });
  });
})();
