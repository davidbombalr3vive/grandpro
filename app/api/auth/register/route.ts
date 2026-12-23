import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server'
import { createSession, isAuthConfigured } from '@/lib/auth'
import { getDb } from '@/lib/db'
import { checkRateLimit } from '@/lib/rate-limit'
import { PASSWORD_MIN, clientIp, normalizeEmail, readName, readPassword } from '@/lib/validation'

export const runtime = 'nodejs'

export async function POST(request: Request) {
  if (!isAuthConfigured()) {
    return NextResponse.json(
      { error: 'Registration is unavailable: JWT_SECRET is missing or shorter than 32 characters.' },
      { status: 503 },
    )
  }

  const limit = checkRateLimit(`register:${clientIp(request)}`, 5, 60 * 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: 'Too many sign-ups from this network. Try again later.' },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSeconds) } },
    )
  }

  const body = await request.json().catch(() => null)
  const name = readName(body?.name)
  const email = normalizeEmail(body?.email)
  const password = readPassword(body?.password, PASSWORD_MIN)
  if (!name) return NextResponse.json({ error: 'Enter your name.' }, { status: 400 })
  if (!email) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  if (!password) {
    return NextResponse.json(
      { error: `Password must be at least ${PASSWORD_MIN} characters.` },
      { status: 400 },
    )
  }

  const passwordHash = await bcrypt.hash(password, 12)
  let userId: number
  try {
    const result = getDb()
      .prepare('INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)')
      .run(email, name, passwordHash)
    userId = Number(result.lastInsertRowid)
  } catch (error) {
    if (error instanceof Error && error.message.includes('UNIQUE')) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 },
      )
    }
    throw error
  }

  await createSession(userId)
  return NextResponse.json({ ok: true }, { status: 201 })
}
