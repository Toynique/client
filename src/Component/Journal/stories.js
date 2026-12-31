// The Story corner. `toys` are matched against product names so each story shows the store's own photos.
export const STORIES = [
  {
    slug: 'pixie-and-the-missing-moonbeam',
    kind: 'Bedtime story',
    title: 'Pixie and the missing moonbeam',
    summary: 'A short story to read aloud, with a rabbit, a squirrel and a very shy moonbeam.',
    tint: '#D5E8F0',
    toys: ['pixie', 'nutsy'],
    body: [
      { p: 'Every night, one moonbeam came in through the window and lay across the end of the bed. Pixie the rabbit liked to say goodnight to it.' },
      { p: 'One evening it was not there. Pixie looked under the pillow. Nutsy the squirrel looked inside a slipper. They found one sock, two crayons and no moonbeam at all.' },
      { p: '"Perhaps it is lost," said Nutsy.' },
      { p: '"Perhaps it is shy," said Pixie. "Let us be very quiet."' },
      { p: 'So they lay down, side by side, and did not move an ear or a tail. They counted slowly to ten. Then they counted to ten again, because Nutsy had skipped seven.' },
      { p: 'A cloud drifted away from the moon, and there it was, stretched across the blanket as if it had been there all along.' },
      { p: '"Goodnight," whispered Pixie. The moonbeam did not answer. It never did. But it stayed until they were both asleep.' }
    ]
  },
  {
    slug: 'five-pretend-games',
    kind: 'Play ideas',
    title: 'Five pretend games for a slow afternoon',
    summary: 'Tea parties, a toy clinic and a post round. Nothing to buy and nothing to set up.',
    tint: '#FDF0C4',
    toys: ['muffins', 'ms. chick', 'mauji'],
    body: [
      { h: 'The tea party' }, { p: 'Each friend gets a cup, real or imaginary. Your child is the host and decides who sits where and what is being served.' },
      { h: 'The toy clinic' }, { p: 'Someone has a sore paw. Your child listens, checks and wraps it in a scarf. You can be the worried owner.' },
      { h: 'The animal voices guess' }, { p: 'Hold up a friend and make a sound, sometimes the wrong one. Being corrected is the fun part.' },
      { h: 'Hide and seek' }, { p: 'Hide one toy in plain sight and give clues: warmer, colder, warmer.' },
      { h: 'The post round' }, { p: 'Fold scraps of paper into letters. Your child delivers one to each friend and reads it out, in whatever words they like.' }
    ]
  },
  {
    slug: 'choosing-a-soft-toy',
    kind: 'For parents',
    title: 'What to check before you buy a soft toy',
    summary: 'The age mark, the safety mark, the seams and the label: a two-minute check.',
    tint: '#E1F0D9',
    toys: ['trunks', 'hunk'],
    body: [
      { h: 'The age on the label' }, { p: 'Buy for the age printed on the toy. Toynique toys are for ages 12 months and up. For babies under 12 months, keep soft toys out of the cot while they sleep.' },
      { h: 'The safety mark' }, { p: 'In India, toys need a BIS (ISI) mark with a licence number. You can look the number up in the BIS Care app.' },
      { h: 'Seams and small parts' }, { p: 'Gently pull at the seams, eyes, nose and anything stitched on. Nothing should give way. Repeat the check now and then as the toy gets older.' },
      { h: 'The care label' }, { p: 'Read it before the first wash. Let the toy dry fully before it goes back to your child.' }
    ]
  },
  {
    slug: 'meet-the-cuddle-crew',
    kind: 'Our friends',
    title: 'Meet the cuddle crew',
    summary: 'Ten characters, from a floppy-eared rabbit to a very calm hippo. Who is yours?',
    tint: '#FBE3E6',
    toys: ['grunty', 'me-ow', 'doo-doo'],
    crew: true,
    body: [{ p: 'Every friend in the crew has a name and a little character of its own. Tap one to get to know it.' }]
  }
]

export const findToy = (products, match) =>
  (Array.isArray(products) ? products : []).find(p => (p.productName || '').toLowerCase().includes(match))
