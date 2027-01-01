import { test } from 'node:test';
import assert from 'node:assert/strict';
import { collectionOf } from '../src/utils/collection.js';

const toys = [{ _id: '1', category: 'Wild', subcategory: 'Big Cats' }, { _id: '2', category: 'Pet' }];

test('a collection shows its own toys', () => {
    const page = collectionOf(toys, 'category', 'wild', '');
    assert.equal(page.title, 'Wild');
    assert.deepEqual(page.toys.map(t => t._id), ['1']);
    assert.equal(collectionOf(toys, 'category', 'wild', 'big-cats').title, 'Big Cats');
});

test('an unknown collection shows every toy instead of an empty page', () => {
    const page = collectionOf(toys, 'category', 'gone', '');
    assert.equal(page.toys.length, 2);
    assert.ok(page.note);
});
