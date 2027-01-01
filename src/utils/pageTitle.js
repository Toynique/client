// Titles for pages that do not set their own from their content.
const TITLES = {
  '/products': 'Shop all toys', '/cart': 'Your cart', '/my-cart': 'Your cart', '/checkout': 'Checkout',
  '/profile': 'Your account', '/wishlist': 'Your wishlist', '/login': 'Log in', '/signup': 'Create an account',
  '/forgot-password': 'Reset your password', '/privacy-policy': 'Privacy Policy', '/term': 'Terms of Service',
  '/refund-cancellation': 'Cancellation and Refund Policy', '/shipping-policy': 'Shipping Policy',
  '/payment-failed': 'Payment failed',
}
const PREFIXES = [['/order-confirmed/', 'Order confirmed'], ['/quick-buy/', 'Checkout'], ['/products/', 'Shop toys']]

export function pageTitle(path) {
  const name = TITLES[path.replace(/\/+$/, '')] || PREFIXES.find(([start]) => path.startsWith(start))?.[1]
  return name ? `${name} | Toynique™` : null
}
