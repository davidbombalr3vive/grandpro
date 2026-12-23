import { cn } from '@/lib/utils'

export function BrandMark({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span
        aria-hidden="true"
        className="flex size-8 items-center justify-center gap-0.5 rounded-md bg-primary"
      >
        {[10, 18, 13, 7].map((height, index) => (
          <span
            key={index}
            className="w-0.5 rounded-full bg-primary-foreground"
            style={{ height }}
          />
        ))}
      </span>
      <span className="font-heading text-lg font-semibold tracking-[0.18em]">GRANDPRO</span>
    </span>
  )
}
