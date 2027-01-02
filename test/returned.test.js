import test from 'node:test'
import assert from 'node:assert/strict'
import { orderTimeline, statusLabel } from '../src/utils/orderTimeline.js'

test('a returned parcel reads as returned', () => {
  const order = { currentOrderStatus: 'dispatched', returned: { at: '2027-01-05' }, orderStatus: [{ status: 'dispatched', time: '2027-01-04' }] }
  assert.equal(statusLabel(order), 'Returned')
  assert.equal(orderTimeline(order).at(-1).label, 'Returned')
})
