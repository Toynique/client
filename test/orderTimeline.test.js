import test from 'node:test';
import assert from 'node:assert/strict';
import { orderTimeline, statusLabel } from '../src/utils/orderTimeline.js';

const at = n => `2026-12-29T0${n}:00:00Z`;
const order = (currentOrderStatus, extra = {}) => ({
  currentOrderStatus, paymentType: 'online', paymentStatus: 'success', createdAt: at(1),
  orderStatus: [{ status: 'pending', time: at(1) }, { status: 'confirmed', time: at(2) }, { status: 'processing', time: at(3) }],
  ...extra,
});

test('an accepted order shows as being packed, with later steps still to come', () => {
  const steps = orderTimeline(order('processing'));
  assert.equal(statusLabel(order('processing')), 'Being packed');
  assert.deepEqual(steps.map(s => s.state), ['done', 'done', 'current', 'todo', 'todo', 'todo']);
  assert.equal(steps[2].time, at(3));
  assert.equal(steps[3].time, undefined);
});

test('a delivered order has every step done', () => {
  assert.ok(orderTimeline(order('delivered')).every(s => s.state === 'done'));
});

test('a cancelled order shows only what happened, then Cancelled', () => {
  const o = order('cancelled');
  o.orderStatus.push({ status: 'cancelled', time: at(4) });
  assert.deepEqual(orderTimeline(o).map(s => s.key), ['pending', 'confirmed', 'processing', 'cancelled']);
});

test('an unpaid online order has no timeline', () => {
  const o = order('pending', { paymentStatus: 'pending' });
  assert.deepEqual(orderTimeline(o), []);
  assert.equal(statusLabel(o), 'Payment not completed');
});

test('a cancelled order says who cancelled it', () => {
  const by = entry => { const o = order('cancelled'); o.orderStatus.push({ status: 'cancelled', time: at(4), ...entry }); return [statusLabel(o), orderTimeline(o).at(-1).label]; };
  assert.deepEqual(by({ reason: 'Cancelled by the shop' }), ['Rejected by Store', 'Rejected by Store']);
  assert.deepEqual(by({ by: 'customer', reason: 'Ordered by mistake' }), ['Cancelled by customer', 'Cancelled by customer']);
  assert.deepEqual(by({ reason: 'Ordered by mistake' }), ['Cancelled', 'Cancelled']);
});
