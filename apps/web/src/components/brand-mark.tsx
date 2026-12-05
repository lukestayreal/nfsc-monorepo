/**
 * Logo mark: a timeline glyph (rail and event dots) on a night-blue tile.
 * Deliberately not the NFSC flag star — WiMG is independent and must not
 * read as an official NFSC site.
 */
export function BrandMark({ className = '' }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-7 items-center justify-center rounded-lg bg-night shadow-flag ${className}`}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="none">
        <path d="M5 3v10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-flag-300" />
        <circle cx="5" cy="3.5" r="2" className="fill-white" />
        <circle cx="5" cy="9" r="1.4" className="fill-flag-200" />
        <path d="M9 3.5h4M9 9h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-white/80" />
      </svg>
    </span>
  )
}
