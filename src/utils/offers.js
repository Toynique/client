// The offer the welcome pop-up announces. Keep it in step with the server's utils/coupons.js.
export const OFFER = { code: 'WELCOME10', percent: 10, until: '2027-01-31T23:59:59.999+05:30', untilText: '31 January 2027' }

const KEY = 'tnOfferSeen'
const showsOn = path => path === '/' || path === '/products' || path.startsWith('/products/') || path.startsWith('/productview/')

// Each browser is greeted once per offer, and never in the middle of signing in or paying.
export function offerToShow(path, storage, now = new Date()) {
  if (!showsOn(path) || now > new Date(OFFER.until)) return null
  try { return storage.getItem(KEY) === OFFER.code ? null : OFFER } catch { return null }
}

export function rememberOffer(storage) {
  try { storage.setItem(KEY, OFFER.code) } catch { /* private browsing: it may greet again */ }
}
