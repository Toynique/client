import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import { addWishlistApi, removeWishlist } from '../../Api/api'
import { wishlistdata } from '../../redux/slice/wishlist'
import { isSignedIn } from './useAddToCart'

// Hearts work without logging in: they are kept in this browser, then moved into the account at log in.
const KEY = 'toynique:wishlist'
const EVENT = 'toynique:wishlist'
const ok = response => response?.status >= 200 && response.status < 300
const userId = () => { try { return JSON.parse(localStorage.getItem('userdata'))?._id } catch { return null } }

export const readGuestWishlist = () => {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY) || '[]')
    return Array.isArray(ids) ? ids : []
  } catch { return [] }
}
const writeGuestWishlist = ids => {
  try { localStorage.setItem(KEY, JSON.stringify(ids)) } catch { /* private browsing: nothing to keep */ }
  window.dispatchEvent(new Event(EVENT))
}

function useGuestIds() {
  const [ids, setIds] = useState(readGuestWishlist)
  useEffect(() => {
    const read = () => setIds(readGuestWishlist())
    window.addEventListener(EVENT, read)
    window.addEventListener('storage', read)
    return () => { window.removeEventListener(EVENT, read); window.removeEventListener('storage', read) }
  }, [])
  return ids
}

export default function useWishlist() {
  const dispatch = useDispatch()
  const account = useSelector(store => store.wishlist.data)
  const guest = useGuestIds()
  const [busy, setBusy] = useState(false)
  const signedIn = isSignedIn()
  const list = signedIn ? (Array.isArray(account) ? account : []) : guest.map(id => ({ _id: id, productId: id }))
  const isSaved = productId => list.some(item => item.productId === productId)

  const toggle = async productId => {
    if (!signedIn) {
      const saved = guest.includes(productId)
      writeGuestWishlist(saved ? guest.filter(id => id !== productId) : [...guest, productId])
      toast.info(saved ? 'Removed from wishlist' : 'Saved to your wishlist on this device', { autoClose: 1500, toastId: 'wishlist-status' })
      return
    }
    if (busy) return
    setBusy(true)
    try {
      const item = list.find(entry => entry.productId === productId)
      const response = item ? await removeWishlist(item._id) : await addWishlistApi(userId(), productId)
      if (!ok(response)) throw new Error('not confirmed')
      await dispatch(wishlistdata(userId())).unwrap()
    } catch {
      toast.error('Could not update wishlist', { toastId: 'wishlist-error', autoClose: 1500 })
    } finally {
      setBusy(false)
    }
  }

  return { list, count: list.length, isSaved, toggle, busy, signedIn }
}

let merging = false
// Called from the header, so it runs wherever the customer lands after logging in.
export function useMergeGuestWishlist(signedIn) {
  const dispatch = useDispatch()
  useEffect(() => {
    const ids = readGuestWishlist()
    const id = userId()
    if (!signedIn || !id || !ids.length || merging) return
    merging = true
    ;(async () => {
      try {
        const current = await dispatch(wishlistdata(id)).unwrap()
        const have = new Set((Array.isArray(current) ? current : []).map(item => item.productId))
        const left = []
        for (const productId of ids) {
          if (!have.has(productId) && !ok(await addWishlistApi(id, productId))) left.push(productId)
        }
        writeGuestWishlist(left)
        await dispatch(wishlistdata(id)).unwrap()
      } catch { /* keep the hearts on this device and try again on the next page */ }
      finally { merging = false }
    })()
  }, [signedIn])
}
