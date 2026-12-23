import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server'
import { createSession, isAuthConfigured } from '@/lib/auth'
import { getDb } from '@/lib/db'
import { checkRateLimit, resetRateLimit } from '@/lib/rate-limit'
import { clientIp, normalizeEmail, readPassword } from '@/lib/validation'

export const runtime = 'nodejs'

const GENERIC_ERROR = 'Incorrect email or password.'
let dummyHash: string | undefined

export async function POST(request: Request) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: 'Sign-in is unavailable: JWT_SECRET is missing or shorter than 32 characters.' },
      { status: 503 },
    )
  }

  const body = await request.json().catch(() => null)
  const email = normalizeEmail(body?.email)
  const password = readPassword(body?.password)
  if (!email || !password) {
    return NextResponse.json({ error: 'Enter a valid email and password.' }, { status: 400 })
  }

  const limitKey = `login:${clientIp(request)}:${email}`
  const limit = checkRateLimit(limitKey, 8, 15 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many attempts. Please wait a few minutes and try again.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  const user = getDb()
    .prepare('SELECT id, password_hash FROM users WHERE email = ?')
    .get(email) as { id: number; password_hash: string } | undefined

  // Compare against a throwaway hash for unknown emails so response timing doesn't reveal accounts.
  dummyHash ??= await bcrypt.hash('grandpro-timing-guard', 12)
  const valid = await bcrypt.compare(password, user?.password_hash ?? dummyHash)

  if (!user || !valid) {
    return NextResponse.json({ error: GENERIC_ERROR }, { status: 401 })
  }

  resetRateLimit(limitKey)
  await createSession(user.id)
  return NextResponse.json({ ok: true })
}
