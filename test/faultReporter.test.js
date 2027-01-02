import test from 'node:test'
import assert from 'node:assert/strict'
import { isNoise, requestFault } from '../src/utils/faultReporter.js'

const api = 'https://toyniquetoys.shop'
const fail = (status, url = `${api}/api/order/100139`) => ({ config: { url, method: 'get' }, response: status ? { status } : undefined })

test('only real failures of our own server are reported', () => {
    assert.equal(requestFault(fail(500), api), 'Server error 500 from GET /api/order/:id')
    assert.equal(requestFault(fail(0), api), 'No answer from GET /api/order/:id')
    assert.equal(requestFault(fail(401), api), null)
    assert.equal(requestFault(fail(500, 'https://elsewhere.test/x'), api), null)
    assert.equal(requestFault(fail(500, `${api}/api/health/report`), api), null)
    assert.equal(requestFault({ code: 'ERR_CANCELED', config: {} }, api), null)
})

test('browser noise is ignored', () => {
    assert.ok(isNoise('Script error.'))
    assert.ok(isNoise('ResizeObserver loop limit exceeded'))
    assert.ok(!isNoise('x is undefined'))
})
