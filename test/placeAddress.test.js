import test from 'node:test'
import assert from 'node:assert/strict'
import { addressFromPlace, joinStreet } from '../src/utils/placeAddress.js'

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

test('takes the town from the written address when Google lists only the district', () => {
    const place = {
        formattedAddress: 'Sector 104, Noida, Uttar Pradesh 201304, India',
        addressComponents: [part('administrative_area_level_3', 'Gautam Buddha Nagar'), part('administrative_area_level_1', 'Uttar Pradesh'), part('postal_code', '201304'), part('country', 'India')]
    }
    assert.deepEqual(addressFromPlace(place, ['Uttar Pradesh']), { address: 'Sector 104', city: 'Noida', state: 'Uttar Pradesh', pincode: '201304' })
})

test('joins the separate boxes into one line', () => {
    assert.equal(joinStreet(' 11081 ', '', '16th Avenue, Gaur City 2,'), '11081, 16th Avenue, Gaur City 2')
})

test('a village name is not used as the city', () => {
    const place = {
        formattedAddress: '16th Ave, Gaur City 2, Chipyana Khurd Urf Tigri, Uttar Pradesh 201009, India',
        addressComponents: [
            { types: ['locality'], longText: 'Chipyana Khurd Urf Tigri' },
            { types: ['administrative_area_level_1'], longText: 'Uttar Pradesh' },
            { types: ['postal_code'], longText: '201009' },
            { types: ['country'], longText: 'India' },
        ],
    }
    assert.equal(addressFromPlace(place, ['Uttar Pradesh']).city, '')
    place.addressComponents.push({ types: ['administrative_area_level_3'], longText: 'Ghaziabad' })
    assert.equal(addressFromPlace(place, ['Uttar Pradesh']).city, 'Ghaziabad')
})
