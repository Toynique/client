import React from 'react'
import { useSelector } from 'react-redux'
import Photo from '../Storybook/Photo'
import { findToy } from './stories'
import './journal.css'

// The cover: the store's own toy photos in round storybook windows, standing on two hills.
export default function StoryArt({ story }) {
  const products = useSelector(store => store.product.data)
  if (story.image) return <div className="tn-art"><img className="tn-art-full" src={story.image} alt="" loading="lazy" /></div>
  return (
    <div className="tn-art" style={{ background: story.tint }} aria-hidden="true">
      <svg viewBox="0 0 400 100" preserveAspectRatio="none">
        <path d="M0 62C70 20 150 30 220 62S350 30 400 45V100H0Z" fill="#B9CF9A" />
        <path d="M0 78C90 55 170 95 260 75S370 70 400 80V100H0Z" fill="#9DBA7E" />
      </svg>
      <div className="tn-art-toys">
        {(story.toys || []).map(match => {
          const toy = findToy(products, match)
          return toy ? <span key={match}><Photo src={toy.thumbnailImage} width={256} loading="lazy" /></span> : null
        })}
      </div>
    </div>
  )
}
