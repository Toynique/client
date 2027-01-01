// Winter decorations: 1 December to 15 January, on the pages for browsing only.
export function isFestive(date) {
  const month = date.getMonth()
  return month === 11 || (month === 0 && date.getDate() <= 15)
}

export function isBrowsingPage(path) {
  return path === '/' || /^\/(products|productview|our-story|blog|wishlist)(\/|$)/.test(path)
}
