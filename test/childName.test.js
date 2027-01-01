import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanName, rhymeFor } from '../src/utils/childName.js';
import { THEMES } from '../src/Component/Storybook/themes.js';
import { blockLetters } from '../src/utils/room.js';

test('only a short first name is kept', () => {
    assert.equal(cleanName('  aanya '), 'Aanya');
    assert.equal(cleanName('<b>9876543210'), 'B');
    assert.equal(cleanName('आन्या'), 'आन्या');
    assert.equal(cleanName('Anantharaman Venkatesh').length, 12);
    assert.equal(cleanName('123'), '');
});

test('every toy rhyme can carry the name', () => {
    for (const theme of THEMES) assert.match(rhymeFor(theme, 'Aanya')[1], /Aanya/, theme.match);
    assert.deepEqual(rhymeFor(THEMES[0], ''), THEMES[0].rhyme);
});

test('blocks keep whole Hindi letters', () => {
    assert.equal(blockLetters('आन्या').join(''), 'आन्या');
    assert.ok(blockLetters('आन्या').every(letter => !/^\p{M}/u.test(letter)));
});
