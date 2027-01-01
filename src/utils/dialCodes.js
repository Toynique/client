// Country codes for numbers from outside India.
// An Indian number is kept as its 10 digits; any other is kept as "+<code><number>".
// `list` is [[country, flag, code, name]], built from the countries-list package.
const flagOf = code => String.fromCodePoint(...[...code].map(letter => 127397 + letter.charCodeAt(0)));

export function buildDial(countries) {
    return Object.entries(countries)
        .filter(([, item]) => item.phone?.[0])
        .map(([code, item]) => [code, flagOf(code), String(item.phone[0]), item.name])
        .sort((a, b) => (b[0] === 'IN') - (a[0] === 'IN') || a[3].localeCompare(b[3]));
}

export function fullNumber(list, country, number) {
    const typed = String(number || '').replace(/[\s-]/g, '');
    if (country === 'IN' || !typed || typed.startsWith('+')) return typed;
    return '+' + list.find(item => item[0] === country)[2] + typed.replace(/^0+/, '');
}

// Several countries share a code (+1, +44, +7), so the best known one is picked for those.
const usual = ['US', 'GB', 'RU', 'AU'];

export function splitNumber(list, value) {
    const saved = String(value || '');
    if (!saved.startsWith('+')) return ['IN', saved];
    const matches = list.filter(item => saved.startsWith('+' + item[2]))
        .sort((a, b) => b[2].length - a[2].length || usual.includes(b[0]) - usual.includes(a[0]));
    return matches.length ? [matches[0][0], saved.slice(matches[0][2].length + 1)] : ['IN', saved];
}
