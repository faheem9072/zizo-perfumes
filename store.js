// =====================================================================
// ZIZO Dynamic Store Sync Layer (LocalStorage + BroadcastChannel)
// =====================================================================
(() => {
  const STORAGE_KEY = "zizo_live_store_v1";
  const CHANNEL_NAME = "zizo_store_sync";
  const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel(CHANNEL_NAME) : null;

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getDefaults() {
    return clone(window.ZIZO_CONFIG || {});
  }

  function get() {
    const base = getDefaults();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return base;
      const saved = JSON.parse(raw);
      return {
        ...base,
        ...saved,
        frames: base.frames, // always keep canonical frame sequence config
        story: Array.isArray(saved.story) && saved.story.length === 3 ? saved.story : base.story,
        locations: Array.isArray(saved.locations) ? saved.locations : base.locations,
        products: Array.isArray(saved.products) ? saved.products : base.products,
      };
    } catch {
      return base;
    }
  }

  function hasOverrides() {
    try {
      return Boolean(localStorage.getItem(STORAGE_KEY));
    } catch {
      return false;
    }
  }

  function save(data) {
    const payload = clone(data);
    delete payload.frames;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    if (channel) channel.postMessage({ type: "sync", ts: Date.now() });
    return get();
  }

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    if (channel) channel.postMessage({ type: "reset", ts: Date.now() });
    return get();
  }

  function subscribe(callback) {
    if (channel) {
      channel.addEventListener("message", () => callback(get()));
    }
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) callback(get());
    });
  }

  function buildConfigJs(data) {
    const full = {
      ...getDefaults(),
      ...clone(data),
      frames: getDefaults().frames,
    };
    return (
      "// =====================================================================\n" +
      "// ZIZO — Store Configuration (Exported from ZIZO Atelier Admin)\n" +
      "// =====================================================================\n\n" +
      "window.ZIZO_CONFIG = " +
      JSON.stringify(full, null, 2) +
      ";\n"
    );
  }

  window.ZIZO_STORE = {
    STORAGE_KEY,
    get,
    getDefaults,
    hasOverrides,
    save,
    reset,
    subscribe,
    buildConfigJs,
  };
})();
