/** What to tell the customer when the server refuses a cancellation (409). */
export function cancelOrderNotice(error) {
  if (error?.response?.status !== 409) return null;
  if (/24 hours/i.test(error.response.data?.message || '')) {
    return 'Orders paid online can be cancelled only within 24 hours of ordering.';
  }
  if (/refund/i.test(error.response.data?.message || '')) {
    return 'This order is already paid. Please contact us for cancellation and refund.';
  }
  return 'This order can\'t be cancelled online. Please contact us.';
}
