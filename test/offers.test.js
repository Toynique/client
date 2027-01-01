import test from 'node:test'
import assert from 'node:assert/strict'
import { offerToShow, rememberOffer } from '../src/utils/offers.js'

const store = () => { const kept = {}; return { getItem: key => kept[key] ?? null, setItem: (key, value) => { kept[key] = value } } }
const now = new Date('2027-01-02T10:00:00+05:30')

test('greets a new visitor once, on shop pages only, while the offer runs', () => {
  const storage = store()
  assert.equal(offerToShow('/', storage, now).code, 'WELCOME10')
  for (const path of ['/cart', '/checkout', '/login', '/quick-buy/1', '/order-confirmed/1']) assert.equal(offerToShow(path, storage, now), null)
  assert.equal(offerToShow('/', storage, new Date('2027-02-01T00:00:01+05:30')), null)
  rememberOffer(storage)
  assert.equal(offerToShow('/products', storage, now), null)
})
