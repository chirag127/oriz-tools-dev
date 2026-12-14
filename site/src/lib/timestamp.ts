export type TimeUnit = 's' | 'ms' | 'us' | 'ns'

/** Guess the unit of a numeric timestamp from its size. */
export function detectUnit(n: number): TimeUnit {
  const a = Math.abs(n)
  if (a >= 1e17) return 'ns'
  if (a >= 1e14) return 'us'
  if (a >= 1e11) return 'ms'
  return 's'
}

const FACTOR: Record<TimeUnit, number> = { s: 1000, ms: 1, us: 0.001, ns: 0.000001 }

/** Turn a number in the given unit (default: guessed) into a Date. */
export function fromTimestamp(n: number, unit: TimeUnit = detectUnit(n)): Date {
  const d = new Date(n * FACTOR[unit])
  if (Number.isNaN(d.getTime())) throw new Error('That number is outside the supported date range')
  return d
}

/** Parse either a number or a date string. Returns a Date or throws. */
export function parseTimeInput(input: string): Date {
  const t = input.trim()
  if (!t) throw new Error('Enter a timestamp or a date')
  if (/^-?\d+(\.\d+)?$/.test(t)) return fromTimestamp(Number(t))
  const d = new Date(t)
  if (Number.isNaN(d.getTime())) throw new Error('Could not read that as a timestamp or a date')
  return d
}

export interface TimeFormats {
  seconds: number
  milliseconds: number
  iso: string
  utc: string
  local: string
  relative: string
}

/** Human relative time such as "in 3 hours" or "2 days ago". */
export function relativeTime(d: Date, now = new Date()): string {
  const diff = (d.getTime() - now.getTime()) / 1000
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
    ['second', 1],
  ]
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
  for (const [unit, secs] of units) {
    if (Math.abs(diff) >= secs || unit === 'second') return rtf.format(Math.round(diff / secs), unit)
  }
  return 'now'
}

export function formatTime(d: Date, now = new Date()): TimeFormats {
  return {
    seconds: Math.floor(d.getTime() / 1000),
    milliseconds: d.getTime(),
    iso: d.toISOString(),
    utc: d.toUTCString(),
    local: d.toString(),
    relative: relativeTime(d, now),
  }
}
