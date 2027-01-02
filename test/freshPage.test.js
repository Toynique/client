import test from 'node:test'
import assert from 'node:assert/strict'
import { reloadOnce } from '../src/utils/freshPage.js'

test('an out-of-date page reloads once, never in a loop', () => {
    const store = new Map()
    let reloads = 0
    const win = { navigator: { onLine: true }, location: { reload: () => { reloads += 1 } },
        sessionStorage: { getItem: key => store.get(key), setItem: (key, value) => store.set(key, value) } }
    const stale = new Error('Failed to fetch dynamically imported module: /assets/Blog-1.js')
    assert.equal(reloadOnce(stale, win, 100000), true)
    assert.equal(reloadOnce(stale, win, 101000), false)
    assert.equal(reloadOnce(new Error('x is undefined'), win, 900000), false)
    assert.equal(reloads, 1)
})
