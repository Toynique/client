// The same sums the old cart made, in one place.
export function cartTotals(lines) {
  let mrp = 0, sale = 0, offer = 0
  for (const { product, quantity } of lines) {
    mrp += product.mrp * quantity
    sale += product.salePrice * quantity
    offer += Math.ceil(product.salePrice * (product.discount || 0) / 100) * quantity
  }
  const delivery = 0
  const money = value => Math.round(value * 100) / 100
  return { mrp: money(mrp), sale: money(sale), offer: money(offer), delivery, total: money(sale - offer + delivery) }
}
