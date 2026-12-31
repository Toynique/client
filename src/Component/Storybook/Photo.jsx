import React from 'react'

const WIDTHS = [256, 640, 1080]
const canResize = () => !['localhost', '127.0.0.1'].includes(window.location.hostname)
export const resized = (url, width) => `/_vercel/image?url=${encodeURIComponent(encodeURI(url))}&w=${width}&q=75`

// A smaller copy of a product photo, falling back to the original if resizing is unavailable.
export default function Photo({ src, width = 640, alt = '', ...rest }) {
  if (!src) return null
  const small = canResize() && WIDTHS.includes(width) && src.includes('toynique.s3.')
  return (
    <img key={src} src={small ? resized(src, width) : src} alt={alt} decoding="async"
      onError={event => { if (event.currentTarget.dataset.original) return; event.currentTarget.dataset.original = '1'; event.currentTarget.src = src }}
      {...rest} />
  )
}
