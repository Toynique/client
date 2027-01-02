import test from 'node:test';
import assert from 'node:assert/strict';
import { cancelWindowClosed } from '../src/utils/cancelWindow.js';

const paid = { paymentType: 'prepaid', paymentStatus: 'success', createdAt: '2027-01-01T10:00:00Z' };

test('orders close to cancellation after 24 hours', () => {
  assert.equal(cancelWindowClosed(paid, Date.parse('2027-01-02T10:00:00Z')), false);
  assert.equal(cancelWindowClosed(paid, Date.parse('2027-01-02T10:00:01Z')), true);
});

test('cash on delivery closes after 24 hours too', () => {
  const cod = { ...paid, paymentType: 'cod', paymentStatus: 'pending' };
  assert.equal(cancelWindowClosed(cod, Date.parse('2027-01-02T10:00:00Z')), false);
  assert.equal(cancelWindowClosed(cod, Date.parse('2027-01-02T10:00:01Z')), true);
});
