import test from 'node:test';
import assert from 'node:assert/strict';
import { placeFromPin } from '../src/utils/pinLookup.js';

const states = ['Haryana', 'Jammu and Kashmir'];
const reply = (State, District) => [{ Status: 'Success', PostOffice: [{ State, District }] }];

test('fills city and the matching state', () => {
    assert.deepEqual(placeFromPin(reply('Haryana', 'Gurgaon'), states), { city: 'Gurgaon', state: 'Haryana' });
    assert.equal(placeFromPin(reply('Jammu & Kashmir', 'Jammu'), states).state, 'Jammu and Kashmir');
});

test('leaves the state to the customer when it does not match, and ignores bad replies', () => {
    assert.equal(placeFromPin(reply('Elsewhere', 'X'), states).state, '');
    assert.equal(placeFromPin([{ Status: 'Error', PostOffice: null }], states), null);
    assert.equal(placeFromPin(undefined, states), null);
});
