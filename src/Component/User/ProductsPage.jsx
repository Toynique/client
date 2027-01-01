import React, { useEffect, useMemo, useState } from 'react'
import Footer from '../Footer/Footer'
import Navbar from '../Header/Navbar'
import { useSelector } from 'react-redux'
import { ToastContainer } from 'react-toastify'
import { useLocation, Link } from 'react-router-dom'
import ProductSmall from '../Parts/ProductSmall'

const categoryImg = {
  'sunshine buddies': '/assets/img/sunshine-CATAGORY.webp',
  'study buddies': '/assets/img/STUDY-CATAGORY.webp',
  'play buddies': '/assets/img/PLAY-CATAGORY.webp',
  'dream buddies': '/assets/img/dream-CATAGORY.webp'
}

const ProductsPage = () => {
  const location = useLocation()
  const characterAllData = useSelector(store => store.character.data)
  const productAllData = useSelector(store => store.product.data)
  const [sortBy, setSortBy] = useState('')

  const queryKey = new URLSearchParams(location.search).get('key')
  const baseProducts = useMemo(() => {
    const products = Array.isArray(productAllData) ? productAllData : []
    if (queryKey === 'bestdeals') {
      return products.filter(item => Number(item.salePrice) < Number(item.mrp) || Number(item.discount) > 0)
    }
    if (queryKey === 'newarrivals') return products.slice(0, 20)
    return products
  }, [productAllData, queryKey])

  const visibleProducts = useMemo(() => {
    const products = [...baseProducts]
    const price = item => Number(item.salePrice || 0) - Math.ceil(Number(item.salePrice || 0) * Number(item.discount || 0) / 100)
    switch (sortBy) {
      case 'bestDeal':
        return products.filter(item => Number(item.salePrice) < Number(item.mrp) || Number(item.discount) > 0)
      case 'newArrival':
        return products.slice(0, 20)
      case 'inStock':
        return products.filter(item => Number(item.totalProduct) > 0)
      case 'lowToHigh':
        return products.sort((a, b) => price(a) - price(b))
      case 'highToLow':
        return products.sort((a, b) => price(b) - price(a))
      default:
        return products
    }
  }, [baseProducts, sortBy])

  const hasDeals = baseProducts.some(item => Number(item.salePrice) < Number(item.mrp) || Number(item.discount) > 0)

  const characterBanners = (characterAllData || []).filter(item => categoryImg[String(item.character || '').toLowerCase()])

  useEffect(() => {
    setSortBy('')
  }, [queryKey])

  return (
    <>
      <Navbar />
      <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
      {characterBanners.map(item => (
        <section key={item._id || item.character}>
          <img src={categoryImg[String(item.character).toLowerCase()]} alt={item.character} className='img-fluid w-100' />
        </section>
      ))}

      <main className='toy-featured-section py-5'>
        <div className='container'>
          <div className='d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4'>
            <div>
              <span className='toy-eyebrow'>Find something wonderful</span>
              <h1 className='toy-section-heading mb-0'>{queryKey === 'bestdeals' ? 'Best deals' : queryKey === 'newarrivals' ? 'New arrivals' : 'Shop all toys'}</h1>
            </div>
            <div className='d-flex align-items-center gap-2'>
              <label htmlFor='toy-product-sort' className='small mb-0'>Sort by</label>
              <select id='toy-product-sort' value={sortBy} onChange={event => setSortBy(event.target.value)} className='border rounded px-2 py-2 sort-select'>
                <option value=''>Recommended</option>
                {hasDeals && <option value='bestDeal'>Best deals</option>}
                <option value='newArrival'>New arrivals</option>
                <option value='inStock'>In stock</option>
                <option value='lowToHigh'>Price: low to high</option>
                <option value='highToLow'>Price: high to low</option>
              </select>
            </div>
          </div>

          {visibleProducts.length > 0 ? (
            <div className='row g-2 g-md-3'>
              {visibleProducts.map(item => (
                <div key={item._id} className='col-6 col-sm-4 col-lg-3'>
                  <ProductSmall productData={item} newActive={queryKey === 'newarrivals' || sortBy === 'newArrival'} />
                </div>
              ))}
            </div>
          ) : (
            <div className='text-center py-5'>
              <h2 className='toy-section-heading'>No toys found just yet</h2>
              <p className='text-muted'>Please explore our full collection for more cuddly companions.</p>
              <Link to='/products' className='toy-home-primary' onClick={() => setSortBy('')}>Explore all toys</Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

export default ProductsPage
