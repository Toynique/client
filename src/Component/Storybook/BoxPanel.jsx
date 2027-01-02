// What the Cradle Cuddlers box says, for the product page.
const LULLABY = [
  ['Cuddles and kisses to my Moon!', 'Cuddles and kisses to my Star!', 'Sleeping in your cradle soon,', 'You will wander near and far,'],
  ['Hop on clouds, ride in a balloon,', 'Let your dreams take you places away.', 'Sleep well, take rest my little one,', 'While mommy watches you every day.'],
  ['Cuddles and kisses, sweet dreams my charm.', 'I soothe you, I soothe you to sleep in my arms.']
]

const BoxPanel = () => (
  <div className="sb-card sb-panel">
    <h2>In the Cradle Cuddlers box</h2>
    <p>A gift box with a ribbon, a window to peek through and a lullaby printed inside.</p>
    <div style={{ textAlign: 'center', fontStyle: 'italic', margin: '14px 0' }}>
      {LULLABY.map(verse => (
        <p key={verse[0]}>{verse.map(line => <span key={line} style={{ display: 'block' }}>{line}</span>)}</p>
      ))}
    </div>
    <p className="sb-row"><strong>Comfort</strong><span>A familiar friend to cuddle</span></p>
    <p className="sb-row"><strong>Little hands</strong><span>Something to squeeze, grasp and hug</span></p>
    <p className="sb-row"><strong>Stories</strong><span>Make up adventures and talk together</span></p>
  </div>
)

export default BoxPanel
