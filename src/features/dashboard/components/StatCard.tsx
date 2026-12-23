import { AnimatedNumber } from '../../../components/ui'

export interface StatCardProps {
  label: string
  value: number
  suffix?: string
}

/** A number big enough to be read from across the room; it sits on the page, without a box. */
export function StatCard({ label, value, suffix }: StatCardProps) {
  return (
    <div>
      <p className="text-[clamp(3rem,5vw,4.6rem)] font-bold leading-none tracking-[-0.06em] text-text-primary tabular-nums">
        <AnimatedNumber value={value} suffix={suffix} />
      </p>
      <p className="mt-2 text-base leading-snug text-text-muted">{label}</p>
    </div>
  )
}
