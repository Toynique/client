import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import Navbar from '../Header/Navbar'
import Footer from '../Footer/Footer'
import Photo from '../Storybook/Photo'
import { themeFor, shortName } from '../Storybook/themes'
import './ourStory.css'

const OurStory = () => {
  const data = useSelector(store => store.product.data)
  const toys = Array.isArray(data) ? data : []

  useEffect(() => { document.title = 'Our Story | Toynique™' }, [])

  return (
    <>
      <Navbar />
      <main className="os">
        <header className="os-open">
          <h1>Every child has a first best friend</h1>
          <p>Before school, before playground friends, there is one soft someone. The one who gets tucked in first, hears every secret, and simply has to come along to Nani’s house.</p>
          <p>We bring you Toynique<sup className="tn-tm">™</sup> toys to be that friend.</p>
        </header>

        {toys.length > 0 && (
          <ul className="os-friends" aria-label="Our toy friends">
            {toys.map(toy => (
              <li key={toy._id}>
                <Link to={`/productview/${toy.slug}/${toy._id}`}>
                  <span style={{ background: themeFor(toy).tint }}><Photo src={toy.images?.[0]} width={256} alt="" loading="lazy" /></span>
                  {shortName(toy)}
                </Link>
              </li>
            ))}
          </ul>
        )}

        <div className="os-letter">
          <h2>Soft enough to fall asleep with</h2>
          <p>Long days end better with something to hold. Our Cradle Cuddlers are super-soft plush characters from our Pet and Wild lines, ready for car rides, nap time and the last hug before the light goes out.</p>
          <h2>A little hello on the tag</h2>
          <p>Look at your new friend’s tag and you will find a hello from them. Read it together, make up a silly voice, and read it again. That is how a toy becomes somebody with a name.</p>
          <h2>Made for little hands</h2>
          <p>Little ones squeeze, drag and chew the things they love. Our toys are BIS certified.</p>
          <h2>To the grown-ups</h2>
          <p>Years from now, the fur may be a little flat and one ear a little bent. We hope your child still knows exactly which friend that is.</p>
        </div>

        <div className="os-close">
          <p>So, who will yours be?</p>
          <Link className="os-btn" to="/products">Meet all the friends</Link>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default OurStory
