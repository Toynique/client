import TaxNote from './TaxNote'
import React from 'react'
import { Link } from 'react-router-dom'
import useWishlist from '../Storybook/useWishlist'
import useAddToCart, { priceOf, rupees } from '../Storybook/useAddToCart'
import AddedPanel from '../Storybook/AddedPanel'
import Heart from '../Storybook/Heart'
import Photo from '../Storybook/Photo'
import { themeFor, shortName } from '../Storybook/themes'
import '../Storybook/storybook.css'

// The same toy card as the home page's "Take a friend home".
const ProductSmall = ({ productData: product }) => {
    const wishlist = useWishlist()
    const { add, added, close } = useAddToCart()
    const theme = themeFor(product)
    const name = shortName(product)
    const signedIn = localStorage.getItem('usertoken') && localStorage.getItem('userdata')
    const inStock = product.totalProduct > 0

  return (
    <div className="sb-toycard">
        <AddedPanel product={added} onClose={close} />
        <div className="sb-cell">
          <Link to={`/productview/${product.slug}/${product._id}`} className="sb-item">
            <span style={{ background: theme.tint }}><span><Photo src={product.images?.[0] || product.thumbnailImage} width={640} alt={product.altTag || product.productName} loading="lazy" /></span></span>
            <strong>{name}</strong>{theme.animal && <em>the {theme.animal}</em>}<b>{rupees(priceOf(product))}</b><TaxNote />
            {product.discount > 0 && <small><s>{rupees(product.salePrice)}</s> {product.discount}% off</small>}
          </Link>
          <div className="sb-acts">
            <button type="button" className="sb-tab sb-go sb-quick" disabled={!inStock} onClick={() => add(product)}>
              {inStock ? <>Add to cart<span className="sb-sr"> {name}</span></> : 'Out of stock'}
            </button>
            {inStock && <Link className="sb-tab sb-more sb-quick" to={signedIn ? `/quick-buy/${product._id}` : `/checkout?productId=${product._id}`}>Buy now<span className="sb-sr"> {name}</span></Link>}
          </div>
          <Heart saved={wishlist.isSaved(product._id)} name={name} disabled={wishlist.busy} onClick={() => wishlist.toggle(product._id)} />
        </div>
    </div>
  )
}

export default ProductSmall
