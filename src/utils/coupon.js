// The same rounding as the server, which has the final say on every order.
export const couponAmount = (amount, percent) => Math.round(Math.round(amount * 100) * percent / 100) / 100

export function withCoupon(totals, coupon) {
  if (!coupon) return totals
  const off = couponAmount(totals.total, coupon.percent)
  return { ...totals, coupon: off, total: Math.round((totals.total - off) * 100) / 100 }
}
