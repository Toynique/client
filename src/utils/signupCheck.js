// Only the address forms that mail providers actually hand out. Gmail is letters, numbers and
// dots (plus "+tag"); elsewhere "_" and "-" are also allowed.
const usableEmail = email => {
  const [local, domain, ...rest] = email.split('@')
  if (rest.length || !domain || local.length > 64) return false
  if (!/^([A-Za-z0-9-]*[A-Za-z0-9]\.)+[A-Za-z]{2,}$/.test(domain) || /(^|\.)-|-\./.test(domain)) return false
  return /^g(oogle)?mail\.com$/i.test(domain)
    ? /^[A-Za-z0-9]+(\.[A-Za-z0-9]+)*(\+[A-Za-z0-9_-]+)?$/.test(local)
    : /^[A-Za-z0-9][A-Za-z0-9_+-]*(\.[A-Za-z0-9_+-]+)*$/.test(local)
}

export const emailProblem = email => usableEmail(String(email || '').trim()) ? '' : 'Please check your email address. It should look like name@example.com.'
export const phoneProblem = phone => {
  const digits = String(phone || '').replace(/[\s-]/g, '')
  if (/^(\+?91|0)?[6-9]\d{9}$/.test(digits) || /^\+(?!91)[1-9]\d{7,14}$/.test(digits)) return ''
  return digits.startsWith('+') && !digits.startsWith('+91') ? 'Please check your mobile number.' : 'Please enter a 10-digit mobile number.'
}
