import { AudioLines, Mic, ShieldCheck } from 'lucide-react'
import { BrandMark } from '@/components/brand-mark'

const BAR_COUNT = 56
const PLAYHEAD_INDEX = 38

const bars = Array.from({ length: BAR_COUNT }, (_, i) => {
  const envelope = Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11))
  return Math.round(14 + envelope * 86)
})

const features = [
  { icon: AudioLines, label: 'Text-to-speech, rendered in your browser' },
  { icon: Mic, label: 'Live transcription as you speak' },
  { icon: ShieldCheck, label: 'Voice cloning gated by explicit consent' },
]

export function WaveformPanel() {
  return (
    <aside className="relative hidden flex-col justify-between gap-12 border-r bg-card p-10 lg:flex xl:p-14">
      <BrandMark />

      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-4">
          <h2 className="max-w-md text-balance font-heading text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
            Every voice, produced with intent.
          </h2>
          <p className="max-w-md text-pretty leading-relaxed text-muted-foreground">
            Write, speak, transcribe and shape speech in one studio built for creators who care how
            they sound.
          </p>
        </div>

        <figure className="flex flex-col gap-4 rounded-lg border bg-background p-5">
          <figcaption className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.16em] text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-primary motion-safe:animate-pulse" aria-hidden="true" />
              Input monitor
            </span>
            <span className="tabular-nums">-12 dB</span>
          </figcaption>
          <div className="flex h-28 items-center gap-1" aria-hidden="true">
            {bars.map((height, i) => (
              <span
                key={i}
                className={
                  i < PLAYHEAD_INDEX
                    ? 'flex-1 rounded-full bg-primary motion-safe:animate-wave'
                    : 'flex-1 rounded-full bg-muted-foreground/30'
                }
                style={{ height: `${height}%`, animationDelay: `${(i % 12) * -110}ms` }}
              />
            ))}
          </div>
        </figure>
      </div>

      <ul className="flex flex-col gap-3">
        {features.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-3 text-sm text-muted-foreground">
            <Icon className="size-4 text-primary" aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </aside>
  )
}
