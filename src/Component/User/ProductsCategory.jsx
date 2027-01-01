import React, { useMemo, useState } from 'react'
import Footer from '../Footer/Footer'
import Navbar from '../Header/Navbar'
import { useSelector } from 'react-redux'
import { ToastContainer } from 'react-toastify'
import { useLocation, useParams } from 'react-router-dom'
import ProductSmall from '../Parts/ProductSmall'

const ProductsCategory = () => {
    const { category = '' } = useParams()
    const location = useLocation()
    const categoryAllData = useSelector(store => store.category.data)
    const productAllData = useSelector(store => store.product.data)
    const [sortBy, setSortBy] = useState('')

    const categoryName = category.replace(/-/g, ' ').toLowerCase()
    const subcategory = new URLSearchParams(location.search).get('subcategory') || ''
    const subcategoryName = subcategory.replace(/-/g, ' ').toLowerCase()

    const categoryProducts = useMemo(() => {
        const products = Array.isArray(productAllData) ? productAllData : []
        return products.filter(item =>
            String(item.category || '').toLowerCase() === categoryName &&
            (!subcategoryName || String(item.subcategory || '').toLowerCase() === subcategoryName)
        )
    }, [productAllData, categoryName, subcategoryName])

    const visibleProducts = useMemo(() => {
        const products = [...categoryProducts]
        const discountedPrice = item => Number(item.salePrice || 0) -
            Math.ceil(Number(item.salePrice || 0) * Number(item.discount || 0) / 100)

        switch (sortBy) {
            case 'bestDeal':
                return products.filter(item => Number(item.salePrice) < Number(item.mrp) || Number(item.discount) > 0)
            case 'inStock':
                return products.filter(item => Number(item.totalProduct) > 0)
            case 'lowToHigh':
                return products.sort((a, b) => discountedPrice(a) - discountedPrice(b))
            case 'highToLow':
                return products.sort((a, b) => discountedPrice(b) - discountedPrice(a))
            default:
                return products
        }
    }, [categoryProducts, sortBy])

    const categoryBanner = (Array.isArray(categoryAllData) ? categoryAllData : []).filter(item =>
        String(item.category || '').toLowerCase() === categoryName && item.imageUrl
    )

  return (
    <>
    <Navbar/>
    <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
    {categoryBanner.map((cv, i) => (
      <section key={cv._id || i}>
        <img src={cv.imageUrl} alt={cv.category || "Toynique category"} className='img-fluid' />
      </section>
    ))}

    <section className='py-5'>
      <div className="container">
        {visibleProducts.length > 0 &&
        <div className="text-end d-flex gap-2 align-items-center justify-content-end ">
            <label htmlFor="toy-category-sort">Sort by:</label>
            <select id="toy-category-sort" value={sortBy} onChange={e => setSortBy(e.target.value)} className='border px-2 rounded sort-select'>
                <option value="">Recommended</option>
                <option value="bestDeal">Best Deal</option>
                <option value="inStock">In Stock</option>
                <option value="lowToHigh">Low To High</option>
                <option value="highToLow">High To Low</option>
            </select>
        </div>}
        {visibleProducts.length > 0 &&
        <div className="d-flex justify-centent-center align-items-center ">
          <div className="flex-grow-1 border borderPrimarySecond"></div>
          <h2 className="text-center px-2 text-uppercase fw-bold cl-welcome">{subcategoryName || 'All'}</h2>
          <div className="flex-grow-1 border borderPrimarySecond"></div>
        </div>}
        {visibleProducts.length > 0 ?
        <div className="row">
          {visibleProducts.map((item, index) => (
            <div key={item._id || index} className='col-lg-3 col-sm-4 col-6 p-2'>
              <ProductSmall productData={item} />
            </div>
          ))}
        </div> :
        <div className="h-200px no-product-wrap d-flex align-items-center justify-content-center">
            <span className="fs-32 text-uppercase border rounded shadow-sm p-3">no products found</span>
        </div>
        }
      </div>
    </section>
    <Footer/>
    </>
  )
}

export default ProductsCategory
