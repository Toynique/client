// Every order can be cancelled by the customer for 24 hours. The server enforces the same rule.
export function cancelWindowClosed(order, now = Date.now()) {
  return !(now - new Date(order.createdAt ?? NaN).getTime() <= 24 * 60 * 60 * 1000)
}
