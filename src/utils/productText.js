// The clean product text is saved as `description` (simple HTML). Older products may only have `shortDescription`.
const ENTITIES = { '&nbsp;': ' ', '&amp;': '&', '&#39;': "'", '&quot;': '"', '&lt;': '<', '&gt;': '>' }

export function productParagraphs(product) {
  const clean = String(product?.description || '')
    .split(/<\/p>|<br\s*\/?>/i)
    .map(part => part.replace(/<[^>]*>/g, '').replace(/&(nbsp|amp|#39|quot|lt|gt);/g, entity => ENTITIES[entity]).trim())
    .filter(Boolean)
  if (clean.length) return clean
  const old = String(product?.shortDescription || '').trim()
  return old ? [old] : []
}
