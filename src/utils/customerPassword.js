export const passwordRule = 'Use at least 6 characters, including an uppercase letter, a number and a special character (such as ! or @).';
export function passwordError(password) {
  if (typeof password !== 'string') return passwordRule;
  if (new TextEncoder().encode(password).length > 72) return 'Please use a shorter password.';
  return Array.from(password).length >= 6 && /\p{Lu}/u.test(password) && /\p{Nd}/u.test(password) && /[\p{P}\p{S}]/u.test(password) ? '' : passwordRule;
}
