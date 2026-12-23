// The sample data was written around this day. Every date in it moves by the same number of days,
// so the demo always looks like it was used this week.
const WRITTEN_ON = new Date(2026, 6, 12)

export function recent(date: string): string {
  const today = new Date()
  const days = Math.round((new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime() - WRITTEN_ON.getTime()) / 86_400_000) - 1
  const [day, time] = date.split('T')
  const [y, m, d] = day.split('-').map(Number)
  const moved = new Date(y, m - 1, d + days)
  const iso = [moved.getFullYear(), String(moved.getMonth() + 1).padStart(2, '0'), String(moved.getDate()).padStart(2, '0')].join('-')
  return time ? `${iso}T${time}` : iso
}
