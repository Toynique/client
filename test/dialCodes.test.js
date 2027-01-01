import test from 'node:test';
import assert from 'node:assert/strict';
import { buildDial, fullNumber, splitNumber } from '../src/utils/dialCodes.js';
import { phoneProblem } from '../src/utils/signupCheck.js';

const list = buildDial({ CA: { name: 'Canada', phone: [1] }, US: { name: 'United States', phone: [1] }, AU: { name: 'Australia', phone: [61] }, IN: { name: 'India', phone: [91] }, XX: { name: 'No code', phone: [] } });

test('lists India first, then by name, with flags', () => {
    assert.deepEqual(list.map(item => item[0]), ['IN', 'AU', 'CA', 'US']);
    assert.equal(list[0][1], '🇮🇳');
});

test('builds and reads back numbers', () => {
    assert.equal(fullNumber(list, 'IN', '97111 92177'), '9711192177');
    assert.equal(fullNumber(list, 'AU', '0412 345 678'), '+61412345678');
    assert.deepEqual(splitNumber(list, '+61412345678'), ['AU', '412345678']);
    assert.deepEqual(splitNumber(list, '+14155550123'), ['US', '4155550123']);
    assert.deepEqual(splitNumber(list, '9711192177'), ['IN', '9711192177']);
});

test('sign-up accepts Indian mobiles and foreign numbers, not nonsense', () => {
    for (const good of ['9711192177', '+61412345678', '+14155550123', '+6834002']) assert.equal(phoneProblem(good), '', good);
    for (const bad of ['12345', '1234567890', '+9112345', '+61abc', '+0412345678', '+61']) assert.notEqual(phoneProblem(bad), '', bad);
});
