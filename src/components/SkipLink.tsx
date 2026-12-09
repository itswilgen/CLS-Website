export function SkipLink({ target = '#main' }: { target?: string }) {
  return (
    <a
      href={target}
      className="type-label sr-only z-60 bg-signal px-4 py-3 text-xs text-on-signal focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
    >
      Skip to content
    </a>
  )
}
