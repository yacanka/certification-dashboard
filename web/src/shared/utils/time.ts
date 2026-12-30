type DateValue = string | Date | number | null | undefined

const dateOptions: Intl.DateTimeFormatOptions = {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'Europe/Istanbul'
}

const instantDateFormatter = new Intl.DateTimeFormat('tr-TR', dateOptions)
const calendarFormatter = new Intl.DateTimeFormat('tr-TR', { ...dateOptions, timeZone: 'UTC' })

function calendarDate(value: string): Date | null {
  const iso = /^(\d{4})[-/](\d{2})[-/](\d{2})$/.exec(value)
  const turkish = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(value)
  if (!iso && !turkish) return null
  const [year, month, day] = iso
    ? [Number(iso[1]), Number(iso[2]), Number(iso[3])]
    : [Number(turkish![3]), Number(turkish![2]), Number(turkish![1])]
  const date = new Date(0)
  date.setUTCFullYear(year, month - 1, day)
  return date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
    ? date
    : new Date(NaN)
}

function instant(value: DateValue): Date {
  if (value == null || value === '') return new Date(NaN)
  // Legacy timezone-less timestamps represent Turkish time, not the browser's zone.
  if (
    typeof value === 'string' &&
    /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(value)
  ) {
    return new Date(`${value.replace(' ', 'T')}+03:00`)
  }
  return value instanceof Date ? value : new Date(value)
}

/** Display calendar dates unchanged; display timestamp dates in Europe/Istanbul. */
export function formatTurkishDate(value: DateValue): string {
  const calendar = typeof value === 'string' ? calendarDate(value) : null
  const date = calendar ?? instant(value)
  if (Number.isNaN(date.getTime())) return '-'
  return (calendar ? calendarFormatter : instantDateFormatter).format(date)
}

/** Display an instant using the project's Turkish 24-hour clock. */
export function formatTurkishDateTime(value: DateValue, includeSeconds = false): string {
  const date = instant(value)
  if (Number.isNaN(date.getTime())) return '-'
  return new Intl.DateTimeFormat('tr-TR', {
    ...dateOptions,
    hour: '2-digit',
    minute: '2-digit',
    ...(includeSeconds ? { second: '2-digit' } : {}),
    hourCycle: 'h23'
  }).format(date)
}
