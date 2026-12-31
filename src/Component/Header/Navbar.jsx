import React, { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import logo from "/assets/img/logo-dark.png"
import { useDispatch, useSelector } from 'react-redux'
import { wishlistdata } from '../../redux/slice/wishlist'
import { removeuser } from '../../redux/slice/user'
import { cartdata } from '../../redux/slice/cart'
import cartIcon from '/assets/icon/cart_icon.svg'
import { Url } from '../../url/url'
import axios from 'axios'



const Navbar = () => {
  const cartAlldata = useSelector(store => store.cart.data)
  const wishlistalldata = useSelector(store => store.wishlist.data)
  const [active, setActive] = useState(false)
  const [isLogin, setIsLogin] = useState(false)
  let firstName = ''
  if (isLogin && localStorage.getItem('usertoken')) {
    try {
      const profile = JSON.parse(localStorage.getItem('userdata') || 'null')
      if (typeof profile?.name === 'string') firstName = profile.name.trim().split(/\s+/)[0]
    } catch { /* Keep the account label when cached profile is invalid. */ }
  }
  const accountLabel = firstName ? `Welcome, ${firstName}` : 'My account'
  const [activeClass, setActiveClass] = useState(" ")
  const [searchData, setSearchData] = useState([])
  const [searchValue, setSearchValue] = useState('')
  const [cartProducts, setCartProducts] = useState([])
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const searchProduct = (e) => {
    setSearchValue(e.target.value)
  }

  useEffect(() => {
    const value = searchValue.trim()
    if (!value) {
      setSearchData([])
      return
    }

    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const response = await axios.get(Url + '/product/search/' + encodeURIComponent(value), { signal: controller.signal })
        if (!controller.signal.aborted) setSearchData(Array.isArray(response.data) ? response.data : [])
      } catch (error) {
        if (error.name !== 'CanceledError' && error.name !== 'AbortError') setSearchData([])
      }
    }, 300)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [searchValue])

  const removeSearchFunc = () => {
    setSearchValue('')
    setSearchData([])
  }

  const activesidebar = () => {
    if (active == true) {
      setActive(false)
      setActiveClass(" ")
    }
    else {
      setActive(true)
      setActiveClass("nav-active ")
    }
  }
 
  const logout = () => {
    localStorage.removeItem("userdata")
    localStorage.removeItem("usertoken")
    dispatch(cartdata())
    dispatch(wishlistdata())
    dispatch(removeuser())
    setIsLogin(false)
    navigate('/')
  }

  const localCartFunc = async () => {
    const localCart = localStorage.getItem('cartProducts')
    if (localCart) {
      const localCartArr = await JSON.parse(localCart)
      setCartProducts(localCartArr)
    }
  }

  useEffect(() => {
    let checkAuth = localStorage.getItem('usertoken')
    if (checkAuth) {
      setIsLogin(true)
    }
    else {
      setIsLogin(false)
    }
  })
  useEffect(() => {
    localCartFunc()
    // Keep the header count current when a toy is added without leaving the page.
    window.addEventListener('toynique:cart', localCartFunc)
    return () => window.removeEventListener('toynique:cart', localCartFunc)
  }, [])

  const closeMenu = () => { setActive(false); setActiveClass(" ") }
  const cartCount = isLogin ? cartAlldata.length : cartProducts?.length || 0

  return (
    <>
      <header className='tn-header'>
        <div className='tn-bar'>
          <button type='button' className='tn-icon tn-menu-btn' aria-label='Menu' aria-expanded={active} onClick={activesidebar}><i className="fa-solid fa-bars"></i></button>
          <Link to="/" className='tn-logo' onClick={closeMenu}><img src={logo} alt="Toynique" /></Link>
          <nav className={`tn-nav ${activeClass}`} aria-label='Main'>
            <button type='button' className='tn-icon tn-close' aria-label='Close menu' onClick={closeMenu}><i className="fa-solid fa-xmark"></i></button>
            <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            <NavLink to="/products" onClick={closeMenu}>Shop all toys</NavLink>
            <NavLink to="/blog" onClick={closeMenu}>Blog</NavLink>
            {isLogin ? <>
              <NavLink to="/wishlist" onClick={closeMenu}>Wishlist{wishlistalldata.length > 0 ? ` (${wishlistalldata.length})` : ''}</NavLink>
              <NavLink to="/profile" onClick={closeMenu}>{accountLabel}</NavLink>
              <button type='button' onClick={() => { closeMenu(); logout() }}>Log out</button>
            </> : <NavLink to="/login" onClick={closeMenu}>Log in</NavLink>}
          </nav>
          {active && <div className='tn-veil' onClick={closeMenu} />}
          <Link to={isLogin ? '/cart' : '/my-cart'} className='tn-icon tn-cart' aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'toy' : 'toys'}`}>
            <img src={cartIcon} alt="" />
            {cartCount > 0 && <span className='tn-count'>{cartCount}</span>}
          </Link>
          <div className='tn-search'>
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
            <input type="search" aria-label='Search toys' placeholder='Search toys' value={searchValue} onChange={searchProduct} />
            {searchData?.length > 0 &&
              <ul className='tn-results'>
                {searchData.map(productValue => (
                  <li key={productValue._id}>
                    <Link to={`/productview/${productValue.slug}/${productValue._id}`} onClick={removeSearchFunc}>
                      <img src={productValue.thumbnailImage} alt="" width={44} />
                      <span>{productValue.productName}</span>
                    </Link>
                  </li>
                ))}
              </ul>}
          </div>
        </div>
      </header>
      <Outlet />
    </>
  )
}

export default Navbar