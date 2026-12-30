/**
 * Lặng Studio — Logic mở rộng cho trang quản trị (admin.html)
 * Hỗ trợ sao lưu dữ liệu localStorage sang server.py (seed.json).
 */
(function () {
  if (!window.LANG_STUDIO) return;
  const { KEYS, syncToServer } = window.LANG_STUDIO;

  function collectLocalState() {
    const parse = (k, fallback) => {
      try {
        const raw = localStorage.getItem(k);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    };
    return {
      site: parse(KEYS.SITE, {}),
      products: parse(KEYS.PRODUCTS, []),
      vouchers: parse(KEYS.VOUCHERS, []),
      orders: parse(KEYS.ORDERS, []),
      messages: parse(KEYS.MESSAGES, [])
    };
  }

  window.pushLangStudioStateToServer = function () {
    return syncToServer(collectLocalState());
  };
})();
