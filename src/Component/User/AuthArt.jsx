import React from 'react'
import { useSelector } from 'react-redux'
import Photo from '../Storybook/Photo'
import { THEMES } from '../Storybook/themes'
import './authArt.css'

const firstName = name => name.split(/,| -/)[0].trim()

// The picture beside the sign-in forms: six of the toys, each at its own little window.
export default function AuthArt() {
  const products = useSelector(store => store.product?.data) || []
  const friends = products.filter(product => product.images?.[0]).slice(0, 6)
  return (
    <aside className="tn-recovery__visual tn-windows">
      <ul>
        {Array.from({ length: 6 }, (_, index) => {
          const product = friends[index]
          const theme = THEMES.find(item => product?.productName.toLowerCase().includes(item.match)) || THEMES[index % THEMES.length]
          return (
            <li key={index} style={{ background: theme.tint }}>
              {product && <>
                <Photo src={product.images[0]} width={640} alt={product.altTag || product.productName} />
                <span>{firstName(product.productName)}</span>
              </>}
            </li>
          )
        })}
      </ul>
      <p>Soft friends with stories to tell.</p>
    </aside>
  )
}
