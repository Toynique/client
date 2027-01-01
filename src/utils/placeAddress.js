// Turns a Google place into the fields of our address form.
const plain = value => String(value || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '')

export function addressFromPlace(place, states) {
    const parts = place?.addressComponents || []
    const find = type => parts.find(part => part.types?.includes(type))?.longText || ''
    const stateName = find('administrative_area_level_1')
    const state = states.find(name => plain(name) === plain(stateName)) || ''
    const pincode = find('postal_code').replace(/\s/g, '')
    const pieces = String(place?.formattedAddress || '')
        .split(',')
        .map(piece => piece.replace(/\b\d{3}\s?\d{3}\b/, '').trim())
        .filter(Boolean)
    // Some areas have no town in Google's parts, only in the written address, just before the state.
    const beforeState = pieces.findIndex(piece => plain(piece) === plain(stateName))
    // A village name such as "Chipyana Khurd Urf Tigri" is not what people write as their city: use the
    // district, or leave the city empty for the PIN code lookup to fill.
    const locality = find('locality')
    const village = /\b(urf|khurd|kalan)\b/i.test(locality)
    const city = village ? find('administrative_area_level_3') : locality || (beforeState > 1 ? pieces[beforeState - 1] : '') ||
        find('administrative_area_level_3') || find('administrative_area_level_2')
    // The street line is what is left once city, state, PIN code and country have their own boxes.
    const drop = [city, stateName, find('country')].filter(Boolean).map(plain)
    const address = pieces.filter(piece => !drop.includes(plain(piece))).join(', ')
    return { address, city, state, pincode }
}

// One address line from the separate boxes, skipping the empty ones.
export const joinStreet = (...parts) => parts
    .map(part => String(part || '').trim().replace(/^[,\s]+|[,\s]+$/g, ''))
    .filter(Boolean)
    .join(', ')
