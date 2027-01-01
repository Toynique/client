import React from 'react'
import withTm from '../Parts/withTm'
import { Link } from 'react-router-dom'
import StoryArt from './StoryArt'
import './journal.css'

export default function StoryCards({ stories }) {
  return (
    <div className="tn-stories">
      {stories.map(story => (
        <Link className="tn-story" key={story.slug} to={story.href}>
          <StoryArt story={story} />
          <div>
            <span className="tn-kind">{withTm(story.kind)}</span>
            <h3>{story.title}</h3>
            <p>{story.summary}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}
