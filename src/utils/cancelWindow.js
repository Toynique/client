// Orders can be cancelled for 24 hours, however they are paid. The server enforces the same rule.
export function cancelWindowClosed(order, now = Date.now()) {
  // An online order that was never paid for has no time limit.
  if (order?.paymentType === 'prepaid' && order.paymentStatus !== 'success') return false
  return !(now - new Date(order?.createdAt ?? NaN).getTime() <= 24 * 60 * 60 * 1000)
}

// Whether My orders offers the Cancel button. Within 24 hours it stays even after dispatch.
export function canShowCancel(order, now = Date.now()) {
  const current = String(order?.currentOrderStatus || '').toLowerCase()
  if (order?.returned?.at || current === 'cancelled' || current === 'delivered') return false
  if (!order?.orderStatus?.some(entry => entry.status === 'dispatched')) return true
  return !cancelWindowClosed(order, now)
}
