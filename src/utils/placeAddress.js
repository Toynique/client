// Turns a Google place into the fields of our address form.
const plain = value => String(value || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '')

export function addressFromPlace(place, states) {
    const parts = place?.addressComponents || []
    const find = type => parts.find(part => part.types?.includes(type))?.longText || ''
    const city = find('locality') || find('administrative_area_level_3') || find('administrative_area_level_2')
    const stateName = find('administrative_area_level_1')
    const state = states.find(name => plain(name) === plain(stateName)) || ''
    const pincode = find('postal_code').replace(/\s/g, '')
    // The street line is what is left once city, state, PIN code and country have their own boxes.
    const drop = [city, stateName, find('country')].filter(Boolean).map(plain)
    const address = String(place?.formattedAddress || '')
        .split(',')
        .map(piece => piece.replace(/\b\d{3}\s?\d{3}\b/, '').trim())
        .filter(piece => piece && !drop.includes(plain(piece)))
        .join(', ')
    return { address, city, state, pincode }
}
