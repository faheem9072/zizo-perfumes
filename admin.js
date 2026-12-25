(() => {
  if (!window.ZIZO_STORE) return;

  const $ = (id) => document.getElementById(id);
  const AUTH_SESSION_KEY = "zizo_atelier_auth_v1";
  const PASS_SALT = "zizo-atelier-v1::";
  let state = window.ZIZO_STORE.get();

  // Pure-JS SHA-256 so authentication works identically on https://, localhost, and file://
  function sha256Hex(ascii) {
    const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = "";
    const words = [];
    const utf8 = unescape(encodeURIComponent(ascii));
    const asciiBitLength = utf8.length * 8;
    const hash = (sha256Hex.h = sha256Hex.h || []);
    const k = (sha256Hex.k = sha256Hex.k || []);
    let primeCounter = k.length;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
      }
    }
    let msg = utf8 + "\x80";
    while ((msg.length % 64) - 56) msg += "\x00";
    for (let i = 0; i < msg.length; i++) {
      const j = msg.charCodeAt(i);
      if (j >> 8) return "";
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;
    const hCopy = hash.slice(0);
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = hCopy.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15];
        const w2 = w[i - 2];
        const a = hCopy[0];
        const e = hCopy[4];
        const temp1 =
          hCopy[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & hCopy[5]) ^ (~e & hCopy[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & hCopy[1]) ^ (a & hCopy[2]) ^ (hCopy[1] & hCopy[2]));
        hCopy.unshift((temp1 + temp2) | 0);
        hCopy.pop();
        hCopy[4] = (hCopy[4] + temp1) | 0;
      }
      for (let i = 0; i < 8; i++) hCopy[i] = (hCopy[i] + oldHash[i]) | 0;
    }
    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (hCopy[i] >> (j * 8)) & 255;
        result += (b < 16 ? 0 : "") + b.toString(16);
      }
    }
    return result;
  }

  function unlockConsole() {
    sessionStorage.setItem(AUTH_SESSION_KEY, "1");
    $("lockGate").hidden = true;
    $("adminHeader").hidden = false;
    $("adminMain").hidden = false;
    renderAll();
  }

  function lockConsole() {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    $("adminHeader").hidden = true;
    $("adminMain").hidden = true;
    $("lockGate").hidden = false;
    $("adminUserInput").value = "";
    $("adminPassInput").value = "";
    $("passError").hidden = true;
  }

  $("lockForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const enteredUser = $("adminUserInput").value.trim().toLowerCase();
    const enteredPass = $("adminPassInput").value;
    const expectedUserHash = state.adminUserHash;
    const expectedPassHash = state.adminPassHash;
    if (
      expectedUserHash &&
      expectedPassHash &&
      sha256Hex(PASS_SALT + enteredUser) === expectedUserHash &&
      sha256Hex(PASS_SALT + enteredPass) === expectedPassHash
    ) {
      $("passError").hidden = true;
      $("adminUserInput").value = "";
      $("adminPassInput").value = "";
      unlockConsole();
    } else {
      $("passError").hidden = false;
      $("adminPassInput").focus();
    }
  });

  $("lockBtn").addEventListener("click", lockConsole);

  function showToast(msg) {
    const t = $("adminToast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function updateStatusBadge() {
    const hasCustom = window.ZIZO_STORE.hasOverrides();
    $("syncStatus").textContent = hasCustom ? "Live Custom Edits Active" : "Default config.js Active";
  }

  function renderStats() {
    const heroP = state.products.find((p) => p.id === state.heroProductId);
    $("adminStats").innerHTML = `
      <div class="stat-chip"><strong>${state.products.length}</strong><span>Fragrances</span></div>
      <div class="stat-chip"><strong>${state.locations.length}</strong><span>Boutiques</span></div>
      <div class="stat-chip"><strong>${heroP ? heroP.name.split(" ")[0] : "—"}</strong><span>Hero Card</span></div>
    `;
  }

  // Compress uploaded photo cleanly in-browser to crisp 640x640 WebP/JPEG data URL
  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Could not read image"));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Invalid image file"));
        img.onload = () => {
          const maxDim = 680;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale));
          const h = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(img, 0, 0, w, h);
          let out = canvas.toDataURL("image/webp", 0.84);
          if (!out.startsWith("data:image/webp")) {
            out = canvas.toDataURL("image/jpeg", 0.84);
          }
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function saveState(msg = "Saved! Main website updated automatically.") {
    try {
      state = window.ZIZO_STORE.save(state);
      updateStatusBadge();
      renderStats();
      showToast(msg);
    } catch (err) {
      showToast("Storage full — download config.js or use smaller photos.");
    }
  }

  // ===== Render Tab 1: Products =====
  function renderProductsEditor() {
    const list = $("adminProductList");
    list.innerHTML = state.products
      .map((p, idx) => {
        const p50 = p.prices["50 ml"] ?? 0;
        const p100 = p.prices["100 ml"] ?? 0;
        const isHero = state.heroProductId === p.id;
        return `
          <article class="admin-card product-editor-card" data-idx="${idx}">
            <div class="product-photo-col">
              <div class="photo-preview-box">
                <img src="${p.image}" alt="${p.name}" id="prev-${idx}">
              </div>
              <div class="photo-actions">
                <label class="btn-teal-outline file-label">
                  Upload Photo
                  <input type="file" accept="image/*" data-upload-idx="${idx}" hidden>
                </label>
              </div>
              <label class="field">
                <span>Or Image Path / URL</span>
                <input type="text" value="${p.image}" data-field="image" data-idx="${idx}">
              </label>
              <label class="hero-pin-toggle">
                <input type="radio" name="heroProduct" value="${p.id}" ${isHero ? "checked" : ""}>
                <span>Feature on Underwater Hero Card</span>
              </label>
            </div>

            <div class="product-fields-col">
              <div class="product-card-top">
                <h3>${p.name || "Untitled Fragrance"}</h3>
                <button type="button" class="btn-danger" data-delete-idx="${idx}">Delete</button>
              </div>

              <div class="form-grid-3">
                <label class="field">
                  <span>Fragrance Name</span>
                  <input type="text" value="${p.name}" data-field="name" data-idx="${idx}">
                </label>
                <label class="field">
                  <span>Scent Family (Type)</span>
                  <input type="text" value="${p.type}" data-field="type" data-idx="${idx}">
                </label>
                <label class="field">
                  <span>Concentration</span>
                  <input type="text" value="${p.concentration}" data-field="concentration" data-idx="${idx}">
                </label>
                <label class="field">
                  <span>50 ml Price (₹)</span>
                  <input type="number" min="0" value="${p50}" data-price-size="50 ml" data-idx="${idx}">
                </label>
                <label class="field">
                  <span>100 ml Price (₹)</span>
                  <input type="number" min="0" value="${p100}" data-price-size="100 ml" data-idx="${idx}">
                </label>
                <label class="field">
                  <span>Longevity</span>
                  <input type="text" value="${p.longevity}" data-field="longevity" data-idx="${idx}">
                </label>
              </div>

              <div class="form-grid-2">
                <label class="field">
                  <span>Notes (shown on card)</span>
                  <input type="text" value="${p.notes}" data-field="notes" data-idx="${idx}">
                </label>
                <label class="field">
                  <span>Short Description</span>
                  <input type="text" value="${p.tagline || ""}" data-field="tagline" data-idx="${idx}">
                </label>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  $("adminProductList").addEventListener("input", (e) => {
    const idx = e.target.dataset.idx;
    if (idx === undefined) return;
    const p = state.products[Number(idx)];
    if (!p) return;

    if (e.target.dataset.field) {
      const f = e.target.dataset.field;
      p[f] = e.target.value;
      if (f === "image") {
        const prev = $(`prev-${idx}`);
        if (prev) prev.src = e.target.value;
      }
      if (f === "name") {
        const h3 = e.target.closest(".product-editor-card").querySelector("h3");
        if (h3) h3.textContent = e.target.value || "Untitled Fragrance";
      }
    } else if (e.target.dataset.priceSize) {
      p.prices[e.target.dataset.priceSize] = Number(e.target.value) || 0;
    }
  });

  $("adminProductList").addEventListener("change", async (e) => {
    if (e.target.name === "heroProduct") {
      state.heroProductId = e.target.value;
      saveState("Updated underwater hero featured fragrance!");
      return;
    }
    const uploadIdx = e.target.dataset.uploadIdx;
    if (uploadIdx !== undefined && e.target.files[0]) {
      try {
        const dataUrl = await compressImageFile(e.target.files[0]);
        const idx = Number(uploadIdx);
        state.products[idx].image = dataUrl;
        renderProductsEditor();
        saveState("Photo compressed & updated on live website!");
      } catch (err) {
        showToast(err.message);
      }
    }
  });

  $("adminProductList").addEventListener("click", (e) => {
    const delBtn = e.target.closest("[data-delete-idx]");
    if (!delBtn) return;
    if (state.products.length <= 1) {
      showToast("Keep at least 1 fragrance in the collection.");
      return;
    }
    const idx = Number(delBtn.dataset.deleteIdx);
    const removed = state.products.splice(idx, 1)[0];
    if (state.heroProductId === removed.id) {
      state.heroProductId = state.products[0].id;
    }
    renderProductsEditor();
    saveState(`Removed ${removed.name} from collection.`);
  });

  $("addProductBtn").addEventListener("click", () => {
    const id = "zizo-" + Date.now().toString(36);
    state.products.unshift({
      id,
      name: "New ZIZO Fragrance",
      type: "Oud",
      concentration: "Extrait 25%",
      image: "images/sea-breeze.webp",
      prices: { "50 ml": 1299, "100 ml": 2199 },
      tagline: "Crafted in the spirit of Parisian haute parfumerie.",
      notes: "Bergamot · Amber · White Musk",
      longevity: "12–14 Hours",
    });
    renderProductsEditor();
    saveState("Added new fragrance — customize details & photo below!");
  });

  // ===== Render Tab 2: Story & Collection Intro =====
  function renderStoryEditor() {
    $("storyEditorGrid").innerHTML = state.story
      .map(
        (beat, i) => `
          <article class="admin-card">
            <h3>Hero Beat ${i + 1}</h3>
            <label class="field">
              <span>Kicker Label</span>
              <input type="text" value="${beat.kicker}" data-story-idx="${i}" data-story-field="kicker">
            </label>
            <label class="field" style="margin-top:0.65rem">
              <span>Headline</span>
              <input type="text" value="${beat.title}" data-story-idx="${i}" data-story-field="title">
            </label>
            <label class="field" style="margin-top:0.65rem">
              <span>Subtitle</span>
              <textarea rows="3" data-story-idx="${i}" data-story-field="subtitle">${beat.subtitle}</textarea>
            </label>
          </article>
        `
      )
      .join("");

    $("collectionTitleInput").value = state.collectionTitle || "The collection";
    $("collectionSubtitleInput").value = state.collectionSubtitle || "";
  }

  $("storyEditorGrid").addEventListener("input", (e) => {
    const idx = e.target.dataset.storyIdx;
    const field = e.target.dataset.storyField;
    if (idx !== undefined && field) {
      state.story[Number(idx)][field] = e.target.value;
    }
  });

  $("collectionTitleInput").addEventListener("input", (e) => {
    state.collectionTitle = e.target.value;
  });
  $("collectionSubtitleInput").addEventListener("input", (e) => {
    state.collectionSubtitle = e.target.value;
  });

  // ===== Render Tab 3: Contact & Boutiques =====
  function renderContactEditor() {
    $("perfumerNameInput").value = state.perfumerName || "";
    $("perfumerTitleInput").value = state.perfumerTitle || "";
    $("freeShippingInput").value = state.freeShippingAbove || 1100;
    $("whatsappNumberInput").value = state.whatsappNumber || "";
    $("phoneDisplayInput").value = state.phoneDisplay || "";
    $("emailInput").value = state.email || "";
    $("instagramHandleInput").value = state.instagramHandle || "";
    $("instagramUrlInput").value = state.instagramUrl || "";
    renderLocationsEditor();
  }

  function renderLocationsEditor() {
    $("locationsEditor").innerHTML = state.locations
      .map(
        (loc, idx) => `
          <div class="location-row">
            <label class="field">
              <span>Branch Name</span>
              <input type="text" value="${loc.name}" data-loc-idx="${idx}" data-loc-field="name">
            </label>
            <label class="field">
              <span>Full Address</span>
              <input type="text" value="${loc.address}" data-loc-idx="${idx}" data-loc-field="address">
            </label>
            <button type="button" class="btn-danger" data-del-loc="${idx}">Remove</button>
          </div>
        `
      )
      .join("");
  }

  [
    ["perfumerNameInput", "perfumerName"],
    ["perfumerTitleInput", "perfumerTitle"],
    ["whatsappNumberInput", "whatsappNumber"],
    ["phoneDisplayInput", "phoneDisplay"],
    ["emailInput", "email"],
    ["instagramHandleInput", "instagramHandle"],
    ["instagramUrlInput", "instagramUrl"],
  ].forEach(([id, key]) => {
    $(id).addEventListener("input", (e) => {
      state[key] = e.target.value;
    });
  });

  $("freeShippingInput").addEventListener("input", (e) => {
    state.freeShippingAbove = Number(e.target.value) || 0;
  });

  $("locationsEditor").addEventListener("input", (e) => {
    const idx = e.target.dataset.locIdx;
    const field = e.target.dataset.locField;
    if (idx !== undefined && field) {
      state.locations[Number(idx)][field] = e.target.value;
    }
  });

  $("locationsEditor").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-del-loc]");
    if (!btn) return;
    state.locations.splice(Number(btn.dataset.delLoc), 1);
    renderLocationsEditor();
    saveState("Updated boutique locations.");
  });

  $("addLocationBtn").addEventListener("click", () => {
    state.locations.push({ name: "New Branch", address: "Kerala, India" });
    renderLocationsEditor();
  });

  // ===== Tab Switching =====
  document.querySelector(".admin-tabs").addEventListener("click", (e) => {
    const pill = e.target.closest("[data-tab]");
    if (!pill) return;
    const tab = pill.dataset.tab;
    document.querySelectorAll(".tab-pill").forEach((b) => b.classList.toggle("is-on", b === pill));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("is-on", p.id === `tab-${tab}`));
  });

  // ===== Save, Export, GitHub Publish & Reset =====
  $("saveAllBtn").addEventListener("click", () => saveState());

  $("downloadConfigBtn").addEventListener("click", () => {
    const content = window.ZIZO_STORE.buildConfigJs(state);
    const blob = new Blob([content], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "config.js";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Downloaded updated config.js!");
  });

  $("exportJsonBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "zizo-store-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported JSON backup.");
  });

  $("importJsonInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        state = { ...window.ZIZO_STORE.getDefaults(), ...parsed };
        renderAll();
        saveState("Imported backup & updated live website!");
      } catch {
        showToast("Invalid JSON backup file.");
      }
    };
    reader.readAsText(file);
  });

  $("resetDefaultBtn").addEventListener("click", () => {
    if (!confirm("Reset all products, photos, and settings back to config.js defaults?")) return;
    state = window.ZIZO_STORE.reset();
    renderAll();
    updateStatusBadge();
    renderStats();
    showToast("Reset to default config.js!");
  });

  $("publishGithubBtn").addEventListener("click", async () => {
    const token = $("ghTokenInput").value.trim();
    if (!token) {
      showToast("Paste your GitHub Personal Access Token first.");
      return;
    }
    const api = "https://api.github.com/repos/faheem9072/zizo-perfumes/contents/config.js";
    try {
      showToast("Publishing config.js to GitHub...");
      const metaRes = await fetch(api, {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
      });
      if (!metaRes.ok) throw new Error("GitHub auth or repo read failed");
      const meta = await metaRes.json();

      const jsText = window.ZIZO_STORE.buildConfigJs(state);
      const b64 = btoa(unescape(encodeURIComponent(jsText)));
      const putRes = await fetch(api, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/vnd.github+json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: "Update ZIZO store data via Atelier Admin",
          content: b64,
          sha: meta.sha,
          branch: "main",
        }),
      });
      if (!putRes.ok) throw new Error("GitHub publish failed");
      showToast("Published config.js to GitHub! Pages will rebuild in ~30s.");
    } catch (err) {
      showToast(err.message);
    }
  });

  $("updatePassBtn").addEventListener("click", () => {
    const nextUser = $("newAdminUserInput").value.trim().toLowerCase();
    const nextPass = $("newAdminPassInput").value;
    if (!nextUser && !nextPass) {
      showToast("Enter a new User ID or Password.");
      return;
    }
    if (nextUser) {
      if (nextUser.length < 3) {
        showToast("User ID must be at least 3 characters.");
        return;
      }
      state.adminUserHash = sha256Hex(PASS_SALT + nextUser);
      $("newAdminUserInput").value = "";
    }
    if (nextPass) {
      if (nextPass.length < 6) {
        showToast("Password must be at least 6 characters.");
        return;
      }
      state.adminPassHash = sha256Hex(PASS_SALT + nextPass);
      $("newAdminPassInput").value = "";
    }
    saveState("Admin credentials updated (hashed securely).");
  });

  function renderAll() {
    renderProductsEditor();
    renderStoryEditor();
    renderContactEditor();
    renderStats();
    updateStatusBadge();
  }

  if (sessionStorage.getItem(AUTH_SESSION_KEY) === "1") {
    unlockConsole();
  }
})();
