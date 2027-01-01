import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mergeGuestCart, rememberEarlier, earlierLines } from '../src/utils/guestCart.js'

const store = items => {
  const data = { cartProducts: JSON.stringify(items) }
  return { data, getItem: k => data[k] ?? null, setItem: (k, v) => { data[k] = v }, removeItem: k => { delete data[k] } }
}
const server = (lines = [], failFor) => ({
  lines,
  list: async () => lines.map(line => ({ ...line })),
  add: async productId => {
    if (productId === failFor) throw new Error('offline')
    lines.push({ _id: 'c-' + productId, productId, quantity: '1' })
  },
  setQuantity: async (id, quantity) => { lines.find(l => l._id === id).quantity = String(quantity) }
})

test('guest toys join the account cart with their quantities', async () => {
  const storage = store([{ _id: 'pixie' }, { _id: 'grunty', quantity: 3 }, { _id: 'muffins' }])
  const api = server([{ _id: 'c-pixie', productId: 'pixie', quantity: '2' }])
  await mergeGuestCart(storage, api)
  assert.deepEqual(api.lines.map(l => [l.productId, l.quantity]), [['pixie', '2'], ['grunty', '3'], ['muffins', '1']])
  assert.equal(storage.data.cartProducts, undefined)
})

test('a toy that could not be saved stays in the browser', async () => {
  const storage = store([{ _id: 'pixie' }, { _id: 'grunty' }])
  await mergeGuestCart(storage, server([], 'grunty'))
  assert.deepEqual(JSON.parse(storage.data.cartProducts), [{ _id: 'grunty' }])
})

test('reports which saved lines were not just picked', async () => {
  const api = server([{ _id: 'c-pixie', productId: 'pixie', quantity: '1' }, { _id: 'c-hunk', productId: 'hunk', quantity: '1' }])
  const earlier = await mergeGuestCart(store([{ _id: 'pixie' }, { _id: 'grunty' }]), api)
  assert.deepEqual(earlier, ['c-hunk'])
  const session = store([])
  rememberEarlier(session, earlier)
  rememberEarlier(session, undefined)
  assert.deepEqual([...earlierLines(session)], ['c-hunk'])
})
