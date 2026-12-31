import React, { useEffect } from 'react'
import { ToastContainer } from 'react-toastify'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import Storybook from '../Storybook/Storybook'
import Navbar from '../Header/Navbar'
import Footer from '../Footer/Footer'
import 'bootstrap/dist/css/bootstrap.min.css'

const Index = () => {
  const productAllData = useSelector(store => store.product.data)
  const blogAllData = useSelector(store => store.blog.data)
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
        <div className="sb-home">
          <section className="sb-about">
            <img src="/assets/img/toynique-cta.png" alt="" loading="lazy" />
            <h2>Discover the perfect Cuddle Companion for your little ones</h2>
            <p>Toynique brings in the collectible range of 10 character cradle cuddler range, available in Pet and Wild line. Tell your little one a lullaby or let them discover the habits and habitats of these toy animal characters, encouraging cognitive development, enhancing motor skills, encouraging hand eye coordination, that too with the comfort of super soft luxuries plush friend we love to call the Cradle Cuddlers. Collect Them all. Love Toynique.</p>
            <p><strong>BIS certified to IS 9873 (Part 1). For ages 12 months and up. Made in India.</strong></p>
          </section>
          {blogAllData && blogAllData.length > 0 && (
            <section className="sb-journal">
              <header><h2>The Toynique journal</h2><Link to="/blog">Read all stories</Link></header>
              <div className="sb-posts">
                {blogAllData.slice(0, 3).map(blog => (
                  <Link className="sb-post" key={blog._id} to={`/blog/${blog.title}/${blog._id}`}>
                    <img src={blog.image} alt={blog.altTag || blog.title} loading="lazy" />
                    <div><h3>{blog.title}</h3><p>{blog.shortDescription}</p></div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Index
