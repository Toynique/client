// The Story corner. `toys` are matched against product names so each story shows the store's own photos.
export const STORIES = [
  {
    slug: 'pixie-and-the-missing-moonbeam',
    kind: 'Bedtime story',
    title: 'Pixie and the missing moonbeam',
    summary: 'One night the moonbeam does not come. A hushed read-aloud for sleepy heads.',
    tint: '#D5E8F0',
    toys: ['pixie', 'nutsy'],
    story: true,
    body: [
      { p: 'Every night, when the house grew quiet, a moonbeam tiptoed in through the window and curled up at the end of the bed. And every night, Pixie the rabbit wished it goodnight.' },
      { p: 'But tonight, the end of the bed was dark.' },
      { p: 'Pixie peeped under the pillow. Nutsy the squirrel dived into a slipper. They found one stripy sock, two crayons and half a button. No moonbeam at all.' },
      { p: '"Oh dear," said Nutsy. "It must be lost."' },
      { p: '"Or perhaps," said Pixie, lifting one long ear, "it is shy. We must be very, very quiet."' },
      { p: 'So they lay down side by side. Not an ear twitched. Not a tail swished. They counted softly to ten, and then to ten again, because Nutsy had skipped seven.' },
      { q: 'Whoosh went the wind. Away sailed the cloud. Out peeped the moon.' },
      { p: 'And there it was, silver and soft, stretched across the blanket as if it had been there all along.' },
      { p: '"Goodnight," whispered Pixie. The moonbeam did not say a word. It never did. But it stayed, and it glowed, until two little friends were fast asleep.' },
      { end: 'The end. Sweet dreams.' }
    ]
  },
  {
    slug: 'five-pretend-games',
    kind: 'Play ideas',
    title: 'Five pretend games for a slow afternoon',
    summary: 'A tea party, a toy clinic, a post round and more. All you need is a friend or two.',
    tint: '#FDF0C4',
    toys: ['muffins', 'ms. chick', 'mauji'],
    layout: 'steps',
    body: [
      { p: 'Rainy day, long afternoon, nothing planned? Good. The best games begin with a cuddly friend and two little words: "Let\'s pretend."' },
      { h: 'The very grand tea party', text: 'Every friend gets a cup, real or imaginary. Your child is the host, and decides who sits where and what is on the menu. Moonlight biscuits? Of course.', say: '"One lump of sugar, or two?"' },
      { h: 'The toy clinic', text: 'Someone has a sore paw. The little doctor listens, checks and wraps it snugly in a scarf. You play the very worried owner.', say: '"Doctor, will my friend be all right?"' },
      { h: 'Who says moo?', text: 'Hold up a friend and make its sound, then get it gloriously wrong. Being the one who corrects a grown-up is the best part.', say: '"The elephant says... meow?"' },
      { h: 'Warmer, colder', text: 'Tuck one friend somewhere in plain sight and lead the search with clues until there is a happy squeal.', say: '"Warmer... warmer... oh, freezing!"' },
      { h: 'The post round', text: 'Fold scraps of paper into letters. Your child delivers one to each friend and reads it aloud, in whatever words they like.', say: '"Special delivery!"' }
    ]
  },
  {
    slug: 'choosing-a-soft-toy',
    kind: 'For parents',
    title: 'Before it gets the first hug',
    summary: 'Age mark, safety mark, seams and care label: a two-minute check before you buy a soft toy.',
    tint: '#E1F0D9',
    toys: ['trunks', 'hunk'],
    layout: 'checks',
    body: [
      { p: 'A soft toy goes everywhere: to bed, to breakfast, under the sofa and back again. Two quiet minutes now help you choose a friend you can feel good about.' },
      { h: 'The age on the label', text: 'Buy for the age printed on the toy. Toynique™ toys are for ages 12 months and up. For babies under 12 months, keep soft toys out of the cot while they sleep.' },
      { h: 'The safety mark', text: 'In India, toys need a BIS (ISI) mark with a licence number. You can look the number up in the BIS Care app.' },
      { h: 'Seams and small parts', text: 'Gently pull at the seams, eyes, nose and anything stitched on. Nothing should give way. Repeat the check now and then as the toy gets older.' },
      { h: 'The care label', text: 'Read it before you clean the toy. Toynique™ toys are dry clean only: do not bleach, tumble dry or iron them.' }
    ]
  },
  {
    slug: 'meet-the-cuddle-crew',
    kind: 'Our friends',
    title: 'Meet the cuddle crew',
    summary: 'A floppy-eared rabbit, a very calm hippo and all their pals, each with a rhyme. Who is yours?',
    tint: '#FBE3E6',
    toys: ['grunty', 'me-ow', 'doo-doo'],
    crew: true,
    body: [{ p: 'Some love a story, some love a game, and one is simply very good at being hugged. Say the rhymes out loud, then tap a friend to get to know them.' }]
  }
]

export const findToy = (products, match) =>
  (Array.isArray(products) ? products : []).find(p => (p.productName || '').toLowerCase().includes(match))
