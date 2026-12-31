import React, { useEffect } from 'react'
import { ToastContainer } from 'react-toastify'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import Storybook from '../Storybook/Storybook'
import Cta from '../Parts/Cta'
import Navbar from '../Header/Navbar'
import Footer from '../Footer/Footer'
import 'bootstrap/dist/css/bootstrap.min.css'

const toSlug = (value = '') => value.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-')

const Index = () => {
  const productAllData = useSelector(store => store.product.data)
  const blogAllData = useSelector(store => store.blog.data)
  const categoryAllData = useSelector(store => store.category.data)
  const products = Array.isArray(productAllData) ? productAllData : []

  useEffect(() => { document.title = 'Toynique | Soft plush toy friends for children' }, [])

  return (
    <>
      <ToastContainer />
      <Navbar />
      <main className="toy-home">
        {products.length > 0
          ? <Storybook products={products} />
          : <div className="d-flex align-items-center justify-content-center py-5" style={{ minHeight: '60vh' }} role="status">Opening the storybook…</div>}
        {categoryAllData && categoryAllData.length > 0 && (
          <section className="toy-category-strip">
            <div className="container py-4">
              <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-3">
                <div><span className="toy-eyebrow">Find a new favourite</span><h2 className="toy-section-heading mb-0">Shop by category</h2></div>
                <Link to="/products" className="toy-text-link">View all toys →</Link>
              </div>
              <div className="toy-category-links">
                {categoryAllData.slice(0, 6).map(category => (
                  <Link key={category._id} to={`/products/category/${toSlug(category.category)}`} className="toy-category-link">{category.category}<span aria-hidden="true">↗</span></Link>
                ))}
              </div>
            </div>
          </section>
        )}

        <Cta />

        {blogAllData && blogAllData.length > 0 && (
          <section className="toy-journal-section py-5">
            <div className="container">
              <div className="d-flex align-items-end justify-content-between flex-wrap gap-3 mb-4">
                <div><span className="toy-eyebrow">Ideas for growing minds</span><h2 className="toy-section-heading mb-0">The Toynique journal</h2></div>
                <Link to="/blog" className="toy-text-link">Read all stories →</Link>
              </div>
              <div className="row g-3">
                {blogAllData.slice(0, 3).map(blog => (
                  <div className="col-md-4" key={blog._id}>
                    <article className="toy-journal-card">
                      <Link to={`/blog/${blog.title}/${blog._id}`}><img src={blog.image} alt={blog.altTag || blog.title} loading="lazy" /></Link>
                      <div className="p-3"><Link to={`/blog/${blog.title}/${blog._id}`}><h3>{blog.title}</h3></Link><p>{blog.shortDescription}</p></div>
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}

export default Index
