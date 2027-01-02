// "Hi, I am…" cards from the toy's pack tag, with grammar tidied.
const CARDS = {
  'me-ow': ['Hi, I am Me-ow.', 'I am a cat.', 'I am shy and love to be on my own.', 'I can climb trees.', 'I love drinking milk and chasing mice.', 'I can go wherever you want to take me.'],
  doo: ['Hi, I am Doo-Doo.', 'I am a cow.', 'I live in a barn.', 'I give milk, from which cheese and yogurt are made.', 'I love eating hay and green grass.', 'I am found all around the world.'],
  mauji: ['Hi, I am Mauji.', 'I am a monkey.', 'I live in the forest, and sometimes in cities too.', 'I love jumping from one tree to another.', 'I love eating bananas.', 'I carry my young ones hanging on my belly.'],
  grunty: ['Hi, I am Grunty.', 'I am a pig.', 'I live in a sty on a farm.', 'I love eating everything.', 'I like to laze around in puddles.'],
  pixie: ['Hi, I am Pixie.', 'I am a rabbit.', 'I love hopping around and running really fast.', 'I live in a burrow.', 'My favourite food is carrot.', 'I love nibbling on all kinds of things.'],
  hunk: ['Hi, I am Hunk.', 'I am a hippo.', 'I live in the forest.', 'I love lazing around in muddy water.', 'I have thick skin and I eat plants.', 'I move around slow and steady.'],
  chick: ['Hi, I am Ms. Chick.', 'I am a hen.', 'I live in a coop on a farm.', 'I give eggs, for your omelette and sunny side up.', 'I love eating seeds.', 'I am a bird, but I can’t fly much.'],
  trunks: ['Hi, I am Mr. Trunks.', 'I am an elephant.', 'I live in the forest.', 'I am a peaceful animal and move in herds.', 'I love eating sugarcane and bananas.', 'I move around slowly.'],
  nutsy: ['Hi, I am Nutsy.', 'I am a squirrel.', 'I live near a barn or in a forest.', 'I love eating and hoarding nuts.', 'I nibble and eat.', 'I have a long furry tail.'],
  muffins: ['Hi, I am Muffins.', 'I am a dog.', 'I am man’s best friend.', 'I live in a kennel.', 'I love playing with a ball and running around.', 'I wag my tail when you pat my head.']
}

export function helloCard(product) {
  const name = String(product?.productName || '').toLowerCase()
  const key = Object.keys(CARDS).find(match => name.includes(match))
  return key ? [...CARDS[key], 'I am your cradle cuddler.'] : null
}
