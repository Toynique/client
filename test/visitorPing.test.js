import test from 'node:test'
import assert from 'node:assert/strict'
import { visitorId } from '../src/utils/visitorPing.js'

test('a browser keeps one random number, even if storage is blocked', () => {
    const box = new Map()
    const storage = { getItem: k => box.get(k), setItem: (k, v) => box.set(k, v) }
    let n = 0
    const make = () => `id-${++n}`
    assert.equal(visitorId(storage, make), 'id-1')
    assert.equal(visitorId(storage, make), 'id-1')
    assert.equal(visitorId(null, make), 'id-2')
})
