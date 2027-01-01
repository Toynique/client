import React, { useEffect } from 'react'
import withTm from '../Parts/withTm'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import Navbar from '../Header/Navbar'
import Footer from '../Footer/Footer'
import Photo from '../Storybook/Photo'
import { shortName, themeFor } from '../Storybook/themes'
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

  useEffect(() => { if (story) document.title = `${story.title} | Toynique™` }, [story])

  if (!story) return <Navigate to="/blog" replace />
  return (
    <>
      <Navbar />
      <main className="tn-page tn-read">
        <Link to="/blog" className="tn-back">All stories</Link>
        <article>
          <StoryArt story={story} />
          <span className="tn-kind">{withTm(story.kind)}</span>
          <h1>{story.title}</h1>
          <div className={story.story ? 'tn-tale' : undefined}>
            {story.body.filter(block => !block.h).map((block, i) => (
              block.q ? <blockquote key={i}>{block.q}</blockquote>
                : block.end ? <p key={i} className="tn-end">{block.end}</p>
                  : <p key={i}>{block.p}</p>
            ))}
          </div>
          {story.layout && (
            <ol className={`tn-cards tn-cards-${story.layout}`}>
              {story.body.filter(block => block.h).map(block => (
                <li key={block.h}>
                  <h2>{block.h}</h2>
                  <p>{withTm(block.text)}</p>
                  {block.say && <p className="tn-say">{block.say}</p>}
                </li>
              ))}
            </ol>
          )}
          {story.crew && Array.isArray(products) && (
            <ul className="tn-crew">
              {products.map(p => {
                const theme = themeFor(p)
                return (
                  <li key={p._id}>
                    <Link to={`/productview/${p.slug}/${p._id}`} style={{ background: theme.tint }}>
                      <Photo src={p.thumbnailImage} width={256} loading="lazy" />
                      <strong>{shortName(p)}</strong>
                      {theme.animal && <span className="tn-kind">{theme.animal}</span>}
                      <span>{theme.rhyme.length ? theme.rhyme.map(line => <span key={line}>{line}</span>) : theme.line}</span>
                    </Link>
                  </li>
                )
              })}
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
