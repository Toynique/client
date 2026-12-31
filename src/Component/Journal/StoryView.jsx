import React, { useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Navbar from '../Header/Navbar'
import Footer from '../Footer/Footer'
import Photo from '../Storybook/Photo'
import { shortName } from '../Storybook/themes'
import { STORIES } from './stories'
import useStories from './useStories'
import StoryArt from './StoryArt'
import StoryCards from './StoryCards'
import './journal.css'

export default function StoryView() {
  const { storySlug } = useParams()
  const products = useSelector(store => store.product.data)
  const all = useStories()
  const story = STORIES.find(s => s.slug === storySlug)

  useEffect(() => { if (story) document.title = `${story.title} | Toynique` }, [story])

  if (!story) return <Navigate to="/blog" replace />
  return (
    <>
      <Navbar />
      <main className="tn-page tn-read">
        <Link to="/blog" className="tn-back">All stories</Link>
        <article>
          <StoryArt story={story} />
          <span className="tn-kind">{story.kind}</span>
          <h1>{story.title}</h1>
          {story.body.map((block, i) => block.h ? <h2 key={i}>{block.h}</h2> : <p key={i}>{block.p}</p>)}
          {story.crew && Array.isArray(products) && (
            <ul className="tn-crew">
              {products.map(p => (
                <li key={p._id}>
                  <Link to={`/productview/${p.slug}/${p._id}`}>
                    <Photo src={p.thumbnailImage} width={256} loading="lazy" />
                    <span>{shortName(p)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <Link to="/products" className="btn btn-primary">Shop all toys</Link>
        </article>
        <section className="tn-journal">
          <header><h2>Read next</h2></header>
          <StoryCards stories={all.filter(s => s.slug !== story.slug).slice(0, 3)} />
        </section>
      </main>
      <Footer />
    </>
  )
}
