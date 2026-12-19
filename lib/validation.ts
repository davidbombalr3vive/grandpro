const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 128

export function normalizeEmail(value: unknown) {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return null
  return email
}

export function readPassword(value: unknown, minLength = 1) {
  if (typeof value !== 'string') return null
  if (value.length < minLength || value.length > PASSWORD_MAX) return null
  return value
}

export function readName(value: unknown) {
  if (typeof value !== 'string') return null
  const name = value.trim()
  if (name.length < 1 || name.length > 80) return null
  return name
}

export function clientIp(request: Request) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}
