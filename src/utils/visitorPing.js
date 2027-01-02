// Says "someone is here" so the shop can count visitors. It sends a random number and nothing else.
const EVERY = 30000

export function visitorId(storage, make = () => (window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}-${Math.random().toString(36).slice(2, 12)}`)) {
    try {
        const saved = storage.getItem('tn-visitor')
        if (saved) return saved
        const id = make()
        storage.setItem('tn-visitor', id)
        return id
    } catch {
        return make()
    }
}

export function startVisitorPing(apiUrl) {
    let storage = null
    try { storage = window.localStorage } catch { /* private browsing */ }
    const id = visitorId(storage)
    const ping = () => {
        if (document.visibilityState !== 'visible') return
        try {
            fetch(`${apiUrl}/api/visits/ping`, { method: 'POST', keepalive: true, credentials: 'omit', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) }).catch(() => {})
        } catch { /* counting must never break the page */ }
    }
    ping()
    window.setInterval(ping, EVERY)
    document.addEventListener('visibilitychange', ping)
}
