import React, { useEffect } from 'react'
import { ToastContainer } from 'react-toastify'
import { useDispatch, useSelector } from 'react-redux'
import { productdata } from '../../redux/slice/product'
import { Link } from 'react-router-dom'
import Storybook from '../Storybook/Storybook'
import Navbar from '../Header/Navbar'
import Footer from '../Footer/Footer'
import StoryCards from '../Journal/StoryCards'
import useStories from '../Journal/useStories'
import Reviews from '../Storybook/Reviews'
import { themeFor } from '../Storybook/themes'

const Icon = ({ d }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
)

const Index = () => {
  const productAllData = useSelector(store => store.product.data)
  const failed = useSelector(store => store.product.isError)
  const dispatch = useDispatch()
  const stories = useStories()
  const products = Array.isArray(productAllData) ? productAllData : []

  const cow = products.find(product => themeFor(product).animal === 'Cow')

  useEffect(() => { document.title = 'Toynique™ | Soft plush toy friends for children' }, [])

  return (
    <>
      <ToastContainer autoClose={2500} pauseOnHover={false} pauseOnFocusLoss={false} />
      <Navbar />
      <main className="toy-home">
        {products.length > 0
          ? <Storybook products={products} />
          : (
            <div className="sb-waiting" aria-busy={!failed}>
              <img src="/assets/img/logo-dark.png" alt="Toynique™, thoughtfully crafted toys" />
              <p role="status">{failed ? 'The toys did not load. Please check your connection.' : 'Opening the book…'}</p>
              {failed && <button type="button" className="sb-tab sb-go" onClick={() => dispatch(productdata())}>Try again</button>}
            </div>
          )}
        <div className="sb-home">
          <section className="sb-about" aria-labelledby="sb-about-title">
            <figure>
              <img src="/assets/img/nursery-doodoo.webp" width="640" height="500" alt="A mother and her baby playing on the nursery floor with Doo-Doo the cow" loading="lazy" />
              {cow && <figcaption><Link to={`/productview/${cow.slug}/${cow._id}`}>Say hello to Doo-Doo</Link></figcaption>}
            </figure>
            <div>
              <h2 id="sb-about-title">Discover the perfect cuddle companion for your little ones</h2>
              <p>Meet the Cradle Cuddlers, ten super-soft plush characters to collect, in our Pet and Wild lines.</p>
              <ul>
                <li><Icon d="M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm11-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /><span><strong>Sing together</strong>Make each friend part of lullaby time.</span></li>
                <li><Icon d="M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm5 12 5 5" /><span><strong>Discover animals</strong>Learn their habits and habitats as you play.</span></li>
                <li><Icon d="M12 20s-8-4.6-8-10.4C4 6.5 6.2 5 8.4 5c1.6 0 2.9.9 3.6 2.2C12.700 5.900 14 5 15.600 5 17.800 5 20 6.5 20 9.600 20 15.400 12 20 12 20Z" /><span><strong>Grow through cuddles</strong>Encourages thinking, motor skills and hand-eye coordination.</span></li>
              </ul>
              <a className="sb-tab sb-go" href="#shop-all">Collect them all</a>
            </div>
          </section>
          <section className="tn-journal">
            <header><h2>Story corner</h2><Link to="/blog">Read all stories</Link></header>
            <StoryCards stories={stories.slice(0, 3)} />
          </section>
          <Reviews />
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Index
