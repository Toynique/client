import test from 'node:test'
import assert from 'node:assert/strict'
import { withCoupon } from '../src/utils/coupon.js'

test('takes the percentage off the total, to the paisa', () => {
  assert.deepEqual(withCoupon({ total: 3997.99 }, { percent: 10 }), { total: 3598.19, coupon: 399.8 })
  assert.deepEqual(withCoupon({ total: 1999 }, null), { total: 1999 })
})
