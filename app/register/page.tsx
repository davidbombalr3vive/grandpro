import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/auth-shell'
import { RegisterForm } from '@/components/auth/register-form'
import { getCurrentUser, isAuthConfigured } from '@/lib/auth'
import { safeRedirectPath } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create your GRANDPRO AI Voice Studio account.',
}

export default async function RegisterPage({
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
      title="Create your studio"
      description="One account for your voice library, transcripts and projects."
      configured={configured}
    >
      <RegisterForm next={destination} disabled={!configured} />
    </AuthShell>
  )
}
