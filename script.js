// ===== Ivide maathram edit cheythaal mathi (Edit WhatsApp number, shipping & products here) =====
const WHATSAPP = "91XXXXXXXXXX"; // Replace with your WhatsApp number (with country code, no +)
const FREE_SHIPPING_ABOVE = 1100;
const STANDARD_SHIPPING = 90;

const PRODUCTS = [
  {
    id: "royal-oud",
    name: "Royal Oud",
    type: "Oud",
    concentration: "Extrait 25%",
    color: "#6b2f14",
    image: "images/royal-oud.jpg",
    prices: { "50 ml": 1499, "100 ml": 2499 },
    tagline: "Smoked agarwood draped in warm saffron and aged cedar.",
    story: "An opulent evening statement inspired by Parisian leather ateliers and rare Cambodian oud reserves.",
    topNotes: "Kashmiri Saffron, Pink Pepper",
    heartNotes: "Smoked Agarwood, Bulgarian Rose",
    baseNotes: "Dark Amber, Atlas Cedar, Musk",
    longevity: "14–16 Hours",
    sillage: "Bold & Commanding",
  },
  {
    id: "amber-nights",
    name: "Amber Nights",
    type: "Amber",
    concentration: "Extrait 25%",
    color: "#d98a2b",
    image: "images/amber-nights.jpg",
    prices: { "50 ml": 1299, "100 ml": 2199 },
    tagline: "Molten golden benzoin softened by Madagascar vanilla.",
    story: "Luminous, sensual, and enveloping — crafted for velvet evenings and festive gatherings.",
    topNotes: "Mandarin Peel, Cinnamon Bark",
    heartNotes: "Golden Labdanum, Benzoin Resin",
    baseNotes: "Madagascar Vanilla, Roasted Tonka",
    longevity: "12–14 Hours",
    sillage: "Warm & Enveloping",
  },
  {
    id: "sea-breeze",
    name: "Sea Breeze",
    type: "Fresh",
    concentration: "Extrait 22%",
    color: "#2a9d9a",
    image: "images/sea-breeze.jpg",
    prices: { "50 ml": 999, "100 ml": 1699 },
    tagline: "Crisp Calabrian bergamot over salted driftwood and neroli.",
    story: "Effortless coastal clarity engineered to stay crisp and refreshing even in tropical heat.",
    topNotes: "Calabrian Bergamot, Crushed Mint",
    heartNotes: "Mediterranean Neroli, Sea Salt",
    baseNotes: "White Cedar, Mineral Ambroxan",
    longevity: "9–11 Hours",
    sillage: "Clean & Airy",
  },
  {
    id: "rose-veil",
    name: "Rose Veil",
    type: "Floral",
    concentration: "Extrait 25%",
    color: "#c4546f",
    image: "images/rose-veil.jpg",
    prices: { "50 ml": 1199, "100 ml": 1999 },
    tagline: "Dewy Damask rose petals veiled in cashmere musk.",
    story: "A modern Parisian floral — never powdery, elevated with spiced lychee and silky white woods.",
    topNotes: "Spiced Lychee, White Bergamot",
    heartNotes: "Damask Rose, Peony Silk",
    baseNotes: "Cashmere Musk, Soft Sandalwood",
    longevity: "11–13 Hours",
    sillage: "Graceful & Radiant",
  },
  {
    id: "velvet-saffron",
    name: "Velvet Saffron",
    type: "Spiced",
    concentration: "Extrait 25%",
    color: "#9e3322",
    image: "images/velvet-saffron.jpg",
    prices: { "50 ml": 1399, "100 ml": 2349 },
    tagline: "Crimson saffron threads laced with cardamom and dark woods.",
    story: "Rich, magnetic, and spiced to perfection — bridging Malabar heritage with French perfumery.",
    topNotes: "Red Saffron, Green Cardamom",
    heartNotes: "Nutmeg Blossom, Suede Accord",
    baseNotes: "Mysore Sandalwood, Black Amber",
    longevity: "13–15 Hours",
    sillage: "Intoxicating & Rich",
  },
  {
    id: "nocturne-musk",
    name: "Nocturne Musk",
    type: "Musk",
    concentration: "Extrait 25%",
    color: "#d4c3a3",
    image: "images/nocturne-musk.jpg",
    prices: { "50 ml": 1249, "100 ml": 2099 },
    tagline: "Second-skin Parisian white musk with powdery iris butter.",
    story: "Understated quiet luxury — melts seamlessly into skin chemistry for an unforgettable close aura.",
    topNotes: "White Pear, Aldehydic Mist",
    heartNotes: "Florentine Iris, Jasmine Tea",
    baseNotes: "Parisian White Musk, Ambergris",
    longevity: "12–14 Hours",
    sillage: "Intimate & Silky",
  },
];

