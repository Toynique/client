import { recoverSession } from './utils/checkoutSession';

import './App.css'
import './theme.css'
import axios from 'axios'
import { Url } from './url/url' 
import { BrowserRouter, Routes, Route } from "react-router-dom"; 
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import WelcomeOffer from './Component/Season/WelcomeOffer';
import PageTitle from './Component/Utils/PageTitle';
const NotFound = lazy(freshImport(() => import('./Component/User/NotFound')));
import { lazy, Suspense, useEffect } from 'react';
import { freshImport } from './utils/freshPage';
import ScreenGuard from './Component/Parts/ScreenGuard';
import {useDispatch} from 'react-redux' 


// All pages 
const Index = lazy(freshImport(() => import('./Component/User/Index'))); 
const SignUp = lazy(freshImport(() => import('./Component/User/SignUp')));
const LogIn = lazy(freshImport(() => import('./Component/User/LogIn')));
const Cart = lazy(freshImport(() => import('./Component/User/Cart')));
const Forgot = lazy(freshImport(() => import('./Component/User/Forgot'))); 
const Profile = lazy(freshImport(() => import('./Component/User/Profile')));
const WishList = lazy(freshImport(() => import('./Component/User/WishList'))); 

import {categorydata} from './redux/slice/category'
import {subcategorydata} from './redux/slice/subcategory'
import {productdata} from './redux/slice/product'
import {cartdata} from './redux/slice/cart'
import {wishlistdata} from './redux/slice/wishlist'


const VerifyAccountGmail = lazy(freshImport(() => import('./Component/User/VerifyAccountGmail')));
const VerifactionCheck = lazy(freshImport(() => import('./Component/User/VerifactionCheck')));
const PrivateComponenet = lazy(freshImport(() => import('./Component/User/PrivateComponenet')));
const PrivacyPolicy = lazy(freshImport(() => import('./Component/User/PrivacyPolicy')));
const Term = lazy(freshImport(() => import('./Component/User/Term')));
const Refund = lazy(freshImport(() => import('./Component/User/Refund')));
import { adduser } from './redux/slice/user'; 
import ScrollToTop from './scrollToTop';
import Snow from './Component/Season/Snow';
const Blog = lazy(freshImport(() => import('./Component/User/Blog')));
import { blogdata } from './redux/slice/blog';
const BlogView = lazy(freshImport(() => import('./Component/User/BlogView')));
const StoryView = lazy(freshImport(() => import('./Component/Journal/StoryView')));
const ShipingPolicy = lazy(freshImport(() => import('./Component/User/ShippingPolicy')));
const Complaint = lazy(freshImport(() => import('./Component/Legal/Complaint')))
const OurStory = lazy(freshImport(() => import('./Component/User/OurStory')));
import { addressdata } from './redux/slice/address';
import { characterdata } from './redux/slice/character';
import { subcharacterdata } from './redux/slice/subcharacter';
const ProductView = lazy(freshImport(() => import('./Component/User/ProductView')));
const ProductsPage = lazy(freshImport(() => import('./Component/User/ProductsPage')));
const Collection = lazy(freshImport(() => import('./Component/User/Collection')));
import { ratingdata } from './redux/slice/rating';
const CartWithoutAuth = lazy(freshImport(() => import('./Component/User/CartWithoutAuth')));
const CheckoutWithoutAuth = lazy(freshImport(() => import('./Component/User/CheckoutWithoutAuth')));
import { bannerdata } from './redux/slice/banner';
const ConfirmOrder = lazy(freshImport(() => import('./Component/User/ConfirmOrder')));
const PaymentFailed = lazy(freshImport(() => import('./Component/User/PaymentFailed')));
const Quickbuy = lazy(freshImport(() => import('./Component/User/Quickbuy')));
import UpdateUser from './Component/Utils/UpdateUser';

