import { redirect } from 'next/navigation'
import { BrandMark } from '@/components/brand-mark'
import { SignOutButton } from '@/components/sign-out-button'
import { ThemeToggle } from '@/components/theme-toggle'
import { getCurrentUser } from '@/lib/auth'

export default async function HomePage() {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between border-b px-6 py-4">
        <BrandMark />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <SignOutButton />
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center gap-3 px-6 py-16">
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-primary">Signed in</p>
        <h1 className="text-balance font-heading text-4xl font-semibold tracking-tight">
          Welcome to the studio, {user.name}.
        </h1>
        <p className="leading-relaxed text-muted-foreground">
          You&apos;re signed in as {user.email}. The voice library, text-to-speech and transcription
          tools will live here.
        </p>
      </main>
    </div>
  )
}