// ===== Application State & Helpers =====
const $ = (id) => document.getElementById(id);
const rs = (n) => "₹" + Number(n).toLocaleString("en-IN");
const STORAGE_KEY = "zizo_bag_v1";

let activeType = "All";
let activeSort = "featured";
let selectedMood = "evening";
let selectedAccord = "oud";
const selectedSizes = Object.fromEntries(PRODUCTS.map((p) => [p.id, "50 ml"]));
let cart = loadCart();

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // ignore storage limits
  }
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[m]));
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2600);
}

// ===== Render Filters & Collection Grid =====
function renderFilters() {
  const types = ["All", ...new Set(PRODUCTS.map((p) => p.type))];
  $("filters").innerHTML = types
    .map((t) => `<button type="button" class="${t === activeType ? "on" : ""}" data-type="${t}">${t}</button>`)
    .join("");

  $("filters").querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeType = btn.dataset.type;
      renderFilters();
      renderGrid();
    });
  });
}

function getFilteredProducts() {
  let list = PRODUCTS.filter((p) => activeType === "All" || p.type === activeType);
  if (activeSort === "low") {
    list = [...list].sort((a, b) => a.prices["50 ml"] - b.prices["50 ml"]);
  } else if (activeSort === "high") {
    list = [...list].sort((a, b) => b.prices["50 ml"] - a.prices["50 ml"]);
  }
  return list;
}

function renderBottleVisual(p) {
  if (p.image) {
    return `<img src="${escapeHtml(p.image)}" alt="ZIZO ${escapeHtml(p.name)} Extrait de Parfum bottle" loading="lazy">`;
  }
  return `<div class="css-bottle-wrap"><div class="bottle" style="--liquid:${p.color}"><span>${escapeHtml(p.type)}</span></div></div>`;
}

