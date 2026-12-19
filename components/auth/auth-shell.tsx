import { AlertTriangle } from 'lucide-react'
import { BrandMark } from '@/components/brand-mark'
import { ThemeToggle } from '@/components/theme-toggle'
import { WaveformPanel } from '@/components/auth/waveform-panel'

type AuthShellProps = {
  title: string
  description: string
  configured: boolean
  children: React.ReactNode
}

export function AuthShell({ title, description, configured, children }: AuthShellProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <WaveformPanel />

      <div className="flex flex-col p-6 sm:p-10">
        <header className="flex items-center justify-between lg:justify-end">
          <BrandMark className="lg:hidden" />
          <ThemeToggle />
        </header>

        <main className="flex flex-1 items-center justify-center py-12">
          <div className="flex w-full max-w-sm flex-col gap-8">
            <div className="flex flex-col gap-2">
              <h1 className="text-balance font-heading text-3xl font-semibold tracking-tight">
                {title}
              </h1>
              <p className="text-pretty leading-relaxed text-muted-foreground">{description}</p>
            </div>

            {!configured && (
              <div
                role="status"
                className="flex gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm leading-relaxed"
              >
                <AlertTriangle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
                <p>
                  Accounts are disabled until the server has a <code className="font-semibold">JWT_SECRET</code>{' '}
                  environment variable of at least 32 random characters.
                </p>
              </div>
            )}

            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
