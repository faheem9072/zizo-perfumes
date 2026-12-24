(() => {
  const cfg = window.ZIZO_CONFIG;
  if (!cfg) return;

  const $ = (id) => document.getElementById(id);
  const rs = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const waUrl = (message) =>
    `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(message)}`;

  // 1. Populate Underwater Hero Frosted Card
  const heroProduct =
    cfg.products.find((p) => p.id === cfg.heroProductId) || cfg.products[0];
  if (heroProduct) {
    const defaultSize = Object.keys(heroProduct.prices)[0];
    $("uwImage").src = heroProduct.image;
    $("uwImage").alt = `ZIZO ${heroProduct.name}`;
    $("uwBadge").textContent = `${heroProduct.concentration} • Signature Tide`;
    $("uwName").textContent = heroProduct.name;
    $("uwNotes").textContent = heroProduct.notes;
    $("uwSize").textContent = `${defaultSize} Crystal Flacon`;
    $("uwPrice").textContent = rs(heroProduct.prices[defaultSize]);
    $("uwOrderBtn").href = waUrl(
      `Hello ZIZO, I would like to order ${heroProduct.name} (${defaultSize}) — ${rs(heroProduct.prices[defaultSize])}.`
    );
  }

  // 2. Populate Footer Details
  $("year").textContent = new Date().getFullYear();
  $("footerInstagram").href = cfg.instagramUrl;
  $("footerInstagram").textContent = cfg.instagramHandle;
  $("footerWhatsapp").href = waUrl(
    "Hello ZIZO Atelier, I would like fragrance details & ordering assistance."
  );
  $("footerAddress").textContent = cfg.address;

  // 3. Render All Products ("The collection": 2 cols mobile, 4 cols desktop)
  const selectedSizes = Object.fromEntries(
    cfg.products.map((p) => [p.id, Object.keys(p.prices)[0]])
  );

  function renderProducts() {
    const grid = $("productGrid");
    grid.innerHTML = cfg.products
      .map((p) => {
        const size = selectedSizes[p.id];
        const price = p.prices[size];
        const msg = `Hello ZIZO, I would like to order *${p.name}* (${size}) — ${rs(price)}.`;
        return `
          <article class="product-card" data-id="${p.id}">
            <div class="product-media">
              <img src="${p.image}" alt="ZIZO ${p.name} Extrait de Parfum" loading="lazy" decoding="async">
              <span class="product-type">${p.type}</span>
            </div>
            <div class="product-body">
              <div class="product-head-row">
                <h3>${p.name}</h3>
                <span class="product-price" data-price-for="${p.id}">${rs(price)}</span>
              </div>
              <p class="product-notes">${p.notes}</p>
              <div class="size-pills" role="group" aria-label="Select size for ${p.name}">
                ${Object.keys(p.prices)
                  .map(
                    (sz) =>
                      `<button type="button" class="size-pill ${sz === size ? "is-on" : ""}" data-id="${p.id}" data-size="${sz}">${sz}</button>`
                  )
                  .join("")}
              </div>
              <a href="${waUrl(msg)}" class="btn-wa" data-wa-for="${p.id}" target="_blank" rel="noopener">Order on WhatsApp</a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  $("productGrid").addEventListener("click", (e) => {
    const pill = e.target.closest(".size-pill");
    if (!pill) return;
    const { id, size } = pill.dataset;
    const p = cfg.products.find((item) => item.id === id);
    if (!p) return;

    selectedSizes[id] = size;
    const price = p.prices[size];
    const card = pill.closest(".product-card");
    card.querySelectorAll(".size-pill").forEach((b) =>
      b.classList.toggle("is-on", b.dataset.size === size)
    );
    card.querySelector(`[data-price-for="${id}"]`).textContent = rs(price);
    card.querySelector(`[data-wa-for="${id}"]`).href = waUrl(
      `Hello ZIZO, I would like to order *${p.name}* (${size}) — ${rs(price)}.`
    );
  });

  renderProducts();

  // 4. Canvas Frame Sequence Loader & 60fps Renderer
  const canvas = $("heroCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const isMobile = window.innerWidth < 768;
  const frameDir = isMobile ? cfg.frames.mobileDir : cfg.frames.desktopDir;
  const frameCount = isMobile ? cfg.frames.mobileCount : cfg.frames.desktopCount;
  const frames = new Array(frameCount);

  let currentFrameFloat = 0;
  let targetFrameFloat = 0;
  let lastDrawnIdx = -1;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lastDrawnIdx = -1;
    drawFrame(Math.round(currentFrameFloat));
  }

  function drawOceanBackdrop(w, h) {
    const grad = ctx.createRadialGradient(w * 0.62, h * 0.44, 20, w * 0.55, h * 0.5, Math.max(w, h) * 0.8);
    grad.addColorStop(0, "#2F7C78");
    grad.addColorStop(0.55, "#0F4A4C");
    grad.addColorStop(1, "#093234");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  function drawFrame(idx) {
    const safeIdx = Math.max(0, Math.min(frameCount - 1, idx));
    const img = frames[safeIdx] || frames.find(Boolean);
    const w = window.innerWidth;
    const h = window.innerHeight;

    drawOceanBackdrop(w, h);
    if (!img || !img.complete || !img.naturalWidth) return;

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    // Keep the bottle/subject comfortably in view on narrow mobile screens and balanced on desktop
    let drawW, drawH, dx, dy;
    if (w < 768) {
      const scale = Math.min(w / iw, (h * 0.82) / ih);
      drawW = iw * scale;
      drawH = ih * scale;
      dx = (w - drawW) * 0.5;
      dy = (h - drawH) * 0.58;
    } else {
      const scale = Math.min((w * 0.52) / iw, (h * 0.88) / ih);
      drawW = iw * scale;
      drawH = ih * scale;
      dx = w * 0.68 - drawW * 0.5;
      dy = (h - drawH) * 0.52;
    }

    // Soft pearl-ocean glow behind the frame
    ctx.save();
    ctx.shadowColor = "rgba(5, 25, 27, 0.55)";
    ctx.shadowBlur = 42;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
  }

  // Preload frames with compact progress indicator
  function preloadFrames() {
    let loaded = 0;
    const fill = $("preloaderFill");
    const pctEl = $("preloaderPct");
    const preloader = $("preloader");

    const finishPreload = () => {
      if (preloader.classList.contains("is-done")) return;
      preloader.classList.add("is-done");
      resizeCanvas();
    };

    // Safety timeout so slow networks never stall entry
    const safetyTimer = setTimeout(finishPreload, 4500);

    for (let i = 0; i < frameCount; i++) {
      const img = new Image();
      img.decoding = "async";
      img.onload = img.onerror = () => {
        loaded++;
        const pct = Math.round((loaded / frameCount) * 100);
        if (fill) fill.style.width = `${pct}%`;
        if (pctEl) pctEl.textContent = `${pct}%`;
        if (i === 0) drawFrame(0);
        if (loaded >= frameCount) {
          clearTimeout(safetyTimer);
          setTimeout(finishPreload, 160);
        }
      };
      const num = String(i + 1).padStart(4, "0");
      img.src = `${frameDir}/frame_${num}.${cfg.frames.extension}`;
      frames[i] = img;
    }
  }

  // 5. GSAP ScrollTrigger + Lenis Smooth Scrubbing
  const beats = [...document.querySelectorAll(".story-beat")];
  const uwCard = $("underwaterCard");
  const scrollBar = $("scrollProgress");

  function updateBeats(progress) {
    if (scrollBar) scrollBar.style.width = `${Math.round(progress * 100)}%`;

    // Cross-fade 3 headlines cleanly across [0..0.82]
    const windows = [
      [0.0, 0.28],
      [0.26, 0.6],
      [0.56, 0.84],
    ];

    beats.forEach((el, idx) => {
      const [start, end] = windows[idx];
      let opacity = 0;
      if (idx === 0 && progress <= end) {
        opacity = progress < end - 0.08 ? 1 : Math.max(0, (end - progress) / 0.08);
      } else if (progress >= start && progress <= end) {
        const fadeIn = Math.min(1, (progress - start) / 0.08);
        const fadeOut = Math.min(1, (end - progress) / 0.08);
        opacity = Math.min(fadeIn, fadeOut);
      }
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translateY(${((1 - opacity) * 14).toFixed(1)}px)`;
    });

    // Underwater frosted glass card appears around 0.78 -> 1.00
    const uwProgress = Math.max(0, Math.min(1, (progress - 0.76) / 0.14));
    uwCard.style.opacity = uwProgress.toFixed(3);
    uwCard.style.transform = `translateY(${((1 - uwProgress) * 28).toFixed(1)}px)`;
    uwCard.classList.toggle("is-visible", uwProgress > 0.35);
  }

  function initScrollExperience() {
    window.addEventListener("resize", resizeCanvas, { passive: true });
    preloadFrames();

    if (prefersReducedMotion || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    let lenis = null;
    if (typeof Lenis !== "undefined") {
      lenis = new Lenis({
        lerp: 0.085,
        smoothWheel: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    // Smooth 60fps canvas interpolation loop
    gsap.ticker.add(() => {
      currentFrameFloat += (targetFrameFloat - currentFrameFloat) * 0.22;
      const idx = Math.round(currentFrameFloat);
      if (idx !== lastDrawnIdx) {
        lastDrawnIdx = idx;
        drawFrame(idx);
      }
    });

    ScrollTrigger.create({
      trigger: "#story",
      start: "top top",
      end: "bottom bottom",
      pin: "#heroPin",
      pinSpacing: false,
      scrub: true,
      onUpdate: (self) => {
        targetFrameFloat = self.progress * (frameCount - 1);
        updateBeats(self.progress);
      },
    });

    // Pill menu smooth navigation + active state
    const pillLinks = [...document.querySelectorAll(".pill-link")];
    pillLinks.forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || !href.startsWith("#")) return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        pillLinks.forEach((l) => l.classList.remove("is-active"));
        link.classList.add("is-active");
        if (lenis) {
          lenis.scrollTo(target, { duration: 1.1 });
        } else {
          target.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initScrollExperience);
  } else {
    initScrollExperience();
  }
})();