// Attach the signed-in customer's token only to requests sent to the Toynique API.
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('usertoken');
  const requestUrl = new URL(config.url || '', window.location.origin);
  const apiOrigin = new URL(Url).origin;
  if (token && requestUrl.origin === apiOrigin && !config.headers?.Authorization) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(response => response, error => {
  const next = recoverSession(error, Url, window.location, localStorage);
  if (next) window.location.replace(next);
  return Promise.reject(error);
});

// Plain cream page, with no message, for the moment a page's code is being fetched.
const PageLoading = () => <div className="tn-loading" aria-busy="true" />

// Fetch the pages people tap most once the first screen has settled.
const warmPages = () => {
  import('./Component/User/ProductsPage').catch(() => {})
  import('./Component/User/ProductView').catch(() => {})
  import('./Component/User/Blog').catch(() => {})
  import('./Component/User/CartWithoutAuth').catch(() => {})
  import('./Component/User/CheckoutWithoutAuth').catch(() => {})
}

function App() {
  const dispatch = useDispatch()
  const userData = localStorage.getItem('userdata')
   
  const cartDispatch = ()=>{
    if(userData){
      const userJson = JSON.parse(userData)
      const userId = userJson._id 
      
      dispatch(cartdata(userId))
      dispatch(wishlistdata(userId))
      dispatch(adduser(userJson))
      dispatch(addressdata(userId))
      UpdateUser()
    }
  }

  useEffect(() => {
    const timer = setTimeout(warmPages, 2500)
    return () => clearTimeout(timer)
  }, [])

  useEffect(()=>{
    
    dispatch(bannerdata())  
    dispatch(categorydata())  
    dispatch(subcategorydata())  
    dispatch(characterdata())  
    dispatch(subcharacterdata())  
    dispatch(productdata())  
    dispatch(blogdata())  
    dispatch(ratingdata())  
  }, []) 

  useEffect(()=>{
    cartDispatch()
  }, [userData])
  return (
    <>
      <BrowserRouter>
      <ScrollToTop/>
      <Snow/>
      <WelcomeOffer/>
      <PageTitle/> 
      <ScreenGuard>
      <Suspense fallback={<PageLoading />}>
      <Routes>
      <Route path="/" element={<PrivateComponenet/>} >
        <Route index element={<Index/>} /> 
        <Route path="cart" element={<Cart/>} />  
        <Route path="profile" element={<Profile/>} />
        <Route path="wishlist" element={<WishList/>} /> 
        <Route path="productview/:slug/:productId" element={<ProductView/>} />
        <Route path="products/category/:category" element={<Collection field="category"/>} />
        <Route path="products/character/:character" element={<Collection field="character"/>} />
        <Route path="products" element={<ProductsPage/>} />   
      </Route> 

      <Route path="/order-confirmed/:orderId" element={<ConfirmOrder/>} />
      <Route path="/quick-buy/:productId" element={<Quickbuy/>} />
      <Route path="/payment-failed" element={<PaymentFailed/>} />
      <Route path="/my-cart" element={<CartWithoutAuth/>} />
      <Route path="/checkout" element={<CheckoutWithoutAuth/>} />
      <Route path="/privacy-policy" element={<PrivacyPolicy/>} />
      <Route path="/term" element={<Term/>} />
      <Route path="/refund-cancellation" element={<Refund/>} />
      <Route path="/shipping-policy" element={<ShipingPolicy/>} />
      <Route path="/complaint" element={<Complaint/>} /> 
      <Route path="/our-story" element={<OurStory/>} />
      <Route path="/blog" element={<Blog/>} />
      <Route path="/blog/:storySlug" element={<StoryView/>} />
      <Route path="/blog/:blogSlug/:blogId" element={<BlogView/>} />
      <Route path="/signup" element={<SignUp/>} />
      <Route path="/login" element={<LogIn/>} />
      <Route path="/forgot-password" element={<Forgot/>} />
      <Route path="/user-verify/:id" element={<VerifyAccountGmail/>} />
      <Route path="/user-verification-check/:id" element={<VerifactionCheck/>} />
      <Route path="*" element={<NotFound/>} /> 
      </Routes>
      </Suspense>
      </ScreenGuard>
      </BrowserRouter>
    </>
  )
}

export default App



