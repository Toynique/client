import TaxNote from '../Parts/TaxNote'
import * as React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import Navbar from '../Header/Navbar';
import Footer from '../Footer/Footer';
import AddedPanel from '../Storybook/AddedPanel';
import useAddToCart from '../Storybook/useAddToCart';
import useWishlist from '../Storybook/useWishlist';
import Photo from '../Storybook/Photo'

export default function WishList() { 
    const productalldata = useSelector(store => store.product.data)


    
    const wishlist = useWishlist()
    const { add, added, close } = useAddToCart()
    const removewish = item => wishlist.toggle(item.productId)
    const addtocart = async(product, item)=>{
        if (await add(product)) await wishlist.toggle(item.productId)
    }

    const stringToSlug = (str) => {
        return str
          .toLowerCase()  
          .replace(/\s+/g, '-')  
          .replace(/[^\w-]+/g, '')  
          .replace(/--+/g, '-')  
          .trim();  
      };
    
  return (

    <>
    <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
    <Navbar/>
    {wishlist.list.length > 0 ?
    <main className='tn-page'>
        <h1>Your wishlist</h1>
        {!wishlist.signedIn && <p className="tn-lead">Saved on this device. <Link to="/login">Log in</Link> to keep it with your account.</p>}
        <div className="tn-wishgrid">
            {wishlist.list.map((cv, i)=>{
                const product = (Array.isArray(productalldata) ? productalldata : []).find(data => data._id === cv.productId)
                if (!product) return null
                const inStock = product.totalProduct > 0
                const price = inStock && product.discount > 0 ? product.salePrice - Math.ceil(product.salePrice * product.discount/100) : product.salePrice
                return (
                    <article className="toy-card p-2" key={cv._id || i}>
                        <div className='product-img-box'>
                            <Link to={`/productview/${product.slug}/${product._id}`}>
                                <Photo src={product.thumbnailImage} loading="lazy" alt={product.altTag || product.productName} className='w-100'/>
                            </Link>
                            <button type='button' className='tn-remove' aria-label={`Remove ${product.productName} from wishlist`} onClick={()=>removewish(cv)}>×</button>
                        </div>
                        <div className='category-name-box text-center'>
                            <Link to={`/productview/${product.slug}/${product._id}`} className='d-block py-2'>{product.productName}</Link>
                        </div>
                        <p className='toy-card-price'>
                            <b>₹{price}</b>
                            {product.salePrice > price && <s>₹{product.salePrice}</s>}
                            <TaxNote />
                        </p>
                        <div className="toy-card-actions">
                            {inStock
                                ? <button type='button' className='btn btn-blue' onClick={()=>addtocart(product, cv)}>Move to cart</button>
                                : <Link to={`/products/category/${stringToSlug(product.category)}`} className='btn btn-blue'>Sold out: see similar</Link>}
                        </div>
                    </article>
                )
            })}
        </div>
    </main>:
    <main className='tn-page tn-empty'>
        <h1>Your wishlist is empty</h1>
        <p>Tap the heart on any toy and it will wait for you here.</p>
        <Link to="/products" className="btn btn-primary">Shop all toys</Link>
    </main>
    }
    <AddedPanel product={added} onClose={close} />
    <Footer/> 
    </>
  );
}