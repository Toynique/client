// Winter decorations: 1 December to 15 January, on the pages for browsing only.
export function isFestive(date) {
  const month = date.getMonth()
  return month === 11 || (month === 0 && date.getDate() <= 15)
}

// Snow would cover the price and the buying buttons on a toy's own page.
export function isSnowPage(path) {
  return isBrowsingPage(path) && !path.startsWith('/productview')
}

export function isBrowsingPage(path) {
  return path === '/' || /^\/(products|productview|our-story|blog|wishlist)(\/|$)/.test(path)
}
