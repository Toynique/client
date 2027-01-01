// Toys picked before signing in are kept in the browser. Move them into the account's cart.
const read = storage => {
  try {
    const items = JSON.parse(storage.getItem('cartProducts') || '[]')
    return Array.isArray(items) ? items.filter(item => item?._id) : []
  } catch { return [] }
}

export async function mergeGuestCart(storage, { list, add, setQuantity }) {
  const items = read(storage)
  if (!items.length) return
  const done = new Set()
  const before = new Set((await list()).map(line => line.productId))
  for (const item of items) {
    try {
      if (!before.has(item._id)) await add(item._id)
      done.add(item._id)
    } catch (error) {
      // 409: already in the cart. 404: the toy is no longer sold.
      if ([404, 409].includes(error?.response?.status)) done.add(item._id)
    }
  }
  const lines = await list()
  for (const item of items) {
    const wanted = Math.min(50, Number(item.quantity) || 1)
    const line = lines.find(entry => entry.productId === item._id)
    if (!line || wanted <= Number(line.quantity)) continue
    try { await setQuantity(line._id, wanted) } catch { done.delete(item._id) }
  }
  const left = read(storage).filter(item => !done.has(item._id))
  if (left.length) storage.setItem('cartProducts', JSON.stringify(left))
  else storage.removeItem('cartProducts')
}
