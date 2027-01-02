import test from 'node:test';
import assert from 'node:assert/strict';
import { cancelWindowClosed } from '../src/utils/cancelWindow.js';

const paid = { paymentType: 'prepaid', paymentStatus: 'success', createdAt: '2027-01-01T10:00:00Z' };

test('paid orders close to cancellation after 24 hours', () => {
  assert.equal(cancelWindowClosed(paid, Date.parse('2027-01-02T10:00:00Z')), false);
  assert.equal(cancelWindowClosed(paid, Date.parse('2027-01-02T10:00:01Z')), true);
});

test('cash on delivery closes after 24 hours too', () => {
  const cash = { paymentType: 'cod', paymentStatus: 'pending', createdAt: paid.createdAt };
  assert.equal(cancelWindowClosed(cash, Date.parse('2027-01-02T10:00:00Z')), false);
  assert.equal(cancelWindowClosed(cash, Date.parse('2027-01-02T10:00:01Z')), true);
  assert.equal(cancelWindowClosed({ paymentType: 'prepaid', paymentStatus: 'pending', createdAt: paid.createdAt }, Date.parse('2027-02-01')), false);
});

test('a paid order and a cash order keep the cancel button for 24 hours after dispatch', async () => {
  const { canShowCancel } = await import('../src/utils/cancelWindow.js');
  const sent = { ...paid, currentOrderStatus: 'dispatched', orderStatus: [{ status: 'dispatched' }] };
  assert.equal(canShowCancel(sent, Date.parse('2027-01-01T20:00:00Z')), true);
  assert.equal(canShowCancel(sent, Date.parse('2027-01-03T10:00:00Z')), false);
  assert.equal(canShowCancel({ ...sent, paymentType: 'cod' }, Date.parse('2027-01-01T20:00:00Z')), true);
  assert.equal(canShowCancel({ ...sent, currentOrderStatus: 'delivered' }, Date.parse('2027-01-01T20:00:00Z')), false);
});
