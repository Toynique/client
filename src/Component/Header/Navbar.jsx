import React, { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import logo from "/assets/img/logo-dark.png"
import { useDispatch, useSelector } from 'react-redux'
import { wishlistdata } from '../../redux/slice/wishlist'
import { removeuser } from '../../redux/slice/user'
import { cartdata } from '../../redux/slice/cart'
import cartIcon from '/assets/icon/cart_icon.svg'
import { themeFor } from '../Storybook/themes'
import useWishlist, { useMergeGuestWishlist } from '../Storybook/useWishlist'
import Photo from '../Storybook/Photo'



// Drawn here so the header never waits for an icon font.
const Icon = ({ d }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d={d} /></svg>
)

const Navbar = () => {
  const cartAlldata = useSelector(store => store.cart.data)
  const { count: wishCount } = useWishlist()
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
  const [searchValue, setSearchValue] = useState('')
  const allProducts = useSelector(store => store.product.data)
  // Search the toys already loaded on the page, so results appear as you type.
  const query = searchValue.trim().toLowerCase()
  const searchData = query && Array.isArray(allProducts)
    ? allProducts.filter(p => `${p.productName} ${themeFor(p).animal}`.toLowerCase().includes(query) || 'soft toys'.startsWith(query))
    : []
  const [cartProducts, setCartProducts] = useState([])
  const [searchOpen, setSearchOpen] = useState(false)
  const searchInput = useRef(null)
  const navigate = useNavigate()
  const dispatch = useDispatch()
  useMergeGuestWishlist(isLogin)

  const searchProduct = (e) => {
    setSearchValue(e.target.value)
  }

  const removeSearchFunc = () => {
    setSearchValue('')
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
  // Already on the home page? The logo still answers, by going back to the top.
  const goHome = () => { closeMenu(); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const openSearch = () => {
    setSearchOpen(open => !open)
    removeSearchFunc()
    setTimeout(() => searchInput.current?.focus(), 50)
  }
  const cartCount = isLogin ? cartAlldata.length : cartProducts?.length || 0

  return (
    <>
      <ul className={`tn-strip ${isLogin ? 'tn-strip-in' : ''}`} aria-label='Why shop with us'>
        {isLogin && <li className='tn-hello'><Link to="/profile">{accountLabel}</Link></li>}
        <li>Free delivery in India</li>
        <li>Cash on delivery</li>
        <li>BIS certified</li>
      </ul>
      <header className='tn-header'>
        <div className='tn-bar'>
          <button type='button' className='tn-icon tn-menu-btn' aria-label='Menu' aria-expanded={active} onClick={activesidebar}><Icon d="M4 6h16M4 12h16M4 18h16" /></button>
          <Link to="/" className='tn-logo' aria-label='Toynique™ home' onClick={goHome}><img src={logo} alt="Toynique™" /></Link>
          <nav className={`tn-nav ${activeClass}`} aria-label='Main'>
            <button type='button' className='tn-icon tn-close' aria-label='Close menu' onClick={closeMenu}><Icon d="M6 6l12 12M18 6L6 18" /></button>
            {isLogin && <Link to="/profile" className='tn-menu-hello' onClick={closeMenu}><b>{accountLabel}</b><span>Account and orders</span></Link>}
            <NavLink to="/" end onClick={closeMenu}>Home</NavLink>
            <NavLink to="/products" onClick={closeMenu}>Shop all toys</NavLink>
            <NavLink to="/our-story" onClick={closeMenu}>Our Story</NavLink>
            <NavLink to="/wishlist" className='tn-menu-wish' onClick={closeMenu}>Wishlist{wishCount > 0 ? ` (${wishCount})` : ''}</NavLink>
            {isLogin ? <>
              <NavLink to="/profile" onClick={closeMenu}>My orders</NavLink>
              <button type='button' className='tn-nav-auth' onClick={() => { closeMenu(); logout() }}>Log out</button>
            </> : <NavLink to="/login" className='tn-nav-auth' onClick={closeMenu}>Log in</NavLink>}
          </nav>
          {active && <div className='tn-veil' onClick={closeMenu} />}
          {/* Wide screens: a heart beside the cart. Visitors see it once they have saved a toy. */}
          {(isLogin || wishCount > 0) && <Link to="/wishlist" className='tn-icon tn-wish' title='Wishlist' aria-label={`Wishlist, ${wishCount} ${wishCount === 1 ? 'toy' : 'toys'}`}>
            <Icon d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
            {wishCount > 0 && <span className='tn-count'>{wishCount}</span>}
          </Link>}
          <Link to={isLogin ? '/cart' : '/my-cart'} className='tn-icon tn-cart' aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'toy' : 'toys'}`}>
            <img src={cartIcon} alt="" />
            {cartCount > 0 && <span className='tn-count'>{cartCount}</span>}
          </Link>
          {isLogin
            ? <button type='button' className='tn-account' onClick={logout}><Icon d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4.5 4.5-6 8-6s7 1.5 8 6" />Log out</button>
            : <Link to="/login" className='tn-account'><Icon d="M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c1-4.5 4.5-6 8-6s7 1.5 8 6" />Log in</Link>}
          <button type='button' className='tn-icon tn-search-btn' aria-label='Search' aria-expanded={searchOpen} onClick={openSearch}><Icon d={searchOpen ? "M6 6l12 12M18 6L6 18" : "M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4"} /></button>
          <div className={`tn-search ${searchOpen ? 'tn-search-open' : ''}`}>
            <Icon d="M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4" />
            <input ref={searchInput} type="search" aria-label='Search toys' placeholder='Search toys' value={searchValue} onChange={searchProduct} />
            {query && searchData.length === 0 && <ul className='tn-results'><li className='p-2'>No toy by that name. Try “rabbit” or “Grunty”.</li></ul>}
            {searchData.length > 0 &&
              <ul className='tn-results'>
                {searchData.map(productValue => (
                  <li key={productValue._id}>
                    <Link to={`/productview/${productValue.slug}/${productValue._id}`} onClick={removeSearchFunc}>
                      <Photo src={productValue.thumbnailImage} width={256} alt="" style={{ width: 44 }} />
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