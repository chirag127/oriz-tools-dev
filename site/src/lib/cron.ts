export interface CronFields {
  minute: number[]
  hour: number[]
  dom: number[]
  month: number[]
  dow: number[]
  domStar: boolean
  dowStar: boolean
}

const RANGES: [string, number, number][] = [
  ['minute', 0, 59],
  ['hour', 0, 23],
  ['day of month', 1, 31],
  ['month', 1, 12],
  ['day of week', 0, 7],
]
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat']
export const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const ALIASES: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
}

function num(token: string, idx: number): number {
  const t = token.toLowerCase()
  if (idx === 3 && MONTHS.includes(t)) return MONTHS.indexOf(t) + 1
  if (idx === 4 && DAYS.includes(t)) return DAYS.indexOf(t)
  if (!/^\d+$/.test(t)) throw new Error(`"${token}" is not a valid ${RANGES[idx][0]} value`)
  return Number(t)
}

function parseField(field: string, idx: number): number[] {
  const [name, min, max] = RANGES[idx]
  const out = new Set<number>()
  for (const part of field.split(',')) {
    if (!part) throw new Error(`Empty list item in the ${name} field`)
    const [range, stepStr] = part.split('/')
    let step = 1
    if (stepStr !== undefined) {
      if (!/^\d+$/.test(stepStr) || Number(stepStr) < 1) throw new Error(`Bad step "${stepStr}" in the ${name} field`)
      step = Number(stepStr)
    }
    let lo: number
    let hi: number
    if (range === '*') {
      lo = min
      hi = idx === 4 ? 6 : max
    } else if (range.includes('-')) {
      const [a, b] = range.split('-')
      lo = num(a, idx)
      hi = num(b, idx)
    } else {
      lo = num(range, idx)
      hi = stepStr !== undefined ? (idx === 4 ? 6 : max) : lo
    }
    if (lo < min || hi > max || lo > hi) throw new Error(`The ${name} field must be between ${min} and ${max}`)
    for (let v = lo; v <= hi; v += step) out.add(idx === 4 && v === 7 ? 0 : v)
  }
  return [...out].sort((a, b) => a - b)
}

/** Parse a 5 field cron expression (also @daily style aliases). Throws a readable error. */
export function parseCron(expr: string): CronFields {
  const text = ALIASES[expr.trim().toLowerCase()] ?? expr.trim()
  const parts = text.split(/\s+/)
  if (parts.length !== 5) throw new Error('A cron expression has 5 fields: minute hour day-of-month month day-of-week')
  const [mi, ho, dm, mo, dw] = parts
  return {
    minute: parseField(mi, 0),
    hour: parseField(ho, 1),
    dom: parseField(dm, 2),
    month: parseField(mo, 3),
    dow: parseField(dw, 4),
    domStar: dm.startsWith('*'),
    dowStar: dw.startsWith('*'),
  }
}

/** Next run times after `from`, local time. Uses the standard rule: if both day fields are set, either may match. */
export function nextRuns(expr: string, count = 5, from = new Date()): Date[] {
  const f = parseCron(expr)
  const out: Date[] = []
  const d = new Date(from.getTime())
  d.setSeconds(0, 0)
  d.setMinutes(d.getMinutes() + 1)
  const limit = from.getTime() + 5 * 366 * 86400000
  while (out.length < count && d.getTime() < limit) {
    if (!f.month.includes(d.getMonth() + 1)) {
      d.setMonth(d.getMonth() + 1, 1)
      d.setHours(0, 0, 0, 0)
      continue
    }
    const domOk = f.dom.includes(d.getDate())
    const dowOk = f.dow.includes(d.getDay())
    const dayOk = f.domStar || f.dowStar ? domOk && dowOk : domOk || dowOk
    if (!dayOk) {
      d.setDate(d.getDate() + 1)
      d.setHours(0, 0, 0, 0)
      continue
    }
    if (!f.hour.includes(d.getHours())) {
      d.setHours(d.getHours() + 1, 0, 0, 0)
      continue
    }
    if (!f.minute.includes(d.getMinutes())) {
      d.setMinutes(d.getMinutes() + 1, 0, 0)
      continue
    }
    out.push(new Date(d.getTime()))
    d.setMinutes(d.getMinutes() + 1)
  }
  return out
}

const pad = (n: number) => String(n).padStart(2, '0')

function list(items: string[]): string {
  if (items.length <= 1) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

/** Plain English description of a cron expression. */
export function describeCron(expr: string): string {
  const f = parseCron(expr)
  const mi = f.minute
  const ho = f.hour
  let when: string
  if (mi.length === 60 && ho.length === 24) when = 'Every minute'
  else if (ho.length === 24 && mi.length === 1) when = mi[0] === 0 ? 'Every hour, on the hour' : `Every hour at minute ${mi[0]}`
  else if (ho.length === 24) when = `At minutes ${list(mi.map(String))} of every hour`
  else if (mi.length === 60) when = `Every minute during hour ${list(ho.map(String))}`
  else when = `At ${list(ho.flatMap((h) => mi.map((m) => `${pad(h)}:${pad(m)}`)))}`
  const parts = [when]
  if (!(f.domStar && f.dom.length === 31)) parts.push(`on day ${list(f.dom.map(String))} of the month`)
  if (f.dow.length < 7) parts.push(`on ${list(f.dow.map((d) => DAY_NAMES[d]))}`)
  if (f.month.length < 12) parts.push(`in ${list(f.month.map((m) => MONTH_NAMES[m - 1]))}`)
  return parts.join(', ')
}

export interface CronBuild {
  minute: string
  hour: string
  dom: string
  month: string
  dow: string
}

export function buildCron(b: CronBuild): string {
  return [b.minute, b.hour, b.dom, b.month, b.dow].map((v) => v.trim() || '*').join(' ')
}
