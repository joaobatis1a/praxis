import { cn } from '../../lib/cn'
import { LogoMark } from './LogoMark'

export interface LogoProps {
  size?: number
  showText?: boolean
  textClassName?: string
  className?: string
}

export function Logo({ size = 28, showText = true, textClassName, className }: LogoProps) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-2', className)}>
      <LogoMark size={size} />
      {showText ? (
        <span className={cn('font-brand text-lg font-bold', textClassName)}>Praxis</span>
      ) : (
        <span className="sr-only">Praxis</span>
      )}
    </span>
  )
}
