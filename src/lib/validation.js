export function validateEmail(email) {
  if (!email || typeof email !== 'string') return 'Email is required.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return 'Enter a valid email address.'
  return null
}
export function validatePassword(password) {
  if (!password) return 'Password is required.'
  if (password.length < 8) return 'Password must be at least 8 characters.'
  if (!/[A-Z]/.test(password)) return 'Password must contain an uppercase letter.'
  if (!/[a-z]/.test(password)) return 'Password must contain a lowercase letter.'
  if (!/[0-9]/.test(password)) return 'Password must contain a number.'
  return null
}
export function validateAmount(value, balance) {
  const n = Number(value)
  if (value === '' || value === null || value === undefined || Number.isNaN(n)) return 'Enter a valid amount.'
  if (n <= 0) return 'Amount must be greater than zero.'
  if (!/^\d+(\.\d{1,2})?$/.test(String(value).trim())) return 'Amount can have at most 2 decimal places.'
  if (n > 10000000) return 'Amount exceeds the ₹1,00,00,000 per-transfer limit.'
  if (balance !== undefined && balance !== null && n > balance) return 'Insufficient balance for this transfer.'
  return null
}
export function validateAccountNumber(num) {
  if (!num) return 'Account number is required.'
  if (!/^NOVA\d{7}$/.test(String(num).trim().toUpperCase())) return 'Account number must look like NOVA1001001.'
  return null
}
export function validateName(name) {
  if (!name || name.trim().length < 2) return 'Enter your full name.'
  return null
}
