import { randomUUID } from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { getDb } from '@/lib/db'

export const SESSION_COOKIE = 'grandpro_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7
const PLACEHOLDER_SECRET = 'change-this-to-a-long-random-string-in-production'

export type SessionUser = { id: number; email: string; name: string }

export class AuthConfigError extends Error {}

function getSecretKey() {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32 || secret === PLACEHOLDER_SECRET) {
    throw new AuthConfigError('JWT_SECRET must be set to a random string of at least 32 characters.')
  }
  return new TextEncoder().encode(secret)
}

export function isAuthConfigured() {
  try {
    getSecretKey()
    return true
  } catch {
    return false
  }
}

function cookieOptions(maxAge: number) {
  const isProd = process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    path: '/',
    maxAge,
    secure: true,
    // The v0 preview renders the app inside a cross-site iframe, which drops SameSite=Lax cookies.
    sameSite: isProd ? ('lax' as const) : ('none' as const),
  }
}

export async function createSession(userId: number) {
  const key = getSecretKey()
  const sessionId = randomUUID()
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS

  getDb()
    .prepare('INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)')
    .run(sessionId, userId, expiresAt)

  const token = await new SignJWT({ sid: sessionId })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(userId))
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(key)

  const store = await cookies()
  store.set(SESSION_COOKIE, token, cookieOptions(SESSION_TTL_SECONDS))
}

async function readSessionClaims() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, getSecretKey(), { algorithms: ['HS256'] })
    if (typeof payload.sid !== 'string' || !payload.sub) return null
    return { sessionId: payload.sid, userId: Number(payload.sub) }
  } catch {
    return null
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const claims = await readSessionClaims()
  if (!claims) return null

  const user = getDb()
    .prepare(
      `SELECT u.id, u.email, u.name FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.user_id = ? AND s.expires_at > unixepoch()`,
    )
    .get(claims.sessionId, claims.userId) as SessionUser | undefined

  return user ?? null
}

export async function destroySession() {
  const claims = await readSessionClaims()
  if (claims) {
    getDb().prepare('DELETE FROM sessions WHERE id = ?').run(claims.sessionId)
  }
  const store = await cookies()
  store.set(SESSION_COOKIE, '', cookieOptions(0))
}
