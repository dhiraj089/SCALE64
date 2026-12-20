export const STORAGE_KEYS = {
  CART: 'scale64_cart_v1',
  WISHLIST: 'scale64_wishlist_v1',
  COUPON: 'scale64_coupon_v1',
  ADDRESSES: 'scale64_addresses_v1',
  LAST_ORDER: 'scale64_last_order_v1',
};

export function readStorage(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}
