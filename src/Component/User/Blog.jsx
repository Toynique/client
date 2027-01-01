import React, { useEffect } from 'react'
import Footer from '../Footer/Footer'
import Navbar from '../Header/Navbar'
import StoryCards from '../Journal/StoryCards'
import useStories from '../Journal/useStories'
import '../Journal/journal.css'

const Blog = () => {
  const stories = useStories()
  useEffect(() => { document.title = 'Story corner | Toynique™' }, [])
  return (
    <>
      <Navbar />
      <main className="tn-page tn-journal">
        <h1>Story corner</h1>
        <p className="tn-lead">Stories to read aloud, games to play on the floor and a few quiet notes for grown-ups.</p>
        <StoryCards stories={stories} />
      </main>
      <Footer />
    </>
  )
}

export default Blog
