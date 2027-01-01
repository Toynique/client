// The offer the welcome pop-up announces. Keep it in step with the server's utils/coupons.js.
export const OFFER = { code: 'WELCOME10', percent: 10, until: '2027-01-31T23:59:59.999+05:30', untilText: '31 January 2027' }

const KEY = 'tnOfferSeen'
const showsOn = path => path === '/' || path === '/products' || path.startsWith('/products/') || path.startsWith('/productview/')

// Each browser is greeted once a day, and never in the middle of signing in or paying.
// The day is the visitor's own calendar day.
const seenMark = now => `${OFFER.code}|${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`

export function offerToShow(path, storage, now = new Date()) {
  if (!showsOn(path) || now > new Date(OFFER.until)) return null
  try { return storage.getItem(KEY) === seenMark(now) ? null : OFFER } catch { return null }
}

export function rememberOffer(storage, now = new Date()) {
  try { storage.setItem(KEY, seenMark(now)) } catch { /* private browsing: it may greet again */ }
}
