import test from 'node:test';
import assert from 'node:assert/strict';
import { cancelOrderNotice } from '../src/utils/cancelOrderNotice.js';

const refused = (status, message) => ({ response: { status, data: { message } } });

test('paid order asks the customer to contact us for a refund', () => {
  assert.match(cancelOrderNotice(refused(409, 'A paid prepaid order requires a refund workflow before cancellation.')), /already paid/);
});

test('other refusals do not claim the order is paid', () => {
  assert.match(cancelOrderNotice(refused(409, 'This order can no longer be cancelled online.')), /can't be cancelled online/);
});

test('other errors keep the existing handling', () => {
  assert.equal(cancelOrderNotice(refused(500, 'x')), null);
  assert.equal(cancelOrderNotice(new Error('network')), null);
});
