/**
 * Lặng Studio — Logic mở rộng cho trang cửa hàng (index.html)
 * Tự động đồng bộ seed.json / server.py vào localStorage nếu máy chưa có dữ liệu.
 */
(async function () {
  if (!window.LANG_STUDIO) return;
  const { KEYS, fetchState, bumpSync } = window.LANG_STUDIO;

  try {
    const hasLocal = localStorage.getItem(KEYS.PRODUCTS);
    if (!hasLocal) {
      const state = await fetchState();
      if (state) {
        if (state.products) localStorage.setItem(KEYS.PRODUCTS, JSON.stringify(state.products));
        if (state.vouchers) localStorage.setItem(KEYS.VOUCHERS, JSON.stringify(state.vouchers));
        if (state.site) localStorage.setItem(KEYS.SITE, JSON.stringify(state.site));
        bumpSync();
      }
    }
  } catch (e) {
    console.warn('Không thể nạp dữ liệu ban đầu:', e);
  }
})();
