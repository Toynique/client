export function orderNotice(order) {
    if (order?.currentOrderStatus === 'cancelled') return {
        title: 'Order cancelled',
        message: 'This order will not be shipped. If you were charged, contact support to check your refund status.'
    };
    if (order?.paymentType === 'prepaid') {
        if (order.paymentStatus === 'failed') return {
            title: 'Payment failed',
            message: 'If money was deducted, contact support before placing another order.'
        };
        if (order.paymentStatus !== 'success') return {
            title: 'Your order is saved — payment pending',
            message: 'Please do not pay again. Refresh the payment status to check for confirmation.',
            refresh: true
        };
    } else if (order?.paymentType !== 'cod') {
        return { title: 'Order status unavailable', message: 'Check your orders before paying again.' };
    }
    return { title: 'Thank you for your purchase!', message: 'You can track this order from your profile.' };
}
