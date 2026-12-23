'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { PasswordInput } from '@/components/auth/password-input'
import { submitAuth } from '@/components/auth/submit-auth'
import { FormError, Input, Label, SubmitButton } from '@/components/ui/form-controls'
import { PASSWORD_MIN } from '@/lib/validation'

export function RegisterForm({ next, disabled }: { next: string; disabled: boolean }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)

    const failure = await submitAuth('/api/auth/register', {
      name: String(form.get('name') ?? ''),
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

  const loginHref = next === '/' ? '/login' : `/login?next=${encodeURIComponent(next)}`

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" name="name" autoComplete="name" required maxLength={80} disabled={disabled} />
        </div>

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
            autoComplete="new-password"
            required
            minLength={PASSWORD_MIN}
            maxLength={128}
            aria-describedby="password-hint"
            disabled={disabled}
          />
          <p id="password-hint" className="text-sm text-muted-foreground">
            At least {PASSWORD_MIN} characters.
          </p>
        </div>

        <FormError message={error} />

        <SubmitButton pending={pending} pendingLabel="Creating account" disabled={disabled}>
          Create account
        </SubmitButton>
      </form>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          href={loginHref}
          className="font-medium text-foreground underline-offset-4 hover:underline focus-visible:underline focus-visible:outline-none"
        >
          Sign in
        </Link>
      </p>
    </div>
  )
}
