import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'
import { getCurrentUser, isAuthConfigured } from '@/lib/auth'
import { safeRedirectPath } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to your GRANDPRO AI Voice Studio account.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const { next } = await searchParams
  const destination = safeRedirectPath(next)
  const configured = isAuthConfigured()

  if (configured && (await getCurrentUser())) redirect(destination)

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to pick up your voices, scripts and projects where you left them."
      configured={configured}
    >
      <LoginForm next={destination} disabled={!configured} />
    </AuthShell>
  )
}
