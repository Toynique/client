export function checkoutPath(path) {
  return typeof path === 'string' && /^\/(cart|quick-buy\/[a-f0-9]{24}|order-confirmed\/\d+)$/i.test(path) ? path : '';
}

export function checkoutLogin(path, expired = false) {
  const query = new URLSearchParams({ returnTo: checkoutPath(path) || '/cart' });
  if (expired) query.set('expired', '1');
  return '/login?' + query.toString();
}

// A delayed response from an old session must not invalidate a newer login.
export function recoverSession(error, api, location, storage) {
  if (error?.response?.status !== 401) return;
  const token = storage.getItem('usertoken');
  const sent = error.config?.headers?.Authorization;
  if (!token || sent !== 'Bearer ' + token) return;
  const target = new URL(error.config.url, location.origin);
  if (target.origin !== new URL(api).origin ||
      !/^\/(user\/profile$|api\/(address|order)(\/|$)|cart(\/|$)|wishlist(\/|$))/.test(target.pathname)) return;

  for (const key of ['usertoken', 'userdata', 'guestUser', 'userLoginData']) storage.removeItem(key);
  const verification = target.pathname.match(/^\/api\/order\/razorpay\/verify\/(\d+)$/);
  const path = verification ? '/order-confirmed/' + verification[1] : checkoutPath(location.pathname);
  if (path) return checkoutLogin(path, true);
  if (location.pathname === '/checkout') return guestReturn(location.search);
}

export async function restoreGuestSession(storage, loadProfile) {
  const token = storage.getItem('usertoken');
  if (!token) return null;
  const profile = await loadProfile(token);
  return profile?._id && token === storage.getItem('usertoken') ? { token, profile } : null;
}

export function guestReturn(search) {
  const id = new URLSearchParams(search).get('productId');
  return '/checkout?expired=1' + (/^[a-f0-9]{24}$/i.test(id || '') ? '&productId=' + id : '');
}
