// Loading the toy list: keep the last good copy in the browser, and try again if a request fails.
const KEY = 'toynique-toys'
const usable = list => Array.isArray(list) && list.length > 0

export function savedToys(storage = globalThis.localStorage) {
  try {
    const list = JSON.parse(storage.getItem(KEY))
    return usable(list) ? list : []
  } catch {
    return []
  }
}

export async function loadToys(request, { storage = globalThis.localStorage, waits = [700, 2000] } = {}) {
  for (let attempt = 0; ; attempt++) {
    try {
      const list = await request()
      if (!Array.isArray(list)) throw new Error('Unexpected toy list')
      try { storage.setItem(KEY, JSON.stringify(list)) } catch { /* a full or blocked store only means no saved copy */ }
      return list
    } catch (error) {
      if (attempt >= waits.length) throw error
      await new Promise(resolve => setTimeout(resolve, waits[attempt]))
    }
  }
}
