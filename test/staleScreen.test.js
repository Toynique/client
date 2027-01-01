import test from 'node:test'
import assert from 'node:assert/strict'
import { shouldReload } from '../src/utils/staleScreen.js'

test('a screen file that has gone reloads the page once', () => {
    const gone = new TypeError('Failed to fetch dynamically imported module: https://x/assets/LogIn-1.js')
    assert.equal(shouldReload(gone, null, 1000000), true)
    assert.equal(shouldReload(new TypeError('Importing a module script failed.'), 0, 1000000), true)
    assert.equal(shouldReload(gone, 990000, 1000000), false)
    assert.equal(shouldReload(new TypeError('x is undefined'), 0, 1000000), false)
})
