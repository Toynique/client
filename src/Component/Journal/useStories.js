import { useSelector } from 'react-redux'
import { STORIES } from './stories'

// Posts written in the admin from this date on are listed too. Older ones stay in the database, unlisted.
const SINCE = new Date('2027-01-01T00:00:00+05:30')

export const isNewPost = post => new Date(post?.createdAt) >= SINCE

export default function useStories() {
  const posts = useSelector(store => store.blog.data)
  const fresh = (Array.isArray(posts) ? posts : []).filter(isNewPost).map(post => ({
    slug: post._id,
    href: `/blog/${post.slug || 'story'}/${post._id}`,
    kind: 'From Toynique™',
    title: post.title,
    summary: post.shortDescription,
    image: post.image,
    tint: '#E9E2F4'
  }))
  return [...fresh, ...STORIES.map(story => ({ ...story, href: `/blog/${story.slug}` }))]
}
