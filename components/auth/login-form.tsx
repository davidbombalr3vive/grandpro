'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { PasswordInput } from '@/components/auth/password-input'
import { submitAuth } from '@/components/auth/submit-auth'
import { FormError, Input, Label, SubmitButton } from '@/components/ui/form-controls'

export function LoginForm({ next, disabled }: { next: string; disabled: boolean }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)

    const failure = await submitAuth('/api/auth/login', {
      email: String(form.get('email') ?? ''),
      password: String(form.get('password') ?? ''),
    })

    if (failure) {
      setError(failure)
      setPending(false)
      return
    }
    router.replace(next)
    router.refresh()
  }

  const registerHref = next === '/' ? '/register' : `/register?next=${encodeURIComponent(next)}`

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@studio.com"
            required
            maxLength={254}
            disabled={disabled}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="password">Password</Label>
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            required
            maxLength={128}
            disabled={disabled}
          />
        </div>

        <FormError message={error} />

        <SubmitButton pending={pending} pendingLabel="Signing in" disabled={disabled}>
          Sign in
        </SubmitButton>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        New to GRANDPRO?{' '}
        <Link
          href={registerHref}
          className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
        >
          Create an account
        </Link>
      </p>
    </div>
  )
}
