import test from 'node:test';
import assert from 'node:assert/strict';
import { partOfDay, GREETINGS } from '../src/utils/daytime.js';

test('the greeting changes at 5am, noon, 5pm and 8pm', () => {
    const at = [4, 5, 11, 12, 16, 17, 19, 20, 0].map(partOfDay);
    assert.deepEqual(at, ['night', 'morning', 'morning', 'day', 'day', 'evening', 'evening', 'night', 'night']);
    assert.ok(at.every(part => GREETINGS[part]));
});
