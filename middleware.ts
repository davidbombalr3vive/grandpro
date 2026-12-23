import { NextResponse, type NextRequest } from 'next/server'

// Cross-site forms cannot send JSON, so requiring it blocks forged sign-ins.
export function middleware(request: NextRequest) {
  if (request.method === 'POST' && !request.headers.get('content-type')?.startsWith('application/json')) {
    return NextResponse.json({ error: 'Unsupported request.' }, { status: 415 })
  }
  return NextResponse.next()
}

export const config = { matcher: ['/api/auth/login', '/api/auth/register'] }
