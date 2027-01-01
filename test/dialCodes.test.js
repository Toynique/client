import test from 'node:test';
import assert from 'node:assert/strict';
import { fullNumber, splitNumber } from '../src/utils/dialCodes.js';
import { phoneProblem } from '../src/utils/signupCheck.js';

test('builds and reads back numbers', () => {
    assert.equal(fullNumber('IN', '97111 92177'), '9711192177');
    assert.equal(fullNumber('AU', '0412 345 678'), '+61412345678');
    assert.deepEqual(splitNumber('+61412345678'), ['AU', '412345678']);
    assert.deepEqual(splitNumber('9711192177'), ['IN', '9711192177']);
});

test('sign-up accepts Indian mobiles and foreign numbers, not nonsense', () => {
    for (const good of ['9711192177', '+61412345678', '+14155550123']) assert.equal(phoneProblem(good), '', good);
    for (const bad of ['12345', '1234567890', '+9112345', '+61abc', '+0412345678']) assert.notEqual(phoneProblem(bad), '', bad);
});
