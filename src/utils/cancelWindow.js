// Orders paid online can be cancelled for 24 hours. The server enforces the same rule.
export function cancelWindowClosed(order, now = Date.now()) {
  if (order?.paymentType !== 'prepaid' || order.paymentStatus !== 'success') return false
  return !(now - new Date(order.createdAt ?? NaN).getTime() <= 24 * 60 * 60 * 1000)
}
