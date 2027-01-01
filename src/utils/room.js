// Letters for the toy blocks on the shelf: no titles such as "Mr.", no spaces or dots, never a very long row.
export function blockLetters(name) {
  const plain = String(name || '').replace(/^(mr|mrs|ms)\.?\s+/i, '').replace(/[^\p{L}\p{M}\p{N}-]/gu, '')
  // Split by whole letters, so that marks in Hindi and other scripts stay with their letter.
  const text = (plain || 'TOY').toUpperCase()
  const letters = Intl.Segmenter ? [...new Intl.Segmenter().segment(text)].map(part => part.segment) : [...text]
  return letters.slice(0, 9)
}
