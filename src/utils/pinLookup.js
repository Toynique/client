// Reads the reply of api.postalpincode.in and returns { city, state } or null.
const plain = value => String(value || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z]/g, '');

export function placeFromPin(reply, states) {
    const office = reply?.[0]?.Status === 'Success' ? reply[0].PostOffice?.[0] : null;
    if (!office?.District) return null;
    return { city: office.District, state: states.find(name => plain(name) === plain(office.State)) || '' };
}
