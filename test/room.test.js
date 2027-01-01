import { test } from 'node:test';
import assert from 'node:assert/strict';
import { blockLetters } from '../src/utils/room.js';

test('blocks spell the toy name without titles, spaces or dots', () => {
    assert.equal(blockLetters('Pixie').join(''), 'PIXIE');
    assert.equal(blockLetters('Mr. Trunks').join(''), 'TRUNKS');
    assert.equal(blockLetters('Doo-Doo').join(''), 'DOO-DOO');
    assert.equal(blockLetters('').join(''), 'TOY');
    assert.equal(blockLetters('An extraordinarily long name').length, 9);
});
