import React, { useEffect, useState } from 'react'
import { resized } from './Photo'

// Finds the toy inside its photo, so that the drawing can show it at its true height.
function findToy(url) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const width = 160
      const height = Math.round(160 * image.naturalHeight / image.naturalWidth)
      const canvas = Object.assign(document.createElement('canvas'), { width, height })
      const context = canvas.getContext('2d')
      context.drawImage(image, 0, 0, width, height)
      const data = context.getImageData(0, 0, width, height).data
      const corner = [data[0], data[1], data[2]]
      let left = width, right = 0, top = height, bottom = 0
      for (let y = 0; y < height; y++) {
        let hits = 0
        for (let x = 0; x < width; x++) {
          const i = (y * width + x) * 4
          if (Math.abs(data[i] - corner[0]) + Math.abs(data[i + 1] - corner[1]) + Math.abs(data[i + 2] - corner[2]) > 30) {
            hits++; left = Math.min(left, x); right = Math.max(right, x)
          }
        }
        if (hits > 2) { top = Math.min(top, y); bottom = Math.max(bottom, y) }
      }
      if (bottom - top < height * 0.3 || right <= left) reject(new Error('Toy not found in photo'))
      else resolve({ src: onWhite(image) || image.src, width, height, left, right, top, bottom })
    }
    image.onerror = reject
    // The resized copy is served from this site, so its pixels can be read.
    image.src = resized(url, 640)
  })
}

// Turns the photo's pale backdrop pure white, so that it disappears into the card.
function onWhite(image) {
  try {
    const width = Math.min(480, image.naturalWidth)
    const height = Math.round(width * image.naturalHeight / image.naturalWidth)
    const canvas = Object.assign(document.createElement('canvas'), { width, height })
    const context = canvas.getContext('2d')
    context.drawImage(image, 0, 0, width, height)
    const pixels = context.getImageData(0, 0, width, height)
    const data = pixels.data
    const corners = [0, width - 1, (height - 1) * width, height * width - 1].map(i => i * 4)
    const white = [0, 1, 2].map(c => Math.max(200, Math.min(...corners.map(i => data[i + c])) - 8))
    for (let i = 0; i < data.length; i += 4) for (let c = 0; c < 3; c++) data[i + c] = data[i + c] * 255 / white[c]
    context.putImageData(pixels, 0, 0)
    return canvas.toDataURL('image/png')
  } catch {
    return null
  }
}

export default function SizeGuide({ name, photo, centimetres }) {
  const [toy, setToy] = useState(null)
  useEffect(() => {
    let current = true
    setToy(null)
    if (photo) findToy(photo).then(found => { if (current) setToy(found) }).catch(() => {})
    return () => { current = false }
  }, [photo])

  const floor = 100
  const scale = toy ? centimetres / (toy.bottom - toy.top) : 0
  return (
    <div className="sb-card sb-panel sb-sizecard">
      <h2>How big is {name}?</h2>
      <p>A drawing to compare sizes. Children vary.</p>
      <svg viewBox="0 0 150 112" role="img" aria-label={`Drawing: ${name}, about ${centimetres} centimetres tall, beside a child about 95 centimetres tall`}>
        <path d={`M6 ${floor}H144`} stroke="#C99B5F" strokeWidth=".8" />
        <g fill="#A9C6DA"><circle cx="42" cy="16" r="11" /><path d="M36 28h12c6 0 9 4 10 9l5 22c1 5-5 6-6 2l-5-18v22l-2 33c0 3-7 3-7 0l-1-28-1 28c0 3-7 3-7 0l-2-33V43l-5 18c-1 4-7 3-6-2l5-22c1-5 4-9 10-9Z" /></g>
        {toy
          ? <>
              {/* A soft edge, so that no shadow in the backdrop shows as a box. */}
              <radialGradient id="sb-soft"><stop offset=".74" stopColor="#FFFFFF" /><stop offset="1" stopColor="#000000" /></radialGradient>
              <mask id="sb-softmask" maskUnits="userSpaceOnUse" x="0" y="0" width="150" height="112">
                <ellipse cx="98" cy={floor - centimetres / 2} rx={(toy.right - toy.left) * scale * .72} ry={centimetres * .72} fill="url(#sb-soft)" />
              </mask>
              <g mask="url(#sb-softmask)" style={{ mixBlendMode: 'multiply' }}>
                <image href={toy.src} x={98 - ((toy.left + toy.right) / 2) * scale} y={floor - toy.bottom * scale} width={toy.width * scale} height={toy.height * scale} />
              </g>
            </>
          : <rect x="88" y={floor - centimetres} width="20" height={centimetres} rx="10" fill="#E8B7A4" />}
        <path d={`M84 ${floor - centimetres}H122`} stroke="#B5813F" strokeWidth=".5" strokeDasharray="2 1.5" />
        <path d={`M122 ${floor}V${floor - centimetres}`} stroke="#4A2312" strokeWidth=".6" />
        <text x="125" y={floor - centimetres / 2} fontSize="6">{centimetres} cm</text>
        <text x="36" y="109" fontSize="6" textAnchor="middle">Child, about 95 cm</text>
        <text x="103" y="109" fontSize="6" textAnchor="middle">{name}</text>
      </svg>
    </div>
  )
}
