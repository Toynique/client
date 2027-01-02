// Orders paid online can be cancelled for 24 hours. The server enforces the same rule.
export function cancelWindowClosed(order, now = Date.now()) {
  if (order?.paymentType !== 'prepaid' || order.paymentStatus !== 'success') return false
  return !(now - new Date(order.createdAt ?? NaN).getTime() <= 24 * 60 * 60 * 1000)
}

// Whether My orders offers the Cancel button. Paid orders keep their 24 hours even after dispatch; others stop at dispatch.
export function canShowCancel(order, now = Date.now()) {
  const current = String(order?.currentOrderStatus || '').toLowerCase()
  if (order?.returned?.at || current === 'cancelled' || current === 'delivered') return false
  if (!order?.orderStatus?.some(entry => entry.status === 'dispatched')) return true
  return order.paymentType === 'prepaid' && order.paymentStatus === 'success' && !cancelWindowClosed(order, now)
}
