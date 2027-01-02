import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { toast } from 'react-toastify'
import { addCartApi } from '../../Api/api'
import { cartdata } from '../../redux/slice/cart'

export const CART_EVENT = 'toynique:cart'
export const priceOf = product => product.discount > 0
  ? product.salePrice - Math.ceil((product.salePrice * product.discount) / 100)
  : product.salePrice
// Only a real product offer is struck through. MRP is declared quietly on the product page, never as a saving.
export const wasPriceOf = product => product.salePrice > priceOf(product) ? product.salePrice : null
export const rupees = value => '₹' + Number(value).toLocaleString('en-IN', { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })

export const readGuestCart = () => {
  try {
    const items = JSON.parse(localStorage.getItem('cartProducts') || '[]')
    return Array.isArray(items) ? items : []
  } catch { return [] }
}
export const isSignedIn = () => Boolean(localStorage.getItem('userdata') && localStorage.getItem('usertoken'))

// Same cart the rest of the store uses: the account cart when signed in, otherwise this browser's cart.
export default function useAddToCart() {
  const dispatch = useDispatch()
  const [added, setAdded] = useState(null)

  const add = async product => {
    if (!(Number(product?.totalProduct) > 0)) {
      toast.warning('Product Out Of Stock', { autoClose: 1500 })
      return false
    }
    if (isSignedIn()) {
      try {
        const user = JSON.parse(localStorage.getItem('userdata'))
        if (!user?._id) throw new Error('Customer session is incomplete')
        const response = await addCartApi(user._id, product._id)
        if (!(response?.status >= 200 && response.status < 300)) throw response || new Error('Cart update not confirmed')
        dispatch(cartdata(user._id))
      } catch (error) {
        toast.error(error?.response?.data?.message || 'Could not add this product to cart. Please try again.', { autoClose: 2000 })
        return false
      }
    } else {
      const items = readGuestCart()
      if (!items.some(item => item._id === product._id)) {
        localStorage.setItem('cartProducts', JSON.stringify([...items, { ...product, quantity: 1 }]))
        window.dispatchEvent(new Event(CART_EVENT))
      }
    }
    setAdded(product)
    return true
  }

  return { add, added, close: () => setAdded(null) }
}
