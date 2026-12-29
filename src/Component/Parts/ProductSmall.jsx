import React, { useEffect, useState, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Rating from '@mui/material/Rating';
import { Modal, Button } from 'react-bootstrap'; 
import { CSSTransition } from 'react-transition-group'; 
import { Link, useNavigate } from 'react-router-dom'  
import { addCartApi, addWishlistApi, removeWishlist } from '../../Api/api'
import { wishlistdata } from '../../redux/slice/wishlist';
import { cartdata } from '../../redux/slice/cart';
import UserAddressUpdateModel from './UserAddressUpdateModel';
import cartIcon from '/assets/icon/cart_icon.svg'
import { toast } from 'react-toastify';
import Slider from 'react-slick';


const ProductSmall = (props) => {
    const dispatch = useDispatch()  
    const navigation = useNavigate()
    const ratingAllData = useSelector(store=>store.rating.data)
    const {productData, newActive, saleActive=true} = props
    const [showModal, setShowModal] = useState(false)
    const [auth, setAuth]= useState(false)
    const [showSlider, setShowSlider] = useState(false)

    const wishlist = useSelector(store => store.wishlist.data)
    const wishlistLoading = useSelector(store => store.wishlist.isLoading)
    const saved = auth && wishlist.find(item => item.productId === productData._id)
    const pending = useRef(false)
    const [busy, setBusy] = useState(false)

    var settings = {
      autoplay: true,
      autoplaySpeed: 1500,
      dots: false,
      infinite: true,
      speed: 1000,
      slidesToShow: 1,
      slidesToScroll: 1, 
      pauseOnHover: false,
    pauseOnFocus: false,
    };

    const productMouseEnter = ()=>{ 
      setShowSlider(true)
    }
    const productMouseExist = ()=>{ 
      setShowSlider(false)
    }

    useEffect(()=>{
      authCheck()
    },[])

    const authCheck = ()=>{
      const userdata = localStorage.getItem('userdata') 
        const usertoken = localStorage.getItem('usertoken')
        if(userdata && usertoken){
          setAuth(true)
        }
        else{
          setAuth(false)
        }
    }
    const addWishlistFunc = async(productId)=>{
        if (pending.current) return
        const userdata = localStorage.getItem('userdata')
        const usertoken = localStorage.getItem('usertoken')
        if (!userdata || !usertoken) { handleShow(); return }
        if (wishlistLoading) return
        pending.current = true
        setBusy(true)
        try {
            const userId = JSON.parse(userdata)._id
            const result = saved ? await removeWishlist(saved._id) : await addWishlistApi(userId, productId)
            await dispatch(wishlistdata(userId)).unwrap()
            if (!result || result instanceof Error) toast.error("Could not update wishlist", {toastId: "wishlist-error", autoClose: 1500})
        } catch {
            toast.error("Could not update wishlist", {toastId: "wishlist-error", autoClose: 1500})
        } finally {
            pending.current = false
            setBusy(false)
        }
    }
    const addtocart = async(product)=>{ 
        const productId = product._id 
        const userdata = localStorage.getItem('userdata') 
        const usertoken = localStorage.getItem('usertoken')
        
        if(product.totalProduct > 0){
        if(userdata && usertoken){  
            const userdataobj = JSON.parse(userdata) 
            const userId = userdataobj._id   
            await addCartApi(userId, productId).then(()=>{ 
                dispatch(cartdata(userId))
            })
        }
        else{
            handleShow()
        }}
        else{
          toast.warning("Product Out Of Stock",  {autoClose: 1500,})
        }
    } 
    const handleShow = () =>{ 
        setShowModal(true)
      }; 
    const handleClose = () => setShowModal(false) 
    const logInFunc = ()=>{ 
        localStorage.setItem('locationHistory', window.location.pathname)
        navigation('/login')
    }

    const addMyCart = async(product)=>{ 
      const userdata = localStorage.getItem('userdata') 
        const usertoken = localStorage.getItem('usertoken')
      if(product){
      if(!userdata && !usertoken){
        const products= localStorage.getItem('cartProducts')
        if(products ){
          const allProducts = await JSON.parse(products) 
          const isAlready = await allProducts.find(d=>d._id === product._id) 
          if(!isAlready){ 
            allProducts.push({...product, quantity : 1})
            localStorage.setItem('cartProducts',JSON.stringify(allProducts) ) 
            toast.success("Product Added to cart",  {autoClose: 1500,})
          }
          else{
            console.log("already axist");
            toast.warning("Product already in cart",  {autoClose: 1500,})
          }
        }
        else{
          let productArr = [{...product, quantity: 1}]
          productArr = await JSON.stringify(productArr) 
          localStorage.setItem('cartProducts',productArr ) 
          toast.success("Product Added to cart",  {autoClose: 1500,})
        } 
      }
      else{
        addtocart(product)
      }
    } 
    }
    
    const ratingData = ratingAllData.find(data=>data.productId === productData._id)

   
  return (
    <div className=" p-2 "> 
        <div className='text-center d-block product-img-box'>
            <Link to={`/productview/${productData.slug}/${productData._id}`} onMouseEnter={productMouseEnter} onMouseLeave={productMouseExist} > 
                <Slider {...settings} className='w-100' >
                {!showSlider ? 
                <img src={`${productData.thumbnailImage}`} alt={productData.altTag || "product"} className='border img-fluid h-100 w-100' /> :
                  productData.images?.map((productImage, i)=>(
                    <img src={`${productImage}`} alt={productData.altTag || "product"} className='border img-fluid h-100 w-100'/>
                  )) 
                  }
                </Slider>  
            </Link>
            <div className="saveicon">
              <button className=' btn border-0 p-1 lh-1 text-muted wishicon d-block' type='button' disabled={busy || (auth && wishlistLoading)} aria-pressed={Boolean(saved)} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'} onClick={()=>addWishlistFunc(productData._id)} > 
              <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill={saved ? '#e54865' : 'none'} stroke={saved ? '#e54865' : 'currentColor'} strokeWidth="1.8"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"/></svg>
              </button>
              {/* {auth? 
            <button className=' btn border-0 p-1 lh-1 text-muted carticon d-block' onClick={()=>addtocart(productData)}> 
              <img src={cartIcon} alt="image" />
              </button> : 
            <button className=' btn border-0 p-1 lh-1 text-muted carticon d-block' onClick={()=>addMyCart(productData)}> 
              <img src={cartIcon} alt="image" />
              </button> } */}
            </div>

            {newActive && <div className="newIcon position-absolute top-0 start-0 bgPrimary text-white py-0 px-1 fs-12 text-uppercase"> 
                <small className='text-uppercase'>new</small>
                </div>}
            {saleActive && productData.discount > 0 ?
            <div className="newIcon position-absolute top-0 start-0 bgDanger text-white py-0 px-lg-2 px-1  text-uppercase fs-12">  
                <small className='text-uppercase align-items-center'>Flat {productData.discount} 
                </small>
            </div>: null}
            {!(productData.totalProduct > 0) ?
            <div className="position-absolute bottom-0 start-50 translate-middle-x bgPrimarySecond text-white px-3 text-uppercase max-width">out of stock</div>:null}
        </div>
        <div className='category-name-box '> 
            <Link to={`/productview/${productData.slug}/${productData._id}`} className='pt-2 d-block text-center fs-xs-10 fw-bold'>{productData.productName}</Link>
        </div>
        <div className='category-name-box'> 
            <Link to={`/productview/${productData.slug}/${productData._id}`} className='pt-lg-2 pt-1 d-block mb-lg-2 mb-1 fs-xs-10 text-ellipsis'>{productData.shortDescription}</Link>
        </div>
        
        <div className='d-flex align-items-end justify-content-center gap-2 mb-2'>
            
            {productData.discount > 0 && <p className='text-decoration-line-through mb-0 fw-normal fs-14 fs-xs-10'>Rs. {productData.salePrice}</p>   } 

            <p className='mb-0 fs-xs-10 fw-bold'>  Rs.  {productData.discount > 0 ? productData.salePrice - Math.ceil(productData.salePrice * productData.discount/100) : productData.salePrice}</p>

            {productData.discount > 0 && <p className='mb-0 fw-normal textPrimarySecond fs-14 fs-xs-10'>({productData.discount} % off)</p>   } 
        </div>
        <div className='text-end gap-lg-3 gap-1 d-flex justify-content-between align-items-center'> 
          <button className="rounded-pill btn btnPrimary py-1 px-3 fs-14 fs-sm-8 flex-grow-1" onClick={()=>addMyCart(productData)} >Add to Cart</button>
          {/* <Link className="rounded-pill btn btnPrimary py-1 px-3 fs-14 fs-sm-8 flex-grow-1" to={`/checkout?productId=${productData._id}`} >Quick Buy</Link> */}
          <Link className="rounded-pill btn btnPrimary py-1 px-3 fs-14 fs-sm-8 flex-grow-1" to={`${auth ? `/quick-buy/${productData._id}` :  `/checkout?productId=${productData._id}` }`} >Quick Buy</Link>
        </div>

        {ratingData &&
        <div className='d-flex align-items-center justify-content-center'> 
        <Rating name="half-rating-read" defaultValue={ratingData.avrageRating} precision={0.5} readOnly />
        <small className='ms-2 fs-xs-10'>({ratingData.totalRatingCount})</small>
        </div>} 
        <CSSTransition
      in={showModal}
      timeout={900}
      classNames="popup"
      unmountOnExit
    >
      <Modal show={showModal} onHide={handleClose} animation={true}>
        <Modal.Header closeButton>
          <Modal.Title>Need to log in</Modal.Title>
        </Modal.Header>
        {/* <Modal.Body>
          <div className="d-flex gap-3 align-items-top">
            hello
          </div>
          
          
        </Modal.Body> */}
        <Modal.Footer>
          <Button className="btn btn-blue btn-outline-blue  px-2 me-3 py-1 text-capitalize" >
          <i className="fa-solid fa-left-long"></i> back to Products 
          </Button> 
          <Button className="btn btn-blue btn-outline-blue  px-2 me-3 py-1 text-capitalize" onClick={logInFunc} >
            Go to Sign In <i className="fa-solid fa-right-long"></i>
          </Button> 
        </Modal.Footer>
      </Modal>
    </CSSTransition>
    </div>
  )
}

ProductSmall.defaultProps = {
    // saleActive: true,
    newActive:false
  };

export default ProductSmall