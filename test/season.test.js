import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isBrowsingPage, isFestive, isSnowPage } from '../src/utils/season.js';

test('winter decorations run from 1 December to 15 January', () => {
    assert.ok(isFestive(new Date(2026, 11, 1)));
    assert.ok(isFestive(new Date(2027, 0, 15)));
    assert.ok(!isFestive(new Date(2027, 0, 16)));
    assert.ok(!isFestive(new Date(2026, 10, 30)));
});

test('never over the cart, checkout or payment pages', () => {
    for (const path of ['/', '/products', '/productview/a/1', '/our-story']) assert.ok(isBrowsingPage(path), path);
    for (const path of ['/cart', '/my-cart', '/checkout', '/quick-buy/1', '/order-confirmed/1', '/login']) assert.ok(!isBrowsingPage(path), path);
});

test('no snow on a toy\'s own page', () => {
    assert.ok(isSnowPage('/'));
    assert.ok(!isSnowPage('/productview/pixie/1'));
});
