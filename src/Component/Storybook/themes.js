import { productParagraphs } from '../../utils/productText.js';
// Look and words for each toy. Price, stock and photos always come from the store's own data.
export const THEMES = [
 {
  "match": "pixie",
  "animal": "Rabbit",
  "line": "A soft, floppy-eared friend who is always ready to spread joy and snuggles.",
  "rhyme": [
   "Hop through the daisies, soft and light,",
   "Pixie will cuddle you goodnight."
  ],
  "tint": "#D5E8F0",
  "button": "#3F6F8C"
 },
 {
  "match": "grunty",
  "animal": "Pig",
  "line": "A rosy, round little friend who is happiest snuggled right beside you.",
  "rhyme": [
   "Splish in the puddle, pink and round,",
   "Grunty snuggles without a sound."
  ],
  "tint": "#FBE3E6",
  "button": "#9C4560"
 },
 {
  "match": "muffins",
  "animal": "Dog",
  "line": "A fluffy puppy with all the time in the world for your stories.",
  "rhyme": [
   "Wag by the kennel, flop on the floor,",
   "Muffins wants one story more."
  ],
  "tint": "#DCEBF2",
  "button": "#7A5230"
 },
 {
  "match": "chick",
  "animal": "Hen",
  "line": "A cheerful hen who likes early mornings and big cuddles.",
  "rhyme": [
   "Up with the sunshine, cluck and peep,",
   "Ms. Chick keeps you warm in sleep."
  ],
  "tint": "#FDF0C4",
  "button": "#8A5A12"
 },
 {
  "match": "me-ow",
  "animal": "Cat",
  "line": "A stripy cat with a very soft hug for bedtime.",
  "rhyme": [
   "Moon on the window, yarn on the mat,",
   "purr goes Me-ow, the stripy cat."
  ],
  "tint": "#E9E2F4",
  "button": "#9A4A17"
 },
 {
  "match": "trunks",
  "animal": "Elephant",
  "line": "A gentle elephant with big ears, ready for warm, sunny adventures with you.",
  "rhyme": [
   "Down by the river, big ears sway,",
   "Mr. Trunks has walked your way."
  ],
  "tint": "#D4E6F4",
  "button": "#3D6890"
 },
 {
  "match": "mauji",
  "animal": "Monkey",
  "line": "The playful one, always up for one more game.",
  "rhyme": [
   "Swing on the branches, munch and play,",
   "Mauji makes a silly day."
  ],
  "tint": "#E1F0D9",
  "button": "#7C3F16"
 },
 {
  "match": "hunk",
  "animal": "Hippo",
  "line": "Round, calm and very good at being hugged.",
  "rhyme": [
   "Lily pads floating, cool and slow,",
   "Hunk likes to hug you, head to toe."
  ],
  "tint": "#D3EDEA",
  "button": "#2F6B66"
 },
 {
  "match": "doo-doo",
  "animal": "Cow",
  "line": "Black and white patches, little horns and a sleepy smile.",
  "rhyme": [
   "Over the meadow, gentle moo,",
   "Doo-Doo is waiting there for you."
  ],
  "tint": "#E4ECF6",
  "button": "#544A7C"
 },
 {
  "match": "nutsy",
  "animal": "Squirrel",
  "line": "A busy little squirrel with a bushy tail and plenty of mischief.",
  "rhyme": [
   "Acorns are falling, red and gold,",
   "Nutsy has one for you to hold."
  ],
  "tint": "#FBE8D2",
  "button": "#7B5327"
 }
];

export function themeFor(product) {
  const name = (product?.productName || '').toLowerCase();
  const index = THEMES.findIndex(theme => name.includes(theme.match));
  return index < 0
    ? { ...THEMES[0], index: 0, line: productParagraphs(product)[0] || '', rhyme: [], animal: '' }
    : { ...THEMES[index], index };
}

export const shortName = product => (product?.productName || '').split(/,| - /)[0].trim();
