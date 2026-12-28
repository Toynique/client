import { test } from 'node:test';
import assert from 'node:assert/strict';
import { payOnline } from '../src/utils/razorpay.js';

const data = { orderID: 10, razorpay: { id: 'order_a1', keyId: 'rzp_test_fake', amount: 1001, currency: 'INR' } };
test('reject a changed or mismatched displayed total', () => {
    assert.throws(() => payOnline(data, 10), /changed/);
});
for (const expected of ['paid', 'pending', 'closed']) {
    test('checkout resolves ' + expected + ' and opens once on repeated click', async () => {
        let opened = 0;
        let verified = 0;
        global.window = { Razorpay: class {
            constructor(options) { this.options = options; }
            open() {
                opened++;
                assert.equal(this.options.order_id, 'order_a1');
                if (expected !== 'closed') this.options.handler({ razorpay_payment_id: 'pay_1' });
                this.options.modal.ondismiss();
            }
        } };
        const verify = async () => {
            verified++;
            if (expected === 'pending') throw new Error('timeout');
            return { data: { status: 'paid', orderID: 10 } };
        };
        const attempt = payOnline(data, 10.01, verify);
        assert.equal(attempt, payOnline(data, 10.01, verify));
        assert.equal(await attempt, expected);
        assert.equal(opened, 1);
        assert.equal(verified, expected === 'closed' ? 0 : 1);
    });
}
