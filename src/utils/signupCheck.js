// Catch typing slips (a comma for a dot, a short number) before an account is made with them.
export const emailProblem = email => /^[^\s@,;:()<>"]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/.test(String(email || '').trim()) && !String(email).includes('..')
  ? '' : 'Please check your email address. It should look like name@example.com.'
export const phoneProblem = phone => /^(\+?91|0)?[6-9]\d{9}$/.test(String(phone || '').replace(/[\s-]/g, ''))
  ? '' : 'Please enter a 10-digit mobile number.'
