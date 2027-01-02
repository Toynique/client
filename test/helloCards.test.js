import test from 'node:test'
import assert from 'node:assert/strict'
import { helloCard } from '../src/Component/Storybook/helloCards.js'

test('each toy gets its own card, from the printed tag', () => {
  assert.equal(helloCard({ productName: 'Pixie, The Rabbit' })[0], 'Hi, I am Pixie.')
  assert.equal(helloCard({ productName: 'Doo-Doo, The Cow' })[1], 'I am a cow.')
  assert.equal(helloCard({ productName: 'Muffins, The Dog' })[1], 'I am a dog.')
  assert.equal(helloCard({ productName: 'Nutsy, The Squirrel' })[1], 'I am a squirrel.')
  assert.equal(helloCard({ productName: 'A new toy' }), null)
})
