import test from 'node:test';
import assert from 'node:assert/strict';
import { orderNotice } from '../src/utils/orderNotice.js';

for (const [type, payment, status, expected] of [
    ['prepaid', 'failed', 'pending', 'Payment failed'],
    ['prepaid', 'success', 'cancelled', 'Order cancelled'],
    ['cod', 'pending', 'cancelled', 'Order cancelled'],
    ['prepaid', 'pending', 'cancelled', 'Order cancelled'],
    ['prepaid', 'pending', 'pending', 'Your order is saved — payment pending'],
    ['prepaid', 'success', 'confirmed', 'Thank you for your purchase!'],
    ['cod', 'pending', 'confirmed', 'Thank you for your purchase!'],
    [undefined, undefined, undefined, 'Order status unavailable']
]) {
    test([type, payment, status, expected].join(' '), () => {
        const notice = orderNotice({ paymentType: type, paymentStatus: payment, currentOrderStatus: status });
        assert.equal(notice.title, expected);
        assert.equal(Boolean(notice.refresh), expected.endsWith('payment pending'));
    });
}
