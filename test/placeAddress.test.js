import test from 'node:test'
import assert from 'node:assert/strict'
import { addressFromPlace } from '../src/utils/placeAddress.js'

const part = (type, longText) => ({ types: [type], longText })

test('fills street, city, state and PIN code from a place', () => {
    const place = {
        formattedAddress: 'Tower 3, Sector 144, Noida, Uttar Pradesh 201306, India',
        addressComponents: [part('locality', 'Noida'), part('administrative_area_level_1', 'Uttar Pradesh'), part('postal_code', '201306'), part('country', 'India')]
    }
    assert.deepEqual(addressFromPlace(place, ['Uttar Pradesh']), { address: 'Tower 3, Sector 144', city: 'Noida', state: 'Uttar Pradesh', pincode: '201306' })
})

test('leaves blanks for what the place does not have', () => {
    assert.deepEqual(addressFromPlace({ formattedAddress: 'MG Road' }, []), { address: 'MG Road', city: '', state: '', pincode: '' })
})
