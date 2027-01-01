// The last page of the book follows the visitor's own clock.
export const partOfDay = hour => hour >= 5 && hour < 12 ? 'morning' : hour >= 12 && hour < 17 ? 'day' : hour >= 17 && hour < 20 ? 'evening' : 'night'

export const GREETINGS = {
  morning: { hello: 'Good morning', ask: 'Which friend will you play with today?', icon: '☀\uFE0E' },
  day: { hello: 'Time to play', ask: 'Which friend will join the game?', icon: '☀\uFE0E' },
  evening: { hello: 'Good evening', ask: 'Which friend will sit with you for a story?', icon: '✦' },
  night: { hello: 'Goodnight', ask: 'Which friend will you cuddle tonight?', icon: '☾' }
}
