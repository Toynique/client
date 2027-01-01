import React from 'react'
import { useSelector } from 'react-redux'
import { useLocation, useParams } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import Footer from '../Footer/Footer'
import Navbar from '../Header/Navbar'
import ProductSmall from '../Parts/ProductSmall'
import { collectionOf } from '../../utils/collection'

// Old and shared links point at a collection. If it has no toys, show them all.
export default function Collection({ field }) {
  const slug = useParams()[field] || ''
  const sub = new URLSearchParams(useLocation().search).get(`sub${field}`) || ''
  const products = useSelector(store => store.product.data)
  const { title, note, toys } = collectionOf(Array.isArray(products) ? products : [], field, slug, sub)
  return (
    <>
      <Navbar />
      <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
      <main className='toy-featured-section py-5'>
        <div className='container'>
          <h1 className='toy-section-heading mb-2'>{title}</h1>
          {note && <p className='mb-4'>{note}</p>}
          <div className='sb-cards'>
            {toys.map(item => <div key={item._id}><ProductSmall productData={item} /></div>)}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
