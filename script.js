(() => {
  if (!window.ZIZO_STORE && !window.ZIZO_CONFIG) return;

  const $ = (id) => document.getElementById(id);
  const rs = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let cfg = window.ZIZO_STORE ? window.ZIZO_STORE.get() : window.ZIZO_CONFIG;
  let activeFilter = "All";
  let selectedSizes = {};

  const waUrl = (message) =>
    `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(message)}`;

  function syncSizes() {
    const next = {};
    cfg.products.forEach((p) => {
      const keys = Object.keys(p.prices || {});
      const prev = selectedSizes[p.id];
      next[p.id] = prev && keys.includes(prev) ? prev : keys[0] || "50 ml";
    });
    selectedSizes = next;
  }

  function applyDynamicContent() {
    cfg = window.ZIZO_STORE ? window.ZIZO_STORE.get() : window.ZIZO_CONFIG;
    syncSizes();

    // Story headlines & collection header
    if (Array.isArray(cfg.story) && cfg.story.length >= 3) {
      $("beat0Kicker").textContent = cfg.story[0].kicker;
      $("beat0Title").textContent = cfg.story[0].title;
      $("beat0Sub").textContent = cfg.story[0].subtitle;
      $("beat1Kicker").textContent = cfg.story[1].kicker;
      $("beat1Title").textContent = cfg.story[1].title;
      $("beat1Sub").textContent = cfg.story[1].subtitle;
      $("beat2Kicker").textContent = cfg.story[2].kicker;
      $("beat2Title").textContent = cfg.story[2].title;
      $("beat2Sub").textContent = cfg.story[2].subtitle;
    }

    if ($("collectionKicker")) {
      $("collectionKicker").textContent = `Parisian Atelier • Free Shipping Above ${rs(cfg.freeShippingAbove || 1100)}`;
    }
    if ($("collectionTitle") && cfg.collectionTitle) {
      $("collectionTitle").textContent = cfg.collectionTitle;
    }
    if ($("collectionSubtitle") && cfg.collectionSubtitle) {
      $("collectionSubtitle").textContent = cfg.collectionSubtitle;
    }

    // Underwater hero card
    const heroProduct =
      cfg.products.find((p) => p.id === cfg.heroProductId) || cfg.products[0];
    if (heroProduct) {
      const defaultSize = Object.keys(heroProduct.prices)[0] || "50 ml";
      const price = heroProduct.prices[defaultSize] || 0;
      $("uwImage").src = heroProduct.image;
      $("uwImage").alt = `ZIZO ${heroProduct.name}`;
      $("uwBadge").textContent = `${heroProduct.concentration} • Signature Tide`;
      $("uwName").textContent = heroProduct.name;
      $("uwNotes").textContent = heroProduct.notes;
      $("uwSize").textContent = `${defaultSize} Crystal Flacon`;
      $("uwPrice").textContent = rs(price);
      $("uwOrderBtn").href = waUrl(
        `Hello ZIZO, I would like to order ${heroProduct.name} (${defaultSize}) — ${rs(price)}.`
      );
    }

    // Footer details
    $("year").textContent = new Date().getFullYear();
    $("footerPerfumerName").textContent = cfg.perfumerName;
    $("footerPerfumerTitle").textContent = cfg.perfumerTitle;
    $("footerInstagram").href = cfg.instagramUrl;
    $("footerInstagram").textContent = cfg.instagramHandle;
    $("footerWhatsapp").href = waUrl(
      "Hello ZIZO Atelier, I would like fragrance details & ordering assistance."
    );
    $("footerWhatsapp").textContent = cfg.phoneDisplay;
    $("footerPhone").href = `tel:${cfg.phoneDisplay.replace(/\s+/g, "")}`;
    $("footerEmail").href = `mailto:${cfg.email}`;
    $("footerEmail").textContent = cfg.email;

    $("footerLocations").innerHTML = (cfg.locations || [])
      .map(
        (loc) => `
          <div class="footer-branch">
            <strong>${loc.name}</strong>
            <p>${loc.address}</p>
          </div>
        `
      )
      .join("");

    renderFilters();
    renderProducts();
  }

  function renderFilters() {
    const types = ["All", ...new Set(cfg.products.map((p) => p.type))];
    if (!types.includes(activeFilter)) activeFilter = "All";
    $("collectionFilters").innerHTML = types
      .map(
        (t) =>
          `<button type="button" class="filter-pill ${t === activeFilter ? "is-on" : ""}" data-filter="${t}">${t}</button>`
      )
      .join("");
  }

  $("collectionFilters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-pill");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    renderFilters();
    renderProducts();
  });

  function renderProducts() {
    const grid = $("productGrid");
    const list = cfg.products.filter(
      (p) => activeFilter === "All" || p.type === activeFilter
    );

    grid.innerHTML = list
      .map((p) => {
        const size = selectedSizes[p.id];
        const price = p.prices[size];
        const msg = `Hello ZIZO, I would like to order *${p.name}* (${size}) — ${rs(price)}.`;
        return `
          <article class="product-card" data-id="${p.id}">
            <div class="product-media">
              <img src="${p.image}" alt="ZIZO ${p.name} Extrait de Parfum" decoding="async" fetchpriority="high">
              <span class="product-type">${p.type}</span>
              <span class="product-longevity">${p.longevity}</span>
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

  applyDynamicContent();
  if (window.ZIZO_STORE) {
    window.ZIZO_STORE.subscribe(() => applyDynamicContent());
  }

  // ===== Full-HD Canvas Frame Sequence Loader & 60fps Renderer =====
  const canvas = $("heroCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const isMobile = window.innerWidth < 768;
  const frameDir = isMobile ? cfg.frames.mobileDir : cfg.frames.desktopDir;
  const frameCount = isMobile ? cfg.frames.mobileCount : cfg.frames.desktopCount;
  const frames = new Array(frameCount);
  const frameReady = new Array(frameCount).fill(false);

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
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    lastDrawnIdx = -1;
    drawFrame(Math.round(currentFrameFloat));
  }

  function drawOceanBackdrop(w, h) {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
    grad.addColorStop(0, "#2F7C78");
    grad.addColorStop(0.55, "#0F4A4C");
    grad.addColorStop(1, "#093234");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  function findNearestReadyFrame(idx) {
    if (frameReady[idx]) return frames[idx];
    for (let d = 1; d < frameCount; d++) {
      if (idx - d >= 0 && frameReady[idx - d]) return frames[idx - d];
      if (idx + d < frameCount && frameReady[idx + d]) return frames[idx + d];
    }
    return frames[0];
  }

  function drawFrame(idx) {
    const safeIdx = Math.max(0, Math.min(frameCount - 1, idx));
    const img = findNearestReadyFrame(safeIdx);
    const w = window.innerWidth;
    const h = window.innerHeight;

    drawOceanBackdrop(w, h);
    if (!img || !img.complete || !img.naturalWidth) return;

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    if (w < 768) {
      // Mobile: full-screen HD 9:16 portrait cover keeping shell & ZIZO bottle centered
      const coverScale = Math.max(w / iw, h / ih);
      const safeScale = Math.min(coverScale, (w * 1.18) / iw);
      const drawW = iw * safeScale;
      const drawH = ih * safeScale;
      const dx = (w - drawW) * 0.5;
      const dy = (h - drawH) * 0.5;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    } else {
      // Desktop: full-bleed HD 16:9 widescreen cover
      const scale = Math.max(w / iw, h / ih);
      const drawW = iw * scale;
      const drawH = ih * scale;
      const dx = (w - drawW) * 0.5;
      const dy = (h - drawH) * 0.5;
      ctx.drawImage(img, dx, dy, drawW, drawH);
    }
  }

  // Non-blocking Instant First-Frame + Throttled Background Queue (zero network starvation)
  function preloadFrames() {
    const loadFrame = (i) =>
      new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        if (i === 0) img.fetchPriority = "high";
        img.onload = () => {
          frameReady[i] = true;
          if (i === Math.round(currentFrameFloat) || i === 0) drawFrame(i);
          resolve();
        };
        img.onerror = resolve;
        const num = String(i + 1).padStart(4, "0");
        img.src = `${frameDir}/frame_${num}.${cfg.frames.extension}`;
        frames[i] = img;
      });

    // Build keyframe-first queue: keyframes (every 6th) first, then in-between frames
    const queue = [];
    const seen = new Set([0]);
    for (let i = 1; i < frameCount; i++) {
      if (i % 6 === 0) {
        seen.add(i);
        queue.push(i);
      }
    }
    for (let i = 1; i < frameCount; i++) {
      if (!seen.has(i)) queue.push(i);
    }

    const startQueue = () => {
      let cursor = 0;
      const concurrency = 3; // Keep HTTP connections free for logos & product images
      const worker = async () => {
        while (cursor < queue.length) {
          const idx = queue[cursor++];
          await loadFrame(idx);
        }
      };
      for (let w = 0; w < concurrency; w++) worker();
    };

    // Paint frame 0 immediately, then let logos & tiny WebP product images go before streaming rest
    loadFrame(0).then(() => {
      if (document.readyState === "complete") {
        setTimeout(startQueue, 40);
      } else {
        window.addEventListener("load", () => setTimeout(startQueue, 40), { once: true });
        setTimeout(startQueue, 600);
      }
    });
  }

  // ===== GSAP ScrollTrigger + Lenis Smooth Scrubbing =====
  const beats = [...document.querySelectorAll(".story-beat")];
  const dots = [...document.querySelectorAll("#storyDots span")];
  const uwCard = $("underwaterCard");
  const scrollBar = $("scrollProgress");

  function updateBeats(progress) {
    if (scrollBar) scrollBar.style.width = `${Math.round(progress * 100)}%`;

    const activeDot = progress < 0.2 ? 0 : progress < 0.45 ? 1 : progress < 0.7 ? 2 : 3;
    dots.forEach((d, idx) => d.classList.toggle("is-on", idx === activeDot));

    const windows = [
      [0.0, 0.21],
      [0.19, 0.46],
      [0.44, 0.71],
    ];

    beats.forEach((el, idx) => {
      const [start, end] = windows[idx];
      let opacity = 0;
      if (idx === 0 && progress <= end) {
        opacity = progress < end - 0.06 ? 1 : Math.max(0, (end - progress) / 0.06);
      } else if (progress >= start && progress <= end) {
        const fadeIn = Math.min(1, (progress - start) / 0.06);
        const fadeOut = Math.min(1, (end - progress) / 0.06);
        opacity = Math.min(fadeIn, fadeOut);
      }
      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translateY(${((1 - opacity) * 14).toFixed(1)}px)`;
    });

    const uwProgress = Math.max(0, Math.min(1, (progress - 0.69) / 0.13));
    uwCard.style.opacity = uwProgress.toFixed(3);
    uwCard.style.transform = `translateY(${((1 - uwProgress) * 28).toFixed(1)}px)`;
    uwCard.classList.toggle("is-visible", uwProgress > 0.35);
  }

  function initScrollExperience() {
    window.addEventListener("resize", resizeCanvas, { passive: true });
    resizeCanvas();
    preloadFrames();

    if (prefersReducedMotion || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    // Use native hardware 60/120fps touch scrolling on mobile; smooth Lenis wheel on desktop
    const isTouchDevice =
      window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches;
    let lenis = null;
    if (!isTouchDevice && typeof Lenis !== "undefined") {
      lenis = new Lenis({
        lerp: 0.14,
        smoothWheel: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    const frameLerp = isTouchDevice ? 0.48 : 0.26;
    gsap.ticker.add(() => {
      currentFrameFloat += (targetFrameFloat - currentFrameFloat) * frameLerp;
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
