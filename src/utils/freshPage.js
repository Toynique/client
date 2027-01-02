// After an update, a page opened earlier asks for files that no longer exist. Reload it once to get the new ones.
const KEY = 'tn-reloaded-at'
const GAP = 60000

export const isOldFiles = error => /dynamically imported module|not a valid JavaScript MIME type|Importing a module script failed|Unable to preload CSS/i.test(error?.message || '')

export function reloadOnce(error, win = window, now = Date.now()) {
    if (!isOldFiles(error) || win.navigator.onLine === false) return false
    try {
        // Never twice in a minute, so a real fault cannot loop.
        if (now - Number(win.sessionStorage.getItem(KEY) || 0) < GAP) return false
        win.sessionStorage.setItem(KEY, String(now))
    } catch { return false }
    win.location.reload()
    return true
}

export const freshImport = factory => () => factory().catch(error => {
    // While the page reloads, keep showing the loading screen instead of an error.
    if (reloadOnce(error)) return new Promise(() => {})
    throw error
})
