// "This book is about your child": the name stays in this browser and is never sent anywhere.
const KEY = 'toynique:child'

// A first name only: letters (in any language), spaces, hyphens and apostrophes, at most 12 characters.
export function cleanName(text) {
  const kept = String(text || '').replace(/[^\p{L}\p{M} '’-]/gu, '').replace(/\s+/g, ' ').replace(/^[ '’-]+/, '')
  const name = [...kept].slice(0, 12).join('').replace(/[ '’-]+$/, '')
  return name ? name[0].toLocaleUpperCase() + name.slice(1) : ''
}

export const loadName = () => { try { return cleanName(localStorage.getItem(KEY)) } catch { return '' } }
export const saveName = name => {
  try { if (name) localStorage.setItem(KEY, name); else localStorage.removeItem(KEY) } catch { /* private browsing */ }
}

// The second line of each toy's rhyme, with the child in it.
const LINES = {
  pixie: name => `Pixie will cuddle ${name} goodnight.`,
  grunty: name => `Grunty keeps ${name} safe and sound.`,
  muffins: name => `Muffins wants ${name} to read one more.`,
  chick: name => `Ms. Chick keeps ${name} warm in sleep.`,
  'me-ow': name => `purr goes Me-ow, ${name}’s stripy cat.`,
  trunks: name => `Mr. Trunks has walked ${name}’s way.`,
  mauji: name => `Mauji makes ${name} a silly day.`,
  hunk: name => `Hunk likes to hug ${name}, head to toe.`,
  'doo-doo': name => `Doo-Doo is waiting, ${name}, for you.`,
  nutsy: name => `Nutsy has one for ${name} to hold.`
}

export function rhymeFor(theme, name) {
  const [first, second] = theme.rhyme
  const line = name && theme.animal && LINES[theme.match]
  return [first, line ? line(name) : second]
}
