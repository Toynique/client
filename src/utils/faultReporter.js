// Tells the shop when something breaks on a visitor's screen. Nothing typed into the site is sent.
const LIMIT = 10
const seen = new Set()
let endpoint = ''
let sent = 0

// Noise from browser add-ons and harmless browser warnings.
export const isNoise = text => !text || /^script error\.?$/i.test(text) || /ResizeObserver loop|-extension:\/\/|AbortError|The play\(\) request/i.test(text)

export function requestFault(error, apiOrigin, base = 'https://example.invalid') {
    if (!error?.config || error.code === 'ERR_CANCELED') return null
    const status = error.response?.status
    // A wrong password or an empty cart is the site working; no answer, or 5xx, is not.
    if (status && status < 500) return null
    let url
    try { url = new URL(error.config.url, base) } catch { return null }
    if (url.origin !== apiOrigin || url.pathname.startsWith('/api/health')) return null
    const path = url.pathname.replace(/[0-9a-f]{24}|\d{3,}/gi, ':id')
    return `${status ? `Server error ${status}` : 'No answer'} from ${String(error.config.method || 'get').toUpperCase()} ${path}`
}

export function report(kind, message) {
    const text = String(message || '').slice(0, 500)
    const key = `${kind}|${text}`
    if (!endpoint || isNoise(text) || seen.has(key) || sent >= LIMIT) return
    seen.add(key)
    sent += 1
    try {
        fetch(endpoint, {
            method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ kind, message: text, page: window.location.pathname })
        }).catch(() => {})
    } catch { /* reporting must never break the page */ }
}

export function watchFaults(apiUrl, axios) {
    const apiOrigin = new URL(apiUrl).origin
    endpoint = `${apiUrl}/api/health/report`
    window.addEventListener('error', event => {
        const target = event.target
        if (target && target !== window) {
            // navigator.onLine: a picture that fails because the visitor is offline is not our fault.
            if (target.tagName === 'IMG' && navigator.onLine && target.getAttribute('src')) report('image', `Picture did not load: ${target.src}`)
            return
        }
        report('crash', event.message)
    }, true)
    window.addEventListener('unhandledrejection', event => {
        // Failed requests are reported by the request watcher below, with better detail.
        if (!event.reason?.isAxiosError) report('crash', event.reason?.message || String(event.reason))
    })
    axios.interceptors.response.use(response => response, error => {
        const fault = navigator.onLine && requestFault(error, apiOrigin, window.location.origin)
        if (fault) report('request', fault)
        return Promise.reject(error)
    })
}
