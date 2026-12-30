/**
 * Lặng Studio — Các hằng số, hàm tiện ích & đồng bộ dùng chung giữa index.html và admin.html
 */
window.LANG_STUDIO = (function () {
  const KEYS = {
    PRODUCTS: 'lang_studio_v2_products',
    ORDERS: 'lang_studio_v2_orders',
    VOUCHERS: 'lang_studio_v2_vouchers',
    SITE: 'lang_studio_v2_site',
    REV: 'lang_studio_v2_rev',
    PING: 'lang_studio_v2_ping',
    CART: 'lang_studio_v2_cart',
    MESSAGES: 'lang_studio_v2_messages',
    COMMENTS: 'lang_studio_v2_comments',
    ADMIN_PASS: 'lang_studio_v2_admin_pass'
  };

  const PRESET_COLORS = [
    { name: 'Kem Ivory', hex: '#f8f4ec' },
    { name: 'Đỏ rượu Oxblood', hex: '#6b1822' },
    { name: 'Nâu Espresso', hex: '#241916' },
    { name: 'Vàng cổ', hex: '#b38b47' },
    { name: 'Đen Obsidian', hex: '#1b1513' }
  ];

  const API_BASE = '/api';
  let channel = null;
  try { channel = new BroadcastChannel('lang_studio_v2_channel'); } catch (e) {}

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  function tien(n) {
    return Number(n || 0).toLocaleString('vi-VN') + '₫';
  }

  function safeImgSrc(raw) {
    const s = String(raw || '').trim();
    if (/^(https?:\/\/|data:image\/|blob:|\.?\/)/i.test(s)) return s;
    return '';
  }

  function bumpSync() {
    const rev = String(Date.now());
    try {
      localStorage.setItem(KEYS.REV, rev);
      localStorage.setItem(KEYS.PING, rev);
      channel && channel.postMessage({ type: 'sync', rev });
    } catch (e) {}
    return rev;
  }

  async function fetchState() {
    try {
      const res = await fetch(`${API_BASE}/state`);
      if (res.ok) return await res.json();
    } catch (e) {}
    try {
      const res = await fetch('./seed.json');
      if (res.ok) return await res.json();
    } catch (e) {}
    return null;
  }

  async function syncToServer(payload) {
    try {
      await fetch(`${API_BASE}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } catch (e) {}
  }

  return { KEYS, PRESET_COLORS, API_BASE, esc, tien, safeImgSrc, bumpSync, fetchState, syncToServer };
})();
