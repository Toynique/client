export const passwordRule = 'Use at least 6 characters, including an uppercase letter, a number and a special character (such as ! or @).';
export const passwordChecks = password => [
  { label: 'At least 6 characters', met: Array.from(password).length >= 6 },
  { label: 'An uppercase letter (A-Z)', met: /\p{Lu}/u.test(password) },
  { label: 'A number (0-9)', met: /\p{Nd}/u.test(password) },
  { label: 'A special character, such as ! or @', met: /[\p{P}\p{S}]/u.test(password) }
];
export function passwordError(password) {
  if (typeof password !== 'string') return passwordRule;
  if (new TextEncoder().encode(password).length > 72) return 'Please use a shorter password.';
  return passwordChecks(password).every(check => check.met) ? '' : passwordRule;
}
