import * as React from 'react';
import {useDispatch} from 'react-redux'
import Box from '@mui/joy/Box';
import Card from '@mui/joy/Card';
import IconButton from '@mui/joy/IconButton';
import Typography from '@mui/joy/Typography'; 
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../Header/Navbar';
import Footer from '../Footer/Footer';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { addCartApi, removeWishlist } from '../../Api/api';
import {  Url } from '../../url/url';
import {wishlistdata} from '../../redux/slice/wishlist'
import { ToastContainer, toast } from 'react-toastify';
import { cartdata } from '../../redux/slice/cart';

export default function WishList() { 
    const wishlistalldata = useSelector(store => store.wishlist.data)
    const productalldata = useSelector(store => store.product.data)
    const dispatch = useDispatch()


    const navigate = useNavigate()
    const auth = localStorage.getItem('usertoken')
    
    const removewish = async(wishlistId)=>{
        try {
            const userdata = localStorage.getItem('userdata')
            const usertoken = localStorage.getItem('usertoken')
            if (!userdata || !usertoken) {
                navigate('/login')
                return
            }
            const userdataobj = JSON.parse(userdata)
            if (!userdataobj?._id) throw new Error('Customer session is incomplete')
            const response = await removeWishlist(wishlistId)
            if (!(response?.status >= 200 && response.status < 300)) throw response || new Error('Wishlist removal not confirmed')
            dispatch(wishlistdata(userdataobj._id))
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Could not update your wishlist. Please try again.', {autoClose: 2000})
        }
    }

    const addtocart = async(product, wishlistId)=>{
        if (!(Number(product?.totalProduct) > 0)) {
            toast.warning("Product Out Of Stock", {autoClose: 1500})
            return
        }
        try {
            const userdata = localStorage.getItem('userdata')
            const usertoken = localStorage.getItem('usertoken')
            if (!userdata || !usertoken) {
                navigate('/login')
                return
            }
            const userdataobj = JSON.parse(userdata)
            if (!userdataobj?._id) throw new Error('Customer session is incomplete')
            const cartResponse = await addCartApi(userdataobj._id, product._id)
            if (!(cartResponse?.status >= 200 && cartResponse.status < 300)) throw cartResponse || new Error('Cart update not confirmed')
            dispatch(cartdata(userdataobj._id))
            const removal = await removeWishlist(wishlistId)
            if (!(removal?.status >= 200 && removal.status < 300)) { toast.error('Added to cart, but could not remove from wishlist.'); return }
            dispatch(wishlistdata(userdataobj._id))
        } catch (error) {
            toast.error(error?.response?.data?.message || 'Could not move this item to cart. It is still in your wishlist.', {autoClose: 2500})
        }
    }

    const stringToSlug = (str) => {
        return str
          .toLowerCase()  
          .replace(/\s+/g, '-')  
          .replace(/[^\w-]+/g, '')  
          .replace(/--+/g, '-')  
          .trim();  
      };
    
    React.useEffect(()=>{
        if(!auth){
            navigate('/login')
        }
    })
  return (

    <>
    <ToastContainer />
    <Navbar/>
    {Array.isArray(wishlistalldata) && wishlistalldata.length > 0 ?
    <main className='tn-page'>
        <h1>Your wishlist</h1>
        <div className="tn-wishgrid">
            {wishlistalldata.map((cv, i)=>{
                const product = (Array.isArray(productalldata) ? productalldata : []).find(data => data._id === cv.productId)
                if (!product) return null
                const inStock = product.totalProduct > 0
                const price = inStock && product.discount > 0 ? product.salePrice - Math.ceil(product.salePrice * product.discount/100) : product.salePrice
                return (
                    <article className="toy-card p-2" key={cv._id || i}>
                        <div className='product-img-box'>
                            <Link to={`/productview/${product.slug}/${product._id}`}>
                                <img src={product.thumbnailImage} alt={product.altTag || product.productName} className='w-100'/>
                            </Link>
                            <button type='button' className='tn-remove' aria-label={`Remove ${product.productName} from wishlist`} onClick={()=>removewish(cv._id)}>×</button>
                        </div>
                        <div className='category-name-box text-center'>
                            <Link to={`/productview/${product.slug}/${product._id}`} className='d-block py-2'>{product.productName}</Link>
                        </div>
                        <p className='toy-card-price'>
                            <b>₹{price}</b>
                            {product.mrp > price && <s>₹{product.mrp}</s>}
                        </p>
                        <div className="toy-card-actions">
                            {inStock
                                ? <button type='button' className='btn btn-blue' onClick={()=>addtocart(product, cv._id)}>Move to cart</button>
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
    <Footer/> 
    </>
  );
}