function renderGrid() {
  const list = getFilteredProducts();
  $("grid").innerHTML = list
    .map((p) => {
      const size = selectedSizes[p.id] || "50 ml";
      const price = p.prices[size];
      const notes = p.topNotes.split(",").concat(p.baseNotes.split(",")[0]).slice(0, 3);
      return `
        <article class="card" data-id="${p.id}">
          <div class="card-media" data-action="quickview" data-id="${p.id}" role="button" tabindex="0" aria-label="View olfactory notes for ${escapeHtml(p.name)}">
            ${renderBottleVisual(p)}
            <span class="card-badge">${escapeHtml(p.type)}</span>
            <span class="card-conc">${escapeHtml(p.concentration)}</span>
          </div>
          <div class="card-body">
            <div class="card-top-row">
              <h3>${escapeHtml(p.name)}</h3>
              <span class="card-price">${rs(price)}</span>
            </div>
            <p class="card-desc">${escapeHtml(p.tagline)}</p>
            <div class="note-chips">
              ${notes.map((n) => `<span>${escapeHtml(n.trim())}</span>`).join("")}
            </div>
            <div class="size-row">
              <span class="size-label">Volume</span>
              <div class="size-switch">
                ${Object.keys(p.prices)
                  .map(
                    (sz) =>
                      `<button type="button" class="size-btn ${sz === size ? "on" : ""}" data-action="size" data-id="${p.id}" data-size="${sz}">${sz}</button>`
                  )
                  .join("")}
              </div>
            </div>
            <div class="card-actions">
              <button type="button" class="btn-card-add" data-action="add" data-id="${p.id}">Add to Bag</button>
              <button type="button" class="btn-card-notes" data-action="quickview" data-id="${p.id}">Notes</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

// Event delegation for Product Grid
$("grid").addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;
  const { action, id, size } = target.dataset;
  if (action === "size") {
    selectedSizes[id] = size;
    renderGrid();
  } else if (action === "add") {
    addToCart(id, selectedSizes[id] || "50 ml");
  } else if (action === "quickview") {
    openProductModal(id);
  }
});

$("grid").addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    const media = e.target.closest(".card-media[data-id]");
    if (media) {
      e.preventDefault();
      openProductModal(media.dataset.id);
    }
  }
});

$("sortSelect").addEventListener("change", (e) => {
  activeSort = e.target.value;
  renderGrid();
});

// ===== Product Quick-View Modal =====
function openProductModal(id) {
  const p = PRODUCTS.find((item) => item.id === id);
  if (!p) return;
  let modalSize = selectedSizes[p.id] || "50 ml";

  const drawModal = () => {
    const price = p.prices[modalSize];
    $("productModalBody").innerHTML = `
      <div>
        ${
          p.image
            ? `<img src="${escapeHtml(p.image)}" alt="ZIZO ${escapeHtml(p.name)}" class="modal-image">`
            : `<div class="modal-image css-bottle-wrap"><div class="bottle" style="--liquid:${p.color}"><span>${escapeHtml(p.type)}</span></div></div>`
        }
      </div>
      <div class="modal-meta">
        <p class="section-kicker" style="margin-bottom:0">${escapeHtml(p.type)} &bull; ${escapeHtml(p.concentration)}</p>
        <h2 id="modalTitle">${escapeHtml(p.name)}</h2>
        <p style="color:var(--text-muted);font-size:0.95rem">${escapeHtml(p.story)}</p>

        <div class="pyramid">
          <div><strong>Top Notes</strong><span>${escapeHtml(p.topNotes)}</span></div>
          <div><strong>Heart Notes</strong><span>${escapeHtml(p.heartNotes)}</span></div>
          <div><strong>Base Notes</strong><span>${escapeHtml(p.baseNotes)}</span></div>
        </div>

        <div class="longevity-row">
          <span>Longevity: <strong style="color:var(--gold-bright)">${escapeHtml(p.longevity)}</strong></span>
          <span>Sillage: <strong style="color:var(--gold-bright)">${escapeHtml(p.sillage)}</strong></span>
        </div>

        <div class="size-row" style="margin-top:0.35rem;margin-bottom:0.4rem">
          <span class="size-label">Select Size</span>
          <div class="size-switch">
            ${Object.keys(p.prices)
              .map(
                (sz) =>
                  `<button type="button" class="size-btn ${sz === modalSize ? "on" : ""}" data-modal-size="${sz}">${sz} — ${rs(p.prices[sz])}</button>`
              )
              .join("")}
          </div>
        </div>

        <button type="button" class="btn btn-gold btn-full" id="modalAddBtn">Add ${modalSize} to Bag &mdash; ${rs(price)}</button>
      </div>
    `;

    $("productModalBody").querySelectorAll("[data-modal-size]").forEach((btn) => {
      btn.addEventListener("click", () => {
        modalSize = btn.dataset.modalSize;
        selectedSizes[p.id] = modalSize;
        drawModal();
        renderGrid();
      });
    });

    $("modalAddBtn").addEventListener("click", () => {
      addToCart(p.id, modalSize);
      $("productModal").close();
    });
  };

  drawModal();
  $("productModal").showModal();
}

$("closeProductModal").addEventListener("click", () => $("productModal").close());
$("productModal").addEventListener("click", (e) => {
  if (e.target === $("productModal")) $("productModal").close();
});

// ===== Interactive Scent Finder =====
const FINDER_MAP = {
  "evening|oud": { id: "royal-oud", reason: "Built for grand evenings — smoked Cambodian oud and saffron leave an unmistakable royal trail." },
  "evening|amber": { id: "amber-nights", reason: "Molten benzoin and roasted tonka glow effortlessly under evening lights." },
  "evening|fresh": { id: "nocturne-musk", reason: "Airy Parisian white musk and iris butter offer refined freshness after dusk." },
  "evening|floral": { id: "velvet-saffron", reason: "Spiced crimson saffron with suede and sandalwood commands any evening room." },
  "daily|oud": { id: "velvet-saffron", reason: "Balanced cardamom and Mysore sandalwood give daily presence without overpowering." },
  "daily|amber": { id: "nocturne-musk", reason: "Silky second-skin musk and iris make an effortless, polished everyday signature." },
  "daily|fresh": { id: "sea-breeze", reason: "Calabrian bergamot and sea salt keep you sharp and refreshed through long workdays." },
  "daily|floral": { id: "rose-veil", reason: "Spiced lychee and Damask rose bring radiant elegance to daytime wear." },
  "coastal|oud": { id: "sea-breeze", reason: "Mineral ambroxan and white cedar keep woodiness crisp under coastal sun." },
  "coastal|amber": { id: "sea-breeze", reason: "Breezy neroli and white cedar shine cleanly in warm, humid climates." },
  "coastal|fresh": { id: "sea-breeze", reason: "Our purest sunlit creation — bright citrus mist anchored in salted driftwood." },
  "coastal|floral": { id: "rose-veil", reason: "Dewy rose and white bergamot bloom gracefully in sea air." },
  "intimate|oud": { id: "royal-oud", reason: "Up close, the aged cedar and warm saffron soften into a hypnotic skin scent." },
  "intimate|amber": { id: "amber-nights", reason: "Madagascar vanilla and golden resin create warm, lingering closeness." },
  "intimate|fresh": { id: "nocturne-musk", reason: "Whisper-soft white musk and iris butter made for quiet, memorable moments." },
  "intimate|floral": { id: "rose-veil", reason: "Velvet cashmere musk wraps Damask rose into a tender, intimate embrace." },
};

function renderFinderResult() {
  const match = FINDER_MAP[`${selectedMood}|${selectedAccord}`] || FINDER_MAP["evening|oud"];
  const p = PRODUCTS.find((item) => item.id === match.id) || PRODUCTS[0];
  $("finderResult").innerHTML = `
    <img src="${escapeHtml(p.image)}" alt="Recommended ZIZO ${escapeHtml(p.name)}" class="finder-img">
    <div>
      <p class="finder-match-kicker">Your Bespoke Match &bull; ${escapeHtml(p.type)}</p>
      <h3>${escapeHtml(p.name)}</h3>
      <p class="finder-reason">${escapeHtml(match.reason)}</p>
      <p class="finder-notes-line">${escapeHtml(p.topNotes)} &rarr; ${escapeHtml(p.baseNotes)}</p>
      <div class="finder-cta-row">
        <button type="button" class="btn btn-gold" id="finderAddBtn">Add 50 ml &mdash; ${rs(p.prices["50 ml"])}</button>
        <button type="button" class="btn btn-outline" id="finderNotesBtn">Inspect Pyramid</button>
      </div>
    </div>
  `;

  $("finderAddBtn").addEventListener("click", () => addToCart(p.id, "50 ml"));
  $("finderNotesBtn").addEventListener("click", () => openProductModal(p.id));
}

$("moodOptions").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-mood]");
  if (!btn) return;
  selectedMood = btn.dataset.mood;
  $("moodOptions").querySelectorAll(".finder-chip").forEach((c) => c.classList.toggle("on", c === btn));
  renderFinderResult();
});

$("accordOptions").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-accord]");
  if (!btn) return;
  selectedAccord = btn.dataset.accord;
  $("accordOptions").querySelectorAll(".finder-chip").forEach((c) => c.classList.toggle("on", c === btn));
  renderFinderResult();
});

// ===== Shopping Bag & WhatsApp Checkout =====
function addToCart(productId, size = "50 ml") {
  const key = `${productId}__${size}`;
  cart[key] = (cart[key] || 0) + 1;
  saveCart();
  drawCart();
  const p = PRODUCTS.find((item) => item.id === productId);
  if (p) showToast(`Added ${p.name} (${size}) to your bag`);
}

function updateQty(key, delta) {
  if (!cart[key]) return;
  cart[key] += delta;
  if (cart[key] <= 0) delete cart[key];
  saveCart();
  drawCart();
}

function drawCart() {
  const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
  let totalCount = 0;
  let subtotal = 0;

  const itemsHtml = entries
    .map(([key, qty]) => {
      const [id, size] = key.split("__");
      const p = PRODUCTS.find((item) => item.id === id);
      if (!p) return "";
      const unitPrice = p.prices[size] || p.prices["50 ml"];
      totalCount += qty;
      subtotal += unitPrice * qty;
      return `
        <li class="cart-item">
          <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="cart-thumb">
          <div class="cart-item-info">
            <h4>${escapeHtml(p.name)}</h4>
            <p class="cart-item-meta">${escapeHtml(size)} &bull; ${rs(unitPrice)}</p>
            <div class="qty-bar">
              <button type="button" class="qty-btn" data-cart-action="dec" data-key="${escapeHtml(key)}" aria-label="Decrease quantity">&minus;</button>
              <span>${qty}</span>
              <button type="button" class="qty-btn" data-cart-action="inc" data-key="${escapeHtml(key)}" aria-label="Increase quantity">+</button>
            </div>
          </div>
          <div class="cart-item-right">
            <strong>${rs(unitPrice * qty)}</strong>
            <button type="button" class="remove-btn" data-cart-action="rem" data-key="${escapeHtml(key)}">Remove</button>
          </div>
        </li>
      `;
    })
    .join("");

  $("count").textContent = totalCount;
  $("items").innerHTML = itemsHtml || `<li class="cart-empty">Your bag is empty. Explore the ZIZO collection to select your fragrance.</li>`;

  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_ABOVE ? 0 : STANDARD_SHIPPING;
  const grandTotal = subtotal + shipping;

  $("subtotal").textContent = rs(subtotal);
  $("shippingCost").textContent = subtotal === 0 ? "—" : shipping === 0 ? "Complimentary" : rs(shipping);
  $("total").textContent = rs(grandTotal);
  $("order").disabled = entries.length === 0;
  $("cartExtras").style.display = entries.length ? "grid" : "none";

  // Shipping progress bar
  const pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_ABOVE) * 100));
  $("shippingBar").style.width = `${pct}%`;
  if (subtotal === 0) {
    $("shippingText").textContent = `Complimentary India shipping on orders above ${rs(FREE_SHIPPING_ABOVE)}`;
  } else if (subtotal < FREE_SHIPPING_ABOVE) {
    $("shippingText").textContent = `Add ${rs(FREE_SHIPPING_ABOVE - subtotal)} more for complimentary shipping`;
  } else {
    $("shippingText").textContent = "Complimentary pan-India shipping unlocked";
  }
}

$("items").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cart-action]");
  if (!btn) return;
  const { cartAction, key } = btn.dataset;
  if (cartAction === "inc") updateQty(key, 1);
  else if (cartAction === "dec") updateQty(key, -1);
  else if (cartAction === "rem") {
    delete cart[key];
    saveCart();
    drawCart();
  }
});

// Cart Drawer Controls
const openBag = () => $("cart").showModal();
$("openCart").addEventListener("click", openBag);
$("openCartFooter").addEventListener("click", openBag);
$("close").addEventListener("click", () => $("cart").close());
$("cart").addEventListener("click", (e) => {
  if (e.target === $("cart")) $("cart").close();
});

// WhatsApp Checkout
$("order").addEventListener("click", () => {
  const entries = Object.entries(cart).filter(([, qty]) => qty > 0);
  if (!entries.length) return;

  let subtotal = 0;
  const lines = entries.map(([key, qty]) => {
    const [id, size] = key.split("__");
    const p = PRODUCTS.find((item) => item.id === id);
    const unit = p ? p.prices[size] || p.prices["50 ml"] : 0;
    subtotal += unit * qty;
    return `• ${p ? p.name : id} (${size}) × ${qty} = ${rs(unit * qty)}`;
  });

  const shipping = subtotal >= FREE_SHIPPING_ABOVE ? 0 : STANDARD_SHIPPING;
  const total = subtotal + shipping;
  const customer = $("customerInfo").value.trim();
  const gift = $("giftNote").value.trim();

  let msg = `*ZIZO — The Luxury Perfume Order*\n\n${lines.join("\n")}\n\n`;
  msg += `Subtotal: ${rs(subtotal)}\n`;
  msg += `Shipping: ${shipping === 0 ? "Complimentary" : rs(shipping)}\n`;
  msg += `*Total: ${rs(total)}*`;
  if (customer) msg += `\n\nCustomer: ${customer}`;
  if (gift) msg += `\nGift Note: "${gift}"`;

  window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});

// WhatsApp Concierge Links
const conciergeUrl = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent("Hello ZIZO Atelier, I would love a fragrance recommendation.")}`;
["wa", "headerWa", "footerWa"].forEach((id) => {
  const el = $(id);
  if (el) el.href = conciergeUrl;
});

// Mobile Drawer
const mobileDrawer = $("mobileDrawer");
const toggleMobile = (open) => {
  mobileDrawer.classList.toggle("open", open);
  mobileDrawer.setAttribute("aria-hidden", String(!open));
  $("openMobileMenu").setAttribute("aria-expanded", String(open));
};

$("openMobileMenu").addEventListener("click", () => toggleMobile(true));
$("closeMobileMenu").addEventListener("click", () => toggleMobile(false));
mobileDrawer.addEventListener("click", (e) => {
  if (e.target === mobileDrawer || e.target.classList.contains("mobile-nav-link")) {
    toggleMobile(false);
  }
});

// Init
$("year").textContent = new Date().getFullYear();
renderFilters();
renderGrid();
renderFinderResult();
drawCart();
