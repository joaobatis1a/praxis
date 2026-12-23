import { cn } from '../../lib/cn'

/** The Praxis mark, alive: the P draws itself, then the parentheses open and the x turns, over and over. */
export function LogoMark({ size = 28, className }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 512 512" width={size} height={size} aria-hidden className={cn('logo-mark', className)}>
      <path
        className="logo-mark-p"
        pathLength={1}
        d="M129.5 161A93 93 0 1 1 223 254H129.5M129.5 161V358A50.5 50.5 0 0 1 79 408.5"
        fill="none"
        stroke="currentColor"
        strokeWidth={33}
      />
      <path className="logo-mark-open" d="M289 310.5A43 51 0 0 0 289 412.5" fill="none" stroke="currentColor" strokeWidth={20} />
      <path className="logo-mark-close" d="M393 310.5A43 51 0 0 1 393 412.5" fill="none" stroke="currentColor" strokeWidth={20} />
      <path className="logo-mark-x" d="M304 320H323L378 408H359ZM359 320H378L323 408H304Z" fill="currentColor" />
    </svg>
  )
}
