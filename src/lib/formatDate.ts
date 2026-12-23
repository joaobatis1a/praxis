/**
 * Formats a plain `date` (YYYY-MM-DD, no time/timezone) column value.
 * `new Date(iso)` parses that as UTC midnight, which then renders as the previous day in any
 * timezone behind UTC (e.g. Brazil) once `toLocaleDateString` converts it to local time — so we
 * build the Date from local components instead, sidestepping the UTC round-trip entirely.
 */
export function formatLocalDate(dateStr: string, options: Intl.DateTimeFormatOptions) {
  const [year, month, day] = dateStr.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('pt-BR', options)
}

/** "19 dez" from a plain date column */
export function shortDate(dateStr: string) {
  return tidy(formatLocalDate(dateStr, { day: 'numeric', month: 'short' }))
}

/** "22 dez, 08:10" from a timestamp */
export function shortDateTime(iso: string) {
  return tidy(new Date(iso).toLocaleString('pt-BR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))
}

function tidy(text: string) {
  return text.replace(/ de /g, ' ').replace('.', '')
}
