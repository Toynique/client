// Country codes offered wherever a customer may give a number from outside India.
// An Indian number is kept as its 10 digits; any other is kept as "+<code><number>".
export const DIAL = [['IN', '🇮🇳', '91'], ['US', '🇺🇸', '1'], ['CA', '🇨🇦', '1'], ['GB', '🇬🇧', '44'], ['AU', '🇦🇺', '61'], ['AE', '🇦🇪', '971'], ['SG', '🇸🇬', '65']]

export function fullNumber(country, number) {
    const typed = String(number || '').replace(/[\s-]/g, '');
    if (country === 'IN' || !typed || typed.startsWith('+')) return typed;
    return '+' + DIAL.find(item => item[0] === country)[2] + typed.replace(/^0+/, '');
}

export function splitNumber(value) {
    const saved = String(value || '');
    const match = saved.startsWith('+') && DIAL.find(item => saved.startsWith('+' + item[2]));
    return match ? [match[0], saved.slice(match[2].length + 1)] : ['IN', saved];
}
