const words = value => String(value || '').replace(/-/g, ' ').trim().toLowerCase()

export function collectionOf(products, field, slug, sub) {
  const toys = products.filter(item =>
    words(item[field]) === words(slug) && (!sub || words(item[`sub${field}`]) === words(sub)))
  if (toys.length) {
    const name = words(sub || slug)
    return { title: name.replace(/\b\w/g, letter => letter.toUpperCase()), note: '', toys }
  }
  return {
    title: 'Shop all toys',
    note: products.length ? 'That collection is not here any more. Meet all our friends instead.' : '',
    toys: products
  }
}
