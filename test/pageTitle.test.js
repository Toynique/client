import test from 'node:test'
import assert from 'node:assert/strict'
import { pageTitle } from '../src/utils/pageTitle.js'

test('shop pages get their own titles, and self-titled pages are left alone', () => {
  assert.equal(pageTitle('/cart'), 'Your cart | Toynique™')
  assert.equal(pageTitle('/order-confirmed/100150'), 'Order confirmed | Toynique™')
  assert.equal(pageTitle('/'), null)
  assert.equal(pageTitle('/productview/a/b'), null)
})
