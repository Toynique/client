/** What to tell the customer when the server refuses a cancellation (409). */
export function cancelOrderNotice(error) {
  if (error?.response?.status !== 409) return null;
  if (/refund/i.test(error.response.data?.message || '')) {
    return 'This order is already paid. Please contact us for cancellation and refund.';
  }
  return 'This order can\'t be cancelled online. Please contact us.';
}
