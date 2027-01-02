// Turns the order's recorded status history into the steps a customer sees.
// Says who cancelled. Orders cancelled before this was recorded are told apart by the standard reason.
export function cancelLabel(order) {
  const entry = [...(order?.orderStatus || [])].reverse().find(item => item?.status === 'cancelled')
  const reason = String(entry?.reason || '')
  if (entry?.by === 'store' || (!entry?.by && /\b(cancelled|rejected) by the shop\b/i.test(reason))) return 'Rejected by Store'
  if (entry?.by === 'customer' || (!entry?.by && reason === 'Customer cancelled order')) return 'Cancelled by customer'
  return 'Cancelled'
}

export const ORDER_STEPS = [
  { key: 'pending', label: 'Order placed' },
  { key: 'confirmed', label: 'Order confirmed' },
  { key: 'processing', label: 'Being packed' },
  { key: 'dispatched', label: 'Shipped' },
  { key: 'out for delivery', label: 'Out for delivery' },
  { key: 'delivered', label: 'Delivered' },
];

const lower = value => String(value || '').toLowerCase();

export const unpaid = order => lower(order?.currentOrderStatus) === 'pending'
  && order?.paymentType !== 'cod' && order?.paymentStatus !== 'success';

export function statusLabel(order) {
  if (unpaid(order)) return 'Payment not completed';
  const current = lower(order?.currentOrderStatus);
  if (order?.returned?.at) return 'Returned';
  if (current === 'cancelled') return cancelLabel(order);
  return ORDER_STEPS.find(step => step.key === current)?.label || order?.currentOrderStatus || '';
}

export function orderTimeline(order) {
  if (!order || unpaid(order)) return [];
  const times = {};
  for (const entry of order.orderStatus || []) {
    if (entry?.status && !times[lower(entry.status)]) times[lower(entry.status)] = entry.time;
  }
  times.pending = times.pending || order.createdAt;
  const current = lower(order.currentOrderStatus);

  if (order.returned?.at) {
    const done = ORDER_STEPS.filter(step => times[step.key])
      .map(step => ({ ...step, time: times[step.key], state: 'done' }));
    return [...done, { key: 'returned', label: 'Returned', time: order.returned.at, state: 'cancelled' }];
  }

  if (current === 'cancelled') {
    // Only what really happened before the cancellation.
    const done = ORDER_STEPS.filter(step => times[step.key])
      .map(step => ({ ...step, time: times[step.key], state: 'done' }));
    return [...done, { key: 'cancelled', label: cancelLabel(order), time: times.cancelled, state: 'cancelled' }];
  }

  const reached = ORDER_STEPS.findIndex(step => step.key === current);
  if (reached < 0) return [];
  return ORDER_STEPS.map((step, i) => ({
    ...step,
    time: i <= reached ? times[step.key] : undefined,
    state: i < reached || current === 'delivered' ? 'done' : i === reached ? 'current' : 'todo',
  }));
}
