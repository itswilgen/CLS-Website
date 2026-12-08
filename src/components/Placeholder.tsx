import { Camera, Clapperboard } from 'lucide-react'
import { cx } from '../lib/cx'

type PlaceholderProps = {
  kind: 'photo' | 'video'
  label: string
  /** Where the real asset comes from, e.g. "VIDEO_PROMPTS #1" or "CLS photos". */
  source?: string
  className?: string
}

/**
 * An honest, labelled stand-in for a photo or video we don't have yet.
 * It inherits the text colour, so it works on ink and on colour washes.
 */
export function Placeholder({ kind, label, source, className }: PlaceholderProps) {
  const Icon = kind === 'photo' ? Camera : Clapperboard
  return (
    <div
      role="img"
      aria-label={`${kind === 'photo' ? 'Photo' : 'Video'} coming soon: ${label}`}
      className={cx(
        'flex flex-col items-center justify-center gap-3 border border-dashed border-current/30 p-6 text-center',
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-6 opacity-60" strokeWidth={1.5} />
      <p className="type-label text-xs opacity-80">
        {kind === 'photo' ? 'Photo' : 'Video'} · {label}
      </p>
      {source && <p className="text-xs opacity-60">{source}</p>}
    </div>
  )
}
