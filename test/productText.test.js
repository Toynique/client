import test from 'node:test';
import assert from 'node:assert/strict';
import { productParagraphs } from '../src/utils/productText.js';

test('shows the clean description as plain paragraphs', () => {
  assert.deepEqual(productParagraphs({ description: '<p>Hunk is a hippo.</p><p>About 30&nbsp;cm &amp; soft.</p>', shortDescription: 'old' }),
    ['Hunk is a hippo.', 'About 30 cm & soft.']);
});

test('falls back to the short text when there is no description', () => {
  assert.deepEqual(productParagraphs({ description: '<p><br></p>', shortDescription: 'Grunty the pig' }), ['Grunty the pig']);
  assert.deepEqual(productParagraphs(undefined), []);
});
